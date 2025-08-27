const express = require('express');
const { Lift, User } = require('../models');
const { Op } = require('sequelize');
const router = express.Router();

// Get rankings
router.get('/', async (req, res, next) => {
  try {
    const { 
      liftType = 'total',
      weightCategory,
      verified = 'true',
      limit = 50,
      offset = 0 
    } = req.query;
    
    let whereClause = {};
    
    if (weightCategory) {
      whereClause.weightCategory = weightCategory;
    }
    
    if (verified === 'true') {
      whereClause.verified = true;
    }
    
    let rankings;
    
    if (liftType === 'total') {
      // Calculate total for each user
      rankings = await User.findAll({
        attributes: [
          'id', 'username', 'firstName', 'lastName', 'weightCategory', 'bodyWeight'
        ],
        include: [
          {
            model: Lift,
            as: 'lifts',
            where: whereClause,
            attributes: ['liftType', 'weight'],
            required: true
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
      
      // Process total calculations
      rankings = rankings.map(user => {
        const lifts = user.lifts;
        const squat = lifts.find(l => l.liftType === 'squat')?.weight || 0;
        const bench = lifts.find(l => l.liftType === 'bench')?.weight || 0;
        const deadlift = lifts.find(l => l.liftType === 'deadlift')?.weight || 0;
        const total = parseFloat(squat) + parseFloat(bench) + parseFloat(deadlift);
        
        return {
          ...user.toJSON(),
          total,
          squat,
          bench,
          deadlift
        };
      }).filter(user => user.total > 0)
        .sort((a, b) => b.total - a.total);
        
    } else {
      // Single lift rankings
      whereClause.liftType = liftType;
      
      const lifts = await Lift.findAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username', 'firstName', 'lastName']
          }
        ],
        order: [['weight', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
      
      rankings = lifts.map(lift => ({
        ...lift.toJSON(),
        user: lift.user
      }));
    }
    
    // Add rankings
    rankings = rankings.map((item, index) => ({
      ...item,
      rank: index + 1
    }));
    
    res.json({
      rankings,
      total: rankings.length,
      liftType,
      weightCategory: weightCategory || 'all'
    });
  } catch (error) {
    next(error);
  }
});

// Get leaderboard summary
router.get('/leaderboard', async (req, res, next) => {
  try {
    const categories = ['59', '66', '74', '83', '93', '105', '120', '120+'];
    const liftTypes = ['squat', 'bench', 'deadlift', 'total'];
    
    const leaderboard = {};
    
    for (const category of categories) {
      leaderboard[category] = {};
      
      for (const type of liftTypes) {
        if (type === 'total') {
          // Get best total for category
          const users = await User.findAll({
            where: { weightCategory: category },
            include: [
              {
                model: Lift,
                as: 'lifts',
                where: { verified: true },
                attributes: ['liftType', 'weight']
              }
            ]
          });
          
          const totals = users.map(user => {
            const lifts = user.lifts;
            const squat = lifts.find(l => l.liftType === 'squat')?.weight || 0;
            const bench = lifts.find(l => l.liftType === 'bench')?.weight || 0;
            const deadlift = lifts.find(l => l.liftType === 'deadlift')?.weight || 0;
            const total = parseFloat(squat) + parseFloat(bench) + parseFloat(deadlift);
            
            return { user, total };
          }).filter(item => item.total > 0)
            .sort((a, b) => b.total - a.total);
          
          leaderboard[category][type] = totals[0] || null;
        } else {
          const topLift = await Lift.findOne({
            where: { 
              liftType: type, 
              weightCategory: category,
              verified: true 
            },
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['username', 'firstName', 'lastName']
              }
            ],
            order: [['weight', 'DESC']]
          });
          
          leaderboard[category][type] = topLift;
        }
      }
    }
    
    res.json(leaderboard);
  } catch (error) {
    next(error);
  }
});

module.exports = router;    