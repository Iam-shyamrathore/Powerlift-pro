const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { Video, Lift } = require('../models');
const auth = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// Multer configuration
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/videos');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Only video files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Upload video for lift verification
router.post('/video/:liftId', auth, upload.single('video'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file uploaded' });
    }
    
    // Verify lift belongs to user
    const lift = await Lift.findOne({
      where: { id: req.params.liftId, userId: req.user.userId }
    });
    
    if (!lift) {
      return res.status(404).json({ error: 'Lift not found' });
    }
    
    // Create video record
    const video = await Video.create({
      liftId: req.params.liftId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size
    });
    
    // Generate thumbnail (optional)
    try {
      const thumbnailPath = path.join(
        path.dirname(req.file.path),
        `thumb_${req.file.filename.replace(path.extname(req.file.filename), '.jpg')}`
      );
      
      // You would use ffmpeg here in a real app, for now just copy the filename
      await video.update({ thumbnail: `thumb_${req.file.filename}` });
    } catch (thumbError) {
      console.log('Thumbnail generation failed:', thumbError.message);
    }
    
    // Update lift verification status
    await lift.update({ 
      verificationStatus: 'pending',
      verified: false 
    });
    
    res.json({
      message: 'Video uploaded successfully',
      video: {
        id: video.id,
        filename: video.filename,
        size: video.size
      }
    });
  } catch (error) {
    // Clean up file if database operation fails
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    next(error);
  }
});

// Admin: Verify/reject videos
router.patch('/verify/:videoId', auth, async (req, res, next) => {
  try {
    // TODO: Add admin check middleware
    const { approved, notes } = req.body;
    
    const video = await Video.findByPk(req.params.videoId, {
      include: [{ model: Lift, as: 'lift' }]
    });
    
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }
    
    await video.update({
      verified: approved,
      verificationNotes: notes
    });
    
    await video.lift.update({
      verified: approved,
      verificationStatus: approved ? 'approved' : 'rejected'
    });
    
    res.json({
      message: `Video ${approved ? 'approved' : 'rejected'} successfully`
    });
  } catch (error) {
    next(error);
  }
});

// Get video
router.get('/video/:filename', async (req, res, next) => {
  try {
    const filename = req.params.filename;
    const videoPath = path.join(__dirname, '../../uploads/videos', filename);
    
    // Check if file exists
    try {
      await fs.access(videoPath);
    } catch {
      return res.status(404).json({ error: 'Video not found' });
    }
    
    // Stream video
    res.sendFile(videoPath);
  } catch (error) {
    next(error);
  }
});

module.exports = router;