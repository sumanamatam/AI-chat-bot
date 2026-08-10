import os
import logging
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

import pathlib

# Load environment variables from .env - use explicit path for reliability
_env_path = pathlib.Path(__file__).parent / '.env'
load_dotenv(dotenv_path=_env_path, override=True)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Initialize Gemini Client if key is available
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

# We support both google-genai and google-generativeai for maximum compatibility
genai_client = None
genai_legacy = None

if GEMINI_API_KEY:
    try:
        from google import genai
        genai_client = genai.Client(api_key=GEMINI_API_KEY)
        logger.info("Successfully initialized google-genai Client SDK.")
    except Exception as e1:
        logger.warning(f"Could not initialize google-genai SDK ({e1}). Trying google.generativeai fallback...")
        try:
            import google.generativeai as legacy_genai
            legacy_genai.configure(api_key=GEMINI_API_KEY)
            genai_legacy = legacy_genai
            logger.info("Successfully initialized google.generativeai SDK fallback.")
        except Exception as e2:
            logger.error(f"Failed to initialize any Gemini SDK: {e2}")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/health', methods=['GET'])
def health_check():
    key_configured = bool(GEMINI_API_KEY) or bool(os.getenv("GEMINI_API_KEY", "").strip())
    return jsonify({
        "status": "healthy",
        "gemini_configured": key_configured,
        "sdk_ready": genai_client is not None or genai_legacy is not None
    }), 200

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Invalid request payload. Expected JSON."}), 400

        user_message = data.get("message", "").strip()
        custom_key = data.get("apiKey", "").strip()
        history = data.get("history", [])

        if not user_message:
            return jsonify({"error": "Message content cannot be empty."}), 400

        # Determine effective API Key (custom key from frontend, or from .env / environment)
        effective_key = custom_key or GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "").strip()

        if not effective_key:
            return jsonify({
                "error": "Gemini API key is missing. Please set GEMINI_API_KEY in your .env file or provide your API key in the web interface."
            }), 401

        # Process request using SDK
        bot_reply = ""

        # Model preference order - tries each until one succeeds
        MODELS_TO_TRY = [
            'gemini-flash-latest',
            'gemini-2.0-flash',
            'gemini-2.0-flash-001',
            'gemini-2.5-flash',
        ]

        from google import genai
        from google.genai import types

        client = genai.Client(api_key=effective_key)

        # Build content list (history + current message)
        contents = []
        for item in history:
            role = "user" if item.get("role") == "user" else "model"
            text = ""
            if isinstance(item.get("parts"), list) and item["parts"]:
                text = item["parts"][0]
            else:
                text = item.get("content", "")
            contents.append(types.Content(role=role, parts=[types.Part.from_text(text=text)]))
        contents.append(user_message)

        last_err = None
        for model_name in MODELS_TO_TRY:
            try:
                logger.info(f"Trying model: {model_name}")
                response = client.models.generate_content(
                    model=model_name,
                    contents=contents
                )
                bot_reply = response.text
                logger.info(f"Model {model_name} responded successfully.")
                break
            except Exception as err:
                logger.warning(f"Model {model_name} failed: {type(err).__name__}: {str(err)[:120]}")
                last_err = err
                continue

        if not bot_reply:
            err_msg = str(last_err) if last_err else "Unknown error"
            logger.error(f"All models failed. Last error: {err_msg}")
            return jsonify({"error": f"Failed to get a response from Gemini API: {err_msg}"}), 500

        return jsonify({
            "response": bot_reply,
            "status": "success"
        }), 200

    except Exception as e:
        logger.exception("Unexpected error in /api/chat route")
        return jsonify({"error": f"An unexpected server error occurred: {str(e)}"}), 500

if __name__ == '__main__':
    port = int(os.getenv("PORT", 5000))
    debug_mode = os.getenv("FLASK_ENV") == "development"
    print(f"\n=======================================================")
    print(f">> Gemini AI Chatbot Server running on http://127.0.0.1:{port}")
    print(f"=======================================================\n")
    app.run(host='0.0.0.0', port=port, debug=debug_mode)
