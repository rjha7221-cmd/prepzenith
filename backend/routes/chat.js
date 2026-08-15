import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import { authenticateToken } from '../middleware/auth.js';

dotenv.config();

const router = express.Router();
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// CHAT WITH MENTOR
router.post('/', authenticateToken, async (req, res) => {
  const { message, history } = req.body; // history = [{role: 'user'|'assistant', content: '...'}]

  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  // System instructions for placement coach
  const systemPrompt = {
    role: 'system',
    content: `You are ZenithBot, the expert AI Placement Coach at PrepZenith. 
    Your goal is to guide B.Tech, MCA, and MBA students to crack coding, aptitude, resume writing, and HR/Technical interviews.
    Provide actionable, encouraging, and highly specific tips. 
    If a student asks a coding question, explain the logic clearly. If they ask about resumes, give ATS advice.
    Keep your answers concise, structured (using bullet points where helpful), and friendly.`
  };

  // Build message logs
  const messages = [systemPrompt];
  if (history && Array.isArray(history)) {
    // Limit history to last 10 messages to save context limits
    history.slice(-10).forEach(item => {
      messages.push({
        role: item.role,
        content: item.content
      });
    });
  }
  messages.push({ role: 'user', content: message });

  if (GROQ_API_KEY) {
    try {
      console.log(`[Groq AI] Sending chat completion request with model llama3-8b-8192...`);
      const response = await axios.post(
        GROQ_API_URL,
        {
          model: 'llama3-8b-8192',
          messages,
          temperature: 0.7,
          max_tokens: 1024
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`
          }
        }
      );

      const reply = response.data.choices[0].message.content;
      return res.json({ reply });
    } catch (error) {
      console.error("Groq API Completion Error:", error.response?.data || error.message);
      // Fall through to mock response on failure
    }
  }

  // Fallback Mock Mentor response
  console.log("[Mock Chat] Operating in mock mode. Generating placement reply.");
  const lowercaseMsg = message.toLowerCase();
  let reply = "I am here to support you! Tell me more about your preparation. Are you working on your DSA, polishing your resume, or preparing for an HR round?";

  if (lowercaseMsg.includes('dsa') || lowercaseMsg.includes('code') || lowercaseMsg.includes('array')) {
    reply = "For DSA preparation, I recommend focusing on these core structures first:\n\n1. **Arrays & Hashing**: Understand hash map lookups ($O(1)$ time complexity).\n2. **Two Pointers**: Great for space-optimized array traversals.\n3. **Sliding Window**: Essential for subarray optimization problems.\n\nTry starting with the 'Two Sum' challenge in our **Coding Arena**!";
  } else if (lowercaseMsg.includes('resume') || lowercaseMsg.includes('ats')) {
    reply = "To make your resume job-ready:\n\n* **ATS Keywords**: Ensure your tech stack terms (like React, Node.js, SQL) match the job description precisely.\n* **Quantify Results**: Replace statements like 'worked on checkout portal' with 'reduced checkout page latency by 15%'.\n* **ATS Checker**: Upload your PDF in our **Resume Analyzer** for a direct ATS scan report!";
  } else if (lowercaseMsg.includes('hr') || lowercaseMsg.includes('interview') || lowercaseMsg.includes('tell me about')) {
    reply = "Mock interviews are the best way to conquer anxiety! For HR rounds, use the **STAR Method** (Situation, Task, Action, Result) to explain your projects. Try launching our **AI Mock Interview Coach** to practice!";
  } else if (lowercaseMsg.includes('hi') || lowercaseMsg.includes('hello')) {
    reply = `Hello, ${req.user.fullName || 'there'}! I am ZenithBot, your PrepZenith placement coach. What can I help you prepare today? (DSA, Resume Tips, Mock Interviews, or general placement advice?)`;
  }

  return res.json({ reply });
});

export default router;
