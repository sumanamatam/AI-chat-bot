import flask
import dotenv
print("Flask version:", flask.__version__)

try:
    from google import genai
    print("google-genai loaded successfully!")
except Exception as e:
    print("google-genai load error:", e)

try:
    import google.generativeai as legacy_genai
    print("google-generativeai loaded successfully!")
except Exception as e:
    print("google-generativeai load error:", e)
