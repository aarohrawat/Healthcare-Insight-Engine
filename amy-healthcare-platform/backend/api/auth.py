#!/usr/bin/env python3
"""
Amy Healthcare Analytics - Authentication & Authorization
"""

import jwt
from datetime import datetime, timedelta
from fastapi import HTTPException, Security, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional, List

# JWT Configuration
JWT_SECRET_KEY = "your-secret-key-change-in-production"
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 8

security = HTTPBearer()

class DoctorContext(BaseModel):
    doctor_id: str
    email: str
    name: str
    organization_id: str
    specialties: List[str] = []

async def verify_jwt_token(
    credentials: HTTPAuthorizationCredentials = Security(security)
) -> DoctorContext:
    """Verify JWT token and extract doctor context"""
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        
        # Extract doctor information from JWT
        doctor_context = DoctorContext(
            doctor_id=payload.get("sub"),
            email=payload.get("email"),
            name=payload.get("name"),
            organization_id=payload.get("org_id"),
            specialties=payload.get("specialties", [])
        )
        
        return doctor_context
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return encoded_jwt
