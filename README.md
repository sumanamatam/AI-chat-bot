AI Chatbot Web Application
Project Overview

This project is a functional AI Chatbot Web Application that allows users to enter questions and receive AI-generated responses using the Gemini API.

The application uses HTML, CSS, and JavaScript for the frontend and Python with FastAPI for the backend.

The Gemini API key is securely stored on the backend and is not exposed in the frontend code.

Features
Simple and responsive chat interface
Text input field for user questions
Send button for submitting messages
Display of user messages
Display of AI-generated responses
Loading indicator while waiting for the AI response
Basic frontend and backend error handling
Responsive design for desktop and mobile devices
Gemini API integration
Secure API key management
Python FastAPI backend
Technology Stack
Frontend
HTML5
CSS3
JavaScript
Backend
Python
FastAPI
Uvicorn
AI
Google Gemini API
Google GenAI Python SDK
Configuration
Python-dotenv
Environment variables
Project Structure
AI-Chatbot/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── .env
│
├── .gitignore
└── README.md
Application Flow
User
  |
  v
HTML/CSS/JavaScript
  |
  | POST /chat
  v
Python FastAPI Backend
  |
  | Validate Request
  v
Gemini API
  |
  | AI Response
  v
Python FastAPI Backend
  |
  v
Chatbot UI
How It Works
The user enters a question in the chatbot interface.
JavaScript captures the user's message.
The frontend sends the message to the Python backend using a POST request.
FastAPI receives and validates the request.
The backend sends the validated message to the Gemini API.
Gemini generates an AI response.
The backend receives the Gemini response.
FastAPI returns the response to the frontend as JSON.
JavaScript displays the AI response in the chatbot interface.
A loading indicator is displayed while the request is being processed.
Backend API
Endpoint
POST /chat
Request
{
  "message": "What is Python?"
}
Successful Response
{
  "response": "Python is a high-level programming language..."
}
Empty Message Response

If the user submits an empty message, the backend returns a validation error.

{
  "detail": "Message cannot be empty."
}
Prerequisites

Before running the project, install:

Python 3.10 or later
Git
A Gemini API key
VS Code or another code editor
Installation
1. Clone the repository
git clone YOUR_GITHUB_REPOSITORY_URL

Move into the project:

cd AI-Chatbot
2. Create a virtual environment

Move to the backend directory:

cd backend

Create the virtual environment:

python -m venv venv

Activate it on Windows:

venv\Scripts\activate

For macOS/Linux:

source venv/bin/activate
3. Install dependencies
pip install -r requirements.txt
Gemini API Configuration

Create a .env file inside the backend directory.

GEMINI_API_KEY=YOUR_GEMINI_API_KEY

Replace YOUR_GEMINI_API_KEY with your actual Gemini API key.

The API key should never be placed directly inside:

index.html
style.css
script.js

or committed to GitHub.

Running the Backend

From the backend directory, run:

uvicorn app:app --reload

The backend will start at:

http://127.0.0.1:8000

You can test the backend using:

http://127.0.0.1:8000/docs

FastAPI provides an interactive API documentation page where the /chat endpoint can be tested.

Running the Frontend

Open the frontend/index.html file using a local development server such as VS Code Live Server.

The frontend will communicate with the FastAPI backend through:

http://127.0.0.1:8000/chat
Error Handling

The application handles errors at both frontend and backend levels.

Backend

The backend validates:

Whether the request contains a message
Whether the message is empty
Whether the Gemini API request succeeds
Frontend

The frontend handles:

Empty input
Failed API requests
Backend error responses
Gemini API errors

An appropriate error message is displayed to the user when a request fails.

Security

The Gemini API key is stored in an environment variable.

Example:

GEMINI_API_KEY=YOUR_GEMINI_API_KEY

The .env file should not be uploaded to GitHub.

The .gitignore file should contain:

.env
venv/
__pycache__/
*.pyc

This prevents sensitive configuration and unnecessary Python files from being committed.

Testing

The application should be tested using the following cases.

Test Case 1: Normal Question

Input:

What is artificial intelligence?

Expected result:

The chatbot displays an AI-generated response.
Test Case 2: Empty Input

Input:

Expected result:

The application prevents the empty request or displays an error message.
Test Case 3: API Error

Simulate an unavailable or invalid Gemini API configuration.

Expected result:

The application displays an appropriate error message instead of crashing.
Future Improvements

Possible future improvements include:

Conversation history
User authentication
Chat history storage
Multiple Gemini model selection
Markdown response rendering
Voice input
Voice output
Dark mode
Deployment with a custom domain
Author


Project: AI Chatbot Web Application

Technology: HTML, CSS, JavaScript, Python, FastAPI, Gemini API

Submission
GitHub Repository
	https://github.com/sumanamatam/AI-chat-bot
Hosted Application
	https://echo-ai-buddychatbot1547227896.ai.studio

	
