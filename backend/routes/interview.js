import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { callAI, callAIJson, hasAIConfigured } from '../utils/aiClient.js';

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || '';

// Active in-memory session store (in a real app, this might go to Redis or DB)
const activeSessions = new Map();

// START AN INTERVIEW
router.post('/start', authenticateToken, async (req, res) => {
  const { type, roleTarget, behavioralTopic } = req.body; // type = 'HR' or 'Technical', roleTarget = e.g., 'React Developer'

  if (!type || !roleTarget) {
    return res.status(400).json({ message: 'Interview type and role target are required' });
  }

  const sessionId = uuidv4();
  
  try {
    // 1. Fetch user's latest resume skills/projects to personalize technical interview
    let resumeDetails = null;
    try {
      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const resumes = mockDb.resumes.filter(r => r.user_id === req.user.id);
        if (resumes.length > 0) {
          resumes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
          resumeDetails = resumes[0];
        }
      } else {
        const result = await db.query(
          'SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
          [req.user.id]
        );
        if (result.rows.length > 0) {
          resumeDetails = result.rows[0];
        }
      }
    } catch (e) {
      console.warn("Failed to retrieve resume for interview customization:", e.message);
    }

    // 2. Initialize AI opening question (Groq/Grok -> optional FastAPI -> fallback)
    let initialQuestion = "";
    const skills = resumeDetails?.skills_detected || [];
    const projects = resumeDetails?.projects || [];

    if (hasAIConfigured()) {
      try {
        initialQuestion = await callAI({
          messages: [
            {
              role: 'system',
              content: `You are an experienced ${type} interviewer hiring for a ${roleTarget} position.${type === 'HR' && behavioralTopic ? ` Focus the behavioral assessment on "${behavioralTopic}" using the STAR method.` : ''} Greet the candidate briefly and ask one clear, engaging opening question. If skills or projects are provided, tailor technical questions to them. Keep it to 2-3 sentences.`,
            },
            {
              role: 'user',
              content: `Interview Type: ${type}\nTarget Role: ${roleTarget}\nBehavioral Focus: ${behavioralTopic || 'General'}\nCandidate Skills: ${JSON.stringify(skills)}\nCandidate Projects: ${JSON.stringify(projects)}`,
            },
          ],
          temperature: 0.7,
          maxTokens: 200,
        });
      } catch (aiErr) {
        console.warn("AI /start failed, trying fallback:", aiErr.message);
      }
    }

    if (!initialQuestion && AI_SERVICE_URL) {
      try {
        const response = await axios.post(`${AI_SERVICE_URL}/interview/start`, {
          session_id: sessionId,
          type,
          role_target: roleTarget,
          skills,
          projects
        });
        initialQuestion = response.data.question;
      } catch (aiError) {
        console.warn("FastAPI AI service not available.");
      }
    }

    if (!initialQuestion) {
      if (type === 'HR') {
        initialQuestion = `Hello! Welcome to your HR mock interview. Let's start with a classic question: Tell me about yourself and your background.`;
      } else {
        const primarySkill = skills.length > 0 ? skills[0] : "Software Engineering";
        initialQuestion = `Welcome to your Technical interview for the ${roleTarget} role. Let's begin. Can you explain your experience working with ${primarySkill}?`;
      }
    }

    // 3. Store session context
    const sessionData = {
      sessionId,
      userId: req.user.id,
      type,
      roleTarget,
      transcript: [{ role: 'assistant', text: initialQuestion }],
      skills,
      projects
    };
    activeSessions.set(sessionId, sessionData);

    res.json({
      sessionId,
      question: initialQuestion
    });
  } catch (error) {
    console.error("Error starting interview session:", error);
    res.status(500).json({ message: 'Error starting interview' });
  }
});

