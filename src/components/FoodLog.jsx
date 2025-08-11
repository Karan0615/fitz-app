// src/components/FoodLog.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardNavbar from './DashboardNavbar'; // Import the Navbar
import './Dashboard.css'; // Import Dashboard CSS for Navbar and Sidebar styles
import './FoodLog.css'; // Import FoodLog specific CSS

// Dummy food data for demonstration. In a real app, this would come from a backend API.
const dummyFoodItems = [
    { id: 1, name: 'Rice (cooked)' },
    { id: 2, name: 'Dal (lentils)' },
    { id: 3, name: 'Roti' },
    { id: 4, name: 'Chicken Curry' },
    { id: 5, name: 'Paneer Sabzi' },
    { id: 6, name: 'Banana' },
    { id: 7, name: 'Egg (boiled)' },
    { id: 8, name: 'Samosa' },
    { id: 9, name: 'Lassi' },
    { id: 10, name: 'Curd (Dahi)' },
    { id: 11, name: 'Mixed Vegetable' },
    { id: 12, name: 'Chapati' },
    { id: 13, name: 'Milk' },
    { id: 14, name: 'Tea (with milk & sugar)' },
    { id: 15, name: 'Coffee (with milk & sugar)' },
];

const measures = [
    { value: 'bowl', label: 'Bowl' },
    { value: 'katori', label: 'Katori' },
    { value: 'glass', label: 'Glass' },
    { value: 'tablespoon', label: 'Tablespoon' },
    { value: 'teaspoon', label: 'Teaspoon' },
    { value: 'piece', label: 'Piece' },
    { value: 'cup', label: 'Cup' },
];

const quantities = Array.from({ length: 10 }, (_, i) => i + 1); // Numbers 1 to 10

