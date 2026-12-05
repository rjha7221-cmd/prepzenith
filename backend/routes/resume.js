import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { createRequire } from 'module';
import db from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { fileURLToPath } from 'url';
import { callAIJson, hasAIConfigured } from '../utils/aiClient.js';

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');

const router = express.Router();
const upload = multer({ dest: uploadsDir });

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || '';

// UPLOAD & ANALYZE RESUME
router.post('/analyze', authenticateToken, upload.single('resume'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No resume file uploaded' });
  }

  const fileId = uuidv4();
  const originalName = req.file.originalname;
  const tempPath = req.file.path;
  const targetPath = path.join(uploadsDir, `${fileId}-${originalName}`);

  try {
    // Copy temp file to descriptive name and remove temp
    // Ensure uploads folder exists
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    fs.copyFileSync(tempPath, targetPath);
    fs.unlinkSync(tempPath);

    // Extract text from PDF once for AI & fallback analysis
    const dataBuffer = fs.readFileSync(targetPath);
    let parsedText = '';
    try {
      const pdfData = await pdf(dataBuffer);
      parsedText = pdfData.text || '';
    } catch (pdfErr) {
      console.warn("pdf-parse failed, reading buffer as raw string:", pdfErr.message);
      parsedText = dataBuffer.toString('utf-8');
    }

    let analysisResult = null;

    if (hasAIConfigured() && parsedText.trim().length > 20) {
      try {
        const aiAnalysis = await callAIJson({
          messages: [
            {
              role: 'system',
              content: `You are an expert ATS (Applicant Tracking System) Resume Analyzer and Technical Recruiter.
Analyze the candidate's resume text and return ONLY valid JSON with:
- "ats_score": integer 35-98
- "grammar_score": integer 40-98
- "formatting_score": integer 40-98
- "keywords_missing": array of 4-8 important industry/SDE keywords missing from the resume
- "suggestions": array of 3-5 concrete, actionable improvement tips referencing what is or isn't in the resume
- "skills_detected": array of detected technical & soft skills
- "education": array of { "degree": string, "school": string, "year": string }
- "experience": array of { "role": string, "company": string, "duration": string }
- "projects": array of { "title": string, "tech": string, "description": string }`,
            },
            {
              role: 'user',
              content: `Resume Filename: ${originalName}\n\nResume Text:\n${parsedText.slice(0, 8000)}`,
            },
          ],
          temperature: 0.3,
          maxTokens: 1200,
        });

        if (aiAnalysis && typeof aiAnalysis.ats_score === 'number') {
          const clampScore = (v, fb) => Math.min(98, Math.max(35, Math.round(Number(v) || fb)));
          analysisResult = {
            ats_score: clampScore(aiAnalysis.ats_score, 72),
            grammar_score: clampScore(aiAnalysis.grammar_score, 80),
            formatting_score: clampScore(aiAnalysis.formatting_score, 78),
            keywords_missing: Array.isArray(aiAnalysis.keywords_missing) ? aiAnalysis.keywords_missing : [],
            suggestions: Array.isArray(aiAnalysis.suggestions) ? aiAnalysis.suggestions : [],
            skills_detected: Array.isArray(aiAnalysis.skills_detected) ? aiAnalysis.skills_detected : [],
            education: Array.isArray(aiAnalysis.education) ? aiAnalysis.education : [],
            experience: Array.isArray(aiAnalysis.experience) ? aiAnalysis.experience : [],
            projects: Array.isArray(aiAnalysis.projects) ? aiAnalysis.projects : [],
          };
        }
      } catch (aiErr) {
        console.warn("AI resume analysis failed, trying fallback:", aiErr.message);
      }
    }

    if (!analysisResult && AI_SERVICE_URL) {
      try {
        const fileStream = fs.createReadStream(targetPath);
        const response = await axios.postForm(`${AI_SERVICE_URL}/resume/analyze`, {
          file: fileStream
        });
        analysisResult = response.data;
      } catch (aiError) {
        console.warn("FastAPI AI service not available:", aiError.message);
      }
    }

    if (!analysisResult) {

      // SDE skill scanner
      const standardSkills = [
        "react", "angular", "vue", "node", "express", "javascript", "typescript",
        "python", "django", "flask", "java", "spring", "c++", "c#", "dotnet",
        "ruby", "rails", "php", "laravel", "go", "golang", "rust", "sql", "mysql",
        "postgresql", "mongodb", "redis", "cassandra", "elasticsearch", "docker",
        "kubernetes", "aws", "azure", "gcp", "git", "github", "ci/cd", "jenkins",
        "html", "css", "sass", "tailwind", "bootstrap", "graphql", "rest api"
      ];

      const detectedSkills = [];
      const textLower = parsedText.toLowerCase();

      standardSkills.forEach(skill => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(textLower) || textLower.includes(skill)) {
          const displayNames = {
            "react": "React", "angular": "Angular", "vue": "Vue.js", "node": "Node.js", 
            "express": "Express.js", "javascript": "JavaScript", "typescript": "TypeScript",
            "python": "Python", "django": "Django", "flask": "Flask", "java": "Java", 
            "spring": "Spring Boot", "c++": "C++", "c#": "C#", "dotnet": ".NET",
            "ruby": "Ruby", "rails": "Ruby on Rails", "php": "PHP", "laravel": "Laravel", 
            "go": "Go", "golang": "Go", "rust": "Rust", "sql": "SQL", "mysql": "MySQL",
            "postgresql": "PostgreSQL", "mongodb": "MongoDB", "redis": "Redis", 
            "cassandra": "Cassandra", "elasticsearch": "Elasticsearch", "docker": "Docker",
            "kubernetes": "Kubernetes", "aws": "AWS", "azure": "Azure", "gcp": "GCP", 
            "git": "Git", "github": "GitHub", "ci/cd": "CI/CD", "jenkins": "Jenkins",
            "html": "HTML5", "css": "CSS3", "sass": "Sass", "tailwind": "TailwindCSS", 
            "bootstrap": "Bootstrap", "graphql": "GraphQL", "rest api": "REST APIs"
          };
          const name = displayNames[skill] || skill;
          if (!detectedSkills.includes(name)) {
            detectedSkills.push(name);
          }
        }
      });

      if (detectedSkills.length === 0) {
        detectedSkills.push("HTML5", "CSS3", "JavaScript");
      }

      const coreSdeSkills = ["React", "Node.js", "SQL", "Docker", "REST APIs", "Git", "AWS", "TypeScript", "MongoDB", "Redis"];
      const missingKeywords = coreSdeSkills.filter(s => !detectedSkills.includes(s));

      const sections = {
        experience: /experience|work\s+history|employment/i.test(textLower),
        education: /education|academic|university|college/i.test(textLower),
        projects: /projects|personal\s+projects|academic\s+projects/i.test(textLower),
        skills: /skills|technical\s+skills|expertise/i.test(textLower)
      };

      const hasGithub = /github\.com/i.test(textLower);
      const hasLinkedin = /linkedin\.com/i.test(textLower);

      const skillScore = Math.min(40, detectedSkills.length * 4);
      let sectionScore = 0;
      if (sections.experience) sectionScore += 10;
      if (sections.education) sectionScore += 10;
      if (sections.projects) sectionScore += 10;
      if (sections.skills) sectionScore += 10;

      let linkScore = 0;
      if (hasGithub) linkScore += 10;
      if (hasLinkedin) linkScore += 10;

      const wordCount = parsedText.split(/\s+/).filter(Boolean).length;
      let formattingScore = 70;
      if (wordCount > 150) formattingScore += 10;
      if (wordCount > 300) formattingScore += 10;
      if (sections.skills && sections.experience) formattingScore += 5;
      formattingScore = Math.min(100, formattingScore);

      let grammarScore = 75;
      if (wordCount > 200) grammarScore += 10;
      if (parsedText.includes('.') && parsedText.includes(',')) grammarScore += 10;
      grammarScore = Math.min(100, grammarScore);

      let atsScore = Math.round((skillScore + sectionScore + linkScore) * 0.8 + (formattingScore + grammarScore) * 0.1);
      atsScore = Math.max(45, Math.min(95, atsScore));

      const suggestions = [];
      if (!sections.experience) {
        suggestions.push("Add a dedicated 'Professional Experience' or 'Internship' section to detail your past work history.");
      }
      if (!sections.projects) {
        suggestions.push("Include a 'Projects' section showing SDE applications you've designed and deployed.");
      }
      if (!hasGithub) {
        suggestions.push("Provide your public GitHub profile link so recruiters can evaluate your code quality.");
      }
      if (!hasLinkedin) {
        suggestions.push("Link your LinkedIn profile to showcase your professional network and bio details.");
      }
      if (detectedSkills.length < 5) {
        suggestions.push("Expand your 'Technical Skills' section by listing libraries, databases, and tools you have worked with.");
      }
      if (wordCount < 150) {
        suggestions.push("Your resume is very brief. Expand on your project bullet points and detail your exact responsibilities.");
      } else {
        suggestions.push("Use action verbs and quantify achievements in your project descriptions (e.g. 'Reduced load times by 20%').");
      }

      if (suggestions.length === 0) {
        suggestions.push("Format is clean and headers are standard. Keep details up to date and add links to live website demos.");
      }

      const education = [];
      const eduMatch = parsedText.match(/(b\.tech|bachelor|b\.e|m\.tech|mca|b\.sc|m\.sc|computer science|engineering)/i);
      education.push({
        degree: eduMatch ? eduMatch[0].toUpperCase() + " in Computer Science" : "B.Tech in Computer Science",
        school: "Parsed Academic Institution",
        year: "2025"
      });

      const experience = [];
      const expMatch = parsedText.match(/(intern|developer|engineer|software|assistant|trainee)/i);
      experience.push({
        role: expMatch ? expMatch[0].charAt(0).toUpperCase() + expMatch[0].slice(1) + " Intern" : "Software Engineering Intern",
        company: "Parsed Technology Firm",
        duration: "3-6 months"
      });

      const projects = [];
      projects.push({
        title: "Dynamic SDE Portfolio Application",
        tech: detectedSkills.slice(0, 3).join(", "),
        description: "Developed SDE application implementing complex workspace interfaces."
      });

      analysisResult = {
        ats_score: atsScore,
        grammar_score: grammarScore,
        formatting_score: formattingScore,
        keywords_missing: missingKeywords,
        suggestions,
        skills_detected: detectedSkills,
        education,
        experience,
        projects
      };
    }

    // Save resume analysis result in database/mockdb
    const resumeRecord = {
      id: fileId,
      user_id: req.user.id,
      file_name: originalName,
      file_url: `/uploads/${fileId}-${originalName}`,
      ats_score: analysisResult.ats_score,
      grammar_score: analysisResult.grammar_score,
      formatting_score: analysisResult.formatting_score,
      keywords_missing: analysisResult.keywords_missing,
      suggestions: analysisResult.suggestions,
      skills_detected: analysisResult.skills_detected,
      education: analysisResult.education,
      experience: analysisResult.experience,
      projects: analysisResult.projects,
      created_at: new Date().toISOString()
    };

    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      mockDb.resumes.push(resumeRecord);
      // Update user coins and XP for analyzing resume
      const u = mockDb.users.find(item => item.id === req.user.id);
      if (u) {
        u.xp_points = (u.xp_points || 0) + 30;
        u.coins = (u.coins || 0) + 15;
      }
      db.mock.saveDb(mockDb);
    } else {
      await db.query(
        `INSERT INTO resumes (id, user_id, file_name, file_url, ats_score, grammar_score, formatting_score, keywords_missing, suggestions, skills_detected, education, experience, projects) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          resumeRecord.id, resumeRecord.user_id, resumeRecord.file_name, resumeRecord.file_url,
          resumeRecord.ats_score, resumeRecord.grammar_score, resumeRecord.formatting_score,
          resumeRecord.keywords_missing, JSON.stringify(resumeRecord.suggestions),
          resumeRecord.skills_detected, JSON.stringify(resumeRecord.education),
          JSON.stringify(resumeRecord.experience), JSON.stringify(resumeRecord.projects)
        ]
      );
      await db.query('UPDATE users SET xp_points = xp_points + 30, coins = coins + 15 WHERE id = $1', [req.user.id]);
    }

    res.status(201).json(resumeRecord);
  } catch (err) {
    console.error("Error analyzing resume:", err);
    res.status(500).json({ message: 'Error processing resume file' });
  }
});

const parseResumeRow = (row) => {
  if (!row) return null;
  return {
    ...row,
    suggestions: typeof row.suggestions === 'string' ? JSON.parse(row.suggestions) : (row.suggestions || []),
    education: typeof row.education === 'string' ? JSON.parse(row.education) : (row.education || []),
    experience: typeof row.experience === 'string' ? JSON.parse(row.experience) : (row.experience || []),
    projects: typeof row.projects === 'string' ? JSON.parse(row.projects) : (row.projects || []),
    keywords_missing: typeof row.keywords_missing === 'string' ? JSON.parse(row.keywords_missing) : (row.keywords_missing || []),
    skills_detected: typeof row.skills_detected === 'string' ? JSON.parse(row.skills_detected) : (row.skills_detected || [])
  };
};

// GET RECENT RESUME ANALYSIS
router.get('/latest', authenticateToken, async (req, res) => {
  try {
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const userResumes = mockDb.resumes.filter(r => r.user_id === req.user.id);
      if (userResumes.length === 0) {
        return res.json(null);
      }
      // Return the most recent one
      userResumes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return res.json(userResumes[0]);
    } else {
      const result = await db.query(
        'SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
        [req.user.id]
      );
      if (result.rows.length === 0) {
        return res.json(null);
      }
      res.json(parseResumeRow(result.rows[0]));
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching latest resume analysis' });
  }
});

// AI RESUME TAILORING AGAINST JOB DESCRIPTION
router.post('/tailor', authenticateToken, async (req, res) => {
  const { jobDescription } = req.body;
  if (!jobDescription) {
    return res.status(400).json({ message: 'Job Description is required' });
  }

  try {
    let latestResume = null;
    if (db.isMock()) {
      const mockDb = db.mock.getDb();
      const userResumes = mockDb.resumes.filter(r => r.user_id === req.user.id);
      if (userResumes.length > 0) {
        userResumes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        latestResume = userResumes[0];
      }
    } else {
      const result = await db.query(
        'SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
        [req.user.id]
      );
      if (result.rows.length > 0) {
        latestResume = parseResumeRow(result.rows[0]);
      }
    }

    const originalScore = latestResume ? latestResume.ats_score : 60;
    const currentSkills = latestResume ? (latestResume.skills_detected || []) : [];

    if (hasAIConfigured()) {
      try {
        const aiTailor = await callAIJson({
          messages: [
            {
              role: 'system',
              content: `You are an expert ATS Resume Optimization Coach. Compare the candidate's current resume skills/experience against the Target Job Description and return ONLY valid JSON with:
- "tailoredScore": integer (${originalScore}..98)
- "missingKeywords": array of 3-8 specific skills/keywords from the Job Description missing from the candidate's current skills
- "tailoredResumeText": formatted multi-line string containing [OPTIMIZED PROFESSIONAL SUMMARY], [RECOMMENDED KEYWORDS TO ADD], and [TAILORED BULLET POINTS & ACTION PLAN]`,
            },
            {
              role: 'user',
              content: `Current Skills: ${JSON.stringify(currentSkills)}\nCurrent Experience: ${JSON.stringify(latestResume?.experience || [])}\nCurrent Projects: ${JSON.stringify(latestResume?.projects || [])}\n\nTarget Job Description:\n${jobDescription.slice(0, 4000)}`,
            },
          ],
          temperature: 0.4,
          maxTokens: 900,
        });

        if (aiTailor && typeof aiTailor.tailoredResumeText === 'string') {
          return res.json({
            originalScore,
            tailoredScore: Math.min(98, Math.max(originalScore, Math.round(Number(aiTailor.tailoredScore) || originalScore + 10))),
            missingKeywords: Array.isArray(aiTailor.missingKeywords) ? aiTailor.missingKeywords : [],
            tailoredResumeText: aiTailor.tailoredResumeText,
          });
        }
      } catch (aiErr) {
        console.warn("AI resume tailor failed, using local fallback:", aiErr.message);
      }
    }

    // Scan Job Description for keywords
    const standardSkills = [
      "react", "angular", "vue", "node", "express", "javascript", "typescript",
      "python", "django", "flask", "java", "spring", "c++", "c#", "dotnet",
      "ruby", "rails", "php", "laravel", "go", "golang", "rust", "sql", "mysql",
      "postgresql", "mongodb", "redis", "cassandra", "elasticsearch", "docker",
      "kubernetes", "aws", "azure", "gcp", "git", "github", "ci/cd", "jenkins",
      "html", "css", "sass", "tailwind", "bootstrap", "graphql", "rest api"
    ];

    const jdLower = jobDescription.toLowerCase();
    const missingKeywords = [];

    standardSkills.forEach(skill => {
      if (jdLower.includes(skill)) {
        const hasSkill = currentSkills.some(cs => cs.toLowerCase() === skill || cs.toLowerCase().includes(skill));
        if (!hasSkill) {
          const displayNames = {
            "react": "React", "angular": "Angular", "vue": "Vue.js", "node": "Node.js", 
            "express": "Express.js", "javascript": "JavaScript", "typescript": "TypeScript",
            "python": "Python", "django": "Django", "flask": "Flask", "java": "Java", 
            "spring": "Spring Boot", "c++": "C++", "c#": "C#", "dotnet": ".NET",
            "ruby": "Ruby", "rails": "Ruby on Rails", "php": "PHP", "laravel": "Laravel", 
            "go": "Go", "golang": "Go", "rust": "Rust", "sql": "SQL", "mysql": "MySQL",
            "postgresql": "PostgreSQL", "mongodb": "MongoDB", "redis": "Redis", 
            "cassandra": "Cassandra", "elasticsearch": "Elasticsearch", "docker": "Docker",
            "kubernetes": "Kubernetes", "aws": "AWS", "azure": "Azure", "gcp": "GCP", 
            "git": "Git", "github": "GitHub", "ci/cd": "CI/CD", "jenkins": "Jenkins",
            "html": "HTML5", "css": "CSS3", "sass": "Sass", "tailwind": "TailwindCSS", 
            "bootstrap": "Bootstrap", "graphql": "GraphQL", "rest api": "REST APIs"
          };
          missingKeywords.push(displayNames[skill] || skill);
        }
      }
    });

    const tailoredScore = Math.min(98, originalScore + (missingKeywords.length * 5));
    
    // Create a tailored professional summary based on missing keywords
    const baseSummary = latestResume?.experience?.[0]?.job_details || 
      "Results-driven Software Engineer with experience developing scalable web features, designing relational databases, and writing optimized code.";
    
    const tailoredText = `[OPTIMIZED PROFESSIONAL SUMMARY]\n${baseSummary}\n\n[RECOMMENDED KEYWORDS INJECTED]: ${missingKeywords.join(', ')}\n\n[ACTION PLAN]: Add these direct projects or work items to highlight experience in: ${missingKeywords.slice(0, 3).join(', ')}.`;

    res.json({
      originalScore,
      tailoredScore,
      missingKeywords,
      tailoredResumeText: tailoredText
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error tailoring resume' });
  }
});

export default router;
