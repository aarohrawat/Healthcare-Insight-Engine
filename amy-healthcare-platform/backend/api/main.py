#!/usr/bin/env python3
"""
Amy Healthcare Analytics - FastAPI Main Application
"""

import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime

# Import routes
from .routes import chat

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Amy Healthcare Analytics API",
    description="HIPAA-compliant healthcare analytics platform",
    version="1.0.0"
)

# Add CORS middleware - Allow frontend on port 3001
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:3001", 
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Chat"])

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy", 
        "service": "amy-api-gateway",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Amy Healthcare Analytics API", 
        "version": "1.0.0",
        "docs": "/docs"
    }

# Test endpoint to create a demo JWT token
@app.get("/demo-token")
async def create_demo_token():
    """Create a demo JWT token for testing"""
    from .auth import create_access_token
    
    demo_data = {
        "sub": "doc_123",
        "email": "doctor@hospital.com",
        "name": "Dr. Smith",
        "org_id": "org_456",
        "specialties": ["Internal Medicine"]
    }
    
    token = create_access_token(demo_data)
    return {
        "access_token": token,
        "token_type": "bearer",
        "instructions": "Use this token in Authorization header: 'Bearer <token>'"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
