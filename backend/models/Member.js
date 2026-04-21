const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    rollNumber: {
      type: String,
      required: true
    },
    year: {
      type: String,
      default: ''
    },
    degree: {
      type: String,
      default: ''
    },
    project: {
      type: String,
      default: ''
    },
    hobbies: {
      type: [String],
      default: []
    },
    certificate: {
      type: String,
      default: ''
    },
    internship: {
      type: String,
      default: ''
    },
    aboutYourAim: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Member', memberSchema);
