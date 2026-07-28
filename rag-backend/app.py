from flask import Flask, request, jsonify
from flask_cors import CORS
from services.rag_services import ask_question

from logger import logger
from config import DEBUG

from exceptions.custom_exceptions import (APIError)

# Initialize the Flask application
app = Flask(__name__)

# Enable Cross-Origin Resource Sharing (CORS)
CORS(app)

# Create the POST endpoint for your API
@app.route("/api/query", methods=["POST"])
def query():
    try: 
        data = request.get_json()

        if data is None:
            return jsonify({
                "error" : "JSON Body is required"
            }), 400
        
        question = data.get("question", "").strip()

        if not question:
            return jsonify({
                "error" : "Question is required"
            }), 400

        history = data.get("history", [])
        
        logger.info(
            "POST /api/query"
        )

        result = ask_question(question, history)

        return jsonify(result), 200
    
    except APIError as e:
        logger.exception(e.message)
        return jsonify({
            "error": e.message
        }), e.status_code

    except Exception:
        logger.exception(
            "Unexpected server error."
        )
        return jsonify({
            "error": "Internal Server Error"
        }), 500



# Run the local development server
if __name__ == "__main__":
    app.run(debug=DEBUG)