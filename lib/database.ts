import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizScore {
  id?: number;
  userId: string;
  userName: string;
  userEmail: string;
  jobRole: string;
  domain: string;
  difficulty: string;
  questionType: string;
  subject: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number;
  answers: Array<{
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
  }>;
  createdAt: Date;
}

export interface DashboardStats {
  totalQuizzes: number;
  averageScore: number;
  bestScore: number;
  totalQuestions: number;
  correctAnswers: number;
  streakDays: number;
  totalTimeSpent: number;
}

class DatabaseService {
  private db: sqlite3.Database;
  private static instance: DatabaseService;

  private constructor() {
    const dbPath = process.env.NODE_ENV === 'production' 
      ? '/tmp/database.db' 
      : path.join(process.cwd(), 'database.db');
    
    this.db = new sqlite3.Database(dbPath);
    this.initDatabase();
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  private async initDatabase() {
    const run = promisify(this.db.run.bind(this.db));
    
    try {
      // Users table
      await run(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          image TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Quiz scores table
      await run(`
        CREATE TABLE IF NOT EXISTS quiz_scores (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId TEXT NOT NULL,
          userName TEXT NOT NULL,
          userEmail TEXT NOT NULL,
          jobRole TEXT NOT NULL,
          domain TEXT NOT NULL,
          difficulty TEXT NOT NULL,
          questionType TEXT NOT NULL,
          subject TEXT NOT NULL,
          score INTEGER NOT NULL,
          totalQuestions INTEGER NOT NULL,
          correctAnswers INTEGER NOT NULL,
          timeSpent INTEGER NOT NULL,
          answers TEXT NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id)
        )
      `);

      // Questions table for storing generated questions
      await run(`
        CREATE TABLE IF NOT EXISTS questions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId TEXT,
          questionText TEXT NOT NULL,
          questionType TEXT NOT NULL,
          domain TEXT NOT NULL,
          difficulty TEXT NOT NULL,
          subject TEXT NOT NULL,
          jobRole TEXT NOT NULL,
          answer TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id)
        )
      `);

      // User sessions table
      await run(`
        CREATE TABLE IF NOT EXISTS user_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId TEXT NOT NULL,
          sessionData TEXT NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id)
        )
      `);

      // Create indexes for better performance
      await run(`CREATE INDEX IF NOT EXISTS idx_quiz_scores_user_id ON quiz_scores(userId)`);
      await run(`CREATE INDEX IF NOT EXISTS idx_quiz_scores_created_at ON quiz_scores(createdAt)`);
      await run(`CREATE INDEX IF NOT EXISTS idx_questions_user_id ON questions(userId)`);
      await run(`CREATE INDEX IF NOT EXISTS idx_questions_created_at ON questions(createdAt)`);

    } catch (error) {
      console.error('Database initialization error:', error);
    }
  }

  // User operations
  async saveUser(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<void> {
    const run = promisify(this.db.run.bind(this.db));
    
    await run(`
      INSERT OR REPLACE INTO users (id, name, email, image, updatedAt)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `, [user.id, user.name, user.email, user.image]);
  }

  async getUserById(userId: string): Promise<User | null> {
    const get = promisify(this.db.get.bind(this.db));
    
    const user = await get('SELECT * FROM users WHERE id = ?', [userId]);
    return user ? {
      ...user,
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt)
    } : null;
  }

  // Quiz operations
  async saveQuizScore(scoreData: Omit<QuizScore, 'id' | 'createdAt'>): Promise<number> {
    const run = promisify(this.db.run.bind(this.db));
    
    const result = await run(`
      INSERT INTO quiz_scores (
        userId, userName, userEmail, jobRole, domain, difficulty, 
        questionType, subject, score, totalQuestions, correctAnswers, 
        timeSpent, answers
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      scoreData.userId,
      scoreData.userName,
      scoreData.userEmail,
      scoreData.jobRole,
      scoreData.domain,
      scoreData.difficulty,
      scoreData.questionType,
      scoreData.subject,
      scoreData.score,
      scoreData.totalQuestions,
      scoreData.correctAnswers,
      scoreData.timeSpent,
      JSON.stringify(scoreData.answers)
    ]);

    return (result as any).lastID;
  }

  async getUserScores(userId: string, limit: number = 10): Promise<QuizScore[]> {
    const all = promisify(this.db.all.bind(this.db));
    
    const rows = await all(`
      SELECT * FROM quiz_scores 
      WHERE userId = ? 
      ORDER BY createdAt DESC
      LIMIT ?
    `, [userId, limit]);

    return rows.map((row: any) => ({
      ...row,
      answers: JSON.parse(row.answers),
      createdAt: new Date(row.createdAt)
    }));
  }

  async getUserStats(userId: string): Promise<DashboardStats> {
    const get = promisify(this.db.get.bind(this.db));
    
    const stats = await get(`
      SELECT 
        COUNT(*) as totalQuizzes,
        AVG(score) as averageScore,
        MAX(score) as bestScore,
        SUM(totalQuestions) as totalQuestions,
        SUM(correctAnswers) as correctAnswers,
        SUM(timeSpent) as totalTimeSpent
      FROM quiz_scores 
      WHERE userId = ?
    `, [userId]);

    // Calculate streak (simplified - consecutive days with quizzes)
    const streakQuery = await get(`
      SELECT COUNT(DISTINCT DATE(createdAt)) as streakDays
      FROM quiz_scores 
      WHERE userId = ? 
      AND createdAt >= date('now', '-30 days')
    `, [userId]);

    return {
      totalQuizzes: stats?.totalQuizzes || 0,
      averageScore: Math.round(stats?.averageScore || 0),
      bestScore: stats?.bestScore || 0,
      totalQuestions: stats?.totalQuestions || 0,
      correctAnswers: stats?.correctAnswers || 0,
      streakDays: streakQuery?.streakDays || 0,
      totalTimeSpent: stats?.totalTimeSpent || 0
    };
  }

  async getRecentQuizzes(userId: string, limit: number = 5): Promise<QuizScore[]> {
    const all = promisify(this.db.all.bind(this.db));
    
    const rows = await all(`
      SELECT id, jobRole, domain, difficulty, score, totalQuestions, createdAt
      FROM quiz_scores 
      WHERE userId = ? 
      ORDER BY createdAt DESC
      LIMIT ?
    `, [userId, limit]);

    return rows.map((row: any) => ({
      ...row,
      createdAt: new Date(row.createdAt)
    }));
  }

  // Question operations
  async saveQuestion(questionData: {
    userId?: string;
    questionText: string;
    questionType: string;
    domain: string;
    difficulty: string;
    subject: string;
    jobRole: string;
    answer?: string;
  }): Promise<number> {
    const run = promisify(this.db.run.bind(this.db));
    
    const result = await run(`
      INSERT INTO questions (
        userId, questionText, questionType, domain, difficulty, 
        subject, jobRole, answer
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      questionData.userId,
      questionData.questionText,
      questionData.questionType,
      questionData.domain,
      questionData.difficulty,
      questionData.subject,
      questionData.jobRole,
      questionData.answer
    ]);

    return (result as any).lastID;
  }

  async getUserQuestions(userId: string, limit: number = 20): Promise<any[]> {
    const all = promisify(this.db.all.bind(this.db));
    
    const rows = await all(`
      SELECT * FROM questions 
      WHERE userId = ? 
      ORDER BY createdAt DESC
      LIMIT ?
    `, [userId, limit]);

    return rows.map((row: any) => ({
      ...row,
      createdAt: new Date(row.createdAt)
    }));
  }

  // Analytics operations
  async getGlobalStats(): Promise<{
    totalUsers: number;
    totalQuizzes: number;
    averageScore: number;
    totalQuestions: number;
  }> {
    const get = promisify(this.db.get.bind(this.db));
    
    const stats = await get(`
      SELECT 
        (SELECT COUNT(*) FROM users) as totalUsers,
        COUNT(*) as totalQuizzes,
        AVG(score) as averageScore,
        SUM(totalQuestions) as totalQuestions
      FROM quiz_scores
    `);

    return {
      totalUsers: stats?.totalUsers || 0,
      totalQuizzes: stats?.totalQuizzes || 0,
      averageScore: Math.round(stats?.averageScore || 0),
      totalQuestions: stats?.totalQuestions || 0
    };
  }

  async getTopPerformers(limit: number = 10): Promise<Array<{
    userName: string;
    userEmail: string;
    averageScore: number;
    totalQuizzes: number;
  }>> {
    const all = promisify(this.db.all.bind(this.db));
    
    const rows = await all(`
      SELECT 
        userName,
        userEmail,
        AVG(score) as averageScore,
        COUNT(*) as totalQuizzes
      FROM quiz_scores 
      GROUP BY userId, userName, userEmail
      HAVING COUNT(*) >= 3
      ORDER BY averageScore DESC
      LIMIT ?
    `, [limit]);

    return rows.map((row: any) => ({
      userName: row.userName,
      userEmail: row.userEmail,
      averageScore: Math.round(row.averageScore),
      totalQuizzes: row.totalQuizzes
    }));
  }

  close() {
    this.db.close();
  }
}

export const dbService = DatabaseService.getInstance();