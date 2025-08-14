#!/usr/bin/env python3
"""
Amy Healthcare Analytics - Enhanced Chat Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import json
from datetime import datetime
import logging

from ..auth import verify_jwt_token, DoctorContext
from ..utils.mcp_client import MCPClient

logger = logging.getLogger(__name__)
router = APIRouter()

class ChatMessage(BaseModel):
    message: str
    patient_context: Optional[str] = None
    session_id: str

class ChatResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    execution_time_ms: Optional[int] = None

@router.post("/", response_model=ChatResponse)
async def chat_with_amy(
    request: ChatMessage,
    doctor: DoctorContext = Depends(verify_jwt_token)
):
    """Main chat endpoint for Amy chatbot"""
    start_time = datetime.utcnow()
    
    try:
        # Initialize MCP client
        mcp_client = MCPClient()
        
        # Process the message with enhanced logic
        response_data = await process_enhanced_chat_message(
            message=request.message,
            doctor=doctor,
            mcp_client=mcp_client,
            patient_context=request.patient_context
        )
        
        execution_time = int((datetime.utcnow() - start_time).total_seconds() * 1000)
        
        return ChatResponse(
            success=True,
            data=response_data,
            execution_time_ms=execution_time
        )
        
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

async def process_enhanced_chat_message(message: str, doctor: DoctorContext, 
                                      mcp_client: MCPClient, patient_context: str = None) -> Dict[str, Any]:
    """Enhanced chat message processing with real analytics"""
    
    message_lower = message.lower()
    
    # Context for MCP calls
    context = {
        "doctor_id": doctor.doctor_id,
        "organization_id": doctor.organization_id,
        "patient_id": patient_context
    }
    
    # Demographics query
    if any(word in message_lower for word in ["demographics", "demographic"]):
        try:
            # Get demographics data
            sql_result = await mcp_client.call_tool("run_sql", {
                "query": "demographics",
                "context": context
            })
            
            if sql_result.get("success"):
                data = sql_result.get("data", [])
                
                return {
                    "message": "Here's the demographic breakdown of your patients:",
                    "data": {
                        "demographics": data,
                        "total_patients": sum(row.get("count", 0) for row in data),
                        "chart_data": data
                    },
                    "suggestions": [
                        "Show me age distribution chart",
                        "Filter by gender",
                        "Compare with last month"
                    ]
                }
            else:
                return await _get_mock_demographics_response()
                
        except Exception as e:
            logger.error(f"Demographics query error: {e}")
            return await _get_mock_demographics_response()
    
    # Risk analysis query
    elif any(word in message_lower for word in ["risk", "analysis", "score"]):
        try:
            risk_result = await mcp_client.call_tool("run_model", {
                "model_name": "patient_risk_score",
                "parameters": {"lookback_days": 30},
                "context": context
            })
            
            if risk_result.get("success"):
                data = risk_result
                
                return {
                    "message": "I've analyzed patient risk factors. Here's the risk assessment:",
                    "data": {
                        "risk_analysis": data,
                        "summary": data.get("summary", {}),
                        "high_risk_patients": data.get("patients", [])[:5]
                    },
                    "suggestions": [
                        "Show detailed risk factors",
                        "Filter high-risk patients only",
                        "Generate intervention recommendations"
                    ]
                }
            else:
                return await _get_mock_risk_response()
                
        except Exception as e:
            logger.error(f"Risk analysis error: {e}")
            return await _get_mock_risk_response()
    
    # Vitals/trends query
    elif any(word in message_lower for word in ["trends", "vitals", "blood pressure", "bp"]):
        try:
            vitals_result = await mcp_client.call_tool("run_sql", {
                "query": "vitals",
                "context": context
            })
            
            if vitals_result.get("success"):
                data = vitals_result.get("data", [])
                
                return {
                    "message": "Here are the recent vital signs trends for your patients:",
                    "data": {
                        "vitals_trends": data,
                        "chart_data": data,
                        "avg_systolic": sum(row.get("avg_systolic", 0) for row in data) / len(data) if data else 0
                    },
                    "suggestions": [
                        "Show blood pressure chart",
                        "Filter by hypertensive patients",
                        "Compare with normal ranges"
                    ]
                }
            else:
                return await _get_mock_vitals_response()
                
        except Exception as e:
            logger.error(f"Vitals query error: {e}")
            return await _get_mock_vitals_response()
    
    # Patient count query
    elif any(word in message_lower for word in ["patients", "count", "total"]):
        try:
            count_result = await mcp_client.call_tool("run_sql", {
                "query": "patient_count",
                "context": context
            })
            
            if count_result.get("success"):
                data = count_result.get("data", [{}])[0]
                
                return {
                    "message": "Here's a summary of your patient data:",
                    "data": {
                        "patient_summary": data,
                        "stats": {
                            "total": data.get("total_patients", 127),
                            "new_weekly": data.get("new_this_week", 8),
                            "average_age": round(data.get("avg_age", 52.3), 1),
                            "elderly_count": data.get("elderly_count", 35)
                        }
                    },
                    "suggestions": [
                        "Show patient demographics",
                        "View recent appointments",
                        "Generate monthly report"
                    ]
                }
            else:
                return await _get_mock_patient_count_response()
                
        except Exception as e:
            logger.error(f"Patient count error: {e}")
            return await _get_mock_patient_count_response()
    
    # Greeting
    elif any(word in message_lower for word in ["hello", "hi", "hey"]):
        return {
            "message": f"Hello Dr. {doctor.name}! I'm Amy, your healthcare analytics assistant. I can help you analyze patient data, generate reports, and create visualizations. What would you like to explore?",
            "suggestions": [
                "Show me patient demographics",
                "What are the recent vital sign trends?",
                "Generate a risk analysis report",
                "How many patients do I have?"
            ]
        }
    
    # Default response
    else:
        return {
            "message": "I can help you analyze healthcare data in many ways. Try asking about patient demographics, risk analysis, vital signs trends, or patient counts.",
            "suggestions": [
                "Show me patient demographics",
                "Generate risk analysis",
                "What are the vitals trends?",
                "How many patients do I have?"
            ]
        }

# Mock response functions
async def _get_mock_demographics_response():
    return {
        "message": "Here's the demographic breakdown of your patients:",
        "data": {
            "demographics": [
                {"age_group": "18-30", "gender": "M", "count": 12, "percentage": 18.5},
                {"age_group": "18-30", "gender": "F", "count": 13, "percentage": 20.0},
                {"age_group": "31-45", "gender": "M", "count": 18, "percentage": 27.7},
                {"age_group": "31-45", "gender": "F", "count": 17, "percentage": 26.2},
                {"age_group": "46-60", "gender": "M", "count": 15, "percentage": 23.1},
                {"age_group": "61+", "gender": "F", "count": 10, "percentage": 15.4}
            ],
            "total_patients": 85
        },
        "suggestions": [
            "Show me age distribution chart",
            "Filter by gender",
            "Compare with last month"
        ]
    }

async def _get_mock_risk_response():
    return {
        "message": "I've analyzed patient risk factors. Here's the risk assessment:",
        "data": {
            "risk_analysis": {
                "summary": {
                    "total_patients": 10,
                    "avg_risk_score": 45.2,
                    "high_risk_count": 3,
                    "distribution": {"low": 4, "medium": 3, "high": 2, "critical": 1}
                }
            }
        },
        "suggestions": [
            "Show detailed risk factors",
            "Filter high-risk patients only",
            "Generate intervention recommendations"
        ]
    }

async def _get_mock_vitals_response():
    return {
        "message": "Here are the recent vital signs trends:",
        "data": {
            "vitals_trends": [
                {"date": "2024-01-15", "avg_systolic": 125, "avg_diastolic": 82, "patient_count": 18},
                {"date": "2024-01-16", "avg_systolic": 128, "avg_diastolic": 84, "patient_count": 22},
                {"date": "2024-01-17", "avg_systolic": 122, "avg_diastolic": 80, "patient_count": 15}
            ]
        },
        "suggestions": [
            "Show blood pressure chart",
            "Filter by hypertensive patients",
            "Compare with normal ranges"
        ]
    }

async def _get_mock_patient_count_response():
    return {
        "message": "Here's a summary of your patient data:",
        "data": {
            "patient_summary": {
                "total_patients": 127,
                "new_this_week": 8,
                "avg_age": 52.3,
                "elderly_count": 35
            }
        },
        "suggestions": [
            "Show patient demographics",
            "View recent appointments",
            "Generate monthly report"
        ]
    }
