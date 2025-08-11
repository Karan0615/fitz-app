import React from 'react';
import './Hero.css';

function Hero() {
  return (
    <div className="hero">
      <div className="hero-text">
        <p className="subtitle">Fitness tracking app</p>
        <h1>GET FIT WITH FITZ</h1>
        <p>Track your fitness now wiht morden technology and ai integration</p>
        <button className="hero-button">GET STARTED NOW</button>
      </div>
      <div className="hero-image">
        <img src="/FIT.png" alt="fit pic" />
      </div>
    </div>
  );
}

export default Hero;
