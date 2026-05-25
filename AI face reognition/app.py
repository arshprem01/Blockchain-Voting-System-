from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
from utils import VoterRegistration, FaceVerification
from utils.voting_records import *
import cv2
import numpy as np
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/photo/<voter_id>', methods=['GET'])
def get_photo(voter_id):
    data_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
    photo_path = os.path.join(data_dir, 'photos', f'{voter_id}.jpg')
    if os.path.exists(photo_path):
        return send_file(photo_path, mimetype='image/jpeg')
    return jsonify({'success': False, 'message': 'Photo not found'}), 404

@app.route('/register', methods=['POST'])
def register():
    try:
        voter_id = request.form.get('voterId')
        if not voter_id:
            return jsonify({'success': False, 'message': 'Voter ID is required'})

        registration = VoterRegistration()
        result = registration.start_registration(voter_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/verify', methods=['POST'])
def verify():
    try:
        voter_id = request.form.get('voterId')
        if not voter_id:
            return jsonify({'success': False, 'message': 'Voter ID is required'})

        verification = FaceVerification()
        result = verification.verify_voter(voter_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

if __name__ == '__main__':
    app.run(debug=True)