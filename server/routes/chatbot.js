// server/routes/chatbot.js

const express = require('express');
const router = express.Router();
const { OpenAI } = require('openai'); // Import the OpenAI library
const auth = require('../middleware/auth'); // Import authentication middleware

// --- Import Mongoose Models to access user data ---
const User = require('../models/User');
// const FoodLog = require('../models/FoodLog');
const WorkoutLog = require('../models/WorkoutLog');
const Food = require('../models/Food'); // Might be needed for food details

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Access API key from environment variables
});

// Helper function to format date to YYYY-MM-DD
const formatDateToYYYYMMDD = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};


// @route   POST /api/chatbot/message
// @desc    Send a message to the AI chatbot and get a response
// @access  Private (requires authentication)
router.post('/message', auth, async (req, res) => {
    const { message, chatHistory } = req.body; // 'message' is the user's current input, 'chatHistory' is previous conversation
    const userId = req.user.id; // Get user ID from authenticated user

    try {
        // 1. Fetch relevant user data from MongoDB
        const user = await User.findById(userId).select('profile'); // Get user profile
        let userDataContext = "User Profile:\n";

        if (user && user.profile) {
            userDataContext += `Name: ${user.name || 'N/A'}\n`; // Assuming name is on the root User object
            for (const [key, value] of Object.entries(user.profile)) {
                userDataContext += `${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}\n`;
            }
            // Add calculated BMI for context
            if (user.profile.height && user.profile.weight) {
                const heightMeters = user.profile.height / 100;
                const bmi = (user.profile.weight / (heightMeters * heightMeters)).toFixed(1);
                userDataContext += `Calculated BMI: ${bmi}\n`;
            }
        } else {
            userDataContext += "No complete profile available. Encourage user to set up their profile.\n";
        }

        // Fetch recent Food Logs (e.g., last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentFoodLogs = await FoodLog.find({
            userId,
            loggedAt: { $gte: sevenDaysAgo }
        }).sort({ loggedAt: -1 }).limit(10); // Limit to 10 most recent logs

        if (recentFoodLogs.length > 0) {
            userDataContext += "\nRecent Food Intake (last 7 days, up to 10 entries):\n";
            recentFoodLogs.forEach(log => {
                userDataContext += `- ${formatDateToYYYYMMDD(log.loggedAt)}: ${log.quantity} ${log.unit_name} of ${log.food_name} (${log.calculatedCalories.toFixed(1)} kcal)\n`;
            });
        } else {
            userDataContext += "\nNo recent food logs found. Encourage user to log their food.\n";
        }

        // Fetch recent Workout Logs (e.g., last 7 days)
        const recentWorkoutLogs = await WorkoutLog.find({
            userId,
            loggedAt: { $gte: sevenDaysAgo }
        }).sort({ loggedAt: -1 }).limit(5); // Limit to 5 most recent workouts

        if (recentWorkoutLogs.length > 0) {
            userDataContext += "\nRecent Workout Activity (last 7 days, up to 5 entries):\n";
            recentWorkoutLogs.forEach(log => {
                userDataContext += `- ${formatDateToYYYYMMDD(log.date)}: ${log.done ? 'Completed' : 'Not Completed'}. Muscle Groups: ${log.parts.join(', ') || 'N/A'}\n`;
            });
        } else {
            userDataContext += "\nNo recent workout logs found. Encourage user to log their workouts.\n";
        }


        // 2. Prepare Messages for OpenAI
        // System message sets the persona and provides context
        const systemMessage = {
            role: "system",
            content: `You are a highly knowledgeable and supportive AI fitness and nutrition coach.
                      Your goal is to provide personalized, encouraging, and actionable advice to the user based on their data.
                      Always prioritize the user's well-being and health.
                      Do not give medical advice. Advise to consult a professional for serious concerns.
                      
                      Here is the user's current data context:
                      ${userDataContext}
                      
                      Use this data to tailor your responses. If data is missing, acknowledge it and suggest the user log it.
                      Keep responses concise but informative.
                      `
        };

        // Combine system message with previous chat history and the current user message
        const messages = [systemMessage, ...chatHistory, { role: "user", content: message }];

        // 3. Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo", // Or "gpt-4" if you have access and want higher quality
            messages: messages,
            temperature: 0.7, // Creativity level (0-1)
            max_tokens: 250, // Max length of the response
        });

        const aiResponse = completion.choices[0].message.content;

        // 4. Send AI response back to frontend
        res.json({ reply: aiResponse });

    } catch (error) {
        console.error("Error communicating with OpenAI:", error);
        // More descriptive error handling for frontend
        if (error.response) {
            console.error(error.response.status, error.response.data);
            res.status(error.response.status).json({ message: `OpenAI API error: ${error.response.data.error.message}` });
        } else {
            res.status(500).json({ message: "Internal server error: Failed to get response from AI." });
        }
    }
});

module.exports = router;