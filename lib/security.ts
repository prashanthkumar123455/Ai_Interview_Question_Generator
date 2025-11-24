// Security utilities and input validation
export class SecurityUtils {
  // Input sanitization
  static sanitizeInput(input: string): string {
    if (!input || typeof input !== 'string') {
      return '';
    }
    
    // Remove potentially dangerous characters
    return input
      .replace(/[<>]/g, '') // Remove HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim()
      .substring(0, 1000); // Limit length
  }

  // Validate email format
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate API key format
  static isValidApiKey(apiKey: string): boolean {
    if (!apiKey || typeof apiKey !== 'string') {
      return false;
    }
    
    // Basic validation for Gemini API key format
    return apiKey.length > 20 && apiKey.includes('AIza');
  }

  // Rate limiting (simple in-memory implementation)
  private static requestCounts: { [key: string]: { count: number; resetTime: number } } = {};

  static checkRateLimit(identifier: string, maxRequests: number = 10, windowMs: number = 60000): boolean {
    const now = Date.now();
    const userRequests = this.requestCounts[identifier];

    if (!userRequests || now > userRequests.resetTime) {
      this.requestCounts[identifier] = {
        count: 1,
        resetTime: now + windowMs
      };
      return true;
    }

    if (userRequests.count >= maxRequests) {
      return false;
    }

    userRequests.count++;
    return true;
  }

  // Clean up expired rate limit entries
  static cleanupRateLimits(): void {
    const now = Date.now();
    Object.keys(this.requestCounts).forEach(key => {
      if (now > this.requestCounts[key].resetTime) {
        delete this.requestCounts[key];
      }
    });
  }
}

// Input validation schemas
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class InputValidator {
  static validateQuestionGeneration(params: {
    jobRole?: string;
    domain?: string;
    difficulty?: string;
    questionType?: string;
    subject?: string;
  }): ValidationResult {
    const errors: string[] = [];

    // Validate job role
    if (params.jobRole) {
      const sanitized = SecurityUtils.sanitizeInput(params.jobRole);
      if (sanitized.length < 2) {
        errors.push('Job role must be at least 2 characters long');
      }
    }

    // Validate domain
    if (params.domain) {
      const sanitized = SecurityUtils.sanitizeInput(params.domain);
      if (sanitized.length < 2) {
        errors.push('Domain must be at least 2 characters long');
      }
    }

    // Validate difficulty
    const validDifficulties = ['Beginner', 'Intermediate', 'Advanced'];
    if (params.difficulty && !validDifficulties.includes(params.difficulty)) {
      errors.push('Invalid difficulty level');
    }

    // Validate question type
    const validQuestionTypes = ['Theory', 'MCQ', 'Coding', 'Behavioral', 'System Design'];
    if (params.questionType && !validQuestionTypes.includes(params.questionType)) {
      errors.push('Invalid question type');
    }

    // Validate subject
    if (params.subject) {
      const sanitized = SecurityUtils.sanitizeInput(params.subject);
      if (sanitized.length < 2) {
        errors.push('Subject must be at least 2 characters long');
      }
      if (sanitized.length > 200) {
        errors.push('Subject must be less than 200 characters');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateApiRequest(req: any): ValidationResult {
    const errors: string[] = [];

    // Check request method
    if (req.method !== 'POST') {
      errors.push('Only POST requests are allowed');
    }

    // Check content type
    const contentType = req.headers['content-type'];
    if (!contentType || !contentType.includes('application/json')) {
      errors.push('Content-Type must be application/json');
    }

    // Check body size (basic protection against large payloads)
    const bodySize = JSON.stringify(req.body).length;
    if (bodySize > 10000) { // 10KB limit
      errors.push('Request body too large');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

// Environment validation
export class EnvironmentValidator {
  static validateEnvironment(): ValidationResult {
    const errors: string[] = [];

    // Check required environment variables
    const requiredVars = ['GEMINI_API_KEY'];
    requiredVars.forEach(varName => {
      if (!process.env[varName]) {
        errors.push(`Missing required environment variable: ${varName}`);
      }
    });

    // Validate API key format if present
    if (process.env.GEMINI_API_KEY && !SecurityUtils.isValidApiKey(process.env.GEMINI_API_KEY)) {
      errors.push('Invalid GEMINI_API_KEY format');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
