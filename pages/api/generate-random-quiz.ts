import { NextApiRequest, NextApiResponse } from 'next';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { SecurityUtils } from '../../lib/security';

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Rate limiting
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    if (!SecurityUtils.checkRateLimit(clientIp.toString(), 5, 60000)) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    // Get the number of questions to generate (default to 5)
    const { count = 5, difficulty = 'medium', subject = 'general knowledge' } = req.body;
    
    // Validate inputs
    if (count < 1 || count > 20) {
      return res.status(400).json({ error: 'Question count must be between 1 and 20' });
    }

    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === '') {
      // Return demo data if no API key is configured
      return res.status(200).json({ questions: generateDemoQuizQuestions(count) });
    }

    // Configure the model
    const model = genAI.getGenerativeModel({
      model: 'gemini-pro',
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
      },
    });

    // Create the prompt for generating random quiz questions
    const prompt = `Generate ${count} random quiz questions about ${subject} with ${difficulty} difficulty level. 
    Each question should have 4 options with one correct answer.
    
    Format the response as a valid JSON array with the following structure:
    [
      {
        "id": "1",
        "question": "What is the capital of France?",
        "options": ["Berlin", "Madrid", "Paris", "Rome"],
        "correctAnswer": "Paris",
        "explanation": "Paris is the capital and most populous city of France."
      }
    ]
    
    Make sure the questions are diverse, interesting, and factually accurate.
    The difficulty level should be appropriate for ${difficulty} level.
    Ensure the JSON is valid and properly formatted.`;

    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract the JSON from the response
    let jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error('Failed to extract JSON from response. Raw response:', text);
      return res.status(200).json({ questions: generateDemoQuizQuestions(count) });
    }
    
    try {
      const questions = JSON.parse(jsonMatch[0]);
      return res.status(200).json({ questions });
    } catch (parseError) {
      console.error('Failed to parse JSON:', parseError, 'Raw match:', jsonMatch[0]);
      return res.status(200).json({ questions: generateDemoQuizQuestions(count) });
    }
    
    return res.status(200).json({ questions });
  } catch (error: any) {
    console.error('Error generating random quiz:', error);
    
    // Handle specific API errors
    if (error.message?.includes('API key not valid')) {
      return res.status(401).json({ error: 'Invalid Gemini API key. Please check your configuration.' });
    } else if (error.message?.includes('quota exceeded')) {
      return res.status(429).json({ error: 'Gemini API quota exceeded. Please try again later.' });
    } else if (error.message?.includes('permission denied')) {
      return res.status(403).json({ error: 'Permission denied for Gemini API. Please check your API key permissions.' });
    }
    
    return res.status(500).json({ error: 'Failed to generate random quiz questions' });
  }
}

// Generate demo quiz questions when API key is not configured
function generateDemoQuizQuestions(count: number) {
  const demoQuestions = [
    {
      id: '1',
      question: 'What is the capital of France?',
      options: ['Berlin', 'Madrid', 'Paris', 'Rome'],
      correctAnswer: 'Paris',
      explanation: 'Paris is the capital and most populous city of France.'
    },
    {
      id: '2',
      question: 'Which planet is known as the Red Planet?',
      options: ['Earth', 'Mars', 'Jupiter', 'Venus'],
      correctAnswer: 'Mars',
      explanation: 'Mars is called the Red Planet because of the reddish iron oxide on its surface.'
    },
    {
      id: '3',
      question: 'What is the largest mammal in the world?',
      options: ['African Elephant', 'Blue Whale', 'Giraffe', 'Hippopotamus'],
      correctAnswer: 'Blue Whale',
      explanation: 'The Blue Whale is the largest animal known to have ever existed, reaching lengths of up to 100 feet.'
    },
    {
      id: '4',
      question: 'Who wrote "Romeo and Juliet"?',
      options: ['Charles Dickens', 'Jane Austen', 'William Shakespeare', 'Mark Twain'],
      correctAnswer: 'William Shakespeare',
      explanation: 'William Shakespeare wrote "Romeo and Juliet" around 1594-1596.'
    },
    {
      id: '5',
      question: 'What is the chemical symbol for gold?',
      options: ['Au', 'Ag', 'Fe', 'Gd'],
      correctAnswer: 'Au',
      explanation: 'The chemical symbol Au comes from the Latin word for gold, "aurum".'
    },
    {
      id: '6',
      question: 'Which country has the largest population in the world?',
      options: ['India', 'United States', 'Indonesia', 'China'],
      correctAnswer: 'China',
      explanation: 'China has the largest population with over 1.4 billion people.'
    },
    {
      id: '7',
      question: 'What is the main component of the Sun?',
      options: ['Helium', 'Hydrogen', 'Nitrogen', 'Oxygen'],
      correctAnswer: 'Hydrogen',
      explanation: 'The Sun is composed primarily of hydrogen (about 73% of its mass).'
    },
    {
      id: '8',
      question: 'Which of these is not a programming language?',
      options: ['Java', 'Python', 'Jaguar', 'JavaScript'],
      correctAnswer: 'Jaguar',
      explanation: 'Jaguar is an animal and a car brand, not a programming language.'
    },
    {
      id: '9',
      question: 'What is the tallest mountain in the world?',
      options: ['K2', 'Mount Everest', 'Kangchenjunga', 'Makalu'],
      correctAnswer: 'Mount Everest',
      explanation: 'Mount Everest is the tallest mountain above sea level at 29,032 feet (8,849 meters).'
    },
    {
      id: '10',
      question: 'Who painted the Mona Lisa?',
      options: ['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo'],
      correctAnswer: 'Leonardo da Vinci',
      explanation: 'Leonardo da Vinci painted the Mona Lisa between 1503 and 1519.'
    }
  ];
  
  // Return the requested number of questions (or all if count > available)
  return demoQuestions.slice(0, Math.min(count, demoQuestions.length));
}