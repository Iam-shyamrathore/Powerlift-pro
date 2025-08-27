const Joi = require('joi');

const validateRegistration = (req, res, next) => {
  const schema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    firstName: Joi.string().min(1).max(50).required(),
    lastName: Joi.string().min(1).max(50).required(),
    bodyWeight: Joi.number().min(30).max(300).required(),
    dateOfBirth: Joi.date().max('now').required()
  });
  
  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  
  next();
};

const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  });
  
  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  
  next();
};

const validateLift = (req, res, next) => {
  const schema = Joi.object({
    liftType: Joi.string().valid('squat', 'bench', 'deadlift').required(),
    weight: Joi.number().min(0).max(1000).required(),
    reps: Joi.number().integer().min(1).max(100).default(1),
    bodyWeightAtTime: Joi.number().min(30).max(300).required(),
    competitionDate: Joi.date().max('now').default(new Date()),
    meetName: Joi.string().max(100).allow(''),
    notes: Joi.string().max(1000).allow('')
  });
  
  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateLift
};