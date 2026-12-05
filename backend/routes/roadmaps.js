import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { callAIJson, hasAIConfigured } from '../utils/aiClient.js';

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || '';

// GET CURRENT USER ROADMAP
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const userRoadmaps = mockDb.roadmaps.filter(r => r.user_id === req.user.id);
      if (userRoadmaps.length === 0) {
        return res.json(null);
      }
      userRoadmaps.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return res.json(userRoadmaps[0]);
    } else {
      const result = await db.query(
        'SELECT * FROM roadmaps WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
        [req.user.id]
      );
      if (result.rows.length === 0) {
        return res.json(null);
      }
      res.json(result.rows[0]);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving roadmap' });
  }
});

// GENERATE NEW ROADMAP
router.post('/generate', authenticateToken, async (req, res) => {
  const { targetCompany, role } = req.body;

  if (!targetCompany || !role) {
    return res.status(400).json({ message: 'Target company and role are required' });
  }

  try {
    let steps = [];
    if (hasAIConfigured()) {
      try {
        const aiRoadmap = await callAIJson({
          messages: [
            {
              role: 'system',
              content:
                'You are an expert technical placement strategist. Return ONLY valid JSON with a "steps" array of exactly 4 monthly phases. Each phase must have "title" (string, e.g. "Month 1: ..."), "topics" (array of 4-5 concise strings), and "goals" (array of 2-3 actionable strings).',
            },
            {
              role: 'user',
              content: `Create a personalized 4-month placement preparation roadmap for targeting ${targetCompany} for the role of ${role}. Include company-specific DSA, core CS, system design, and interview prep topics.`,
            },
          ],
          temperature: 0.6,
          maxTokens: 1200,
        });
        if (Array.isArray(aiRoadmap?.steps) && aiRoadmap.steps.length > 0) {
          steps = aiRoadmap.steps;
        }
      } catch (aiErr) {
        console.warn("AI roadmap generation failed, trying fallback:", aiErr.message);
      }
    }

    if (steps.length === 0 && AI_SERVICE_URL) {
      try {
        const response = await axios.post(`${AI_SERVICE_URL}/roadmap/generate`, {
          target_company: targetCompany,
          role: role
        });
        steps = response.data.steps;
      } catch (aiError) {
        console.warn("FastAPI AI service not available.");
      }
    }

    if (!Array.isArray(steps) || steps.length === 0) {
      steps = [
        {
          title: "Month 1: Core Algorithms & Foundations",
          topics: ["Arrays & Hashing", "Two Pointers", "Sorting Algorithms", "Space-Time Complexity (Big O)"],
          goals: ["Solve 30 Easy DSA Questions", "Build basic resume profile"]
        },
        {
          title: "Month 2: Advanced Data Structures & Tech Stack",
          topics: ["Stacks & Queues", "Linked Lists", "React Components", "State Management & Hooks"],
          goals: ["Solve 20 Medium DSA Questions", "Create one full-stack portfolio project"]
        },
        {
          title: "Month 3: System Design & Frameworks",
          topics: ["Trees & Graphs", "API Design (REST & GraphQL)", "SQL Database Schema Design", "Caching & Load Balancers"],
          goals: ["Solve 15 Hard DSA Questions", "Complete mock system design interviews"]
        },
        {
          title: "Month 4: Mock Interviews & Revision",
          topics: ["Recursion & Backtracking", "Behavioral Interview Prep (STAR method)", "Resume Tuning & ATS Optimization"],
          goals: ["Perform 10 AI HR & Technical Mock Interviews", "Apply to target companies"]
        }
      ];
    }

    const roadmapRecord = {
      id: uuidv4(),
      user_id: req.user.id,
      target_company: targetCompany,
      role,
      duration_months: 4,
      steps,
      created_at: new Date().toISOString()
    };

    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      mockDb.roadmaps.push(roadmapRecord);
      
      // Award XP for creating roadmap
      const u = mockDb.users.find(item => item.id === req.user.id);
      if (u) {
        u.xp_points = (u.xp_points || 0) + 15;
      }
      db.mock.saveDb(mockDb);
    } else {
      await db.query(
        'INSERT INTO roadmaps (id, user_id, target_company, role, duration_months, steps) VALUES ($1, $2, $3, $4, $5, $6)',
        [roadmapRecord.id, roadmapRecord.user_id, roadmapRecord.target_company, roadmapRecord.role, roadmapRecord.duration_months, JSON.stringify(roadmapRecord.steps)]
      );
      await db.query('UPDATE users SET xp_points = xp_points + 15 WHERE id = $1', [req.user.id]);
    }

    res.status(201).json(roadmapRecord);
  } catch (error) {
    console.error("Error generating roadmap:", error);
    res.status(500).json({ message: 'Error generating roadmap' });
  }
});

export default router;
