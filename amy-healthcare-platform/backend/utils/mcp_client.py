#!/usr/bin/env python3
"""
MCP Client for Amy Healthcare Analytics
Connects FastAPI backend to MCP server
"""

import asyncio
import httpx
import json
from typing import Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)

class MCPClient:
    """Client to communicate with MCP Server"""
    
    def __init__(self, mcp_url: str = "http://localhost:8001"):
        self.mcp_url = mcp_url
        self.client = None
        self.mcp_server = None
        
    async def initialize(self):
        """Initialize MCP client"""
        try:
            # Import the MCP server
            import sys
            import os
            sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', 'mcp-server'))
            
            from mcp_server import mcp_server
            self.mcp_server = mcp_server
            await self.mcp_server.initialize()
            
            logger.info("✅ MCP Client initialized successfully")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize MCP client: {e}")
            # Fallback to mock data
            logger.info("📊 Using mock data mode")
    
    async def call_tool(self, tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        """Call MCP tool and return results"""
        try:
            if self.mcp_server:
                # Direct call to MCP server
                result = await self.mcp_server.call_tool(tool_name, arguments)
                return result
            else:
                # Fallback mock data
                return await self._mock_tool_response(tool_name, arguments)
                
        except Exception as e:
            logger.error(f"Tool call error: {str(e)}")
            return await self._mock_tool_response(tool_name, arguments)
    
    async def _mock_tool_response(self, tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        """Generate mock responses for demo"""
        
        if tool_name == "run_sql":
            query = arguments.get("query", "").lower()
            
            if "total_patients" in query:
                return {
                    "success": True,
                    "result": {
                        "data": [{"total_patients": 127, "active_patients": 98, "new_this_month": 15}],
                        "row_count": 1
                    }
                }
            
            elif "demographics" in query:
                return {
                    "success": True,
                    "result": {
                        "data": [
                            {"age_group": "18-30", "count": 25, "percentage": 19.7},
                            {"age_group": "31-45", "count": 35, "percentage": 27.6},
                            {"age_group": "46-60", "count": 42, "percentage": 33.1},
                            {"age_group": "61+", "count": 25, "percentage": 19.7}
                        ],
                        "row_count": 4
                    }
                }
            
            elif "vitals" in query or "blood" in query:
                return {
                    "success": True,
                    "result": {
                        "data": [
                            {"date": "2024-08-10", "avg_systolic": 125, "avg_diastolic": 82, "patient_count": 18},
                            {"date": "2024-08-11", "avg_systolic": 123, "avg_diastolic": 80, "patient_count": 20},
                            {"date": "2024-08-12", "avg_systolic": 127, "avg_diastolic": 84, "patient_count": 16},
                            {"date": "2024-08-13", "avg_systolic": 122, "avg_diastolic": 79, "patient_count": 22},
                            {"date": "2024-08-14", "avg_systolic": 124, "avg_diastolic": 81, "patient_count": 19}
                        ],
                        "row_count": 5
                    }
                }
            
            else:
                return {
                    "success": True,
                    "result": {
                        "data": [{"message": "Query processed", "rows_affected": 1}],
                        "row_count": 1
                    }
                }
        
        elif tool_name == "run_model":
            model_name = arguments.get("model_name")
            
            if model_name == "patient_risk_score":
                return {
                    "success": True,
                    "result": {
                        "model": "patient_risk_score",
                        "patients": [
                            {
                                "patient_id": "P001",
                                "age": 65,
                                "comorbidities": 3,
                                "systolic_bp": 145,
                                "risk_score": 78.5,
                                "risk_category": "High",
                                "factors": {
                                    "age_contribution": 27.6,
                                    "comorbidity_contribution": 24.0,
                                    "bp_contribution": 26.9
                                }
                            },
                            {
                                "patient_id": "P002",
                                "age": 45,
                                "comorbidities": 1,
                                "systolic_bp": 130,
                                "risk_score": 35.2,
                                "risk_category": "Medium",
                                "factors": {
                                    "age_contribution": 15.8,
                                    "comorbidity_contribution": 8.0,
                                    "bp_contribution": 11.4
                                }
                            }
                        ],
                        "summary": {
                            "total_patients": 10,
                            "avg_risk_score": 42.3,
                            "high_risk_count": 3,
                            "distribution": {
                                "low": 4,
                                "medium": 3,
                                "high": 2,
                                "critical": 1
                            }
                        }
                    }
                }
            
            elif model_name == "readmission_prediction":
                return {
                    "success": True,
                    "result": {
                        "model": "readmission_prediction",
                        "patient_id": arguments.get("parameters", {}).get("patient_id", "P001"),
                        "readmission_probability": 0.387,
                        "risk_level": "Medium",
                        "risk_factors": ["Multiple comorbidities", "Previous admissions"],
                        "recommendations": [
                            "Schedule follow-up within 48-72 hours",
                            "Ensure medication reconciliation",
                            "Coordinate with primary care provider"
                        ],
                        "model_confidence": 0.87
                    }
                }
        
        elif tool_name == "gen_chart":
            data = arguments.get("data", [])
            chart_type = arguments.get("chart_type", "line")
            config = arguments.get("config", {})
            
            # Generate chart spec
            if data and len(data) > 0:
                fields = list(data[0].keys())
                x_field = fields[0] if fields else "x"
                y_field = fields[1] if len(fields) > 1 else "y"
            else:
                x_field, y_field = "x", "y"
            
            chart_spec = {
                "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
                "data": {"values": data},
                "mark": {"type": chart_type, "tooltip": True},
                "encoding": {
                    "x": {"field": x_field, "type": "ordinal" if chart_type == "bar" else "temporal"},
                    "y": {"field": y_field, "type": "quantitative"}
                },
                "width": config.get("width", 400),
                "height": config.get("height", 300),
                "title": config.get("title", "Healthcare Analytics Chart")
            }
            
            return {
                "success": True,
                "result": {
                    "vega_lite_spec": chart_spec,
                    "chart_type": chart_type,
                    "data_points": len(data)
                }
            }
        
        return {
            "success": False,
            "error": f"Unknown tool: {tool_name}"
        }
