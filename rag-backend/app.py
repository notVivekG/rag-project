from flask import Flask, request, jsonify
from flask_cors import CORS
from query import ask_question

# Initialize the Flask application
app = Flask(__name__)

# Enable Cross-Origin Resource Sharing (CORS)
CORS(app)

# Create the POST endpoint for your API
@app.route("/api/query", methods=["POST"])
def query():
    try: 
        data = request.get_json()

        if not data:
            return jsonify({
                "error" : "JSON Body is required"
            }), 400
    
        question = data.get("question")

        if not question or not question.strip():
            return jsonify({
                "error" : "Question is required"
            }), 400

        result = ask_question(question)
        
        return jsonify(result), 200
    
    except Exception as e:
        return jsonify({
            "error" : str(e)
        }), 500



# Run the local development server
if __name__ == "__main__":
    app.run(debug=True)