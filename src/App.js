// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

// Import existing components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import LoginForm from './components/LoginForm';
import SignupForm from './components/SignupForm';
import UserProfileForm from './components/UserProfileForm';
import Dashboard from './components/Dashboard';
import FoodLog from './components/FoodLog';
import Exercises from './components/Exercises';
// NEW: Import the Chatbot component
import Chatbot from './components/Chatbot';

function App() {
  return (
    <Router>
      {/*
        The Chatbot component is placed outside the <Routes> component.
        This ensures it's always rendered on the page, regardless of the current route,
        allowing it to "float" as intended.
      */}
      <Chatbot /> {/* <<< NEW: Placed Chatbot here */}

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <main>
                <Hero />
              </main>
            </>
          }
        />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/signup" element={<SignupForm />} />
        <Route path="/profile-setup" element={<UserProfileForm />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/food-log" element={<FoodLog />} /> {/* Ensure this path matches the sidebar link */}
        <Route path="/exercises" element={<Exercises />} />
        {/* Add more routes as needed */}
      </Routes>
    </Router>
  );
}

export default App;