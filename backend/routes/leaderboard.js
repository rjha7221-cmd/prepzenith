import express from 'express';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET LEADERBOARD
router.get('/', authenticateToken, async (req, res) => {
  try {
    let users = [];
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      users = [...mockDb.users];
    } else {
      const result = await db.query(
        'SELECT id, full_name, avatar_url, xp_points, streak_count, level FROM users ORDER BY level DESC, xp_points DESC LIMIT 50'
      );
      users = result.rows;
    }

    // Sort mock data if needed
    users.sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      return b.xp_points - a.xp_points;
    });

    const formattedLeaderboard = users.map((u, index) => ({
      rank: index + 1,
      id: u.id,
      fullName: u.full_name,
      avatarUrl: u.avatar_url || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
      xpPoints: u.xp_points,
      streakCount: u.streak_count,
      level: u.level
    }));

    res.json(formattedLeaderboard);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving leaderboard' });
  }
});

export default router;
