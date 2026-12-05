import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET QUESTIONS BY SECTION
router.get('/questions', authenticateToken, async (req, res) => {
  const { section } = req.query; // 'Quantitative', 'Reasoning', 'English' or undefined

  try {
    let result;
    if (section) {
      result = await db.query('SELECT id, question, option_a, option_b, option_c, option_d, section, topic FROM aptitude_questions WHERE section = $1', [section]);
    } else {
      result = await db.query('SELECT id, question, option_a, option_b, option_c, option_d, section, topic FROM aptitude_questions');
    }

    if (result.rows.length === 0 && db.isMock()) {
      const mockDb = db.mock.getDb();
      let questions = mockDb.aptitude_questions.map(q => ({
        id: q.id,
        question: q.question,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        section: q.section
      }));
      if (section) {
        questions = questions.filter(q => q.section === section);
      }
      return res.json(questions);
    }

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching aptitude questions' });
  }
});

// SUBMIT APTITUDE TEST
router.post('/submit', authenticateToken, async (req, res) => {
  const { answers, section, questionIds } = req.body; // answers = { [questionId]: 'A' | 'B' | 'C' | 'D' }

  if (!answers || !section) {
    return res.status(400).json({ message: 'Answers and section are required' });
  }

  try {
    // 1. Fetch full questions with correct answers to verify
    let questions = [];
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      questions = mockDb.aptitude_questions.filter(q => q.section === section);
    } else {
      const result = await db.query('SELECT * FROM aptitude_questions WHERE section = $1', [section]);
      questions = result.rows;
    }

    if (questionIds && Array.isArray(questionIds)) {
      questions = questions.filter(q => questionIds.includes(q.id));
    }

    if (questions.length === 0) {
      return res.status(404).json({ message: 'No questions found for this section' });
    }

    let correctCount = 0;
    let incorrectCount = 0;
    const totalQuestions = questions.length;
    const details = [];

    questions.forEach(q => {
      const userAnswer = answers[q.id];
      const isCorrect = userAnswer === q.correct_option;
      
      if (userAnswer) {
        if (isCorrect) {
          correctCount++;
        } else {
          incorrectCount++;
        }
      }
      
      details.push({
        questionId: q.id,
        question: q.question,
        userAnswer: userAnswer || 'Skipped',
        correctAnswer: q.correct_option,
        isCorrect,
        explanation: q.explanation
      });
    });

    // Score calculation (e.g. +4 for correct, -1 for incorrect)
    const score = (correctCount * 4) - (incorrectCount * 1);
    
    // Save history
    const historyId = uuidv4();
    const historyRecord = {
      id: historyId,
      user_id: req.user.id,
      score,
      total_questions: totalQuestions,
      correct_answers: correctCount,
      incorrect_answers: incorrectCount,
      section,
      completed_at: new Date().toISOString()
    };

    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      mockDb.aptitude_history.push(historyRecord);
      
      // Update user stats
      const u = mockDb.users.find(item => item.id === req.user.id);
      if (u) {
        u.xp_points = (u.xp_points || 0) + 30; // 30 XP for completion
        u.coins = (u.coins || 0) + 10;
        
        // Level up check
        const xpNeeded = u.level * 100;
        if (u.xp_points >= xpNeeded) {
          u.level += 1;
          u.xp_points -= xpNeeded;
        }
      }
      db.mock.saveDb(mockDb);
    } else {
      await db.query(
        `INSERT INTO aptitude_history (id, user_id, score, total_questions, correct_answers, incorrect_answers, section) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          historyRecord.id, historyRecord.user_id, historyRecord.score, historyRecord.total_questions,
          historyRecord.correct_answers, historyRecord.incorrect_answers, historyRecord.section
        ]
      );
      await db.query('UPDATE users SET xp_points = xp_points + 30, coins = coins + 10 WHERE id = $1', [req.user.id]);
    }

    res.json({
      score,
      totalQuestions,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      details
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error processing aptitude submission' });
  }
});

// GET USER APTITUDE HISTORY
router.get('/history', authenticateToken, async (req, res) => {
  try {
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const history = mockDb.aptitude_history.filter(h => h.user_id === req.user.id);
      history.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));
      return res.json(history);
    } else {
      const result = await db.query(
        'SELECT * FROM aptitude_history WHERE user_id = $1 ORDER BY completed_at DESC',
        [req.user.id]
      );
      res.json(result.rows);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching aptitude history' });
  }
});

export default router;
