const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Member = require('../models/Member');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const sanitizedOriginalName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${sanitizedOriginalName}`);
  }
});

const upload = multer({ storage });

const createMember = async (req, res) => {
  try {
    const hobbies = req.body.hobbies
      ? req.body.hobbies
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    const member = new Member({
      name: req.body.name,
      rollNumber: req.body.rollNumber,
      year: req.body.year,
      degree: req.body.degree,
      project: req.body.project,
      hobbies,
      certificate: req.body.certificate,
      internship: req.body.internship,
      aboutYourAim: req.body.aboutYourAim,
      image: req.file ? req.file.filename : ''
    });

    const savedMember = await member.save();

    res.status(201).json(savedMember);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to add member' });
  }
};

const getMembers = async (_req, res) => {
  try {
    const members = await Member.find({}, { name: 1, rollNumber: 1, degree: 1, image: 1 }).sort({
      createdAt: -1
    });

    const response = members.map((member) => ({
      _id: member._id,
      name: member.name,
      rollNumber: member.rollNumber,
      role: member.degree,
      image: member.image
    }));

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch members' });
  }
};

const getMemberById = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    return res.json(member);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch member' });
  }
};

router.post('/', upload.single('image'), createMember);
router.post('/members', upload.single('image'), createMember);

router.get('/', getMembers);
router.get('/members', getMembers);

router.get('/:id', getMemberById);
router.get('/members/:id', getMemberById);

module.exports = router;
