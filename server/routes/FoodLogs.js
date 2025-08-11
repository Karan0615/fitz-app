// server/routes/FoodLogs.js

const express = require('express');
const router = express.Router();
const Food = require('../models/Food');
const FoodLog = require('./models/FoodLog');
const auth = require('../middleware/auth');

// ... (your POST / route remains unchanged) ...

// @route   GET /api/foodlogs/:date?
// @desc    Get food logs for a specific user, optionally by date
// @access  Private
// ORIGINAL: router.get('/:date?', auth, async (req, res) => {
// CHANGE TO:
router.get('/:date?', auth, async (req, res) => { // Keep this exact syntax, ensure no hidden chars
    const userId = req.user.id;
    const targetDate = req.params.date; // Date in YYYY-MM-DD format (e.g., 2025-06-01)

    try {
        let query = { userId };

        if (targetDate) {
            // Validate targetDate format (optional but recommended)
            if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
                return res.status(400).json({ msg: 'Invalid date format. Expected YYYY-MM-DD.' });
            }

            const startOfDay = new Date(targetDate);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(targetDate);
            endOfDay.setHours(23, 59, 59, 999);

            query.loggedAt = {
                $gte: startOfDay,
                $lte: endOfDay
            };
        }

        const foodLogs = await FoodLog.find(query)
                                    .populate('foodId', 'name calories_per_100g measures')
                                    .sort({ loggedAt: -1 });

        res.json(foodLogs);
    } catch (error) {
        console.error('Error fetching food logs:', error);
        res.status(500).json({ message: 'Server error fetching food logs.' });
    }
});


// ... (your DELETE /:id route remains unchanged) ...

module.exports = router;