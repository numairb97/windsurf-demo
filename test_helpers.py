import pytest
from helpers import compute_product_of_world

def test_compute_product_of_world_positive_values():
    """Test product computation with positive values"""
    result = compute_product_of_world(2000, 10, 100)
    expected = 2000 * 10 * 100
    assert result == expected

def test_compute_product_of_world_with_zero():
    """Test product computation when one value is zero"""
    result = compute_product_of_world(2000, 0, 100)
    assert result == 0

def test_compute_product_of_world_with_one():
    """Test product computation with value of 1"""
    result = compute_product_of_world(1, 1, 1)
    assert result == 1

def test_compute_product_of_world_large_values():
    """Test product computation with large values"""
    result = compute_product_of_world(5000, 50, 500)
    expected = 5000 * 50 * 500
    assert result == expected
