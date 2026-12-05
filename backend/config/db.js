import pg from 'pg';
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { seedPlacementDatabase } from './seed_database.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOCK_DB_FILE = path.join(__dirname, '../mock_db.json');

const { Pool } = pg;

let pool = null;
let mongoClient = null;
let mongoDb = null;

let useMockDb = false;
let useMongoDb = false;

// Initialize mock DB schema
const initialMockDb = {
  users: [],
  resumes: [],
  interview_history: [],
  coding_questions: [
    {
      id: "q1",
      title: "Two Sum",
      description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
      difficulty: "Easy",
      category: "Arrays",
      base_code: {
        javascript: "function twoSum(nums, target) {\n    // Write your code here\n}",
        python: "def two_sum(nums: list[int], target: int) -> list[int]:\n    # Write your code here\n    pass",
        cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your code here\n    }\n};",
        java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n    }\n}"
      },
      test_cases: [
        { input: "[2,7,11,15], 9", output: "[0,1]", is_hidden: false },
        { input: "[3,2,4], 6", output: "[1,2]", is_hidden: false },
        { input: "[3,3], 6", output: "[0,1]", is_hidden: true }
      ]
    },
    {
      id: "q2",
      title: "Reverse a Linked List",
      description: "Given the head of a singly linked list, reverse the list, and return the reversed list.",
      difficulty: "Medium",
      category: "Linked Lists",
      base_code: {
        javascript: "function reverseList(head) {\n    // Write your code here\n}",
        python: "def reverse_list(head):\n    # Write your code here\n    pass"
      },
      test_cases: [
        { input: "[1,2,3,4,5]", output: "[5,4,3,2,1]", is_hidden: false }
      ]
    }
  ],
  coding_history: [],
  aptitude_questions: [
    {
      id: "a1",
      question: "If a car travels at a speed of 60 km/h, how much distance will it cover in 2.5 hours?",
      option_a: "120 km",
      option_b: "150 km",
      option_c: "180 km",
      option_d: "200 km",
      correct_option: "B",
      section: "Quantitative",
      explanation: "Distance = Speed * Time = 60 * 2.5 = 150 km."
    },
    {
      id: "a2",
      question: "Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?",
      option_a: "(1/3)",
      option_b: "(1/8)",
      option_c: "(2/8)",
      option_d: "(1/16)",
      correct_option: "B",
      section: "Reasoning",
      explanation: "This is a simple division series; each number is 1/2 of the previous number: 2 / 2 = 1; 1 / 2 = 1/2; (1/2) / 2 = 1/4; (1/4) / 2 = 1/8."
    },
    {
      id: "a3",
      question: "Choose the synonym for 'OBSTINATE':",
      option_a: "Stubborn",
      option_b: "Flexible",
      option_c: "Friendly",
      option_d: "Quiet",
      correct_option: "A",
      section: "English",
      explanation: "Obstinate means stubbornly refusing to change one's opinion or chosen course of action."
    }
  ],
  aptitude_history: [],
  certificates: [],
  leaderboard: [],
  roadmaps: [],
  companies: [
    {
      id: "c1",
      name: "Google",
      logo_url: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
      description: "Top-tier search engine company focusing on DSA, systems design, and behavioral questions.",
      difficulty: "Hard",
      expected_topics: ["Graphs", "Dynamic Programming", "System Design", "Googlyness"],
      interview_experiences: [
        { author: "MCA Student, 2025", role: "Software Engineering Intern", content: "Got 3 technical rounds focusing on tree traversal and graph colorings. The interviewers were very helpful but expected highly optimized solutions." }
      ]
    },
    {
      id: "c2",
      name: "Amazon",
      logo_url: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
      description: "Global e-commerce leader with a strong emphasis on Amazon Leadership Principles and coding speed.",
      difficulty: "Medium-Hard",
      expected_topics: ["Arrays & Hashing", "System Design", "Leadership Principles"],
      interview_experiences: [
        { author: "B.Tech Student, 2024", role: "SDE 1", content: "Focused heavily on Leadership Principles like 'Customer Obsession' and 'Deliver Results'. Coding questions were medium arrays/linked lists." }
      ]
    }
  ],
  feedback: [],
  notifications: [],
  subscriptions: []
};

