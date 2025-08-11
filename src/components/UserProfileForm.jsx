import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./UserProfileForm.css";

const UserProfileForm = () => {
  const [formData, setFormData] = useState({
    gender: "",
    age: "",
    weight: "",
    height: "",
    goal: "",
    workoutFrequency: "",
    workoutIntensity: "",
    diet: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/auth/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      alert("Profile saved!");
      navigate("/dashboard");
    } else {
      const data = await res.json();
      alert(data.message || "Error saving profile.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="profile-form">
      <h2>Complete Your Profile</h2>

      <label>Gender</label>
      <select name="gender" value={formData.gender} onChange={handleChange} required>
        <option value="">Select</option>
        <option>Male</option>
        <option>Female</option>
        <option>Other</option>
      </select>

      <label>Age</label>
      <select name="age" value={formData.age} onChange={handleChange} required>
        <option value="">Select</option>
        {Array.from({ length: 90 }, (_, i) => i + 10).map((age) => (
          <option key={age}>{age}</option>
        ))}
      </select>

      <label>Weight (kg)</label>
      <select name="weight" value={formData.weight} onChange={handleChange} required>
        <option value="">Select</option>
        {Array.from({ length: 170 }, (_, i) => i + 30).map((w) => (
          <option key={w}>{w}</option>
        ))}
      </select>

      <label>Height (cm)</label>
      <select name="height" value={formData.height} onChange={handleChange} required>
        <option value="">Select</option>
        {Array.from({ length: 150 }, (_, i) => i + 100).map((h) => (
          <option key={h}>{h}</option>
        ))}
      </select>

      <label>Goal</label>
      <select name="goal" value={formData.goal} onChange={handleChange} required>
        <option value="">Select</option>
        <option>Gain Muscle</option>
        <option>Body Recomposition</option>
        <option>Weight Loss</option>
        <option>Improve Endurance</option>
        <option>General Fitness</option>
      </select>

      <label>Workout Frequency</label>
      <select
        name="workoutFrequency"
        value={formData.workoutFrequency}
        onChange={handleChange}
        required
      >
        <option value="">Select</option>
        <option>Beginner (0-1x/week)</option>
        <option>Basic (2-3x/week)</option>
        <option>Intermediate (4-5x/week)</option>
        <option>Advanced (6-7x/week)</option>
      </select>

      <label>Workout Intensity</label>
      <select
        name="workoutIntensity"
        value={formData.workoutIntensity}
        onChange={handleChange}
        required
      >
        <option value="">Select</option>
        <option>Beginner</option>
        <option>Basic (30 mins)</option>
        <option>Intermediate (1 hour)</option>
        <option>Advanced (1.5 - 2 hours)</option>
      </select>

      <label>Diet Preference</label>
      <select name="diet" value={formData.diet} onChange={handleChange} required>
        <option value="">Select</option>
        <option>Veg</option>
        <option>Non-Veg</option>
        <option>Vegan</option>
      </select>

      <button type="submit">Save Profile</button>
    </form>
  );
};

export default UserProfileForm;
