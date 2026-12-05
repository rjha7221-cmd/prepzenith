import express from 'express';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { hasAIConfigured } from '../utils/aiClient.js';

const router = express.Router();

// Enforce admin permission for all endpoints
router.use(authenticateToken);
router.use((req, res, next) => {
  const isOwnerAdmin = req.user?.email?.toLowerCase() === 'rjha7221@gmail.com';
  if (req.user && (req.user.role === 'admin' || isOwnerAdmin)) {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied: Admin role required' });
  }
});

// GET ALL ADMIN METRICS & REAL USER ANALYTICS
router.get('/stats', async (req, res) => {
  try {
    let users = [];
    let interviews = [];
    let resumes = [];
    let codingHistory = [];
    let aptitudeHistory = [];
    let companies = [];
    let questions = [];
    let feedbacks = [];
    let blogs = [];

    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      users = mockDb.users || [];
      interviews = mockDb.interview_history || [];
      resumes = mockDb.resumes || [];
      codingHistory = mockDb.coding_history || [];
      aptitudeHistory = mockDb.aptitude_history || [];
      companies = mockDb.companies || [];
      questions = mockDb.coding_questions || [];
      feedbacks = mockDb.feedback || [];
      blogs = mockDb.blogs || [];
    } else {
      const [usersRes, interviewsRes, resumesRes, codingHistRes, aptHistRes, companiesRes, questionsRes] = await Promise.all([
        db.query('SELECT * FROM users'),
        db.query('SELECT * FROM interview_history').catch(() => ({ rows: [] })),
        db.query('SELECT * FROM resumes').catch(() => ({ rows: [] })),
        db.query('SELECT * FROM coding_history').catch(() => ({ rows: [] })),
        db.query('SELECT * FROM aptitude_history').catch(() => ({ rows: [] })),
        db.query('SELECT * FROM companies').catch(() => ({ rows: [] })),
        db.query('SELECT * FROM coding_questions').catch(() => ({ rows: [] })),
      ]);
      users = usersRes.rows || [];
      interviews = interviewsRes.rows || [];
      resumes = resumesRes.rows || [];
      codingHistory = codingHistRes.rows || [];
      aptitudeHistory = aptHistRes.rows || [];
      companies = companiesRes.rows || [];
      questions = questionsRes.rows || [];

      try {
        const feedRes = await db.query('SELECT * FROM feedback');
        feedbacks = feedRes.rows || [];
      } catch {
        feedbacks = [];
      }

      try {
        const blogsRes = await db.query('SELECT * FROM blogs');
        blogs = blogsRes.rows || [];
      } catch {
        blogs = [];
      }
    }

    const toDateKey = (val) => {
      if (!val) return '';
      try {
        return new Date(val).toISOString().split('T')[0];
      } catch {
        return '';
      }
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const signedInToday = users.filter(u => toDateKey(u.last_active_date) === todayStr).length;
    const signedUpToday = users.filter(u => toDateKey(u.created_at) === todayStr).length;
    const adminCount = users.filter(u => u.role === 'admin' || (u.email || '').toLowerCase() === 'rjha7221@gmail.com').length;
    const studentCount = users.length - adminCount;

    // Build per-user real activity counts
    const interviewCounts = new Map();
    interviews.forEach(i => interviewCounts.set(i.user_id, (interviewCounts.get(i.user_id) || 0) + 1));

    const resumeCounts = new Map();
    resumes.forEach(r => resumeCounts.set(r.user_id, (resumeCounts.get(r.user_id) || 0) + 1));

    const codingCounts = new Map();
    codingHistory.forEach(c => codingCounts.set(c.user_id, (codingCounts.get(c.user_id) || 0) + 1));

    const aptitudeCounts = new Map();
    aptitudeHistory.forEach(a => aptitudeCounts.set(a.user_id, (aptitudeCounts.get(a.user_id) || 0) + 1));

    const formattedUsers = users
      .map(u => ({
        id: u.id,
        email: u.email,
        full_name: u.full_name || 'Student',
        role: (u.email || '').toLowerCase() === 'rjha7221@gmail.com' ? 'admin' : (u.role || 'student'),
        streak_count: u.streak_count || 0,
        coins: u.coins || 0,
        level: u.level || 1,
        xp_points: u.xp_points || 0,
        last_active_date: u.last_active_date || null,
        created_at: u.created_at || null,
        interviewCount: interviewCounts.get(u.id) || 0,
        resumeCount: resumeCounts.get(u.id) || 0,
        codingCount: codingCounts.get(u.id) || 0,
        aptitudeCount: aptitudeCounts.get(u.id) || 0,
      }))
      .sort((a, b) => new Date(b.last_active_date || b.created_at || 0).getTime() - new Date(a.last_active_date || a.created_at || 0).getTime());

    return res.json({
      activeUsers: users.length,
      signedInToday,
      signedUpToday,
      adminCount,
      studentCount,
      dailyInterviews: interviews.length,
      totalResumes: resumes.length,
      totalCodingSubmissions: codingHistory.length,
      totalAptitudeTests: aptitudeHistory.length,
      aiConfigured: hasAIConfigured(),
      questions: questions.map(q => ({ id: q.id, title: q.title, category: q.category || 'DSA', difficulty: q.difficulty || 'Easy' })),
      companies: companies.map(c => ({ id: c.id, name: c.name, difficulty: c.difficulty || 'Medium' })),
      users: formattedUsers,
      feedbacks,
      blogs
    });
  } catch (error) {
    console.error("Admin stats fetching error:", error);
    res.status(500).json({ message: 'Error retrieving system logs & databases' });
  }
});

