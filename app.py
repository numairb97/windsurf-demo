from flask import Flask, render_template, jsonify, request
from flask_wtf.csrf import CSRFProtect
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from marshmallow import Schema, fields, ValidationError
import numpy as np
import json

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'

csrf = CSRFProtect(app)

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    default_limits=["200 per day", "50 per hour"]
)

class PlayerUpdateSchema(Schema):
    x = fields.Float(required=True, validate=lambda x: 0 <= x <= 2000)
    y = fields.Float(required=True, validate=lambda x: 0 <= x <= 2000)
    score = fields.Integer(required=True, validate=lambda x: x >= 0)

# Game state
WORLD_SIZE = 2000
NUM_AI_PLAYERS = 10
NUM_FOOD = 100

@app.route('/')
def index():
    return render_template('game.html')

@app.route('/game_state')
def game_state():
    # In a real implementation, this would update AI positions and return current game state
    return jsonify({'status': 'ok'})

@app.route('/update_player', methods=['POST'])
@limiter.limit("10 per minute")
def update_player():
    # Handle player position updates with validation
    try:
        data = request.get_json(force=True)
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        schema = PlayerUpdateSchema()
        validated_data = schema.load(data)
        
        return jsonify({'status': 'ok', 'data': validated_data})
    except ValidationError as err:
        return jsonify({'error': 'Invalid input', 'details': err.messages}), 400
    except Exception as e:
        return jsonify({'error': 'Invalid JSON or server error'}), 400

if __name__ == '__main__':
    app.run(debug=False, host='127.0.0.1', port=5000)
