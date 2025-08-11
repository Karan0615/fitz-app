// server/middleware/auth.js

const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Get token from header
    const token = req.header('x-auth-token'); // Primary header (used by your frontend, e.g., in LoginForm.jsx)

    // Check if no token
    if (!token) {
        // Fallback: Check 'Authorization' header (used by fetch calls in Dashboard.jsx, FoodLog.jsx)
        const authHeader = req.header('Authorization');
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const bearerToken = authHeader.split(' ')[1];
            if (bearerToken) {
                try {
                    const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET);
                    // --- THIS IS THE CRUCIAL LINE ---
                    // The JWT payload from your login route is { userId: user._id }
                    // So, you need to set req.user to an object with an 'id' property.
                    req.user = { id: decoded.userId }; // Set req.user to { id: '...' }
                    return next();
                } catch (err) {
                    return res.status(401).json({ msg: 'Token is not valid' });
                }
            }
        }
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // If token found in 'x-auth-token' header
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // --- THIS IS THE CRUCIAL LINE ---
        req.user = { id: decoded.userId }; // Set req.user to { id: '...' }
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};