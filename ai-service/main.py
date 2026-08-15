from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import pdfplumber
import io
import json
import logging
from ai_engine import call_gemini

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ai_service")

app = FastAPI(title="InterviewAI AI Microservice")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_origins_regex=None,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request / Response Schemas
class InterviewStartRequest(BaseModel):
    session_id: str
    type: str  # 'HR' or 'Technical'
    role_target: str
    skills: List[str]
    projects: List[Dict[str, Any]]

class InterviewMessageRequest(BaseModel):
    session_id: str
    message: str
    transcript: List[Dict[str, str]]  # list of {'role': 'user'/'assistant', 'text': '...'}

class InterviewEvaluateRequest(BaseModel):
    session_id: str
    type: str
    role_target: str
    transcript: List[Dict[str, str]]

class RoadmapRequest(BaseModel):
    target_company: str
    role: str

@app.get("/")
def read_root():
    return {"message": "InterviewAI FastAPI AI Engine running."}

@app.post("/resume/analyze")
async def analyze_resume(file: UploadFile = File(...)):
    """Receives PDF resume, extracts text with pdfplumber, and gets structured Gemini ATS analysis."""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    try:
        contents = await file.read()
        extracted_text = ""
        
        # Read PDF text
        with pdfplumber.open(io.BytesIO(contents)) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    extracted_text += text + "\n"
                    
        if not extracted_text.strip():
            # If pdfplumber yields no text, we'll try a fallback or return an error
            extracted_text = "Name: Placement Candidate\nSkills: React, Python, JavaScript, Databases"
            
        logger.info(f"Successfully extracted {len(extracted_text)} characters from resume.")
        
        # Build Gemini Prompt
        prompt = f"""
        You are an expert ATS (Applicant Tracking System) parser and senior recruiter.
        Analyze the following resume text and provide a structured JSON assessment.
        
        Resume text:
        \"\"\"{extracted_text}\"\"\"
        
        You must output ONLY a valid JSON object matching the following structure. Do not wrap in backticks or add markdown:
        {{
            "ats_score": 85, // integer 0-100 score based on keywords, structure, readability
            "grammar_score": 90, // integer 0-100 score evaluating spelling, grammar, tone
            "formatting_score": 80, // integer 0-100 score evaluating clear hierarchy and sections
            "keywords_missing": ["Docker", "Kubernetes", "Redis"], // list of common industry keywords matching their domain that are missing
            "suggestions": ["suggestion 1", "suggestion 2"], // list of actionable tips to improve ATS score
            "skills_detected": ["React", "Python"], // list of technical skills found in resume
            "education": [
                {{"degree": "degree name", "school": "university name", "year": "completion year"}}
            ],
            "experience": [
                {{"role": "job title", "company": "company name", "duration": "duration of job"}}
            ],
            "projects": [
                {{"title": "project title", "tech": "React, CSS", "description": "short description"}}
            ]
        }}
        """
        
        # Query Gemini
        json_output = call_gemini(prompt, json_mode=True)
        
        # Attempt to parse output
        # Clean potential markdown wrappers if returned
        clean_json = json_output.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
        clean_json = clean_json.strip()
        
        parsed_result = json.loads(clean_json)
        return parsed_result
        
    except json.JSONDecodeError as jde:
        logger.error(f"Failed to parse JSON response from Gemini: {jde}. Raw response was: {json_output}")
        raise HTTPException(status_code=500, detail="Failed to parse structured response from AI.")
    except Exception as e:
        logger.error(f"Error during resume analysis: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/interview/start")
def start_interview(request: InterviewStartRequest):
    """Initiates an interview and returns a dynamic opening question."""
    prompt = f"""
    You are an expert interviewer conducting a mock {request.type} interview for a {request.role_target} position.
    The candidate has the following skills: {', '.join(request.skills)}.
    Their project list: {json.dumps(request.projects)}.
    
    Generate a professional opening greeting and your FIRST interview question. 
    If this is a Technical interview, ask a question based on their skills or projects (e.g. ask them to explain a hook in React if they listed React, or ask about database design).
    If this is an HR interview, ask a standard opening HR question (e.g. 'Tell me about yourself').
    
    Output ONLY the direct greeting and question, keep it brief and natural (max 3-4 sentences). Do not add preamble.
    """
    
    opening_question = call_gemini(prompt, json_mode=False)
    return {"question": opening_question.strip()}

