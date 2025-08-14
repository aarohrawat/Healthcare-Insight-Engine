'use client'

import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, User, Bot } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'amy';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  data?: any;
}

interface AmyChatbotProps {
  patientContext?: {
    id: string;
    name: string;
    mrn: string;
  };
}

const AmyChatbot: React.FC<AmyChatbotProps> = ({ patientContext }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'amy',
      content: "Hi! I'm Amy, your healthcare analytics assistant. How can I help you today?",
      timestamp: new Date(),
      suggestions: [
        "Show me patient demographics",
        "What are the recent trends?",
        "Generate a risk analysis report"
      ]
    }
  ]);
  
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Get demo token first
      const tokenResponse = await fetch('http://localhost:8000/demo-token');
      const tokenData = await tokenResponse.json();

      // Send message to Amy
      const response = await fetch('http://localhost:8000/api/v1/chat/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenData.access_token}`
        },
        body: JSON.stringify({
          message: inputValue,
          patient_context: patientContext?.id,
          session_id: `session_${Date.now()}`
        })
      });

      const data = await response.json();

      if (data.success) {
        const amyMessage: Message = {
          id: Date.now().toString(),
          type: 'amy',
          content: data.data.message,
          timestamp: new Date(),
          suggestions: data.data.suggestions,
          data: data.data.data
        };
        setMessages(prev => [...prev, amyMessage]);
      } else {
        throw new Error('Failed to get response from Amy');
      }
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: 'amy',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const toggleVoiceInput = () => {
    setIsListening(!isListening);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg border">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-blue-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Amy</h3>
            <p className="text-sm text-gray-500">Healthcare Analytics Assistant</p>
          </div>
        </div>
        {patientContext && (
          <div className="flex items-center space-x-2 text-sm">
            <User className="w-4 h-4" />
            <span className="font-medium">{patientContext.name}</span>
            <span className="text-gray-500">({patientContext.mrn})</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
              message.type === 'user' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-100 text-gray-900'
            }`}>
              <p className="text-sm">{message.content}</p>
              
              {/* Display data if available */}
              {message.data && (
                <div className="mt-2 p-2 bg-white bg-opacity-20 rounded text-xs">
                  <pre>{JSON.stringify(message.data, null, 2)}</pre>
                </div>
              )}
              
              {/* Suggestions */}
              {message.suggestions && (
                <div className="mt-2 space-y-1">
                  {message.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="block w-full text-left text-xs bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded border"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
              
              <div className="text-xs opacity-75 mt-1">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 px-4 py-2 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t p-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask Amy about patient data, analytics, or charts..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          
          <button
            onClick={toggleVoiceInput}
            className={`px-3 py-2 rounded-md transition-colors ${
              isListening 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          
          <button
            onClick={sendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AmyChatbot;
