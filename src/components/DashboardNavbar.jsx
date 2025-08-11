// src/components/DashboardNavbar.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './DashboardNavbar.css'; // We will create this CSS file

const DashboardNavbar = ({ user, toggleSidebar }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token'); // Clear token
        navigate('/'); // Redirect to home page
    };

    return (
        <nav className="dashboard-navbar">
            <div className="navbar-left">
                <button className="menu-button" onClick={toggleSidebar}>
                    {/* Hamburger icon (three dashes) */}
                    <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                    </svg>
                </button>
                <span className="brand">FITZ</span>
            </div>
            <div className="navbar-right">
                {user && <span className="user-name">Welcome, {user.name}</span>}
                <button className="logout-button" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default DashboardNavbar;