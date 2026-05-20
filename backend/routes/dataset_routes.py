from flask import Blueprint, request, jsonify
import os

dataset_bp = Blueprint('dataset', __name__)

UPLOAD_FOLDER = 'uploads'

# Create uploads folder automatically
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@dataset_bp.route('/upload', methods=['POST'])
def upload_dataset():

    file = request.files['file']

    filepath = os.path.join(UPLOAD_FOLDER, file.filename)

    file.save(filepath)

    return jsonify({
        "success": True,
        "filename": file.filename
    })