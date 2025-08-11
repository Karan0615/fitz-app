// src/components/Chatbot.jsx
import React, { useState, useRef, useEffect } from 'react';
import './Chatbot.css'; // We'll create this CSS file next

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'ai', content: 'Hello! I am your fitness coach. How can I assist you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null); // Ref for auto-scrolling chat

    // Auto-scroll to the bottom of messages
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const toggleChat = () => {
        setIsOpen(!isOpen);
    };

    const sendMessage = async () => {
        if (input.trim() === '' || isLoading) return;

        const userMessage = { role: 'user', content: input.trim() };
        setMessages((prevMessages) => [...prevMessages, userMessage]);
        setInput('');
        setIsLoading(true);

        const token = localStorage.getItem('token');
        if (!token) {
            setMessages((prevMessages) => [
                ...prevMessages,
                { role: 'ai', content: 'Please log in to chat with your AI fitness coach.' }
            ]);
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/chatbot/message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    message: userMessage.content,
                    // Send only the actual conversation history, not the initial system prompt
                    // Open AI needs 'role' and 'content' for history
                    chatHistory: messages.map(msg => ({ role: msg.role === 'ai' ? 'assistant' : msg.role, content: msg.content }))
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessages((prevMessages) => [
                    ...prevMessages,
                    { role: 'ai', content: data.reply }
                ]);
            } else {
                setMessages((prevMessages) => [
                    ...prevMessages,
                    { role: 'ai', content: `Error: ${data.message || 'Could not get a response.'}` }
                ]);
            }
        } catch (error) {
            console.error('Error sending message to chatbot:', error);
            setMessages((prevMessages) => [
                ...prevMessages,
                { role: 'ai', content: 'A network error occurred. Please try again later.' }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    };

    return (
        <div className="chatbot-container">
            <button className="chatbot-toggle-button" onClick={toggleChat}>
                {isOpen ? '—' : 'Chat'} {/* A simple indicator, can be an icon */}
            </button>

            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        Fitness Coach AI
                        <button className="chatbot-close-button" onClick={toggleChat}>X</button>
                    </div>
                    <div className="chatbot-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`chatbot-message ${msg.role}`}>
                                {msg.content}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="chatbot-message ai loading">
                                Thinking...
                                <span className="loading-dots"><span>.</span><span>.</span><span>.</span></span>
                            </div>
                        )}
                        <div ref={messagesEndRef} /> {/* For auto-scrolling */}
                    </div>
                    <div className="chatbot-input-area">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your message..."
                            disabled={isLoading}
                        />
                        <button onClick={sendMessage} disabled={isLoading}>Send</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chatbot;