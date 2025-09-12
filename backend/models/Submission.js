const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  patientUniqueId: String,
  email: String,
  message: String,
  imagePaths: [String],             // original uploaded images
  annotatedImages: [{               // per-image annotation storage
    filename: String,
    dataUrl: String,
    annotations: Object
  }],
  annotations: Object,              // legacy
  reportUrl: String,
  status: { type: String, enum: ['uploaded','reviewed'], default: 'uploaded' }
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
