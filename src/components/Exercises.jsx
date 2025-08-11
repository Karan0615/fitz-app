// src/components/Exercises.jsx
import React, { useEffect, useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import axios from "axios"; // Assuming axios is still preferred for frontend fetches
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import './Exercises.css';

const Exercises = () => {
    const [bodyParts, setBodyParts] = useState([]);
    const [exercises, setExercises] = useState([]);
    const [selectedBodyPart, setSelectedBodyPart] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate(); // Initialize useNavigate

    // Removed RAPIDAPI_KEY and RAPIDAPI_HOST from here, as they are used on the backend
    // const RAPIDAPI_KEY = process.env.REACT_APP_RAPIDAPI_KEY;
    // const RAPIDAPI_HOST = process.env.REACT_APP_RAPIDAPI_HOST;

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login'); // Redirect to login if not authenticated
            return;
        }

        const fetchBodyParts = async () => {
            setIsLoading(true);
            setError(null); // Clear previous errors
            try {
                // Call your backend proxy endpoint for body parts
                const response = await axios.get(
                    "http://localhost:5000/api/exercises/bodyPartsList", // <<< IMPORTANT: Your backend proxy URL
                    {
                        headers: {
                            Authorization: `Bearer ${token}`, // Pass the user's JWT token
                        },
                    }
                );
                setBodyParts(response.data);
            } catch (err) {
                console.error("Error fetching body parts from backend:", err.response ? err.response.data : err.message);
                setError(err.response ? err.response.data.message : err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBodyParts();
    }, [navigate]); // Add navigate to dependency array

    const fetchExercises = async (bodyPart) => {
        setIsLoading(true);
        setError(null); // Clear previous errors
        const token = localStorage.getItem('token'); // Get token again for this fetch
        if (!token) {
            navigate('/login'); // Redirect to login if not authenticated
            return;
        }

        try {
            // Call your backend proxy endpoint for exercises by body part
            const response = await axios.get(
                `http://localhost:5000/api/exercises?bodyPart=${bodyPart}`, // <<< IMPORTANT: Your backend proxy URL with query param
                {
                    headers: {
                        Authorization: `Bearer ${token}`, // Pass the user's JWT token
                    },
                }
            );
            setExercises(response.data);
        } catch (err) {
            console.error(`Error fetching exercises for ${bodyPart} from backend:`, err.response ? err.response.data : err.message);
            setError(err.response ? err.response.data.message : err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBodyPartClick = (bodyPart) => {
        setSelectedBodyPart(bodyPart);
        fetchExercises(bodyPart);
    };

    // Fallback for image URLs if they are broken
    const handleImageError = (e) => {
        e.target.onerror = null; // Prevents infinite loop
        e.target.src = "https://placehold.co/200x200/cccccc/000000?text=Image+Not+Found"; // Placeholder image
    };


    return (
        <div className="exercises-page-container"> {/* Renamed container for clarity */}
            <h1 className="exercises-page-title">Exercise Library</h1>
            {isLoading && <div className="loading">Loading exercises...</div>}
            {error && <div className="error-message">Error: {error}</div>} {/* Display more user-friendly error */}

            <div className="body-part-list-wrapper">
                <ul id="exUL">
                    <div id="exName">
                        {bodyParts.map((bodyPart, index) => (
                            <li
                                key={index}
                                onClick={() => handleBodyPartClick(bodyPart)}
                                className={bodyPart === selectedBodyPart ? "selected" : ""}
                            >
                                {bodyPart.toUpperCase()}
                            </li>
                        ))}
                    </div>
                </ul>
            </div>

            {selectedBodyPart && (
                <div className="exercises-display-area">
                    <h2 className="exercises-for-bodypart-title">
                        Exercises for {selectedBodyPart.toUpperCase()}:
                    </h2>

                    <div id="ulExampleBodyPart">
                        {exercises.map((exercise, index) => (
                            <div className="bodyExerciseList" key={index}>
                                <div className="imageDiv">
                                    <img
                                        src={exercise.gifUrl}
                                        alt={exercise.name}
                                        onError={handleImageError} // Add error handling for images
                                    />
                                </div>
                                <div className="nameIntruction">
                                    <div className="exerName">
                                        <h2>{exercise.name.toUpperCase()}</h2>
                                    </div>
                                    <div className="targettedMuscle">
                                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
                                            <h4 style={{ fontWeight: "bold" }}>Target Muscles : &nbsp;</h4>
                                            {exercise.target ? exercise.target.toUpperCase() : 'N/A'} {/* Added null check */}
                                        </div>
                                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
                                            <h4 style={{ fontWeight: "bold" }}>Equipment : &nbsp;</h4>
                                            {exercise.equipment ? exercise.equipment.toUpperCase() : 'N/A'} {/* Added null check */}
                                        </div>
                                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
                                            <h4 style={{ fontWeight: "bold" }}>Secondary Muscles : &nbsp;</h4>
                                            {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0
                                                ? exercise.secondaryMuscles.map((muscles, i) => (
                                                      <p key={i}>{muscles.toUpperCase()}, &nbsp;</p>
                                                  ))
                                                : 'N/A'}
                                        </div>
                                    </div>
                                    <div className="accordian">
                                        <Accordion>
                                            <AccordionSummary
                                                expandIcon={<ArrowDownwardIcon />}
                                                aria-controls={`panel-${index}-content`}
                                                id={`panel-${index}-header`}
                                            >
                                                <Typography>Instructions</Typography>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                <Typography style={{ textAlign: "left" }}>
                                                    {exercise.instructions && exercise.instructions.length > 0
                                                        ? exercise.instructions.map((para, i) => (
                                                              <p key={i}>{i + 1}. {para}</p>
                                                          ))
                                                        : 'No instructions available.'}
                                                </Typography>
                                            </AccordionDetails>
                                        </Accordion>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Exercises;