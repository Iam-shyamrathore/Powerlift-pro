const express = require('express');
const { Lift, User, Video } = require('../models');
const auth = require('../middleware/auth');
const { validateLift } = require('../middleware/validation');
const router = express.Router();

// Get user's lifts
router.get('/', auth, async (req, res, next) => {
  try {
    const lifts = await Lift.findAll({
      where: { userId: req.user.userId },
      include: [
        {
          model: Video,
          as: 'video',
          attributes: ['id', 'filename', 'verified']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(lifts);
  } catch (error) {
    next(error);
  }
});

// Create lift
router.post('/', auth, validateLift, async (req, res, next) => {
  try {
    const { liftType, weight, reps, bodyWeightAtTime, competitionDate, meetName, notes } = req.body;
    
    // Calculate weight category
    const weightCategory = calculateWeightCategory(bodyWeightAtTime);
    
    const lift = await Lift.create({
      userId: req.user.userId,
      liftType,
      weight,
      reps,
      bodyWeightAtTime,
      weightCategory,
      competitionDate,
      meetName,
      notes
    });
    
    res.status(201).json({
      message: 'Lift created successfully',
      lift
    });
  } catch (error) {
    next(error);
  }
});

// Update lift
router.put('/:id', auth, validateLift, async (req, res, next) => {
  try {
    const lift = await Lift.findOne({
      where: { id: req.params.id, userId: req.user.userId }
    });
    
    if (!lift) {
      return res.status(404).json({ error: 'Lift not found' });
    }
    
    await lift.update(req.body);
    
    res.json({
      message: 'Lift updated successfully',
      lift
    });
  } catch (error) {
    next(error);
  }
});

// Delete lift
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const lift = await Lift.findOne({
      where: { id: req.params.id, userId: req.user.userId }
    });
    
    if (!lift) {
      return res.status(404).json({ error: 'Lift not found' });
    }
    
    await lift.destroy();
    
    res.json({ message: 'Lift deleted successfully' });
  } catch (error) {
    next(error);
  }
});

function calculateWeightCategory(bodyWeight) {
  if (bodyWeight <= 59) return '59';
  if (bodyWeight <= 66) return '66';
  if (bodyWeight <= 74) return '74';
  if (bodyWeight <= 83) return '83';
  if (bodyWeight <= 93) return '93';
  if (bodyWeight <= 105) return '105';
  if (bodyWeight <= 120) return '120';
  return '120+';
}

module.exports = router;