const FoodLog = () => {
    // State and logic for Navbar and Sidebar (duplicated from Dashboard.jsx)
    const [user, setUser] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchUser = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/auth/me', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (!res.ok) {
                    localStorage.removeItem('token'); // Clear invalid token
                    navigate('/login');
                    return;
                }
                setUser(data.user);
            } catch (error) {
                console.error('Failed to fetch user:', error);
                localStorage.removeItem('token');
                navigate('/login');
            }
        };

        fetchUser();
    }, [navigate]);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    // State and logic for FoodLog specific functionality
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFood, setSelectedFood] = useState('');
    const [selectedMeasure, setSelectedMeasure] = useState('bowl');
    const [selectedQuantity, setSelectedQuantity] = useState(1);
    const [filteredFoods, setFilteredFoods] = useState([]);
    const [loggedFoods, setLoggedFoods] = useState([]);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (value.length > 1) { // Start filtering after 1 character
            const filtered = dummyFoodItems.filter(food =>
                food.name.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredFoods(filtered);
        } else {
            setFilteredFoods([]);
        }
    };

    const handleFoodSelect = (foodName) => {
        setSelectedFood(foodName);
        setSearchTerm(foodName); // Populate search input with selected food
        setFilteredFoods([]); // Clear dropdown
    };

    const handleAddFood = () => {
        if (selectedFood && selectedQuantity > 0) {
            setLoggedFoods([
                ...loggedFoods,
                {
                    food: selectedFood,
                    quantity: selectedQuantity,
                    measure: selectedMeasure,
                },
            ]);
            // Reset form fields after adding
            setSearchTerm('');
            setSelectedFood('');
            setSelectedMeasure('bowl');
            setSelectedQuantity(1);
        } else {
            alert('Please select a food and quantity.');
        }
    };

    if (!user) return <div className="loading">Loading user data...</div>;

    return (
        <div className="dashboard-page-wrapper"> {/* Use the same wrapper as Dashboard */}
            <DashboardNavbar user={user} toggleSidebar={toggleSidebar} />

            {/* Sidebar Overlay */}
            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={toggleSidebar}></div>
            )}

            {/* Sidebar */}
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
                    <button className="sidebar-button" onClick={() => { navigate('/dashboard'); toggleSidebar(); }}>
                        Dashboard
                    </button>
                    <button className="sidebar-button active" onClick={() => { navigate('/foodlog'); toggleSidebar(); }}>
                        Log Food
                    </button>
                    <button className="sidebar-button disabled">
                        Exercise Tutorials (Coming Soon)
                    </button>
                    <button className="sidebar-button disabled">
                        Calorie Counter (Coming Soon)
                    </button>
                    <button className="sidebar-button logout" onClick={handleLogout}>
                        Logout
                    </button>
                </nav>
            </div>

            {/* FoodLog specific content goes here */}
            <div className="foodlog-main-content"> {/* New div to hold foodlog content */}
                <div className="foodlog-container">
                    <h1>Log Your Food Intake</h1>

                    <div className="food-logging-section">
                        <h2>Add New Food Item</h2>
                        <div className="form-group">
                            <label htmlFor="food-search">Search Food:</label>
                            <input
                                id="food-search"
                                type="text"
                                placeholder="e.g., Rice, Roti, Dal"
                                value={searchTerm}
                                onChange={handleSearchChange}
                                onFocus={() => {
                                    if (searchTerm.length > 1) { // Re-show dropdown on focus if text exists
                                        setFilteredFoods(dummyFoodItems.filter(food =>
                                            food.name.toLowerCase().includes(searchTerm.toLowerCase())
                                        ));
                                    } else {
                                        // Optionally show all items if search is empty and focused
                                        setFilteredFoods(dummyFoodItems); // Show all on empty search focus
                                    }
                                }}
                                onBlur={() => {
                                    // Delay clearing to allow click on suggestion
                                    setTimeout(() => setFilteredFoods([]), 200);
                                }}
                            />
                            {filteredFoods.length > 0 && searchTerm.length > 0 && ( // Only show if search term is present and results exist
                                <ul className="food-suggestions">
                                    {filteredFoods.map(food => (
                                        <li key={food.id} onClick={() => handleFoodSelect(food.name)}>
                                            {food.name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="measure-select">Measure:</label>
                            <select
                                id="measure-select"
                                value={selectedMeasure}
                                onChange={(e) => setSelectedMeasure(e.target.value)}
                            >
                                {measures.map(measure => (
                                    <option key={measure.value} value={measure.value}>
                                        {measure.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="quantity-select">Quantity:</label>
                            <select
                                id="quantity-select"
                                value={selectedQuantity}
                                onChange={(e) => setSelectedQuantity(parseInt(e.target.value))}
                            >
                                {quantities.map(qty => (
                                    <option key={qty} value={qty}>
                                        {qty}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button className="add-food-btn" onClick={handleAddFood}>
                            Add Food
                        </button>
                    </div>

                    <div className="logged-foods-display">
                        <h2>Your Logged Food</h2>
                        {loggedFoods.length === 0 ? (
                            <p>No food items logged yet.</p>
                        ) : (
                            <ul>
                                {loggedFoods.map((item, index) => (
                                    <li key={index}>
                                        {item.quantity} {item.measure} {item.food}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {loggedFoods.length > 0 && (
                            <button className="save-log-btn" onClick={() => alert('Logged food saved! (Backend integration needed)')}>
                                Save Entire Log
                            </button>
                        )}
                    </div>

                    <div className="measure-reference">
                        <h2>Common Indian Household Measures Reference</h2>
                        <table>
                            <thead>
                                <tr>
                                    <th>Measure</th>
                                    <th>Approximate Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>1 bowl</td>
                                    <td>approx. 200–250ml, depending on item</td>
                                </tr>
                                <tr>
                                    <td>1 katori</td>
                                    <td>150ml</td>
                                </tr>
                                <tr>
                                    <td>1 glass</td>
                                    <td>250–300ml</td>
                                </tr>
                                <tr>
                                    <td>1 spoon</td>
                                    <td>tablespoon = 15g/ml, teaspoon = 5g/ml</td>
                                </tr>
                                <tr>
                                    <td>1 piece</td>
                                    <td>(for roti, samosa, banana, egg, etc.)</td>
                                </tr>
                                <tr>
                                    <td>1 cup</td>
                                    <td>240ml standard measure</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FoodLog;