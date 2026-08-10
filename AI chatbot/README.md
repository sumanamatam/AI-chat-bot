# 🚀 Gemini AI Chatbot Web Application

A full-stack AI Chatbot application featuring a sleek, responsive dark/light frontend and a Python Flask backend powered securely by the Google Gemini API.

---

## ✨ Features

- **Modern & Dynamic UI**: Built with custom HTML5, CSS3 glassmorphism design system, smooth animations, and responsive layout.
- **Dark & Light Mode**: Integrated theme toggle for comfortable viewing.
- **Secure Backend API Key Handling**: The backend keeps your `GEMINI_API_KEY` hidden in server environment variables / `.env` file. You can also dynamically input a session key via the UI settings sidebar.
- **Markdown & Code Highlighting**: Automatic formatting for Gemini responses, complete with syntax highlighting (Highlight.js) and one-click code copy buttons.
- **Prompt Suggestions**: One-click prompt cards for quick inspiration.
- **Error Handling & Toast Notifications**: Graceful error handling for missing API keys, network timeouts, or invalid requests.

---

## 📁 Directory Structure

```
AI chatbot/
├── app.py               # Flask backend application
├── requirements.txt     # Python dependencies
├── .env.example         # Template for environment variables
├── README.md            # Documentation and setup instructions
├── templates/
│   └── index.html       # Single-page application HTML template
└── static/
    ├── css/
    │   └── style.css    # Custom responsive design system & theme styling
    └── js/
        └── main.js      # Frontend interaction logic & API calls
```

---

## 🛠️ Requirements

- **Python 3.9+**
- **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

---

## 🚀 Quick Start & Installation

### 1. Clone or Download Repository
```bash
cd "c:\Users\Sumana\Downloads\AI chatbot"
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Gemini API Key
Create a `.env` file in the project root by copying `.env.example`:
```bash
cp .env.example .env
```
Open `.env` and set your key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=5000
```
*(Note: You can also leave `.env` empty and enter your key directly inside the web UI sidebar during runtime).*

### 4. Run the Flask Web Application
```bash
python app.py
```

### 5. Access the Web App
Open your web browser and navigate to:
```
http://127.0.0.1:5000
```

---

## 🔌 API Documentation

### 1. `POST /api/chat`
Sends user prompt and conversation history to Gemini API and receives an AI response.

- **Request Body**:
```json
{
  "message": "Explain quantum computing in simple terms",
  "apiKey": "(Optional) custom user session key",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "model", "content": "Hi! How can I help you today?" }
  ]
}
```

- **Response (200 OK)**:
```json
{
  "status": "success",
  "response": "Quantum computing is a type of computation that uses quantum mechanics..."
}
```

- **Error Response (401 / 500)**:
```json
{
  "error": "Gemini API key is missing. Please set GEMINI_API_KEY in your .env file or provide your API key in the web interface."
}
```

### 2. `GET /api/health`
Health check endpoint to verify backend status.
```json
{
  "status": "healthy",
  "gemini_configured": true
}
```
