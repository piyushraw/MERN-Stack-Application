const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const ejs = require('ejs');
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');
const { requireAuth, requireRole } = require('../utils/authMiddleware');

router.post('/:id/generate', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).lean();
    if (!submission) return res.status(404).json({ error: 'Not found' });

    // Prepare images for template: prefer annotatedImages[i].dataUrl, otherwise use uploaded image path
    const basePublic = path.join(__dirname, '..', 'uploads', 'images');
    const serverBaseUrl = ''; // not used because we embed data-URLs when possible

    // Build an array of image sources (dataUrl if annotated present, else file:// path)
    const images = [];
    const maxImages = 4; // keep PDF compact - include up to 4 images
    const total = Math.min(maxImages, submission.imagePaths ? submission.imagePaths.length : 0);

    for (let i = 0; i < total; i++) {
      let src = null;
      if (submission.annotatedImages && submission.annotatedImages[i] && submission.annotatedImages[i].dataUrl) {
        src = submission.annotatedImages[i].dataUrl;
      } else if (submission.imagePaths && submission.imagePaths[i]) {
        // use a file:// URL so puppeteer can load local file
        src = `file://${path.join(__dirname, '..', 'uploads', 'images', submission.imagePaths[i])}`;
      }
      if (src) images.push(src);
    }

    // If no uploaded images in imagePaths but annotatedImages exist, pick annotated ones
    if (images.length === 0 && submission.annotatedImages && submission.annotatedImages.length > 0) {
      for (let i = 0; i < Math.min(maxImages, submission.annotatedImages.length); i++) {
        const ai = submission.annotatedImages[i];
        if (ai && ai.dataUrl) images.push(ai.dataUrl);
      }
    }

    const templatePath = path.join(__dirname, '..', 'templates', 'reportTemplate.ejs');
    const html = await ejs.renderFile(templatePath, {
      submission,
      images,
      clinicLogoBase64: '' // optional
    });

    // ensure reports folder
    const reportsDir = path.join(__dirname, '..', 'uploads', 'reports');
    if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

    const pdfPath = path.join(reportsDir, `${submission._id}.pdf`);

    // Launch puppeteer
    const browser = await puppeteer.launch({ args: ['--no-sandbox','--disable-setuid-sandbox'] });
    const page = await browser.newPage();

    // preferCSSPageSize + @page in CSS to ensure A4 single page sizing
    await page.setContent(html, { waitUntil: 'networkidle0' });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true
    });

    await browser.close();

    // save URL and status
    const publicUrl = `/uploads/reports/${submission._id}.pdf`;
    await Submission.findByIdAndUpdate(submission._id, { reportUrl: publicUrl, status: 'reviewed' });

    res.json({ reportUrl: publicUrl });
  } catch (err) {
    console.error('PDF generate error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
