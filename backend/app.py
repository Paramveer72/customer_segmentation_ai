from flask import Flask, jsonify
from flask_cors import CORS
from database.mongo import db 

from routes.prediction_routes import prediction_bp
from routes.dataset_routes import dataset_bp
from routes.auth_routes import auth_bp

app = Flask(__name__)

# Configure CORS to allow decoupled frontend requests
CORS(app)

# Register Blueprints
app.register_blueprint(prediction_bp)
app.register_blueprint(dataset_bp)
app.register_blueprint(auth_bp)

# Root route serving clean API info
@app.route('/', methods=['GET'])
def index():
    return jsonify({
        "status": "healthy",
        "service": "SegmentIQ API Backend",
        "message": "The backend server is running successfully! The frontend is decoupled. To access the dashboard, open frontend/index.html directly in your browser or run a separate local web server.",
        "endpoints": {
            "health": "/health",
            "predict": "/predict",
            "upload": "/upload",
            "signup": "/signup",
            "login": "/login",
            "logout": "/logout"
        }
    }), 200

# Health Check Route
@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "SegmentIQ API Backend"}), 200

if __name__ == '__main__':
    app.run(
        debug=True,
        use_reloader=False,
        threaded=True
    )