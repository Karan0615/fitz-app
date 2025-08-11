// server/models/WorkoutLog.js

const mongoose = require('mongoose');

const workoutLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // References the User model
        required: true
    },
    date: { // The date of the workout (YYYY-MM-DD)
        type: String,
        required: true
    },
    done: { // Boolean indicating if workout was done
        type: Boolean,
        default: false
    },
    parts: { // Array of body parts worked out
        type: [String], // Array of strings
        default: []
    },
    loggedAt: { // Timestamp of when this log was created
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const WorkoutLog = mongoose.model('WorkoutLog', workoutLogSchema);

module.exports = WorkoutLog;