import pytest
from app.core.security import create_access_token, decode_token, get_password_hash, verify_password

def test_password_hashing():
    pwd = "SecretPassword123!"
    hashed = get_password_hash(pwd)
    assert hashed != pwd
    assert verify_password(pwd, hashed) is True
    assert verify_password("WrongPassword", hashed) is False

def test_jwt_token_generation():
    token = create_access_token(subject="hod@mahendra.tech", roles=["HOD"])
    payload = decode_token(token)
    assert payload is not None
    assert payload["sub"] == "hod@mahendra.tech"
    assert "HOD" in payload["roles"]