// MESSAGE INTERACTION
router.post('/message', authenticateToken, async (req, res) => {
  const { sessionId, message, transcript: clientTranscript, type: clientType, roleTarget: clientRole } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ message: 'Session ID and message are required' });
  }

  let session = activeSessions.get(sessionId);
  if (!session && Array.isArray(clientTranscript)) {
    session = {
      sessionId,
      userId: req.user.id,
      type: clientType || 'HR',
      roleTarget: clientRole || 'Software Engineer',
      transcript: [...clientTranscript],
      skills: [],
      projects: []
    };
    activeSessions.set(sessionId, session);
  }
  if (!session) {
    return res.status(404).json({ message: 'Interview session not found or already finished' });
  }

  session.transcript.push({ role: 'user', text: message });

  try {
    let nextQuestion = "";
    const turnCount = session.transcript.filter(t => t.role === 'user').length;
    const lastAssistantQuestion = session.transcript
      .filter(t => t.role === 'assistant')
      .slice(-1)[0]?.text || "";

    if (hasAIConfigured()) {
      try {
        const transcriptFormatted = session.transcript
          .map(t => `${t.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${t.text}`)
          .join('\n');

        const aiResp = await callAIJson({
          messages: [
            {
              role: 'system',
              content: `You are conducting a ${session.type} mock interview for the role "${session.roleTarget}".
Candidate skills: ${JSON.stringify(session.skills || [])}.
Candidate projects: ${JSON.stringify(session.projects || [])}.
Current completed candidate turn count: ${turnCount} (target interview length: 5 questions).

Evaluate the candidate's latest reply to "${lastAssistantQuestion}".
Return ONLY valid JSON with:
- "isRelevant": boolean (false ONLY if the answer is gibberish, completely off-topic, or < 3 words without answering)
- "reply": string (If isRelevant is false, politely ask them to re-answer the question clearly and repeat the question. If isRelevant is true and turnCount < 5, give 1 sentence of specific constructive feedback and ask ONE new relevant follow-up question. If turnCount >= 5, give brief feedback and thank them, instructing them to click 'Finish & Grade' to view their performance report.)`,
            },
            {
              role: 'user',
              content: `Interview Transcript:\n${transcriptFormatted}`,
            },
          ],
          temperature: 0.65,
          maxTokens: 320,
        });

        if (aiResp && typeof aiResp.reply === 'string' && aiResp.reply.trim()) {
          if (aiResp.isRelevant === false) {
            session.transcript.pop();
          }
          nextQuestion = aiResp.reply.trim();
        }
      } catch (aiErr) {
        console.warn("AI /message failed, trying fallback:", aiErr.message);
      }
    }

    if (!nextQuestion && AI_SERVICE_URL) {
      try {
        const response = await axios.post(`${AI_SERVICE_URL}/interview/message`, {
          session_id: sessionId,
          message,
          transcript: session.transcript
        });
        nextQuestion = response.data.question;
      } catch (aiError) {
        console.warn("FastAPI AI service error.");
      }
    }

    if (!nextQuestion) {
      const userAnswersWords = message.toLowerCase().split(/\s+/).filter(Boolean);
      let isIrrelevant = false;

      // Simple heuristics to check if the answer matches the question context
      if (userAnswersWords.length < 3) {
        isIrrelevant = true;
      } else if (lastAssistantQuestion.toLowerCase().includes('yourself') && 
                 !message.toLowerCase().includes('i ') && !message.toLowerCase().includes('my') && !message.toLowerCase().includes('work') && !message.toLowerCase().includes('am')) {
        isIrrelevant = true;
      } else if (lastAssistantQuestion.toLowerCase().includes('strengths') && 
                 !message.toLowerCase().includes('strength') && !message.toLowerCase().includes('weakness') && !message.toLowerCase().includes('good') && !message.toLowerCase().includes('improve')) {
        isIrrelevant = true;
      } else if (lastAssistantQuestion.toLowerCase().includes('why should we hire you') && 
                 !message.toLowerCase().includes('hire') && !message.toLowerCase().includes('because') && !message.toLowerCase().includes('skills') && !message.toLowerCase().includes('company')) {
        isIrrelevant = true;
      }

      if (isIrrelevant) {
        nextQuestion = `Your answer does not match the question asked. Please review the question and provide the correct context. Let's try again: ${lastAssistantQuestion}`;
        // Remove the invalid user answer so they can re-try
        session.transcript.pop();
      } else {
        let feedback = "";
        const wordCount = message.trim().split(/\s+/).filter(Boolean).length;
        if (wordCount < 6) {
          feedback = "Your last answer was quite brief. In a real interview, you should elaborate more. ";
        } else {
          if (session.type === 'Technical') {
            const lowerAns = message.toLowerCase();
            const techKeywords = ["react", "node", "javascript", "typescript", "sql", "api", "database", "hook", "component", "state", "function", "array", "complexity", "optimization", "html", "css", "git", "structure", "algorithm", "design", "aws", "docker", "stack", "queue", "schema", "challenges", "resolved"];
            const matched = techKeywords.filter(kw => lowerAns.includes(kw));
            if (matched.length >= 2) {
              feedback = "That is correct and well-explained! ";
            } else {
              feedback = "I understand your point, but try to use more technical terms and explain the architectural details. ";
            }
          } else {
            feedback = "Got it! That is a well-structured and thoughtful response. ";
          }
        }

        if (session.type === 'HR') {
          if (turnCount === 1) {
            nextQuestion = `${feedback}Let's move to the next question: What would you say are your core strengths and weaknesses?`;
          } else if (turnCount === 2) {
            nextQuestion = `${feedback}Understood. Why are you interested in this position, and why should we hire you?`;
          } else if (turnCount === 3) {
            nextQuestion = `${feedback}Great. What are your short-term and long-term career goals? Where do you see yourself in 5 years?`;
          } else {
            nextQuestion = `${feedback}Thank you. That concludes all my questions. Please click 'Finish & Grade' to receive your performance report.`;
          }
        } else {
          // Technical
          const projects = session.projects || [];
          const projectTitle = (Array.isArray(projects) && projects.length > 0) 
            ? (projects[0].title || projects[0].name || "your main project") 
            : "your main project";
          
          if (turnCount === 1) {
            nextQuestion = `${feedback}Let's discuss your project: ${projectTitle}. What were the main technical challenges you faced, and how did you resolve them?`;
          } else if (turnCount === 2) {
            nextQuestion = `${feedback}Can you explain the database schema and choice of technology for that project?`;
          } else if (turnCount === 3) {
            nextQuestion = `${feedback}Excellent. Let's cover some fundamentals. Can you explain the difference between a stack and a queue, and give a real-world use case for both?`;
          } else {
            nextQuestion = `${feedback}Thank you. I have enough information for the technical evaluation. Please click 'Finish & Grade' to view your scorecard.`;
          }
        }
      }
    }

    session.transcript.push({ role: 'assistant', text: nextQuestion });
    res.json({ question: nextQuestion });
  } catch (error) {
    console.error("Error in interview flow:", error);
    res.status(500).json({ message: 'Error processing message' });
  }
});

