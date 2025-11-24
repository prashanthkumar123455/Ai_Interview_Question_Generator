import { GoogleGenerativeAI } from "@google/generative-ai";
import { SecurityUtils, InputValidator } from "@/lib/security";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');
// Attach default model; per-request generationConfig will still apply for randomness
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const handler = async (req: any, res: any) => {
  // Validate request
  const requestValidation = InputValidator.validateApiRequest(req);
  if (!requestValidation.isValid) {
    res.status(400).json({ error: 'Invalid request', details: requestValidation.errors });
    return;
  }

  const { prompt, jobRole, domain, difficulty, questionType, subject } = req.body;

  if (!prompt) {
    res.status(400).json({ error: "No prompt in the request" });
    return;
  }

  // Validate input parameters
  const inputValidation = InputValidator.validateQuestionGeneration({
    jobRole,
    domain,
    difficulty,
    questionType,
    subject
  });

  if (!inputValidation.isValid) {
    res.status(400).json({ error: 'Invalid input parameters', details: inputValidation.errors });
    return;
  }

  // Rate limiting (using IP address as identifier)
  const clientIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown';
  if (!SecurityUtils.checkRateLimit(clientIP, 20, 60000)) { // 20 requests per minute
    res.status(429).json({ error: 'Rate limit exceeded. Please try again later.' });
    return;
  }

  // Sanitize inputs
  const sanitizedJobRole = SecurityUtils.sanitizeInput(jobRole || '');
  const sanitizedDomain = SecurityUtils.sanitizeInput(domain || '');
  const sanitizedDifficulty = SecurityUtils.sanitizeInput(difficulty || '');
  const sanitizedQuestionType = SecurityUtils.sanitizeInput(questionType || '');
  const sanitizedSubject = SecurityUtils.sanitizeInput(subject || '');

  // Enhanced prompt with structured parameters
  const enhancedPrompt = `Generate 3 ${sanitizedDifficulty || 'Advanced'} ${sanitizedQuestionType || 'Theory'} interview questions for a ${sanitizedJobRole || 'Software Engineer'} position in ${sanitizedDomain || 'Frontend'} domain about ${sanitizedSubject || 'general programming'}. 

Requirements:
- Each question should be clear, concise, and unique
- Format them as "1." , "2." and "3."
- Make questions relevant to the specified job role and domain
- Ensure questions match the difficulty level
- For coding questions, include specific technical requirements
- For MCQ questions, provide multiple choice options
- For behavioral questions, focus on real-world scenarios

${SecurityUtils.sanitizeInput(prompt)}`;

  // Check if API key is configured
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    // Demo mode - return sample questions for testing
    const sampleQuestions = `1. What is the difference between let, const, and var in JavaScript?

2. Explain the concept of closures in JavaScript and provide a practical example.

3. How would you implement a debounce function in JavaScript?`;

    res.status(200).send(sampleQuestions);
    return;
  }

try {
    // Add per-request randomness to ensure different outputs on each call
    const temperature = 0.9 + Math.random() * 0.5; // 0.9 - 1.4
    const topP = 0.7 + Math.random() * 0.25; // 0.7 - 0.95
    const topK = Math.floor(30 + Math.random() * 50); // 30 - 80
    const randomSeed = Math.floor(Math.random() * 1_000_000);

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: enhancedPrompt + `\n\nRandomization seed: ${randomSeed}` }] }],
      generationConfig: { temperature, topP, topK },
    } as any);
    const response = await result.response;
    const text = response.text();

    res.status(200).send(text);

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    if (error.message?.includes('API_KEY_INVALID')) {
      res.status(401).send("Invalid Gemini API key. Please check your API key in .env.local");
    } else if (error.message?.includes('QUOTA_EXCEEDED')) {
      res.status(429).send("Rate limit exceeded. Please try again later.");
    } else if (error.message?.includes('PERMISSION_DENIED')) {
      res.status(403).send("Permission denied. Please check your API key permissions.");
    } else {
      res.status(500).send(error.message || "Something went wrong");
    }
  }
};

export default handler;
