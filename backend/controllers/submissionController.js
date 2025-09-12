// backend/controllers/submissionController.js
const Submission = require('../models/Submission');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');

exports.createSubmission = async (req, res) => {
  try {
    const { name, patientUniqueId, email, message } = req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'At least one image is required' });
    }

    const filenames = req.files.map(f => f.filename);

    const newSub = await Submission.create({
      patientId: req.user ? req.user.id : null,
      name,
      patientUniqueId,
      email,
      message,
      imagePaths: filenames,
      status: 'uploaded'
    });
    res.json(newSub);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.listSubmissions = async (req, res) => {
  const subs = await Submission.find().sort({ createdAt: -1 }).lean();
  res.json(subs);
};

exports.listMine = async (req, res) => {
  try {
    if (!req.user || !req.user.id) return res.status(401).json({ error: 'Unauthorized' });
    const subs = await Submission.find({ patientId: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json(subs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getSubmission = async (req, res) => {
  try {
    const sub = await Submission.findById(req.params.id).lean();
    if (!sub) return res.status(404).json({ error: 'Not found' });

    if (req.user?.role !== 'admin') {
      if (!sub.patientId || sub.patientId.toString() !== req.user?.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    res.json(sub);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Save annotations for a specific image inside a submission.
 * Request body should include:
 *  - annotations: fabric JSON or other metadata
 *  - annotatedImageDataUrl: base64 PNG data URL (optional)
 *  - imageIndex: index of image in submission.imagePaths that was annotated (required if multiple)
 */
exports.saveAnnotations = async (req, res) => {
  try {
    const { annotations, annotatedImageDataUrl, imageIndex } = req.body;
    const sub = await Submission.findById(req.params.id);
    if (!sub) return res.status(404).json({ error: 'Not found' });

    // initialize annotatedImages array if not present
    if (!Array.isArray(sub.annotatedImages)) sub.annotatedImages = [];

    // save annotations (store per-image metadata)
    const idx = typeof imageIndex === 'number' ? imageIndex : 0;

    // save annotated image file if provided and also store dataURL for direct display
    if (annotatedImageDataUrl) {
      // create file
      const base64Data = annotatedImageDataUrl.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, 'base64');
      const filename = `${Date.now()}-annotated-${idx}.png`;
      const outPath = path.join(__dirname, '..', 'uploads', 'images', filename);
      fs.writeFileSync(outPath, buffer);

      // store or overwrite annotatedImages[idx]
      sub.annotatedImages[idx] = {
        filename,
        dataUrl: annotatedImageDataUrl,
        annotations: annotations || null
      };
    } else {
      // if no data URL but annotations JSON provided, save that
      sub.annotatedImages[idx] = sub.annotatedImages[idx] || {};
      sub.annotatedImages[idx].annotations = annotations || sub.annotatedImages[idx].annotations;
    }

    // update top-level annotations field too for backward compatibility
    sub.annotations = sub.annotations || {};
    sub.annotations[idx] = annotations || sub.annotations[idx];

    // if annotation marks review complete later handled in pdf generate
    await sub.save();

    // return the submission modified to client
    res.json(await Submission.findById(req.params.id).lean());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