// ADD NEW QUESTION
router.post('/questions', authenticateToken, async (req, res) => {
  const { title, category, difficulty } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Question Title is required' });
  }

  try {
    const qId = `q-${Date.now()}`;
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const newQ = {
        id: qId,
        title,
        description: 'New DSA coding challenge added by admin.',
        difficulty: difficulty || 'Easy',
        category: category || 'Arrays',
        base_code: { javascript: 'function solve() {\n  // Code here\n}' }
      };
      mockDb.coding_questions = mockDb.coding_questions || [];
      mockDb.coding_questions.push(newQ);
      db.mock.saveDb(mockDb);
      return res.json(newQ);
    } else {
      await db.query(
        'INSERT INTO coding_questions (id, title, description, difficulty, category) VALUES ($1, $2, $3, $4, $5)',
        [qId, title, 'New DSA coding challenge added by admin.', difficulty || 'Easy', category || 'Arrays']
      );
      return res.json({ id: qId, title, difficulty, category });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to add coding question to bank' });
  }
});

// ADD NEW COMPANY
router.post('/companies', authenticateToken, async (req, res) => {
  const { name, difficulty } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'Company Name is required' });
  }

  try {
    const cId = `c-${Date.now()}`;
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const newC = {
        id: cId,
        name,
        description: 'New placement recruiter profile configuration.',
        difficulty: difficulty || 'Medium',
        expected_topics: ['Arrays', 'SQL Queries'],
        interview_experiences: []
      };
      mockDb.companies = mockDb.companies || [];
      mockDb.companies.push(newC);
      db.mock.saveDb(mockDb);
      return res.json(newC);
    } else {
      await db.query(
        'INSERT INTO companies (id, name, description, difficulty) VALUES ($1, $2, $3, $4)',
        [cId, name, 'New placement recruiter profile configuration.', difficulty || 'Medium']
      );
      return res.json({ id: cId, name, difficulty });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to register recruiter company' });
  }
});

