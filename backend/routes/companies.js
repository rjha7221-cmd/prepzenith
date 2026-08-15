import express from 'express';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET ALL COMPANIES
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await db.query('SELECT id, name, logo_url, description, difficulty FROM companies');
    
    if (result.rows.length === 0) {
      const mockDb = db.mock.getDb();
      return res.json(mockDb.companies.map(c => ({
        id: c.id,
        name: c.name,
        logo_url: c.logo_url,
        description: c.description,
        difficulty: c.difficulty
      })));
    }
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving companies list' });
  }
});

// GET SINGLE COMPANY DETAILS & EXPERIENCES
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM companies WHERE id = $1', [req.params.id]);
    
    if (result.rows.length === 0) {
      const mockDb = db.mock.getDb();
      const company = mockDb.companies.find(c => c.id === req.params.id);
      if (company) return res.json(company);
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving company details' });
  }
});

export default router;
