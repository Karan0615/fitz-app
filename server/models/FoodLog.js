// server/models/FoodLog.js

const mongoose = require('mongoose');

const foodLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // References the 'User' model
        required: true
    },
    foodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Food', // References the 'Food' model
        required: true
    },
    food_name: { // Store the name directly for easier display later
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    unit_name: { // The specific measure used (e.g., 'bowl', 'piece')
        type: String,
        required: true
    },
    calculatedCalories: { // The total calories calculated for this log entry
        type: Number,
        required: true
    },
    loggedAt: { // Date and time when the food was logged
        type: Date,
        default: Date.now
    }
}, { timestamps: true }); // Adds createdAt and updatedAt

const FoodLog = mongoose.model('FoodLog', foodLogSchema);

module.exports = FoodLog;