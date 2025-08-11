import React, { useState } from "react";
import "./LoginForm.css";
import { useNavigate } from "react-router-dom";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }

      // Save JWT token
      localStorage.setItem("token", data.token);

      // Redirect based on profile status
      if (!data.user.profile) {
        navigate("/profile-setup");
      } else {
        navigate("/dashboard");
      }

    } catch (err) {
      console.error("Login error:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Close Button */}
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
          <h1>Log in</h1>
          <button className="signup-btn" onClick={() => navigate("/signup")}>
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit}>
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
            <div className="password-container">
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" className="forgot-password">
                Forgot password?
              </button>
            </div>
          </div>

          <button type="submit" className="login-btn">
            Log in
          </button>

          <div className="separator">
            <span>or</span>
          </div>

          <div className="terms">
            By logging in you acknowledge that you have read and understood and
            agree to FITZ's <a href="#">Terms of Service</a>, Content Rules,
            and <a href="#">Privacy Policy</a>.
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
