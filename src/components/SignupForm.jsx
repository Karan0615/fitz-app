import React, { useState } from "react";
import "./SignupForm.css";
import { useNavigate } from "react-router-dom";

const SignupForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Signup failed");
        return;
      }

      alert("Signup successful! Please log in.");
      navigate("/login");
    } catch (err) {
      console.error("Signup error:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        {/* Close button top-right */}
        <button
          onClick={() => navigate("/")}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            fontSize: "24px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#999",
          }}
        >
          ×
        </button>

        <div className="logo">
          <div className="logo-icon"></div>
          <span className="logo-text">FITZ</span>
        </div>

        <div className="form-header">
          <h1>Sign up</h1>
          <button className="login-link" onClick={() => navigate("/login")}>
            Log in
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@domain.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
            />
            <div className="password-hint">
              Password should be at least 8 characters long.
            </div>
          </div>

          <button type="submit" className="signup-submit-btn">
            Create account
          </button>

          <div className="separator">
            <span>or</span>
          </div>

          <div className="social-logins">
            <button type="button" className="social-btn google-btn">
              <span className="icon">G</span>
              <span>Sign up with Google</span>
            </button>

            <button type="button" className="social-btn apple-btn">
              <span className="icon">&#xf8ff;</span>
              <span>Sign up with Apple</span>
            </button>
          </div>

          <div className="terms">
            By signing up you acknowledge that you have read and understood and
            agree to FITZ's <a href="#">Terms of Service</a>, Content Rules,
            and <a href="#">Privacy Policy</a>.
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupForm;
