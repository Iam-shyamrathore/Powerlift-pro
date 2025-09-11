const Joi = require('joi');

/**
 * Joi schema for validating user registration data.
 * Matches the fields in the User model.
 */
const validateRegistration = (req, res, next) => {
    const schema = Joi.object({
        username: Joi.string().alphanum().min(3).max(30).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        bodyweight: Joi.number().min(30).max(300).required().messages({
            'number.base': 'Bodyweight must be a number.',
            'number.min': 'Bodyweight must be at least 30kg.',
            'number.max': 'Bodyweight cannot exceed 300kg.',
            'any.required': 'Bodyweight is a required field.'
        }),
    });

    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    next();
};

/**
 * Joi schema for validating user login data.
 */
const validateLogin = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required(),
    });

    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    next();
};

/**
 * Joi schema for validating new lift submissions.
 * This now correctly matches the Lift model and the frontend form.
 */
const validateLift = (req, res, next) => {
    const schema = Joi.object({
        liftType: Joi.string().valid('squat', 'bench', 'deadlift').required(),
        weight: Joi.number().min(0).max(1000).required(),
        reps: Joi.number().integer().min(1).max(100).required(),
        bodyWeightAtTime: Joi.number().min(30).max(300).required(),
        createdAt: Joi.date().iso().optional(), // Make date optional as it's handled by frontend
    });

    const { error } = schema.validate(req.body);
    if (error) {
        // Log the validation error on the server for debugging
        console.error('Validation Error:', error.details[0].message);
        return res.status(400).json({ error: error.details[0].message });
    }
    next();
};

module.exports = {
    validateRegistration,
    validateLogin,
    validateLift,
};