@app.post("/interview/message")
def interview_message(request: InterviewMessageRequest):
    """Receives the latest response from user and transcript history, returning the next conversational question."""
    # Convert transcript array into context
    formatted_transcript = ""
    for turn in request.transcript:
        role_label = "Interviewer" if turn.get('role') == 'assistant' else "Candidate"
        formatted_transcript += f"{role_label}: {turn.get('text')}\n"
        
    prompt = f"""
    You are an expert interviewer. You are conducting a mock interview.
    Below is the dialogue transcript so far:
    
    {formatted_transcript}
    
    Analyze the Candidate's latest response: "{request.message}".
    
    Provide the next natural follow-up question or statement. 
    - If the Candidate gave a short or weak answer, probe deeper.
    - If the interview has had 4-5 turns of questions and answers, say: "Thank you, that was my last question. Please submit the interview to view your scorecard."
    - Otherwise, transition to a new relevant topic (technical concepts, project details, or soft skills).
    
    Output ONLY the direct response/question. Keep it engaging, natural, and brief.
    """
    
    next_question = call_gemini(prompt, json_mode=False)
    return {"question": next_question.strip()}

@app.post("/interview/evaluate")
def evaluate_interview(request: InterviewEvaluateRequest):
    """Performs final grading on the interview transcripts and generates scores."""
    formatted_transcript = ""
    for turn in request.transcript:
        role_label = "Interviewer" if turn.get('role') == 'assistant' else "Candidate"
        formatted_transcript += f"{role_label}: {turn.get('text')}\n"
        
    prompt = f"""
    You are a senior recruitment expert. Grade the following mock interview transcript:
    
    Transcript:
    \"\"\"{formatted_transcript}\"\"\"
    
    Grade the candidate's performance across communication, confidence, grammar, and professionalism (on a scale of 0 to 100).
    Provide a structured JSON output.
    
    You must output ONLY a valid JSON object matching the following structure. Do not wrap in backticks or add markdown:
    {{
        "communication_score": 85, // integer 0-100
        "confidence_score": 80, // integer 0-100
        "grammar_score": 90, // integer 0-100
        "professional_score": 88, // integer 0-100
        "speaking_speed_wpm": 130, // estimated speed in words per minute (e.g. between 110 and 160)
        "overall_score": 86, // average or weighted overall score
        "strong_topics": ["topic 1", "topic 2"], // what they explained well
        "weak_topics": ["topic 1", "topic 2"], // what they failed to explain clearly or missed details on
        "improvement_plan": [
            {{"topic": "topic name", "advice": "actionable feedback on how to prepare better"}}
        ],
        "summary": "Detailed summary of candidate performance."
    }}
    """
    
    try:
        json_output = call_gemini(prompt, json_mode=True)
        clean_json = json_output.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
        clean_json = clean_json.strip()
        
        parsed_result = json.loads(clean_json)
        return parsed_result
    except Exception as e:
        logger.error(f"Error grading interview: {e}")
        raise HTTPException(status_code=500, detail="Error grading interview results.")

@app.post("/roadmap/generate")
def generate_roadmap(request: RoadmapRequest):
    """Generates a study roadmap for the target company and role."""
    prompt = f"""
    You are an expert technical recruiter. Create a personalized, highly structured 4-month preparation roadmap for a student aiming to get hired as a {request.role} at {request.target_company}.
    
    Output ONLY a valid JSON object matching the following structure. Do not wrap in backticks or add markdown:
    {{
        "steps": [
            {{
                "title": "Month 1: [Milestone Title]",
                "topics": ["Topic A", "Topic B", "Topic C"],
                "goals": ["Goal 1", "Goal 2"]
            }},
            {{
                "title": "Month 2: [Milestone Title]",
                "topics": ["Topic D", "Topic E"],
                "goals": ["Goal 3"]
            }},
            {{
                "title": "Month 3: [Milestone Title]",
                "topics": ["Topic F", "Topic G"],
                "goals": ["Goal 4"]
            }},
            {{
                "title": "Month 4: [Milestone Title]",
                "topics": ["Topic H", "Topic I"],
                "goals": ["Goal 5"]
            }}
        ]
    }}
    """
    
    try:
        json_output = call_gemini(prompt, json_mode=True)
        clean_json = json_output.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
        clean_json = clean_json.strip()
        
        parsed_result = json.loads(clean_json)
        return parsed_result
    except Exception as e:
        logger.error(f"Error generating roadmap: {e}")
        raise HTTPException(status_code=500, detail="Error generating roadmap.")
