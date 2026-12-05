import express from 'express';
import nodemailer from 'nodemailer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import dns from 'dns';
import axios from 'axios';
import https from 'https';
import { OAuth2Client } from 'google-auth-library';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Multer for Avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    cb(null, dest);
  },
  filename: (req, file, cb) => cb(null, `avatar-${Date.now()}-${file.originalname}`)
});
const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /\.(jpg|jpeg|png|webp|gif|heic)$/i;
    const isMimeImage = file.mimetype.startsWith('image/');
    const isExtImage = filetypes.test(file.originalname);
    if (isMimeImage || isExtImage) {
      return cb(null, true);
    }
    cb(new Error("Only images (jpg, jpeg, png, webp, gif) are allowed"));
  }
});

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'interviewai_secret_key_12345';

// In-memory verification registry for OTPs
const activeOtps = {};

// SIGNUP
router.post('/signup', async (req, res) => {
  const { email, password, fullName, otp } = req.body;

  if (!email || !password || !fullName || !otp) {
    return res.status(400).json({ message: 'All fields including email verification OTP are required' });
  }

  const sanitizedEmail = email.trim().toLowerCase();

  // Enforce valid email criteria
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(sanitizedEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address structure (e.g. name@domain.com).' });
  }

  // Verify OTP
  const record = activeOtps[sanitizedEmail];
  if (!record) {
    return res.status(400).json({ message: 'Verification OTP not found. Please request an OTP code first.' });
  }

  if (Date.now() > record.expiresAt) {
    delete activeOtps[sanitizedEmail];
    return res.status(400).json({ message: 'Verification OTP has expired. Please request a new code.' });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ message: 'Invalid verification OTP code. Please enter the correct code.' });
  }

  // Clear OTP once validated
  delete activeOtps[sanitizedEmail];

  try {
    // Check if user already exists
    const userExist = await db.query('SELECT * FROM users WHERE email = $1', [sanitizedEmail]);
    if (userExist.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = uuidv4();

    // Insert user
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const newUser = {
        id: userId,
        email: sanitizedEmail,
        password_hash: passwordHash,
        full_name: fullName,
        role: 'student',
        streak_count: 1,
        last_active_date: new Date().toISOString().split('T')[0],
        xp_points: 50,
        coins: 100,
        level: 1,
        created_at: new Date().toISOString()
      };
      mockDb.users.push(newUser);
      db.mock.saveDb(mockDb);
      
      const token = jwt.sign({ id: newUser.id, email: newUser.email, fullName: newUser.full_name, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({ token, user: { id: newUser.id, email: newUser.email, fullName: newUser.full_name, role: newUser.role, streakCount: newUser.streak_count, xpPoints: newUser.xp_points, coins: newUser.coins, level: newUser.level } });
    } else {
      const result = await db.query(
        'INSERT INTO users (id, email, password_hash, full_name, streak_count, last_active_date, xp_points, coins, level) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
        [userId, sanitizedEmail, passwordHash, fullName, 1, new Date(), 50, 100, 1]
      );
      const user = result.rows[0];
      const token = jwt.sign({ id: user.id, email: user.email, fullName: user.full_name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({ token, user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role, streakCount: user.streak_count, xpPoints: user.xp_points, coins: user.coins, level: user.level } });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error during registration' });
  }
});

// SEND OTP (Generates a random 6-digit OTP and sends it via Resend API to the user's inbox)
router.post('/send-otp', async (req, res) => {
  const { email, type } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email address is required' });
  }

  const sanitizedEmail = email.trim().toLowerCase();
  
  try {
    const checkUser = await db.query('SELECT * FROM users WHERE email = $1', [sanitizedEmail]);
    
    if (type === 'signup') {
      if (checkUser.rows.length > 0) {
        return res.status(400).json({ message: 'Email already registered. Please Sign In.' });
      }
    } else {
      if (checkUser.rows.length === 0) {
        return res.status(404).json({ message: 'Email address not found. Please Sign Up first.' });
      }
    }
    
    // Generate a random 6-digit OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store in-memory with a 5 minute expiration keyed by sanitizedEmail
    activeOtps[sanitizedEmail] = {
      otp: otpCode,
      expiresAt: Date.now() + 5 * 60 * 1000
    };

    // Configure dynamic SMTP transporter (as local/backup fallback)
    const dnsLookup = (hostname, options, callback) => {
      dns.lookup(hostname, { ...options, family: 4 }, callback);
    };

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '465'),
      secure: (process.env.SMTP_PORT || '465') === '465',
      auth: {
        user: process.env.SMTP_USER || 'rjha7221@gmail.com',
        pass: process.env.SMTP_PASS || ''
      },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000,
      lookup: dnsLookup
    });

    const mailOptions = {
      from: `"PrepZenith Student Hub" <${process.env.SMTP_USER || 'rjha7221@gmail.com'}>`,
      to: email,
      subject: 'Your PrepZenith Verification Code',
      text: `Hello,\n\nYour 6-digit verification code is: ${otpCode}\n\nThis code will expire in 5 minutes. Please do not share this OTP with anyone.\n\nBest regards,\nPrepZenith Team`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; max-width: 500px; margin: auto;">
          <h2 style="color: #4f46e5; text-align: center; text-transform: uppercase;">PrepZenith</h2>
          <hr style="border: 0; border-top: 1px solid #e2e8f0;" />
          <p style="font-size: 14px; color: #334155;">Hello,</p>
          <p style="font-size: 14px; color: #334155;">Your 6-digit placement portal verification code is:</p>
          <div style="font-size: 24px; font-weight: bold; color: #4f46e5; text-align: center; padding: 15px; background: #ffffff; border-radius: 8px; border: 1px dashed #c084fc; letter-spacing: 4px; margin: 15px 0;">
            ${otpCode}
          </div>
          <p style="font-size: 11px; color: #64748b; text-align: center;">This code will expire in 5 minutes. Please do not share this OTP with anyone.</p>
        </div>
      `
    };

    // Attempt to send via Resend API (First Choice for Cloud Production)
    try {
      const resendApiKey = process.env.RESEND_API_KEY;
      if (!resendApiKey) {
        throw new Error('RESEND_API_KEY is not set');
      }

      await axios.post('https://api.resend.com/emails', {
        from: 'onboarding@resend.dev',
        to: email,
        subject: 'Your PrepZenith Verification Code',
        html: mailOptions.html
      }, {
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        httpsAgent: new https.Agent({ family: 4 }), // Force IPv4 resolution to bypass Render outbound IPv6 issue
        timeout: 5000
      });

      return res.json({ message: `A real verification OTP has been sent to ${email} successfully via Resend!` });
    } catch (resendError) {
      console.warn("Resend API failed, trying SMTP local backup... Error:", resendError.message);
      
      // Fallback: SMTP (Second Choice)
      try {
        if (!process.env.SMTP_PASS || process.env.SMTP_PASS === 'your_gmail_app_password') {
          throw new Error('SMTP_PASS is not configured');
        }
        await transporter.sendMail(mailOptions);
        return res.json({ message: `A real verification OTP has been sent to ${email} successfully via SMTP!` });
      } catch (smtpError) {
        console.warn("SMTP backup failed, returning simulated OTP:", smtpError.message);
        return res.json({ 
          message: `[SIMULATED] Verification OTP is ${otpCode}. (Real email failed: configure RESEND_API_KEY or SMTP_PASS on Render. Error: ${smtpError.message})` 
        });
      }
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Error generating OTP' });
  }
});

// VERIFY OTP & LOGIN
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required' });
  }

  const sanitizedEmail = email.trim().toLowerCase();
  const record = activeOtps[sanitizedEmail];
  if (!record) {
    return res.status(400).json({ message: 'No OTP request found for this email. Please request a new code.' });
  }

  if (Date.now() > record.expiresAt) {
    delete activeOtps[sanitizedEmail];
    return res.status(400).json({ message: 'Your verification OTP has expired. Please get a new OTP.' });
  }

  if (record.otp !== otp.trim()) {
    return res.status(400).json({ message: 'Invalid OTP code. Please check your email or console logs.' });
  }

  // Clear OTP from memory once validated
  delete activeOtps[sanitizedEmail];

  try {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [sanitizedEmail]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0];

    // Update streak (simplified logic)
    const todayStr = new Date().toISOString().split('T')[0];
    let streakCount = user.streak_count || 0;
    if (user.last_active_date !== todayStr) {
      streakCount += 1;
      await db.query('UPDATE users SET streak_count = $1, last_active_date = $2 WHERE id = $3', [streakCount, todayStr, user.id]);
      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const uIdx = mockDb.users.findIndex(u => u.id === user.id);
        if (uIdx !== -1) {
          mockDb.users[uIdx].streak_count = streakCount;
          mockDb.users[uIdx].last_active_date = todayStr;
          db.mock.saveDb(mockDb);
        }
      }
    }

    if (user.email === 'rjha7221@gmail.com' && user.role !== 'admin') {
      user.role = 'admin';
      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const uIdx = mockDb.users.findIndex(u => u.id === user.id);
        if (uIdx !== -1) {
          mockDb.users[uIdx].role = 'admin';
          db.mock.saveDb(mockDb);
        }
      } else {
        db.query('UPDATE users SET role = $1 WHERE email = $2', ['admin', 'rjha7221@gmail.com']).catch(console.error);
      }
    }

    const token = jwt.sign({ id: user.id, email: user.email, fullName: user.full_name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role, streakCount: streakCount, xpPoints: user.xp_points || 50, coins: user.coins || 100, level: user.level || 1, avatarUrl: user.avatar_url } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error during OTP verification' });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const sanitizedEmail = email.trim().toLowerCase();

  try {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [sanitizedEmail]);
    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = result.rows[0];
    if (!user.password_hash) {
      return res.status(400).json({ message: 'This account uses Google Sign-In. Please sign in with Google or reset your password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Update streak & daily XP without blocking the login response
    const todayStr = new Date().toISOString().split('T')[0];
    const lastActiveStr = user.last_active_date
      ? new Date(user.last_active_date).toISOString().split('T')[0]
      : null;

    let streakCount = user.streak_count || 0;
    let xpAwarded = 0;

    if (lastActiveStr !== todayStr) {
      xpAwarded = 10;
      if (lastActiveStr) {
        const diffDays = Math.round((new Date(todayStr).getTime() - new Date(lastActiveStr).getTime()) / (1000 * 60 * 60 * 24));
        streakCount = diffDays === 1 ? streakCount + 1 : 1;
      } else {
        streakCount = 1;
      }

      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const dbUser = mockDb.users.find(u => u.id === user.id);
        if (dbUser) {
          dbUser.streak_count = streakCount;
          dbUser.last_active_date = todayStr;
          dbUser.xp_points = (dbUser.xp_points || 0) + xpAwarded;
          db.mock.saveDb(mockDb);
        }
      } else {
        db.query(
          'UPDATE users SET streak_count = $1, last_active_date = $2, xp_points = xp_points + 10 WHERE id = $3',
          [streakCount, todayStr, user.id]
        ).catch(console.error);
      }
    }

    const updatedUser = {
      ...user,
      streak_count: streakCount,
      last_active_date: todayStr,
      xp_points: (user.xp_points || 0) + xpAwarded
    };

    if (updatedUser.email === 'rjha7221@gmail.com' && updatedUser.role !== 'admin') {
      updatedUser.role = 'admin';
      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const uIdx = mockDb.users.findIndex(u => u.id === updatedUser.id);
        if (uIdx !== -1) {
          mockDb.users[uIdx].role = 'admin';
          db.mock.saveDb(mockDb);
        }
      } else {
        db.query('UPDATE users SET role = $1 WHERE email = $2', ['admin', 'rjha7221@gmail.com']).catch(console.error);
      }
    }

    const token = jwt.sign({ id: updatedUser.id, email: updatedUser.email, fullName: updatedUser.full_name, role: updatedUser.role }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        fullName: updatedUser.full_name,
        role: updatedUser.role,
        streakCount: updatedUser.streak_count,
        xpPoints: updatedUser.xp_points,
        coins: updatedUser.coins,
        level: updatedUser.level,
        avatarUrl: updatedUser.avatar_url
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error during login' });
  }
});

// GET PROFILE & STATS
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const result = await db.query('SELECT id, email, full_name, avatar_url, role, streak_count, xp_points, coins, level, created_at FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const user = result.rows[0];
    if (user.email === 'rjha7221@gmail.com' && user.role !== 'admin') {
      user.role = 'admin';
      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const uIdx = mockDb.users.findIndex(u => u.id === user.id);
        if (uIdx !== -1) {
          mockDb.users[uIdx].role = 'admin';
          db.mock.saveDb(mockDb);
        }
      } else {
        db.query('UPDATE users SET role = $1 WHERE email = $2', ['admin', 'rjha7221@gmail.com']).catch(console.error);
      }
    }

    res.json({
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      avatarUrl: user.avatar_url,
      role: user.role,
      streakCount: user.streak_count,
      xpPoints: user.xp_points,
      coins: user.coins,
      level: user.level,
      createdAt: user.created_at
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// UPDATE PROFILE (Name, Email, Password, and Avatar)
router.put('/profile', authenticateToken, (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      console.error("Multer upload error:", err);
      return res.status(400).json({ message: err.message || 'Error uploading file' });
    }
    next();
  });
}, async (req, res) => {
  const { fullName, email, newPassword } = req.body;

  if (!fullName || !fullName.trim() || !email || !email.trim()) {
    return res.status(400).json({ message: 'Full name and email are required' });
  }

  try {
    // 1. Fetch current user to get existing details
    const resultObj = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    if (resultObj.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    const currentUser = resultObj.rows[0];

    // Determine avatar URL (use relative upload path)
    let avatarUrl = currentUser.avatar_url || null;
    if (req.file) {
      avatarUrl = `/uploads/${req.file.filename}`;
    }

    // 2. Determine if password is being updated
    if (newPassword && newPassword.trim().length >= 6) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword.trim(), salt);

      await db.query(
        'UPDATE users SET full_name = $1, email = $2, password_hash = $3, avatar_url = $4 WHERE id = $5',
        [fullName.trim(), email.trim().toLowerCase(), hashedPassword, avatarUrl, req.user.id]
      );
    } else {
      await db.query(
        'UPDATE users SET full_name = $1, email = $2, avatar_url = $3 WHERE id = $4',
        [fullName.trim(), email.trim().toLowerCase(), avatarUrl, req.user.id]
      );
    }

    res.json({ message: 'Profile updated successfully', avatarUrl });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ message: error.message || 'Internal Server Error' });
  }
});

// FORGOT PASSWORD / RESET PASSWORD
router.post('/forgot-password', async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.status(400).json({ message: 'Email and new password are required' });
  }

  try {
    // 1. Check if user exists
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email.trim().toLowerCase()]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No user registered with this email address' });
    }
    const user = result.rows[0];

    // 2. Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword.trim(), salt);

    // 3. Update password in DB
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const mockUser = mockDb.users.find(u => u.email === email.trim().toLowerCase());
      if (mockUser) {
        mockUser.password_hash = hashedPassword;
        db.mock.saveDb(mockDb);
      }
    } else if (db.isMongo()) {
      await db.query('UPDATE users SET full_name = $1, email = $2, password_hash = $3, avatar_url = $4 WHERE id = $5', [
        user.full_name || user.fullName,
        user.email,
        hashedPassword,
        user.avatar_url || user.avatarUrl || null,
        user.id
      ]);
    } else {
      await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hashedPassword, user.id]);
    }

    res.json({ message: 'Password reset successfully. You can now log in with your new password!' });
  } catch (error) {
    console.error("Password reset error:", error);
    res.status(500).json({ message: 'Failed to reset password. Please try again.' });
  }
});

// ADD XP & COINS REWARDS
router.post('/add-rewards', authenticateToken, async (req, res) => {
  const { xp, coins } = req.body;
  if (!xp || !coins) {
    return res.status(400).json({ message: 'XP and Coins are required' });
  }

  try {
    const checkUser = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    if (checkUser.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = checkUser.rows[0];
    const newXp = (user.xp_points || 0) + xp;
    const newCoins = (user.coins || 0) + coins;
    
    // Calculate new level: e.g. level = floor(newXp / 300) + 1
    const newLevel = Math.floor(newXp / 300) + 1;

    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const uIdx = mockDb.users.findIndex(u => u.id === user.id);
      if (uIdx !== -1) {
        mockDb.users[uIdx].xp_points = newXp;
        mockDb.users[uIdx].coins = newCoins;
        mockDb.users[uIdx].level = newLevel;
        db.mock.saveDb(mockDb);
      }
    } else if (db.isMongo()) {
      await db.query('UPDATE users SET xp_points = $1, coins = $2, level = $3 WHERE id = $4', [newXp, newCoins, newLevel, user.id]);
    } else {
      await db.query('UPDATE users SET xp_points = $1, coins = $2, level = $3 WHERE id = $4', [newXp, newCoins, newLevel, user.id]);
    }

    return res.json({ 
      message: 'Rewards added successfully!', 
      xp: newXp, 
      coins: newCoins, 
      level: newLevel 
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Error adding rewards' });
  }
});

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '582061322669-k115rrntashhh79cv2m4hfra1kfk7k8b.apps.googleusercontent.com';
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// GOOGLE SECURE LOGIN
router.post('/google-login', async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) {
    return res.status(400).json({ message: 'Google ID Token is required' });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const email = (payload.email || '').trim().toLowerCase();
    const fullName = payload.name;

    let user;
    const checkUser = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (checkUser.rows.length > 0) {
      user = checkUser.rows[0];
    } else {
      const userId = uuidv4();
      const randomPassword = Math.random().toString(36).substring(2, 10);
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(randomPassword, salt);

      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const newUser = {
          id: userId,
          email,
          password_hash: passwordHash,
          full_name: fullName,
          role: email === 'rjha7221@gmail.com' ? 'admin' : 'student',
          streak_count: 1,
          last_active_date: new Date().toISOString().split('T')[0],
          xp_points: 50,
          coins: 100,
          level: 1,
          created_at: new Date().toISOString()
        };
        mockDb.users.push(newUser);
        db.mock.saveDb(mockDb);
        user = newUser;
      } else {
        const result = await db.query(
          'INSERT INTO users (id, email, password_hash, full_name, streak_count, last_active_date, xp_points, coins, level, role) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *',
          [userId, email, passwordHash, fullName, 1, new Date(), 50, 100, 1, email === 'rjha7221@gmail.com' ? 'admin' : 'student']
        );
        user = result.rows[0];
      }
    }

    // Auto upgrade role to admin if rjha7221@gmail.com
    if (user.email === 'rjha7221@gmail.com' && user.role !== 'admin') {
      user.role = 'admin';
      if (db.isMock()) {
        const mockDb = db.mock.getDb();
        const dbUser = mockDb.users.find(u => u.email === 'rjha7221@gmail.com');
        if (dbUser) dbUser.role = 'admin';
        db.mock.saveDb(mockDb);
      } else {
        await db.query('UPDATE users SET role = $1 WHERE email = $2', ['admin', 'rjha7221@gmail.com']);
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        streakCount: user.streak_count || 1,
        xpPoints: user.xp_points || 50,
        coins: user.coins || 100,
        level: user.level || 1,
        avatarUrl: user.avatar_url
      }
    });
  } catch (error) {
    console.error("Google verify token error:", error);
    res.status(400).json({ message: 'Invalid Google signature or token expired' });
  }
});

// PUBLIC ACTIVITY FEED FOR REAL-TIME NOTIFICATIONS
router.get('/activity-feed', async (req, res) => {
  try {
    let users = [];
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      users = [...mockDb.users];
    } else {
      const result = await db.query('SELECT id, full_name, created_at FROM users ORDER BY created_at DESC LIMIT 10');
      users = result.rows;
    }
    
    // Convert users list to readable activity notifications
    const feed = users.map((u, i) => {
      // Calculate display time ago
      const diffMs = Date.now() - new Date(u.created_at || Date.now()).getTime();
      const diffMins = Math.max(1, Math.floor(diffMs / 60000));
      let timeStr = `${diffMins} min ago`;
      if (diffMins >= 60) {
        const diffHrs = Math.floor(diffMins / 60);
        timeStr = `${diffHrs} hours ago`;
        if (diffHrs >= 24) {
          timeStr = `${Math.floor(diffHrs / 24)} days ago`;
        }
      }
      
      return {
        id: u.id || `act-${i}`,
        type: 'signup',
        message: `New coachee ${u.full_name || 'Student'} joined the Placement Hub!`,
        time: timeStr
      };
    });
    
    res.json(feed);
  } catch (error) {
    console.error("Activity feed error:", error);
    res.json([]);
  }
});

export default router;
