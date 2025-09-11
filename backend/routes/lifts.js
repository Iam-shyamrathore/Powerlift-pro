const express = require('express');
const router = express.Router();
const Lift = require('../models/Lift');
const { protect } = require('../middleware/auth');
const { validateLift } = require('../middleware/validation');
const { calculateWeightCategory } = require('../utils/weightClasses');

/**
 * @route   GET /api/lifts
 * @desc    Get all lifts for the logged-in user
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
    try {
        const lifts = await Lift.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(lifts);
    } catch (error) {
        console.error('Error fetching lifts:', error);
        res.status(500).json({ error: 'Server error fetching lifts' });
    }
});

/**
 * @route   POST /api/lifts
 * @desc    Log a new lift
 * @access  Private
 */
router.post('/', protect, validateLift, async (req, res) => {
    try {
        const { liftType, weight, reps, bodyWeightAtTime } = req.body;
        
        // Calculate weight category from the bodyweight provided in the form
        const weightCategory = calculateWeightCategory(bodyWeightAtTime);

        const newLift = await Lift.create({
            user: req.user.id, // Get user ID from the protect middleware
            liftType,
            weight,
            reps,
            bodyWeightAtTime,
            weightClass: weightCategory,
            // 'status' will default to 'pending' as per the schema
        });

        res.status(201).json(newLift);
    } catch (error) {
        console.error('Error creating lift:', error);
        // Provide the specific Mongoose validation error if available
        if (error.name === 'ValidationError') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Server error creating lift' });
    }
});


/**
 * @route   PUT /api/lifts/:id
 * @desc    Update a user's lift
 * @access  Private
 */
router.put('/:id', protect, validateLift, async (req, res) => {
    try {
        let lift = await Lift.findById(req.params.id);

        if (!lift) {
            return res.status(404).json({ error: 'Lift not found' });
        }

        if (lift.user.toString() !== req.user.id) {
            return res.status(401).json({ error: 'User not authorized' });
        }
        
        const { liftType, weight, reps, bodyWeightAtTime } = req.body;
        const weightCategory = calculateWeightCategory(bodyWeightAtTime);
        
        const updatedFields = {
            liftType,
            weight,
            reps,
            bodyWeightAtTime,
            weightClass: weightCategory,
        };

        lift = await Lift.findByIdAndUpdate(req.params.id, updatedFields, {
            new: true,
            runValidators: true
        });

        res.status(200).json(lift);

    } catch (error) {
        console.error('Error updating lift:', error);
        res.status(500).json({ error: 'Server error updating lift' });
    }
});


/**
 * @route   DELETE /api/lifts/:id
 * @desc    Delete a user's lift
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
    try {
        const lift = await Lift.findById(req.params.id);

        if (!lift) {
            return res.status(4404).json({ error: 'Lift not found' });
        }

        if (lift.user.toString() !== req.user.id) {
            return res.status(401).json({ error: 'User not authorized' });
        }
        
        await lift.deleteOne();

        res.status(200).json({ message: 'Lift deleted successfully' });

    } catch (error) {
        console.error('Error deleting lift:', error);
        res.status(500).json({ error: 'Server error deleting lift' });
    }
});


module.exports = router;

