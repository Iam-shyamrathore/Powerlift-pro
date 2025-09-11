const mongoose = require('mongoose');

/**
 * Defines the schema for a logged Lift.
 * This version is aligned with the MVP's data structure.
 */
const LiftSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true,
    },
    liftType: {
        type: String,
        required: [true, 'Please select a lift type.'],
        enum: ['squat', 'bench', 'deadlift'],
    },
    weight: {
        type: Number,
        required: [true, 'Please provide the weight lifted in kg.'],
    },
    reps: {
        type: Number,
        required: [true, 'Please provide the number of reps.'],
        min: 1,
    },
    bodyWeightAtTime: {
        type: Number,
        required: [true, 'Please provide your bodyweight at the time of the lift.'],
    },
    weightClass: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending',
    },
}, { timestamps: true });

const Lift = mongoose.model('Lift', LiftSchema);

module.exports = Lift;

