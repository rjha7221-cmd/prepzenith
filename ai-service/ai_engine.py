import os
import json
import logging
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ai_engine")

# Configure Gemini API Key
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
    logger.info("Gemini API configured successfully.")
else:
    logger.warning("GEMINI_API_KEY environment variable not found. Operating in MOCK mode.")

def call_gemini(prompt: str, json_mode: bool = False) -> str:
    """Helper function to call Gemini API with fallback to mock data if key is missing."""
    if not api_key:
        logger.info("No Gemini API key. Generating mock response for prompt.")
        return get_mock_response(prompt)
        
    try:
        # Using gemini-2.5-flash as the standard fast LLM model
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Request JSON output structure if specified
        generation_config = {}
        if json_mode:
            generation_config = {"response_mime_type": "application/json"}
            
        response = model.generate_content(prompt, generation_config=generation_config)
        return response.text
    except Exception as e:
        logger.error(f"Error calling Gemini API: {e}. Falling back to mock response.")
        return get_mock_response(prompt)

def get_mock_response(prompt: str) -> str:
    """Intelligent fallback mock responses matching the requested schemas."""
    # 1. Resume Analysis Mock Response
    if "ATS score" in prompt or "Missing Skills" in prompt or "ATS check" in prompt:
        mock_data = {
            "ats_score": 82,
            "grammar_score": 88,
            "formatting_score": 75,
            "keywords_missing": ["Docker", "Redis", "Unit Testing", "CI/CD"],
            "suggestions": [
                "Include quantifiable metrics in your projects (e.g. 'Reduced API response times by 30% using caching').",
                "Add REST APIs or SQL databases under your skills list since your projects mention database work.",
                "Shorten your resume to exactly one page to optimize formatting score."
            ],
            "skills_detected": ["React.js", "JavaScript", "HTML", "CSS", "Python", "Node.js", "Express.js"],
            "education": [
                {"degree": "Bachelor of Technology in Computer Science", "school": "State Institute of Technology", "year": "2025"}
            ],
            "experience": [
                {"role": "Software Intern", "company": "Dev Solutions Corp", "duration": "4 months"}
            ],
            "projects": [
                {"title": "E-Commerce Shopping Cart", "tech": "React, Node.js", "description": "Developed a full-stack shopping portal with local checkout."}
            ]
        }
        return json.dumps(mock_data)
        
    # 2. Roadmap Mock Response
    elif "Roadmap" in prompt or "timeline" in prompt:
        mock_data = {
            "steps": [
                {
                    "title": "Month 1: Fundamentals of Coding & DSA",
                    "topics": ["Arrays", "Big-O Time Complexity", "Strings & Two Pointers", "Hashing"],
                    "goals": ["Solve 35 Easy DSA problems", "Optimize resume keywords"]
                },
                {
                    "title": "Month 2: Data Structures & Framework Deep Dive",
                    "topics": ["Stacks", "Queues", "Linked Lists", "React State Hooks & API Fetching"],
                    "goals": ["Solve 25 Medium DSA questions", "Build 1 personal responsive project"]
                },
                {
                    "title": "Month 3: Advanced DSA & Core Computer Science",
                    "topics": ["Trees & Graphs", "SQL vs NoSQL Schemas", "System Design Patterns", "Redux/Context API"],
                    "goals": ["Solve 15 Hard DSA questions", "Create 1 full-stack project with backend API integration"]
                },
                {
                    "title": "Month 4: Placements Prep & Mock Interviews",
                    "topics": ["Backtracking & Recursion", "Operating Systems & Networking concepts", "Behavioral Interview STAR Framework"],
                    "goals": ["Conduct 8 full-length Mock Interviews on InterviewAI", "Apply to placement drives"]
                }
            ]
        }
        return json.dumps(mock_data)
        
    # 3. Interview Evaluation Mock Response
    elif "communication_score" in prompt or "speaking_speed_wpm" in prompt:
        mock_data = {
            "communication_score": 85,
            "confidence_score": 80,
            "grammar_score": 90,
            "professional_score": 87,
            "speaking_speed_wpm": 142,
            "overall_score": 86,
            "strong_topics": ["Structured responses", "Polite and respectful communication style", "Clear technical project summary"],
            "weak_topics": ["Ambiguity on database index mechanics", "Under-explaining system scale tradeoffs"],
            "improvement_plan": [
                {"topic": "Database index optimization", "advice": "Study B-Trees and clustered/non-clustered indexes to explain query optimization with more confidence."},
                {"topic": "System Scale", "advice": "Detail how you would scale your project using load balancers and cache invalidation policies next time."}
            ],
            "summary": "Great interview! Your communication is highly structured and professional. Review indexing and caching to hit a perfect score next time."
        }
        return json.dumps(mock_data)
        
    # Default text output fallback
    return "Thank you for sharing. Could you elaborate on your experience with system architecture?"
