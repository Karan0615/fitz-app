// server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Load environment variables from .env file

// --- Import your Mongoose Models ---
// These paths are relative to server.js
const Food = require('./models/Food');           // <<< UNCOMMENTED - Needed for /api/foods route
// const FoodLog = require('./models/FoodLog');   // Commented out as requested
const WorkoutLog = require('./models/WorkoutLog'); // Existing WorkoutLog model
const User = require('./models/User');           // Existing User model

// --- Import your routes ---
// These paths are relative to server.js
const authRoutes = require('./routes/Auth');
// const foodLogsRoutes = require('./routes/FoodLogs'); // Commented out as requested
const workoutLogsRoutes = require('./routes/workoutLogs');
const chatbotRoutes = require('./routes/chatbot');       // Existing Chatbot routes
const exercisesRoutes = require('./routes/exercises');   // <<< NEW: Import exercises routes

const app = express();

// --- Middleware ---
app.use(cors()); // Enables Cross-Origin Resource Sharing
app.use(express.json()); // Parses incoming JSON requests

// --- Mount Routes ---
app.use('/api/auth', authRoutes);
// app.use('/api/foodlogs', foodLogsRoutes);     // Commented out as requested
app.use('/api/workoutlogs', workoutLogsRoutes);
app.use('/api/chatbot', chatbotRoutes);         // Mount chatbot routes
app.use('/api/exercises', exercisesRoutes);     // <<< NEW: Mount exercises routes

// --- API endpoint for searching food items (existing) ---
// This route is directly in server.js because it's a simple GET request
// for food data, not tied to user-specific logs.
// It relies on the 'Food' model, which must be uncommented.
app.get('/api/foods', async (req, res) => {
    try {
        const searchTerm = req.query.q;
        // Require at least 2 characters for search to avoid returning too many results
        if (!searchTerm || searchTerm.length < 2) {
            return res.json([]);
        }

        // Search for food items by name (case-insensitive, partial match)
        // Limit results to avoid overwhelming the client with too many options
        const foods = await Food.find({
            name: { $regex: searchTerm, $options: 'i' } // 'i' for case-insensitive
        }).limit(20);

        res.json(foods); // Send the found food items back to the client
    } catch (error) {
        console.error('Error fetching foods:', error);
        res.status(500).json({ message: 'Server error fetching food items.' });
    }
});

// --- MongoDB Connection (existing) ---
// The connection string is loaded from your .env file
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    // It's good practice to exit the process if the database connection fails
    process.exit(1);
  });