// Ensure mock DB file exists
if (!fs.existsSync(MOCK_DB_FILE)) {
  fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(initialMockDb, null, 2), 'utf-8');
}

// In-memory cache for Mock DB to eliminate 500KB synchronous disk parsing on every request
let cachedMockDb = null;
let pendingMockWrite = Promise.resolve();

// Read from mock DB (cached in memory)
const readMockDb = () => {
  if (cachedMockDb) return cachedMockDb;
  try {
    const data = fs.readFileSync(MOCK_DB_FILE, 'utf-8');
    cachedMockDb = JSON.parse(data);
    return cachedMockDb;
  } catch (error) {
    cachedMockDb = initialMockDb;
    return cachedMockDb;
  }
};

// Write to mock DB asynchronously without blocking the event loop
const writeMockDb = (data) => {
  cachedMockDb = data;
  const serialized = JSON.stringify(data, null, 2);
  pendingMockWrite = pendingMockWrite
    .then(() => fs.promises.writeFile(MOCK_DB_FILE, serialized, 'utf-8'))
    .catch((error) => {
      console.error("Error writing to mock DB:", error);
    });
};

// Connect to Database based on Env variables
const MONGODB_URI = process.env.MONGODB_URI;
const DATABASE_URL = process.env.DATABASE_URL;

if (MONGODB_URI) {
  try {
    console.log("--> Connecting to MongoDB...");
    mongoClient = new MongoClient(MONGODB_URI);
    await mongoClient.connect();
    mongoDb = mongoClient.db();
    useMongoDb = true;
    console.log("*** MongoDB Connected Successfully ***");
    
    // Seed defaults into MongoDB if empty
    await seedMongoDefaults();
  } catch (err) {
    console.error("--> MongoDB connection failed. Falling back to Mock DB.", err.message);
    useMockDb = true;
  }
} else if (DATABASE_URL) {
  pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false }
  });
  
  pool.connect((err, client, release) => {
    if (err) {
      console.error('*** Error acquiring Postgres client. Falling back to Mock JSON DB. ***', err.message);
      useMockDb = true;
    } else {
      console.log('*** PostgreSQL Database Connected Successfully ***');
      release();
    }
  });
} else {
  console.log('*** Neither MONGODB_URI nor DATABASE_URL set. Using Mock JSON DB (mock_db.json) ***');
  useMockDb = true;
}

// Trigger Seeding script for Coding Arena, Aptitude and Companies
await seedPlacementDatabase();

// Seed default questions and data for MongoDB
async function seedMongoDefaults() {
  try {
    await mongoDb.collection('users').createIndex({ email: 1 }, { unique: true }).catch(() => {});
    await mongoDb.collection('users').createIndex({ id: 1 }).catch(() => {});

    const defaultUser = await mongoDb.collection('users').findOne({ email: "rjha7221@gmail.com" });
    if (!defaultUser) {
      console.log("--> Seeding default admin user to MongoDB...");
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash('password123', salt);
      await mongoDb.collection('users').insertOne({
        id: "default-student-id",
        email: "rjha7221@gmail.com",
        password_hash: passwordHash,
        full_name: "Rishi Ojha",
        role: "admin",
        streak_count: 1,
        last_active_date: new Date().toISOString().split('T')[0],
        xp_points: 50,
        coins: 100,
        level: 1,
        created_at: new Date().toISOString()
      });
    } else if (defaultUser.role !== 'admin') {
      await mongoDb.collection('users').updateOne(
        { email: "rjha7221@gmail.com" },
        { $set: { role: "admin" } }
      );
    }

    const questionsCount = await mongoDb.collection('coding_questions').countDocuments();
    if (questionsCount < 50) {
      console.log("--> Syncing full coding questions database in MongoDB...");
      await mongoDb.collection('coding_questions').deleteMany({});
      const fullDb = readMockDb();
      await mongoDb.collection('coding_questions').insertMany(fullDb.coding_questions);
    }

    const aptitudeCount = await mongoDb.collection('aptitude_questions').countDocuments();
    if (aptitudeCount < 50) {
      console.log("--> Syncing full aptitude questions database in MongoDB...");
      await mongoDb.collection('aptitude_questions').deleteMany({});
      const fullDb = readMockDb();
      await mongoDb.collection('aptitude_questions').insertMany(fullDb.aptitude_questions);
    }

    const companiesCount = await mongoDb.collection('companies').countDocuments();
    if (companiesCount === 0) {
      console.log("--> Seeding default companies to MongoDB...");
      await mongoDb.collection('companies').insertMany(initialMockDb.companies);
    }
  } catch (err) {
    console.error("Failed to seed defaults into MongoDB:", err.message);
  }
}

