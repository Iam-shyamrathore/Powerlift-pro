const express = require('express');
const router = express.Router();
const Lift = require('../models/Lift');

/**
 * @route   GET /api/rankings
 * @desc    Get rankings, filterable by liftType and weightClass
 * @access  Public
 */
router.get('/', async (req, res) => {
    try {
        const { liftType = 'total', weightClass } = req.query;

        let rankings;

        if (liftType === 'total') {
            rankings = await getTotalRankings(weightClass);
        } else {
            rankings = await getSingleLiftRankings(liftType, weightClass);
        }

        res.status(200).json({
            rankings,
            filters: { liftType, weightClass: weightClass || 'all' }
        });
    } catch (error) {
        console.error('Error fetching rankings:', error);
        res.status(500).json({ error: 'Server error fetching rankings' });
    }
});

/**
 * Calculates rankings based on a user's total (best squat + bench + deadlift).
 */
const getTotalRankings = async (weightClass) => {
    const matchStage = {};
    // This is the line we're changing. We are no longer filtering by status.
    // matchStage.status = 'verified'; 
    if (weightClass && weightClass !== 'all') {
        matchStage.weightClass = weightClass;
    }

    const aggregationPipeline = [
        { $match: matchStage },
        { $sort: { weight: -1 } },
        {
            $group: {
                _id: { user: "$user", liftType: "$liftType" },
                bestLift: { $first: "$weight" }
            }
        },
        {
            $group: {
                _id: "$_id.user",
                lifts: { $push: { k: "$_id.liftType", v: "$bestLift" } }
            }
        },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: '$user' },
        {
            $project: {
                user: { _id: 1, username: 1, weightClass: 1 },
                lifts: { $arrayToObject: "$lifts" }
            }
        },
        {
            $project: {
                user: 1,
                squat: { $ifNull: ["$lifts.squat", 0] },
                bench: { $ifNull: ["$lifts.bench", 0] },
                deadlift: { $ifNull: ["$lifts.deadlift", 0] },
                total: {
                    $add: [
                        { $ifNull: ["$lifts.squat", 0] },
                        { $ifNull: ["$lifts.bench", 0] },
                        { $ifNull: ["$lifts.deadlift", 0] }
                    ]
                }
            }
        },
        { $sort: { total: -1 } },
        { $limit: 100 },
        { 
            $addFields: {
                bestLift: "$total"
            }
        },
        {
            $group: {
                _id: null,
                items: { $push: "$$ROOT" }
            }
        },
        {
            $unwind: {
                path: "$items",
                includeArrayIndex: "rank"
            }
        },
        {
            $replaceRoot: {
                newRoot: {
                    $mergeObjects: [
                        "$items",
                        { rank: { $add: ["$rank", 1] } }
                    ]
                }
            }
        }
    ];

    return await Lift.aggregate(aggregationPipeline);
};


/**
 * Calculates rankings for a single lift type (squat, bench, or deadlift).
 */
const getSingleLiftRankings = async (liftType, weightClass) => {
    const matchStage = { liftType };
    // This is the line we're changing. We are no longer filtering by status.
    // matchStage.status = 'verified'; 
    if (weightClass && weightClass !== 'all') {
        matchStage.weightClass = weightClass;
    }
     const aggregationPipeline = [
        { $match: matchStage },
        { $sort: { weight: -1 } },
        {
            $group: {
                _id: "$user",
                bestLiftDoc: { $first: "$$ROOT" }
            }
        },
        { $replaceRoot: { newRoot: "$bestLiftDoc" } },
        { $sort: { weight: -1 } },
        { $limit: 100 },
        {
             $lookup: {
                from: 'users',
                localField: 'user',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: '$user' },
        {
            $project: {
                user: { _id: 1, username: 1, weightClass: 1 },
                bestLift: "$weight",
                squat: { $cond: [{ $eq: ["$liftType", "squat"] }, "$weight", 0] },
                bench: { $cond: [{ $eq: ["$liftType", "bench"] }, "$weight", 0] },
                deadlift: { $cond: [{ $eq: ["$liftType", "deadlift"] }, "$weight", 0] },
                total: "$weight"
            }
        },
        {
            $group: {
                _id: null,
                items: { $push: "$$ROOT" }
            }
        },
        {
            $unwind: {
                path: "$items",
                includeArrayIndex: "rank"
            }
        },
        {
            $replaceRoot: {
                newRoot: {
                    $mergeObjects: [
                        "$items",
                        { rank: { $add: ["$rank", 1] } }
                    ]
                }
            }
        }
    ];

    return await Lift.aggregate(aggregationPipeline);
};

module.exports = router;

