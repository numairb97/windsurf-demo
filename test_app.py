import pytest
import json
from app import app

@pytest.fixture
def client():
    app.config['TESTING'] = True
    app.config['WTF_CSRF_ENABLED'] = False  # Disable CSRF for testing
    with app.test_client() as client:
        yield client

def test_index_route(client):
    """Test that main route returns game template"""
    response = client.get('/')
    assert response.status_code == 200
    assert b'gameCanvas' in response.data

def test_game_state_route(client):
    """Test game state endpoint"""
    response = client.get('/game_state')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['status'] == 'ok'

def test_update_player_valid_input(client):
    """Test update_player endpoint with valid JSON input"""
    valid_data = {'x': 100.0, 'y': 150.0, 'score': 200}
    response = client.post('/update_player', 
                         data=json.dumps(valid_data),
                         content_type='application/json')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['status'] == 'ok'

def test_update_player_invalid_input(client):
    """Test update_player endpoint with invalid input"""
    invalid_data = {'x': -100, 'y': 3000, 'score': -50}
    response = client.post('/update_player',
                         data=json.dumps(invalid_data),
                         content_type='application/json')
    assert response.status_code == 400
    data = json.loads(response.data)
    assert 'error' in data

def test_update_player_no_json(client):
    """Test update_player endpoint with no JSON data"""
    response = client.post('/update_player')
    assert response.status_code == 400

def test_update_player_malformed_json(client):
    """Test update_player endpoint with malformed JSON"""
    response = client.post('/update_player',
                         data='invalid json',
                         content_type='application/json')
    assert response.status_code == 400