// Wrapper to query either Mongo, Postgres, or JSON Mock DB
const db = {
  query: async (text, params = []) => {
    // 1. POSTGRES BRANCH
    if (!useMockDb && !useMongoDb && pool) {
      return pool.query(text, params);
    }

    // 2. MONGODB BRANCH (Translate SQL query calls to MongoDB collections)
    if (useMongoDb && mongoDb) {
      console.log(`[Mongo DB Query Parser] ${text.substring(0, 80)}...`);

      // A. USERS QUERIES
      if (text.includes('FROM users')) {
        // SELECT * FROM users WHERE email = $1
        if (text.includes('WHERE email =')) {
          const user = await mongoDb.collection('users').findOne({ email: params[0] });
          return { rows: user ? [user] : [] };
        }
        // SELECT id, email... FROM users WHERE id = $1
        if (text.includes('WHERE id =')) {
          const user = await mongoDb.collection('users').findOne({ id: params[0] });
          return { rows: user ? [user] : [] };
        }
        // ORDER BY level DESC (leaderboard)
        if (text.includes('ORDER BY level')) {
          const usersList = await mongoDb.collection('users')
            .find()
            .sort({ level: -1, xp_points: -1 })
            .limit(50)
            .toArray();
          return { rows: usersList };
        }
        // SELECT * FROM users (admin roster)
        const allUsers = await mongoDb.collection('users').find().sort({ created_at: -1 }).toArray();
        return { rows: allUsers };
      }

      if (text.includes('INSERT INTO users')) {
        const newUser = {
          id: params[0],
          email: params[1],
          password_hash: params[2],
          full_name: params[3],
          role: 'student',
          streak_count: params[4] || 0,
          last_active_date: params[5] || null,
          xp_points: params[6] || 0,
          coins: params[7] || 0,
          level: params[8] || 1,
          created_at: new Date()
        };
        await mongoDb.collection('users').insertOne(newUser);
        return { rows: [newUser] };
      }

      if (text.includes('UPDATE users')) {
        // UPDATE users SET full_name = $1 ...
        if (text.includes('SET full_name =')) {
          if (text.includes('email =')) {
            const hasPassword = text.includes('password_hash =');
            if (hasPassword) {
              await mongoDb.collection('users').updateOne(
                { id: params[4] },
                { $set: { full_name: params[0], email: params[1], password_hash: params[2], avatar_url: params[3] } }
              );
            } else {
              await mongoDb.collection('users').updateOne(
                { id: params[3] },
                { $set: { full_name: params[0], email: params[1], avatar_url: params[2] } }
              );
            }
          } else {
            await mongoDb.collection('users').updateOne(
              { id: params[1] },
              { $set: { full_name: params[0] } }
            );
          }
          return { rows: [] };
        }
        // UPDATE users SET streak_count = $1, last_active_date = $2, xp_points = xp_points + 10 WHERE id = $3
        if (text.includes('SET streak_count =')) {
          await mongoDb.collection('users').updateOne(
            { id: params[2] },
            { 
              $set: { streak_count: params[0], last_active_date: params[1] },
              $inc: { xp_points: 10 }
            }
          );
          return { rows: [] };
        }
        // UPDATE users SET xp_points = xp_points + $1, coins = coins + $2 WHERE id = $3
        if (text.includes('xp_points = xp_points + $')) {
          await mongoDb.collection('users').updateOne(
            { id: params[2] },
            { $inc: { xp_points: params[0], coins: params[1] } }
          );
          return { rows: [] };
        }
        // UPDATE users SET xp_points = xp_points + 15 WHERE id = $1 (roadmap generation award)
        if (text.includes('xp_points = xp_points + 15')) {
          await mongoDb.collection('users').updateOne(
            { id: params[0] },
            { $inc: { xp_points: 15 } }
          );
          return { rows: [] };
        }
        // UPDATE users SET xp_points = xp_points + 30, coins = coins + 15 WHERE id = $1 (resume check award)
        if (text.includes('xp_points = xp_points + 30')) {
          await mongoDb.collection('users').updateOne(
            { id: params[0] },
            { $inc: { xp_points: 30, coins: 15 } }
          );
          return { rows: [] };
        }
        // UPDATE users SET role = $1 WHERE email = $2
        if (text.includes('SET role =')) {
          await mongoDb.collection('users').updateOne(
            { email: params[1] },
            { $set: { role: params[0] } }
          );
          return { rows: [] };
        }
        // UPDATE users SET xp_points = $1, coins = $2, level = $3 WHERE id = $4
        if (text.includes('SET xp_points = $1, coins = $2, level = $3')) {
          await mongoDb.collection('users').updateOne(
            { id: params[3] },
            { $set: { xp_points: params[0], coins: params[1], level: params[2] } }
          );
          return { rows: [] };
        }
        // UPDATE users SET xp_points = xp_points + 50, coins = coins + 20 WHERE id = $1 (interview check award)
        if (text.includes('xp_points = xp_points + 50')) {
          await mongoDb.collection('users').updateOne(
            { id: params[0] },
            { $inc: { xp_points: 50, coins: 20 } }
          );
          return { rows: [] };
        }
      }

      // B. RESUME QUERIES
      if (text.includes('FROM resumes')) {
        if (text.includes('WHERE user_id =')) {
          const q = mongoDb.collection('resumes').find({ user_id: params[0] }).sort({ created_at: -1 });
          const results = text.includes('LIMIT 1') ? await q.limit(1).toArray() : await q.toArray();
          return { rows: results };
        }
        const results = await mongoDb.collection('resumes').find().sort({ created_at: -1 }).toArray();
        return { rows: results };
      }

      if (text.includes('INSERT INTO resumes')) {
        const resumeRecord = {
          id: params[0],
          user_id: params[1],
          file_name: params[2],
          file_url: params[3],
          ats_score: params[4],
          grammar_score: params[5],
          formatting_score: params[6],
          keywords_missing: params[7],
          suggestions: JSON.parse(params[8]),
          skills_detected: params[9],
          education: JSON.parse(params[10]),
          experience: JSON.parse(params[11]),
          projects: JSON.parse(params[12]),
          created_at: new Date()
        };
        await mongoDb.collection('resumes').insertOne(resumeRecord);
        return { rows: [resumeRecord] };
      }

      // C. INTERVIEW QUERIES
      if (text.includes('FROM interview_history')) {
        const filter = text.includes('WHERE user_id =') ? { user_id: params[0] } : {};
        const results = await mongoDb.collection('interview_history')
          .find(filter)
          .sort({ created_at: -1 })
          .toArray();
        return { rows: results };
      }

      if (text.includes('INSERT INTO interview_history')) {
        const historyRecord = {
          id: params[0],
          user_id: params[1],
          type: params[2],
          role_target: params[3],
          transcript: JSON.parse(params[4]),
          communication_score: params[5],
          grammar_score: params[6],
          professional_score: params[7],
          confidence_score: params[8],
          speaking_speed_wpm: params[9],
          overall_score: params[10],
          strong_topics: params[11],
          weak_topics: params[12],
          improvement_plan: JSON.parse(params[13]),
          summary: params[14],
          created_at: new Date()
        };
        await mongoDb.collection('interview_history').insertOne(historyRecord);
        return { rows: [historyRecord] };
      }

      // D. CODING CHALLENGES
      if (text.includes('FROM coding_questions')) {
        if (text.includes('WHERE id =')) {
          const q = await mongoDb.collection('coding_questions').findOne({ id: params[0] });
          return { rows: q ? [q] : [] };
        }
        const questionsList = await mongoDb.collection('coding_questions').find().toArray();
        return { rows: questionsList };
      }

      if (text.includes('INSERT INTO coding_history')) {
        const codingRecord = {
          id: params[0],
          user_id: params[1],
          question_id: params[2],
          code: params[3],
          language: params[4],
          status: params[5],
          test_cases_passed: params[6],
          total_test_cases: params[7],
          execution_time: params[8],
          memory_used: params[9],
          created_at: new Date()
        };
        await mongoDb.collection('coding_history').insertOne(codingRecord);
        return { rows: [codingRecord] };
      }

      if (text.includes('FROM coding_history')) {
        const filter = text.includes('WHERE user_id =') ? { user_id: params[0] } : {};
        const list = await mongoDb.collection('coding_history')
          .find(filter)
          .sort({ created_at: -1 })
          .toArray();

        const enriched = [];
        for (let item of list) {
          const q = await mongoDb.collection('coding_questions').findOne({ id: item.question_id });
          enriched.push({
            ...item,
            question_title: q ? q.title : 'Unknown Question',
            difficulty: q ? q.difficulty : 'Medium'
          });
        }
        return { rows: enriched };
      }

      if (text.includes('INSERT INTO coding_questions')) {
        const newQ = {
          id: params[0],
          title: params[1],
          description: params[2],
          difficulty: params[3],
          category: params[4],
          base_code: { javascript: 'function solve() {\n  // Code here\n}' },
          test_cases: [{ input: '[1, 2, 3]', output: '[1, 2, 3]', is_hidden: false }],
        };
        await mongoDb.collection('coding_questions').insertOne(newQ);
        return { rows: [newQ] };
      }

      // E. APTITUDE QUERIES
      if (text.includes('FROM aptitude_questions')) {
        if (text.includes('WHERE section =')) {
          const list = await mongoDb.collection('aptitude_questions').find({ section: params[0] }).toArray();
          return { rows: list };
        }
        const list = await mongoDb.collection('aptitude_questions').find().toArray();
        return { rows: list };
      }

      if (text.includes('INSERT INTO aptitude_history')) {
        const aptRecord = {
          id: params[0],
          user_id: params[1],
          score: params[2],
          total_questions: params[3],
          correct_answers: params[4],
          incorrect_answers: params[5],
          section: params[6],
          completed_at: new Date()
        };
        await mongoDb.collection('aptitude_history').insertOne(aptRecord);
        return { rows: [aptRecord] };
      }

      if (text.includes('FROM aptitude_history')) {
        const filter = text.includes('WHERE user_id =') ? { user_id: params[0] } : {};
        const results = await mongoDb.collection('aptitude_history')
          .find(filter)
          .sort({ completed_at: -1 })
          .toArray();
        return { rows: results };
      }

      // F. ROADMAPS
      if (text.includes('FROM roadmaps')) {
        const results = await mongoDb.collection('roadmaps')
          .find({ user_id: params[0] })
          .sort({ created_at: -1 })
          .limit(1)
          .toArray();
        return { rows: results };
      }

      if (text.includes('INSERT INTO roadmaps')) {
        const roadmapRecord = {
          id: params[0],
          user_id: params[1],
          target_company: params[2],
          role: params[3],
          duration_months: params[4],
          steps: JSON.parse(params[5]),
          created_at: new Date()
        };
        await mongoDb.collection('roadmaps').insertOne(roadmapRecord);
        return { rows: [roadmapRecord] };
      }

      // G. COMPANIES
      if (text.includes('FROM companies')) {
        if (text.includes('WHERE id =')) {
          const comp = await mongoDb.collection('companies').findOne({ id: params[0] });
          return { rows: comp ? [comp] : [] };
        }
        const list = await mongoDb.collection('companies').find().toArray();
        return { rows: list };
      }

      if (text.includes('INSERT INTO companies')) {
        const newComp = {
          id: params[0],
          name: params[1],
          description: params[2],
          difficulty: params[3],
          expected_topics: ['Arrays', 'SQL Queries'],
          interview_experiences: [],
        };
        await mongoDb.collection('companies').insertOne(newComp);
        return { rows: [newComp] };
      }

      return { rows: [] };
    }

    // 3. MOCK JSON FILE FALLBACK BRANCH
    console.log(`[Mock DB Query] ${text.substring(0, 85)}...`);
    const mockDb = readMockDb();
    
    if (text.includes('FROM users')) {
      if (text.includes('WHERE email =')) {
        const email = params[0];
        const user = mockDb.users.find(u => u.email === email);
        return { rows: user ? [user] : [] };
      }
      if (text.includes('WHERE id =')) {
        const id = params[0];
        const user = mockDb.users.find(u => u.id === id);
        return { rows: user ? [user] : [] };
      }
      if (text.includes('ORDER BY level')) {
        return { rows: mockDb.users };
      }
    }
    
    if (text.includes('INSERT INTO users')) {
      const newUser = {
        id: params[0],
        email: params[1],
        password_hash: params[2],
        full_name: params[3],
        role: 'student',
        streak_count: params[4] || 0,
        last_active_date: params[5] || null,
        xp_points: params[6] || 0,
        coins: params[7] || 0,
        level: params[8] || 1,
        created_at: new Date().toISOString()
      };
      mockDb.users.push(newUser);
      writeMockDb(mockDb);
      return { rows: [newUser] };
    }

    if (text.includes('UPDATE users')) {
      const userId = text.includes('SET streak_count =') ? params[2] : (text.includes('SET full_name =') ? (text.includes('email =') ? (text.includes('password_hash =') ? params[4] : params[3]) : params[1]) : params[2] || params[0]);
      const u = mockDb.users.find(item => item.id === userId);
      if (u) {
        if (text.includes('SET full_name =')) {
          if (text.includes('email =')) {
            u.full_name = params[0];
            u.email = params[1];
            if (text.includes('password_hash =')) {
              u.password_hash = params[2];
              u.avatar_url = params[3];
            } else {
              u.avatar_url = params[2];
            }
          } else {
            u.full_name = params[0];
          }
        } else if (text.includes('SET streak_count =')) {
          u.streak_count = params[0];
          u.last_active_date = params[1];
          u.xp_points = (u.xp_points || 0) + 10;
        } else if (text.includes('xp_points = xp_points + $1')) {
          u.xp_points = (u.xp_points || 0) + params[0];
          u.coins = (u.coins || 0) + params[1];
        } else if (text.includes('xp_points = xp_points + 15')) {
          u.xp_points = (u.xp_points || 0) + 15;
        } else if (text.includes('xp_points = xp_points + 30')) {
          u.xp_points = (u.xp_points || 0) + 30;
          u.coins = (u.coins || 0) + 15;
        } else if (text.includes('xp_points = xp_points + 50')) {
          u.xp_points = (u.xp_points || 0) + 50;
          u.coins = (u.coins || 0) + 20;
        }
        
        // Level up check
        const xpNeeded = u.level * 100;
        if (u.xp_points >= xpNeeded) {
          u.level += 1;
          u.xp_points -= xpNeeded;
        }
        writeMockDb(mockDb);
      }
      return { rows: [] };
    }

    if (text.includes('FROM resumes')) {
      const results = mockDb.resumes.filter(r => r.user_id === params[0]);
      results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: results };
    }

    if (text.includes('INSERT INTO resumes')) {
      const resumeRecord = {
        id: params[0],
        user_id: params[1],
        file_name: params[2],
        file_url: params[3],
        ats_score: params[4],
        grammar_score: params[5],
        formatting_score: params[6],
        keywords_missing: params[7],
        suggestions: JSON.parse(params[8]),
        skills_detected: params[9],
        education: JSON.parse(params[10]),
        experience: JSON.parse(params[11]),
        projects: JSON.parse(params[12]),
        created_at: new Date().toISOString()
      };
      mockDb.resumes.push(resumeRecord);
      writeMockDb(mockDb);
      return { rows: [resumeRecord] };
    }

    if (text.includes('FROM interview_history')) {
      const results = mockDb.interview_history.filter(r => r.user_id === params[0]);
      results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: results };
    }

    if (text.includes('INSERT INTO interview_history')) {
      const historyRecord = {
        id: params[0],
        user_id: params[1],
        type: params[2],
        role_target: params[3],
        transcript: JSON.parse(params[4]),
        communication_score: params[5],
        grammar_score: params[6],
        professional_score: params[7],
        confidence_score: params[8],
        speaking_speed_wpm: params[9],
        overall_score: params[10],
        strong_topics: params[11],
        weak_topics: params[12],
        improvement_plan: JSON.parse(params[13]),
        summary: params[14],
        created_at: new Date().toISOString()
      };
      mockDb.interview_history.push(historyRecord);
      writeMockDb(mockDb);
      return { rows: [historyRecord] };
    }

    if (text.includes('FROM coding_questions')) {
      if (text.includes('WHERE id =')) {
        const q = mockDb.coding_questions.find(item => item.id === params[0]);
        return { rows: q ? [q] : [] };
      }
      return { rows: mockDb.coding_questions };
    }

    if (text.includes('INSERT INTO coding_history')) {
      const codingRecord = {
        id: params[0],
        user_id: params[1],
        question_id: params[2],
        code: params[3],
        language: params[4],
        status: params[5],
        test_cases_passed: params[6],
        total_test_cases: params[7],
        execution_time: params[8],
        memory_used: params[9],
        created_at: new Date().toISOString()
      };
      mockDb.coding_history.push(codingRecord);
      writeMockDb(mockDb);
      return { rows: [codingRecord] };
    }

    if (text.includes('FROM coding_history')) {
      const list = mockDb.coding_history.filter(h => h.user_id === params[0]);
      const enriched = list.map(item => {
        const q = mockDb.coding_questions.find(qItem => qItem.id === item.question_id);
        return {
          ...item,
          question_title: q ? q.title : 'Unknown Question',
          difficulty: q ? q.difficulty : 'Medium'
        };
      });
      return { rows: enriched };
    }

    if (text.includes('FROM aptitude_questions')) {
      if (text.includes('WHERE section =')) {
        return { rows: mockDb.aptitude_questions.filter(q => q.section === params[0]) };
      }
      return { rows: mockDb.aptitude_questions };
    }

    if (text.includes('INSERT INTO aptitude_history')) {
      const aptRecord = {
        id: params[0],
        user_id: params[1],
        score: params[2],
        total_questions: params[3],
        correct_answers: params[4],
        incorrect_answers: params[5],
        section: params[6],
        completed_at: new Date().toISOString()
      };
      mockDb.aptitude_history.push(aptRecord);
      writeMockDb(mockDb);
      return { rows: [aptRecord] };
    }

    if (text.includes('FROM aptitude_history')) {
      return { rows: mockDb.aptitude_history.filter(h => h.user_id === params[0]) };
    }

    if (text.includes('FROM roadmaps')) {
      const list = mockDb.roadmaps.filter(r => r.user_id === params[0]);
      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: list };
    }

    if (text.includes('INSERT INTO roadmaps')) {
      const roadmapRecord = {
        id: params[0],
        user_id: params[1],
        target_company: params[2],
        role: params[3],
        duration_months: params[4],
        steps: JSON.parse(params[5]),
        created_at: new Date().toISOString()
      };
      mockDb.roadmaps.push(roadmapRecord);
      writeMockDb(mockDb);
      return { rows: [roadmapRecord] };
    }

    if (text.includes('FROM companies')) {
      if (text.includes('WHERE id =')) {
        const comp = mockDb.companies.find(c => c.id === params[0]);
        return { rows: comp ? [comp] : [] };
      }
      return { rows: mockDb.companies };
    }

    return { rows: [] };
  },
  
  mock: {
    getDb: readMockDb,
    saveDb: writeMockDb
  },
  
  isMock: () => useMockDb,
  isMongo: () => useMongoDb
};

export default db;
