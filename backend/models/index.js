const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DATABASE_URL || process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Import models
const User = require('./User')(sequelize, Sequelize.DataTypes);
const Lift = require('./Lift')(sequelize, Sequelize.DataTypes);
const Video = require('./Video')(sequelize, Sequelize.DataTypes);

// Define associations
User.hasMany(Lift, { foreignKey: 'userId', as: 'lifts' });
Lift.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Lift.hasOne(Video, { foreignKey: 'liftId', as: 'video' });
Video.belongsTo(Lift, { foreignKey: 'liftId', as: 'lift' });

module.exports = {
  sequelize,
  User,
  Lift,
  Video
};