// SUBMIT USER FEEDBACK
router.post('/feedback', authenticateToken, async (req, res) => {
  const { rating, content } = req.body;
  if (!content) {
    return res.status(400).json({ message: 'Feedback text is required' });
  }

  try {
    const userRes = await db.query('SELECT full_name FROM users WHERE id = $1', [req.user.id]);
    const authorName = userRes.rows[0]?.full_name || 'Anonymous Student';
    
    const feedId = `f-${Date.now()}`;
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      mockDb.feedback = mockDb.feedback || [];
      const newFeed = {
        id: feedId,
        author: authorName,
        rating: rating || 5,
        content
      };
      mockDb.feedback.push(newFeed);
      db.mock.saveDb(mockDb);
      return res.json(newFeed);
    } else {
      // Save feedback in Postgres if table is created, or fallback gracefully
      try {
        await db.query(
          'INSERT INTO feedback (id, author, rating, content) VALUES ($1, $2, $3, $4)',
          [feedId, authorName, rating || 5, content]
        );
      } catch (sqlErr) {
        console.warn("Feedback table not created, running mock fallback:", sqlErr);
      }
      return res.json({ id: feedId, author: authorName, rating: rating || 5, content });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to record feedback' });
  }
});

// POST NEW BLOG ARTICLE
router.post('/blogs', authenticateToken, async (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Article title is required' });
  }

  try {
    const userRes = await db.query('SELECT full_name FROM users WHERE id = $1', [req.user.id]);
    const authorName = userRes.rows[0]?.full_name || 'Rishi Ojha';

    const blogId = `b-${Date.now()}`;
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      mockDb.blogs = mockDb.blogs || [];
      const newBlog = {
        id: blogId,
        title,
        author: authorName
      };
      mockDb.blogs.push(newBlog);
      db.mock.saveDb(mockDb);
      return res.json(newBlog);
    } else {
      try {
        await db.query(
          'INSERT INTO blogs (id, title, author) VALUES ($1, $2, $3)',
          [blogId, title, authorName]
        );
      } catch (sqlErr) {
        console.warn("Blogs table not created, running mock fallback:", sqlErr);
      }
      return res.json({ id: blogId, title, author: authorName });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to create blog post' });
  }
});

// GET DETAILED USER PROGRESS & HISTORY DIAGNOSTICS
router.get('/users/:userId/history', authenticateToken, async (req, res) => {
  const { userId } = req.params;

  try {
    let targetUser = null;
    let resumes = [];
    let interviews = [];
    let codingSubmissions = [];

    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      targetUser = mockDb.users.find(u => u.id === userId);
      if (targetUser) {
        resumes = (mockDb.resumes || []).filter(r => r.user_id === userId);
        interviews = (mockDb.interview_history || []).filter(h => h.user_id === userId);
        codingSubmissions = (mockDb.coding_history || []).filter(c => c.user_id === userId);
      }
    } else {
      const userRes = await db.query('SELECT id, email, full_name, level, coins, xp_points FROM users WHERE id = $1', [userId]);
      if (userRes.rows.length > 0) {
        targetUser = userRes.rows[0];
        
        const resumesRes = await db.query('SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
        resumes = resumesRes.rows;

        const interviewsRes = await db.query('SELECT * FROM interview_history WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
        interviews = interviewsRes.rows;

        const codingRes = await db.query('SELECT * FROM coding_history WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
        codingSubmissions = codingRes.rows;
      }
    }

    if (!targetUser) {
      return res.status(404).json({ message: 'Target user not found' });
    }

    res.json({
      user: {
        id: targetUser.id,
        email: targetUser.email,
        full_name: targetUser.full_name,
        level: targetUser.level || 1,
        coins: targetUser.coins || 0,
        xp_points: targetUser.xp_points || 0
      },
      resumes,
      interviews,
      coding: codingSubmissions
    });
  } catch (error) {
    console.error("Error retrieving student diagnostics:", error);
    res.status(500).json({ message: 'Error retrieving user history diagnostics logs' });
  }
});

export default router;
