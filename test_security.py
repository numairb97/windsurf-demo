import pytest
from app import app

def test_debug_mode_disabled():
    """Test that debug mode is disabled in production"""
    assert app.debug is False

def test_csrf_protection_enabled():
    """Test that CSRF protection is enabled"""
    from flask_wtf.csrf import CSRFProtect
    csrf_extensions = [ext for ext in app.extensions.values() 
                      if isinstance(ext, CSRFProtect)]
    assert len(csrf_extensions) > 0

def test_rate_limiting_configured():
    """Test that rate limiting is configured"""
    from app import limiter
    assert limiter is not None
    assert hasattr(limiter, 'enabled')
    assert limiter.enabled

def test_secret_key_configured():
    """Test that secret key is configured"""
    assert app.config.get('SECRET_KEY') is not None
    assert app.config.get('SECRET_KEY') != ''

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_rate_limiting_works(client):
    """Test that rate limiting actually works"""
    for i in range(15):  # Exceeds 10 per minute limit
        response = client.post('/update_player', json={'x': 100, 'y': 100, 'score': 100})
        if response.status_code == 429:  # Too Many Requests
            break
    else:
        pytest.fail("Rate limiting did not trigger after 15 requests")
