import { GoogleGenerativeAI } from "@google/generative-ai";
import { SecurityUtils, InputValidator } from "@/lib/security";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const handler = async (req: any, res: any) => {
  // Validate request
  const requestValidation = InputValidator.validateApiRequest(req);
  if (!requestValidation.isValid) {
    res.status(400).json({ error: 'Invalid request', details: requestValidation.errors });
    return;
  }

  const { questions, jobRole, domain, difficulty, questionType, subject } = req.body;

  if (!questions) {
    res.status(400).json({ error: "No questions provided" });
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

  // Rate limiting
  const clientIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown';
  if (!SecurityUtils.checkRateLimit(clientIP, 10, 60000)) { // 10 requests per minute for quiz generation
    res.status(429).json({ error: 'Rate limit exceeded. Please try again later.' });
    return;
  }

  // Sanitize inputs
  const sanitizedJobRole = SecurityUtils.sanitizeInput(jobRole || '');
  const sanitizedDomain = SecurityUtils.sanitizeInput(domain || '');
  const sanitizedDifficulty = SecurityUtils.sanitizeInput(difficulty || '');
  const sanitizedQuestionType = SecurityUtils.sanitizeInput(questionType || '');
  const sanitizedSubject = SecurityUtils.sanitizeInput(subject || '');

  // Enhanced prompt for quiz generation
  const quizPrompt = `Convert these interview questions into multiple choice quiz format:

${SecurityUtils.sanitizeInput(questions)}

Requirements:
- Create 3-5 multiple choice questions based on the provided questions
- Each question should have 4 options (A, B, C, D)
- Include one correct answer and three plausible distractors
- Provide a brief explanation for each correct answer
- Make questions relevant to ${sanitizedJobRole} position in ${sanitizedDomain} domain
- Ensure questions match ${sanitizedDifficulty} difficulty level
- Focus on ${sanitizedSubject} topic

Format the response as JSON with this structure:
{
  "questions": [
    {
      "id": "q1",
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Brief explanation of why this is correct"
    }
  ]
}`;

  // Check if API key is configured
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    // Demo mode - return sample quiz questions
    const sampleQuiz = {
      questions: [
        {
          id: "q1",
          question: "What is the main purpose of React hooks?",
          options: [
            "To replace class components entirely",
            "To allow functional components to use state and lifecycle methods",
            "To improve performance of React applications",
            "To simplify JSX syntax"
          ],
          correctAnswer: "To allow functional components to use state and lifecycle methods",
          explanation: "React hooks allow functional components to use state and other React features without writing class components."
        },
        {
          id: "q2",
          question: "Which hook is used to manage state in functional components?",
          options: [
            "useEffect",
            "useState",
            "useContext",
            "useReducer"
          ],
          correctAnswer: "useState",
          explanation: "useState is the primary hook for managing local state in functional components."
        },
        {
          id: "q3",
          question: "What does the useEffect hook do?",
          options: [
            "Manages component state",
            "Handles side effects and lifecycle methods",
            "Creates new components",
            "Optimizes rendering performance"
          ],
          correctAnswer: "Handles side effects and lifecycle methods",
          explanation: "useEffect is used to perform side effects in functional components, similar to componentDidMount, componentDidUpdate, and componentWillUnmount in class components."
        }
      ]
    };

    res.status(200).json(sampleQuiz);
    return;
  }

try {
    const temperature = 0.9 + Math.random() * 0.4;
    const topP = 0.7 + Math.random() * 0.25;
    const topK = Math.floor(30 + Math.random() * 50);
    const randomSeed = Math.floor(Math.random() * 1_000_000);

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: quizPrompt + `\n\nRandomization seed: ${randomSeed}` }] }],
      generationConfig: { temperature, topP, topK },
    } as any);
    const response = await result.response;
    const text = response.text();

    // Try to parse JSON response
    try {
      const quizData = JSON.parse(text);
      res.status(200).json(quizData);
    } catch (parseError) {
      // If JSON parsing fails, return a structured response
      res.status(200).json({
        questions: [
          {
            id: "q1",
            question: "What is the primary purpose of the provided questions?",
            options: [
              "To test theoretical knowledge",
              "To assess practical skills",
              "To evaluate problem-solving abilities",
              "All of the above"
            ],
            correctAnswer: "All of the above",
            explanation: "Interview questions typically assess multiple aspects of a candidate's abilities including theoretical knowledge, practical skills, and problem-solving capabilities."
          }
        ]
      });
    }

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    if (error.message?.includes('API_KEY_INVALID')) {
      res.status(401).json({ error: "Invalid Gemini API key. Please check your API key in .env.local" });
    } else if (error.message?.includes('QUOTA_EXCEEDED')) {
      res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
    } else if (error.message?.includes('PERMISSION_DENIED')) {
      res.status(403).json({ error: "Permission denied. Please check your API key permissions." });
    } else {
      res.status(500).json({ error: error.message || "Something went wrong" });
    }
  }
};

export default handler;
