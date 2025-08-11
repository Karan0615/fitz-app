// src/components/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import DashboardNavbar from './DashboardNavbar';

const bodyPartsOptions = [
  'Chest', 'Arms', 'Back', 'Legs', 'Shoulders', 'Abs', 'Cardio', 'Flexibility'
];

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [bmi, setBmi] = useState(null);
  const [bmiVerdict, setBmiVerdict] = useState('');
  const [calendarData, setCalendarData] = useState({}); // Stores workout logs for calendar
  const [currentDate, setCurrentDate] = useState(new Date());
  const [logModal, setLogModal] = useState(null);
  const [workoutDone, setWorkoutDone] = useState(false);
  const [selectedParts, setSelectedParts] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // --- NEW STATES FOR FOOD LOG DISPLAY ---
  const [dailyFoodLogs, setDailyFoodLogs] = useState([]);
  const [dailyTotalCalories, setDailyTotalCalories] = useState(0);
  const [selectedDateForFoodLog, setSelectedDateForFoodLog] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD format

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');

    const fetchUser = async () => {
      try { // Added try-catch for robustness
        const res = await fetch('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) {
            localStorage.removeItem('token'); // Clear invalid token
            return navigate('/login');
        }
        setUser(data.user);
        if (data.user.profile) { // Ensure profile exists before calculating BMI
            calculateBMI(data.user.profile);
        } else {
            setBmi(null);
            setBmiVerdict('Please complete your profile to see BMI.');
        }
      } catch (error) {
          console.error('Failed to fetch user:', error);
          localStorage.removeItem('token');
          navigate('/login');
      }
    };

    const fetchWorkoutLogs = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/workoutlogs', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const data = await res.json();
        if (res.ok) {
          const transformedData = data.reduce((acc, log) => {
              acc[log.date] = { done: log.done, parts: log.parts };
              return acc;
          }, {});
          setCalendarData(transformedData);
        } else {
            console.error('Failed to fetch workout logs:', data.message || await res.text());
        }
      } catch (error) {
          console.error('Error fetching workout logs:', error);
      }
    };

    // --- NEW: Fetch Daily Food Logs ---
    const fetchDailyFoodLogs = async () => {
        if (!localStorage.getItem('token') || !selectedDateForFoodLog) return;
        try {
            const res = await fetch(`http://localhost:5000/api/foodlogs/${selectedDateForFoodLog}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            const data = await res.json();
            if (res.ok) {
                setDailyFoodLogs(data);
                const totalCals = data.reduce((sum, log) => sum + log.calculatedCalories, 0);
                setDailyTotalCalories(totalCals);
            } else {
                console.error('Failed to fetch daily food logs:', data.message || await res.text());
                setDailyFoodLogs([]);
                setDailyTotalCalories(0);
            }
        } catch (error) {
            console.error('Error fetching daily food logs:', error);
            setDailyFoodLogs([]);
            setDailyTotalCalories(0);
        }
    };


    fetchUser();
    fetchWorkoutLogs();
    fetchDailyFoodLogs(); // Call the new fetch function
  }, [navigate, selectedDateForFoodLog]); // Add selectedDateForFoodLog as a dependency

  const calculateBMI = (profile) => {
    const { height, weight } = profile;
    if (!height || !weight || height === 0) { // Add checks for valid height/weight
        setBmi(null);
        setBmiVerdict('Height and Weight are required for BMI calculation.');
        return;
    }
    const bmiVal = (weight / ((height / 100) ** 2)).toFixed(1);
    setBmi(bmiVal);
    let verdict = '';
    if (bmiVal < 18.5) verdict = 'Underweight. Focus on muscle gain and nutrition.';
    else if (bmiVal >= 18.5 && bmiVal <= 24.9) verdict = 'Healthy weight. Maintain your current lifestyle!';
    else if (bmiVal >= 25 && bmiVal <= 29.9) verdict = 'Overweight. Consider focusing on fat loss and clean eating.';
    else verdict = 'Obese range. Consult a professional and adopt a healthy regimen.';
    setBmiVerdict(verdict);
  };

  const daysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const numDays = lastDay.getDate();

    const days = [];
    for (let i = 0; i < firstDay.getDay(); i++) {
        days.push(null);
    }
    for (let i = 1; i <= numDays; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const handleDayClick = (date) => {
    if (!date) return;
    const key = date.toISOString().split('T')[0];
    const log = calendarData[key] || {};
    setLogModal(key);
    setWorkoutDone(log.done || false);
    setSelectedParts(log.parts || []);
  };

  const saveLog = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('You must be logged in to save workout logs.');
        navigate('/login');
        return;
    }

    try {
        const res = await fetch('http://localhost:5000/api/workoutlogs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                date: logModal, // This is the YYYY-MM-DD string
                done: workoutDone,
                parts: selectedParts,
            }),
        });

        const data = await res.json();

        if (res.ok) {
            setCalendarData(prev => ({
                ...prev,
                [logModal]: { done: workoutDone, parts: selectedParts }
            }));
            setLogModal(null);
            alert(data.message || 'Workout log saved!');
        } else {
            alert(`Failed to save workout log: ${data.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error saving workout log:', error);
        alert('Server error during workout log save. Please try again.');
    }
  };

  // --- NEW: Handle Delete Food Log ---
  const handleDeleteFoodLog = async (logId) => {
      if (!window.confirm('Are you sure you want to delete this food log entry?')) { // Using window.confirm as per prompt
          return;
      }
      const token = localStorage.getItem('token');
      if (!token) {
          alert('You must be logged in to delete food logs.');
          navigate('/login');
          return;
      }

      try {
          const res = await fetch(`http://localhost:5000/api/foodlogs/${logId}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
          });

          const data = await res.json();
          if (res.ok) {
              alert(data.msg || 'Food log deleted successfully!');
              // Update local state to remove the deleted log and recalculate total calories
              setDailyFoodLogs(prevLogs => {
                  const updatedLogs = prevLogs.filter(log => log._id !== logId);
                  setDailyTotalCalories(updatedLogs.reduce((sum, log) => sum + log.calculatedCalories, 0));
                  return updatedLogs;
              });
          } else {
              alert(`Failed to delete food log: ${data.msg || 'Unknown error'}`);
          }
      } catch (error) {
          console.error('Error deleting food log:', error);
          alert('Server error during food log deletion. Please try again.');
      }
  };


  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  if (!user || bmi === null) return <div className="loading">Loading dashboard data...</div>; // Adjust loading check

  return (
    <div className="dashboard-page-wrapper">
      <DashboardNavbar user={user} toggleSidebar={toggleSidebar} />

      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebar}></div>
      )}

      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="user-avatar">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="user-info">
            <span className="user-name-sidebar">{user.name}</span>
            <span className="user-email-sidebar">{user.email}</span>
          </div>
          <button className="sidebar-close-button" onClick={toggleSidebar}>
            X
          </button>
        </div>
        <nav className="sidebar-nav">
          <button className="sidebar-button active" onClick={() => { navigate('/dashboard'); toggleSidebar(); }}>
            Dashboard
          </button>
          <button className="sidebar-button" onClick={() => { navigate('/foodlog'); toggleSidebar(); }}>
            Food Log
          </button>
          {/* UPDATED: Exercise Tutorials button - NO LONGER DISABLED */}
          <button className="sidebar-button" onClick={() => { navigate('/exercises'); toggleSidebar(); }}>
            Exercise Tutorials {/* Changed text from (Coming Soon) */}
          </button>
          {/* This button remains disabled if you're not implementing it yet */}
          <button className="sidebar-button disabled">
            Calorie Counter (Coming Soon)
          </button>
          <button className="sidebar-button logout" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      </div>

      <div className="dashboard">
        <div className="dashboard-content">
          <section className="overview-section">
            <h2>Overview</h2>
            <div className="profile-grid">
              {user.profile && Object.entries(user.profile).map(([key, val]) => ( // Ensure profile exists
                <div key={key} className="profile-item">
                  <span className="profile-label">{key}</span>
                  <span className="profile-value">{val}</span>
                </div>
              ))}
              <div className="profile-item">
                <span className="profile-label">BMI</span>
                <span className="profile-value">{bmi !== null ? bmi : 'N/A'}</span> {/* Display N/A if BMI not calculated */}
              </div>
              <div className="profile-item">
                <span className="profile-label">Verdict</span>
                <span className="profile-value verdict">{bmiVerdict}</span>
              </div>
            </div>
          </section>

          {/* --- NEW SECTION: DAILY FOOD LOG SUMMARY --- */}
          <section className="daily-food-log-section">
            <h2>Daily Food Log Summary</h2>
            <div className="flex justify-between items-center mb-4">
                <label htmlFor="food-log-date">Select Date:</label>
                <input
                    type="date"
                    id="food-log-date"
                    value={selectedDateForFoodLog}
                    onChange={(e) => setSelectedDateForFoodLog(e.target.value)}
                    className="p-2 border rounded-md"
                />
            </div>
            <p className="text-lg font-semibold mb-4">Total Calories: <span className="text-blue-600">{dailyTotalCalories.toFixed(2)} kcal</span></p>
            {dailyFoodLogs.length === 0 ? (
                <p className="text-gray-600 italic">No food logged for this date.</p>
            ) : (
                <ul className="space-y-2">
                    {dailyFoodLogs.map(log => (
                        <li key={log._id} className="bg-blue-50 p-3 rounded-lg flex justify-between items-center">
                            <span>{log.quantity} {log.unit_name} {log.food_name} - {log.calculatedCalories.toFixed(2)} kcal</span>
                            <button
                                onClick={() => handleDeleteFoodLog(log._id)}
                                className="ml-4 px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                            >
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            )}
          </section>
          {/* --- END NEW SECTION --- */}


          <section className="calendar-section">
            <div className="calendar-header">
              <button className="calendar-nav" onClick={() => navigateMonth(-1)}>
                ←
              </button>
              <h2 className="calendar-title">
                Activity Calendar - {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h2>
              <button className="calendar-nav" onClick={() => navigateMonth(1)}>
                →
              </button>
            </div>

            <div className="calendar-container">
              <div className="calendar-weekdays">
                {weekdays.map(day => (
                  <div key={day} className="calendar-weekday">{day}</div>
                ))}
              </div>

              <div className="calendar-grid">
                {daysInMonth().map((date, index) => {
                  const key = date ? date.toISOString().split('T')[0] : `empty-${index}`;
                  const log = calendarData[key];
                  const today = new Date();
                  const isToday = date && date.toDateString() === today.toDateString();
                  const isPastDay = date && date < new Date(today.getFullYear(), today.getMonth(), today.getDate());

                  let dayClasses = 'calendar-day';
                  if (!date) {
                      dayClasses += ' empty';
                  } else {
                      if (log && log.done) {
                          if (isToday) {
                              dayClasses += ' logged-today';
                          } else if (isPastDay) {
                              dayClasses += ' logged-past';
                          }
                      } else if (log && !log.done) {
                          dayClasses += ' partial';
                      }
                      if (isToday) dayClasses += ' today';
                      if (logModal === key) dayClasses += ' selected';
                  }

                  return (
                    <div
                      key={key}
                      className={dayClasses}
                      onClick={() => handleDayClick(date)}
                    >
                      {date ? date.getDate() : ''}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {logModal && (
          <>
            <div className="log-modal-overlay" onClick={() => setLogModal(null)} />
            <div className="log-modal">
              <h3>Log Workout for {logModal}</h3>

              <div className="workout-toggle">
                <label>Workout Done</label>
                <div
                  className={`toggle-switch ${workoutDone ? 'active' : ''}`}
                  onClick={() => setWorkoutDone(!workoutDone)}
                />
              </div>

              <div className="body-parts-section">
                <label>Muscle Groups:</label>
                <select
                  multiple
                  value={selectedParts}
                  onChange={(e) =>
                    setSelectedParts(Array.from(e.target.selectedOptions, o => o.value))
                  }
                  className="body-parts-select"
                >
                  {bodyPartsOptions.map(part => (
                    <option key={part} value={part}>{part}</option>
                  ))}
                </select>
              </div>

              <button className="save-button" onClick={saveLog}>
                Save
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;