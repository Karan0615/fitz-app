// server/routes/exercises.js

const express = require('express');
const router = express.Router();
const fetch = require('node-fetch'); // For making HTTP requests to external APIs
const auth = require('../middleware/auth'); // Import authentication middleware

// Ensure your .env variables are loaded by server.js
const RAPIDAPI_EXERCISE_HOST = process.env.RAPIDAPI_EXERCISE_HOST;
const RAPIDAPI_EXERCISE_KEY = process.env.RAPIDAPI_EXERCISE_KEY;

console.log('Backend using RAPIDAPI_EXERCISE_HOST:', RAPIDAPI_EXERCISE_HOST);
console.log('Backend using RAPIDAPI_EXERCISE_KEY:', RAPIDAPI_EXERCISE_KEY);
// Base URL for the RapidAPI Exercise DB - CONFIRMED FROM YOUR SCREENSHOT
const BASE_RAPIDAPI_URL = 'https://exercisedb.p.rapidapi.com/exercises';

// @route   GET /api/exercises
// @desc    Fetches exercises from RapidAPI via backend proxy.
//          Supports filtering by bodyPart, target, equipment, or name.
// @access  Private (user must be authenticated)
router.get('/', auth, async (req, res) => {
    // Extract query parameters from the frontend request
    const { bodyPart, target, equipment, name, limit = 10, offset = 0 } = req.query;

    let apiUrl = BASE_RAPIDAPI_URL;
    const queryParams = new URLSearchParams();

    // Dynamically build the RapidAPI URL based on query parameters from your frontend
    if (bodyPart && bodyPart !== 'all') { // Added 'all' check for frontend dropdown
        apiUrl = `${BASE_RAPIDAPI_URL}/bodyPart/${bodyPart}`;
    } else if (target && target !== 'all') {
        apiUrl = `${BASE_RAPIDAPI_URL}/target/${target}`;
    } else if (equipment && equipment !== 'all') {
        apiUrl = `${BASE_RAPIDAPI_URL}/equipment/${equipment}`;
    } else if (name) { // Search by name endpoint
        apiUrl = `${BASE_RAPIDAPI_URL}/name/${name}`;
    }
    // If no specific filter (bodyPart, target, equipment, name) is provided,
    // it defaults to fetching from BASE_RAPIDAPI_URL ('/exercises')
    // which should return a general list or require pagination.

    // Add pagination or general search parameters if the API supports it
    // Check your RapidAPI documentation for valid query parameters like 'limit' and 'offset'.
    // If your specific API doesn't use these for the main /exercises endpoint, remove them.
    queryParams.append('limit', limit);
    queryParams.append('offset', offset);

    // Append query parameters to the URL
    if (queryParams.toString()) {
        apiUrl = `${apiUrl}?${queryParams.toString()}`;
    }

    console.log(`Proxying request to RapidAPI: ${apiUrl}`); // Log the actual API URL being called

    try {
        const rapidApiRes = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'X-RapidAPI-Host': RAPIDAPI_EXERCISE_HOST,
                'X-RapidAPI-Key': RAPIDAPI_EXERCISE_KEY,
            },
        });

        if (!rapidApiRes.ok) {
            const errorText = await rapidApiRes.text(); // Get error text from RapidAPI
            console.error(`Error from RapidAPI: ${rapidApiRes.status} - ${errorText}`);
            return res.status(rapidApiRes.status).json({ message: `Error fetching exercises from external API: ${errorText}` });
        }

        const data = await rapidApiRes.json();
        res.json(data); // Send RapidAPI's response directly to the frontend

    } catch (error) {
        console.error('Error in /api/exercises route:', error);
        res.status(500).json({ message: 'Server error fetching exercise data.' });
    }
});

// @route   GET /api/exercises/bodyPartsList
// @desc    Fetches list of available body parts from RapidAPI
// @access  Private
// CONFIRMED ENDPOINT FROM SCREENSHOT
router.get('/bodyPartsList', auth, async (req, res) => { // Changed to bodyPartsList
    const apiUrl = `${BASE_RAPIDAPI_URL}/bodyPartList`; // CONFIRMED FROM SCREENSHOT

    console.log(`Proxying request to RapidAPI: ${apiUrl}`);

    try {
        const rapidApiRes = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'X-RapidAPI-Host': RAPIDAPI_EXERCISE_HOST,
                'X-RapidAPI-Key': RAPIDAPI_EXERCISE_KEY,
            },
        });

        if (!rapidApiRes.ok) {
            const errorText = await rapidApiRes.text();
            console.error(`Error from RapidAPI (bodyPartList): ${rapidApiRes.status} - ${errorText}`);
            return res.status(rapidApiRes.status).json({ message: `Error fetching body parts from external API: ${errorText}` });
        }

        const data = await rapidApiRes.json();
        res.json(data); // Should be an array of body parts (e.g., ["back", "cardio", "chest", ...])

    } catch (error) {
        console.error('Error in /api/exercises/bodyPartsList route:', error);
        res.status(500).json({ message: 'Server error fetching body parts data.' });
    }
});

// @route   GET /api/exercises/equipmentList
// @desc    Fetches list of available equipment from RapidAPI
// @access  Private
// Adding this based on your screenshot showing /equipmentList
router.get('/equipmentList', auth, async (req, res) => {
    const apiUrl = `${BASE_RAPIDAPI_URL}/equipmentList`; // CONFIRMED FROM SCREENSHOT

    console.log(`Proxying request to RapidAPI: ${apiUrl}`);

    try {
        const rapidApiRes = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'X-RapidAPI-Host': RAPIDAPI_EXERCISE_HOST,
                'X-RapidAPI-Key': RAPIDAPI_EXERCISE_KEY,
            },
        });

        if (!rapidApiRes.ok) {
            const errorText = await rapidApiRes.text();
            console.error(`Error from RapidAPI (equipmentList): ${rapidApiRes.status} - ${errorText}`);
            return res.status(rapidApiRes.status).json({ message: `Error fetching equipment from external API: ${errorText}` });
        }

        const data = await rapidApiRes.json();
        res.json(data); // Should be an array of equipment (e.g., ["barbell", "body weight", ...])

    } catch (error) {
        console.error('Error in /api/exercises/equipmentList route:', error);
        res.status(500).json({ message: 'Server error fetching equipment data.' });
    }
});

// @route   GET /api/exercises/targetList
// @desc    Fetches list of available target muscles from RapidAPI
// @access  Private
// Adding this based on your screenshot showing /targetList
router.get('/targetList', auth, async (req, res) => {
    const apiUrl = `${BASE_RAPIDAPI_URL}/targetList`; // CONFIRMED FROM SCREENSHOT

    console.log(`Proxying request to RapidAPI: ${apiUrl}`);

    try {
        const rapidApiRes = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'X-RapidAPI-Host': RAPIDAPI_EXERCISE_HOST,
                'X-RapidAPI-Key': RAPIDAPI_EXERCISE_KEY,
            },
        });

        if (!rapidApiRes.ok) {
            const errorText = await rapidApiRes.text();
            console.error(`Error from RapidAPI (targetList): ${rapidApiRes.status} - ${errorText}`);
            return res.status(rapidApiRes.status).json({ message: `Error fetching target muscles from external API: ${errorText}` });
        }

        const data = await rapidApiRes.json();
        res.json(data); // Should be an array of target muscles (e.g., ["abductors", "abs", ...])

    } catch (error) {
        console.error('Error in /api/exercises/targetList route:', error);
        res.status(500).json({ message: 'Server error fetching target muscles data.' });
    }
});


module.exports = router;