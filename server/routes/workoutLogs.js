// server/routes/workoutLogs.js

const express = require('express');
const router = express.Router();

// CORRECTED PATHS: Go up one level (..) from 'routes' to 'server',
// then down into 'models' or 'middleware'
const WorkoutLog = require('../models/WorkoutLog');
const auth = require('../middleware/auth');

// @route   POST /api/workoutlogs
// @desc    Log a workout for a user
// @access  Private
router.post('/', auth, async (req, res) => {
    const { date, done, parts } = req.body;
    const userId = req.user.id; // User ID from the auth middleware

    try {
        // Check if a log for this user and date already exists
        let workoutLog = await WorkoutLog.findOne({ userId, date });

        if (workoutLog) {
            // If log exists, update it
            workoutLog.done = done;
            workoutLog.parts = parts;
            workoutLog.loggedAt = Date.now(); // Update timestamp
        } else {
            // If no log exists, create a new one
            workoutLog = new WorkoutLog({
                userId,
                date,
                done,
                parts,
            });
        }

        await workoutLog.save();
        res.status(200).json({ message: 'Workout log saved successfully!', workoutLog });

    } catch (error) {
        console.error('Error saving workout log:', error);
        res.status(500).json({ message: 'Server error saving workout log.' });
    }
});

// @route   GET /api/workoutlogs
// @desc    Get all workout logs for the authenticated user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const workoutLogs = await WorkoutLog.find({ userId: req.user.id }).sort({ date: -1 });
        res.json(workoutLogs);
    } catch (error) {
        console.error('Error fetching workout logs:', error);
        res.status(500).json({ message: 'Server error fetching workout logs.' });
    }
});

module.exports = router;