// SUBMIT & SCORE INTERVIEW
router.post('/submit', authenticateToken, async (req, res) => {
  const { sessionId, tabSwitches, disqualified, transcript: clientTranscript, type: clientType, roleTarget: clientRole } = req.body;

  if (!sessionId) {
    return res.status(400).json({ message: 'Session ID is required' });
  }

  let session = activeSessions.get(sessionId);
  if (!session && Array.isArray(clientTranscript)) {
    session = {
      sessionId,
      userId: req.user.id,
      type: clientType || 'HR',
      roleTarget: clientRole || 'Software Engineer',
      transcript: [...clientTranscript],
      skills: [],
      projects: []
    };
  }
  if (!session) {
    return res.status(404).json({ message: 'Session not found' });
  }

  try {
    let evaluation = null;
    const userAnswersText = session.transcript.filter(t => t.role === 'user').map(t => t.text).join(' ');
    const totalWords = userAnswersText.split(/\s+/).filter(Boolean).length;

    if (!disqualified && totalWords > 5 && hasAIConfigured()) {
      try {
        const transcriptFormatted = session.transcript
          .map(t => `${t.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${t.text}`)
          .join('\n');

        const aiEval = await callAIJson({
          messages: [
            {
              role: 'system',
              content: `You are an expert technical & HR placement evaluator. Grade the candidate's ${session.type} interview for "${session.roleTarget}" strictly and fairly based on the transcript.
Return ONLY valid JSON with:
- "communication_score": integer 10-98
- "confidence_score": integer 10-98
- "grammar_score": integer 10-98
- "professional_score": integer 10-98
- "speaking_speed_wpm": integer 90-150
- "strong_topics": array of 2-3 short strings
- "weak_topics": array of 2-3 short strings
- "improvement_plan": array of 2-3 objects { "topic": string, "advice": string }
- "summary": 2-3 sentence constructive evaluation summary`,
            },
            {
              role: 'user',
              content: `Transcript:\n${transcriptFormatted}`,
            },
          ],
          temperature: 0.4,
          maxTokens: 700,
        });

        if (aiEval && typeof aiEval.communication_score === 'number') {
          const clamp = (n) => Math.min(98, Math.max(10, Math.round(Number(n) || 50)));
          let comm = clamp(aiEval.communication_score);
          let conf = clamp(aiEval.confidence_score);
          let gram = clamp(aiEval.grammar_score);
          let prof = clamp(aiEval.professional_score);

          if (tabSwitches && tabSwitches > 0) {
            const penalty = tabSwitches * 15;
            comm = Math.max(10, comm - penalty);
            conf = Math.max(10, conf - penalty);
            prof = Math.max(10, prof - penalty);
          }

          let summary = aiEval.summary || 'Interview evaluated by AI coach.';
          if (tabSwitches && tabSwitches > 0) {
            summary += ` Note: Candidate triggered ${tabSwitches} proctoring tab-switch warnings during this assessment session.`;
          }

          evaluation = {
            communication_score: comm,
            confidence_score: conf,
            grammar_score: gram,
            professional_score: prof,
            speaking_speed_wpm: Math.min(160, Math.max(80, Math.round(Number(aiEval.speaking_speed_wpm) || 120))),
            overall_score: Math.round((comm + conf + gram + prof) / 4),
            strong_topics: Array.isArray(aiEval.strong_topics) ? aiEval.strong_topics : ['Structured answers'],
            weak_topics: Array.isArray(aiEval.weak_topics) ? aiEval.weak_topics : ['Technical depth'],
            improvement_plan: Array.isArray(aiEval.improvement_plan) ? aiEval.improvement_plan : [],
            summary,
          };
        }
      } catch (aiErr) {
        console.warn("AI /submit evaluation failed, falling back:", aiErr.message);
      }
    }

    if (!evaluation && AI_SERVICE_URL) {
      try {
        const response = await axios.post(`${AI_SERVICE_URL}/interview/evaluate`, {
          session_id: sessionId,
          type: session.type,
          role_target: session.roleTarget,
          transcript: session.transcript
        });
        evaluation = response.data;
      } catch (aiError) {
        console.warn("FastAPI AI service unavailable.");
      }
    }

    if (!evaluation) {
      
      const userAnswers = session.transcript.filter(t => t.role === 'user').map(t => t.text).join(' ');
      const totalWords = userAnswers.split(/\s+/).filter(Boolean).length;
      
      const userTurns = session.transcript.filter(t => t.role === 'user');
      const numTurns = userTurns.length || 1;
      
      let totalLength = 0;
      let keywordsMatched = 0;
      let sentenceCount = 0;
      let uppercaseCount = 0;
      
      const techKeywords = ["react", "node", "javascript", "typescript", "sql", "api", "database", "hook", "component", "state", "function", "array", "complexity", "optimization", "html", "css", "git", "programming", "structure", "algorithm", "design", "aws", "docker"];
      const hrKeywords = ["team", "project", "work", "challenge", "strength", "weakness", "goal", "experience", "learn", "collaborate", "solve", "leadership", "communication", "role", "company", "culture", "passion", "grow"];
      const targetKeywords = session.type === 'HR' ? hrKeywords : techKeywords;
      
      userTurns.forEach(turn => {
        const txt = turn.text || "";
        const words = txt.split(/\s+/).filter(Boolean);
        totalLength += words.length;
        
        const txtLower = txt.toLowerCase();
        targetKeywords.forEach(kw => {
          if (txtLower.includes(kw)) {
            keywordsMatched++;
          }
        });
        
        sentenceCount += (txt.match(/[.!?]/g) || []).length;
        uppercaseCount += (txt.match(/[A-Z]/g) || []).length;
      });
      
      const avgWordsPerAnswer = totalLength / numTurns;
      
      let communication = 0;
      let confidence = 0;
      let grammar = 0;
      let professional = 0;
      let speaking_speed_wpm = 0;
      let overall = 0;
      let summary = "";

      if (totalLength > 5) {
        // Communication based on avg length and vocabulary depth
        if (avgWordsPerAnswer > 5) communication += 15;
        if (avgWordsPerAnswer > 15) communication += 25;
        if (avgWordsPerAnswer > 30) communication += 25;
        if (avgWordsPerAnswer > 45) communication += 15;
        communication += Math.min(18, keywordsMatched * 3);
        
        // Confidence based on length and uppercase syntax
        if (avgWordsPerAnswer > 8) confidence += 20;
        if (avgWordsPerAnswer > 20) confidence += 30;
        if (avgWordsPerAnswer > 35) confidence += 30;
        confidence += Math.min(18, uppercaseCount * 2);
        
        // Grammar based on punctuation structure
        if (sentenceCount >= numTurns) grammar += 40;
        else grammar += Math.round((sentenceCount / numTurns) * 30);
        if (uppercaseCount > 2) grammar += 30;
        if (totalLength > 10) grammar += 20;
        
        // Professional based strictly on keywords match
        if (avgWordsPerAnswer > 10) professional += 20;
        professional += Math.min(78, keywordsMatched * 8);

        // Cap all base scores at 98 max, 10 min
        communication = Math.min(98, Math.max(10, communication));
        confidence = Math.min(98, Math.max(10, confidence));
        grammar = Math.min(98, Math.max(10, grammar));
        professional = Math.min(98, Math.max(10, professional));
        
        speaking_speed_wpm = Math.min(155, Math.max(80, Math.round(110 + (Math.random() * 25))));

        // Apply Proctoring Penalties / Disqualification
        if (disqualified) {
          communication = 0;
          confidence = 0;
          grammar = 0;
          professional = 0;
          speaking_speed_wpm = 0;
        } else if (tabSwitches && tabSwitches > 0) {
          const penalty = tabSwitches * 15;
          communication = Math.max(10, communication - penalty);
          confidence = Math.max(10, confidence - penalty);
          professional = Math.max(10, professional - penalty);
        }

        overall = Math.round((communication + confidence + grammar + professional) / 4);
        summary = `The candidate demonstrated structural answer patterns. Speech was logical and vocabulary matched professional standards. Focus on detailing specific technical SDE trade-offs to improve impact.`;
        if (disqualified) {
          summary = `DISQUALIFIED: The candidate was automatically disqualified from the assessment due to multiple proctoring violations (switching tabs or leaving the screen).`;
        } else if (tabSwitches && tabSwitches > 0) {
          summary += ` Note: Candidate triggered ${tabSwitches} proctoring tab-switch warnings during this assessment session.`;
        }
      } else {
        // If answers are extremely short (rubbish/one-word/empty)
        communication = 0;
        confidence = 0;
        grammar = 0;
        professional = 0;
        speaking_speed_wpm = 0;
        overall = 0;
        summary = disqualified 
          ? `DISQUALIFIED: The candidate was automatically disqualified from the assessment due to multiple proctoring violations.`
          : `No detailed verbal or typed response was recorded during this interview session. To receive scores, please speak clearly and answer the questions with relevant technical vocabulary.`;
      }

      evaluation = {
        communication_score: communication,
        confidence_score: confidence,
        grammar_score: grammar,
        professional_score: professional,
        speaking_speed_wpm: speaking_speed_wpm,
        overall_score: overall,
        strong_topics: totalLength > 5 
          ? (session.type === 'HR' ? ["Core values clarity", "Career alignment", "Polite tone"] : ["Component design", "Project description", "Algorithm usage"])
          : ["None"],
        weak_topics: totalLength > 5 
          ? (session.type === 'HR' ? ["Quantifying experience details", "Salary negotiation phrasing"] : ["Database isolation level knowledge", "Time complexity calculations"])
          : ["Elaboration", "Technical vocabulary"],
        improvement_plan: totalLength > 5 ? [
          { topic: "Quantifying achievements", advice: "Add numbers to achievements (e.g. 'boosted speeds by 20%') instead of descriptive text." },
          { topic: "Theoretical depth", advice: "Review core OS, DBMS, and network protocols for deeper technical answers." }
        ] : [
          { topic: "Provide detailed answers", advice: "Try to explain concepts in 2-3 sentences instead of single words." },
          { topic: "Prepare tech keywords", advice: "Mention tech terms related to your role (e.g., hooks, states, schemas) to demonstrate expertise." }
        ],
        summary
      };
    }

    // Save history
    const historyId = uuidv4();
    const historyRecord = {
      id: historyId,
      user_id: session.userId,
      type: session.type,
      role_target: session.roleTarget,
      transcript: session.transcript,
      communication_score: evaluation.communication_score,
      grammar_score: evaluation.grammar_score,
      professional_score: evaluation.professional_score,
      confidence_score: evaluation.confidence_score,
      speaking_speed_wpm: evaluation.speaking_speed_wpm,
      overall_score: evaluation.overall_score,
      strong_topics: evaluation.strong_topics,
      weak_topics: evaluation.weak_topics,
      improvement_plan: evaluation.improvement_plan,
      summary: evaluation.summary,
      created_at: new Date().toISOString()
    };

    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      mockDb.interview_history.push(historyRecord);
      
      // Award points for completing an interview
      const u = mockDb.users.find(item => item.id === session.userId);
      if (u) {
        u.xp_points = (u.xp_points || 0) + 50;
        u.coins = (u.coins || 0) + 20;
      }
      db.mock.saveDb(mockDb);
    } else {
      await db.query(
        `INSERT INTO interview_history (id, user_id, type, role_target, transcript, communication_score, grammar_score, professional_score, confidence_score, speaking_speed_wpm, overall_score, strong_topics, weak_topics, improvement_plan, summary) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [
          historyRecord.id, historyRecord.user_id, historyRecord.type, historyRecord.role_target,
          JSON.stringify(historyRecord.transcript), historyRecord.communication_score,
          historyRecord.grammar_score, historyRecord.professional_score, historyRecord.confidence_score,
          historyRecord.speaking_speed_wpm, historyRecord.overall_score,
          historyRecord.strong_topics, historyRecord.weak_topics,
          JSON.stringify(historyRecord.improvement_plan), historyRecord.summary
        ]
      );
      await db.query('UPDATE users SET xp_points = xp_points + 50, coins = coins + 20 WHERE id = $1', [session.userId]);
    }

    // Remove active session
    activeSessions.delete(sessionId);

    res.json(historyRecord);
  } catch (error) {
    console.error("Error submitting interview:", error);
    res.status(500).json({ message: 'Error processing final evaluation' });
  }
});

// GET INTERVIEW HISTORY
router.get('/history', authenticateToken, async (req, res) => {
  try {
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const history = mockDb.interview_history.filter(h => h.user_id === req.user.id);
      history.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      res.json(history);
    } else {
      const result = await db.query(
        'SELECT * FROM interview_history WHERE user_id = $1 ORDER BY created_at DESC',
        [req.user.id]
      );
      res.json(result.rows);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching interview history' });
  }
});

export default router;
