const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Defines the schema for a User.
 * This includes personal details, authentication credentials,
 * and powerlifting-specific information like bodyweight.
 */
const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Please provide a username'],
        unique: true,
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email',
        ],
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 6,
        select: false, // Don't send password back in responses
    },
    bodyweight: {
        type: Number,
        required: [true, 'Please provide your bodyweight in kg'],
    },
    weightClass: {
        type: String,
    },
}, { timestamps: true });

// Middleware to hash the password before saving a user document.
// This is a security best practice.
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Instance method to compare an entered password with the hashed password in the DB.
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', UserSchema);

module.exports = User;

