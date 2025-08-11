// Navbar.jsx
import React from 'react';
import './Navbar.css';
import { useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src="/logo192.png" alt="Logo" className="logo" />
        <span className="brand">FITZ</span>
      </div>
      <div className="navbar-right">
        <button className="auth-button" onClick={() => navigate('/login')}>
          Log in
        </button>
        <button className="auth-button" onClick={() => navigate('/signup')}>
          Sign up
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
