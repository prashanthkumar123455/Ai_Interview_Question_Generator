import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

interface QuizModeProps {
  questions: string;
  jobRole: string;
  domain: string;
  difficulty: string;
  questionType: string;
  subject: string;
  onQuizComplete: (score: QuizScore) => void;
}

interface QuizScore {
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
}

function QuizMode({ 
  questions, 
  jobRole, 
  domain, 
  difficulty, 
  questionType, 
  subject, 
  onQuizComplete 
}: QuizModeProps) {
  const { data: session } = useSession();
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{[key: string]: string}>({});
  const [timeSpent, setTimeSpent] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (questions && !quizStarted) {
      generateQuizQuestions();
    }
  }, [questions]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (quizStarted && !quizCompleted) {
      interval = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quizStarted, quizCompleted]);

  const generateQuizQuestions = async () => {
    setLoading(true);
    try {
      const loadingToast = toast.loading('Generating quiz questions...');
      
      // Check if this is a random quiz request (marked with RANDOM_QUIZ_ prefix)
      if (questions.startsWith('RANDOM_QUIZ_')) {
        try {
          // Extract the JSON data from the questions string
          const randomQuizData = JSON.parse(questions.substring('RANDOM_QUIZ_'.length));
          setQuizQuestions(randomQuizData);
          toast.dismiss(loadingToast);
          toast.success('Random quiz ready! Good luck!');
          setLoading(false);
          return;
        } catch (error) {
          console.error('Error parsing random quiz data:', error);
          // If parsing fails, continue with regular quiz generation
        }
      }
      
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questions,
          jobRole,
          domain,
          difficulty,
          questionType,
          subject
        }),
      });
      
      toast.dismiss(loadingToast);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to generate quiz questions');
      }

      const quizData = await response.json();
      setQuizQuestions(quizData.questions);
      toast.success('Quiz ready! Good luck!');
    } catch (error) {
      console.error('Error generating quiz:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate quiz questions');
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = () => {
    setQuizStarted(true);
    setTimeSpent(0);
  };

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      completeQuiz();
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const completeQuiz = () => {
    setQuizCompleted(true);
    
    const correctAnswers = quizQuestions.filter(q => 
      selectedAnswers[q.id] === q.correctAnswer
    ).length;
    
    const score = Math.round((correctAnswers / quizQuestions.length) * 100);
    
    const quizScore = {
      userId: session?.user?.email || 'anonymous',
      userName: session?.user?.name || 'Anonymous',
      userEmail: session?.user?.email || 'anonymous@example.com',
      jobRole,
      domain,
      difficulty,
      questionType,
      subject,
      score,
      totalQuestions: quizQuestions.length,
      correctAnswers,
      timeSpent,
      answers: quizQuestions.map(q => ({
        question: q.question,
        userAnswer: selectedAnswers[q.id] || '',
        correctAnswer: q.correctAnswer,
        isCorrect: selectedAnswers[q.id] === q.correctAnswer
      }))
    };

    onQuizComplete(quizScore);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!session) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 border max-w-2xl mx-auto">
        <h3 className="text-xl font-semibold mb-4">Login Required for Quiz Mode</h3>
        <p className="text-gray-600 mb-4">
          Please sign in with Google to take quizzes and track your scores.
        </p>
        <button
          onClick={() => window.location.href = '/api/auth/signin'}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 border max-w-2xl mx-auto text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Generating quiz questions...</p>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 border max-w-2xl mx-auto">
        <h3 className="text-xl font-semibold mb-4">Quiz Mode</h3>
        <div className="mb-4">
          <p className="text-gray-600 mb-2">
            <strong>Job Role:</strong> {jobRole}
          </p>
          <p className="text-gray-600 mb-2">
            <strong>Domain:</strong> {domain}
          </p>
          <p className="text-gray-600 mb-2">
            <strong>Difficulty:</strong> {difficulty}
          </p>
          <p className="text-gray-600 mb-2">
            <strong>Question Type:</strong> {questionType}
          </p>
          <p className="text-gray-600 mb-4">
            <strong>Subject:</strong> {subject}
          </p>
        </div>
        <p className="text-gray-600 mb-6">
          Ready to test your knowledge? Click start to begin the quiz!
        </p>
        <button
          onClick={startQuiz}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
        >
          Start Quiz
        </button>
      </div>
    );
  }

  if (quizCompleted) {
    const correctAnswers = quizQuestions.filter(q => 
      selectedAnswers[q.id] === q.correctAnswer
    ).length;
    const score = Math.round((correctAnswers / quizQuestions.length) * 100);

    return (
      <div className="bg-white rounded-xl shadow-md p-6 border max-w-2xl mx-auto">
        <h3 className="text-2xl font-semibold mb-4 text-center">Quiz Complete!</h3>
        <div className="text-center mb-6">
          <div className="text-4xl font-bold text-blue-600 mb-2">{score}%</div>
          <p className="text-gray-600">
            {correctAnswers} out of {quizQuestions.length} questions correct
          </p>
          <p className="text-gray-600">
            Time spent: {formatTime(timeSpent)}
          </p>
        </div>
        <div className="space-y-4">
          {quizQuestions.map((q, index) => (
            <div key={q.id} className="border rounded-lg p-4">
              <p className="font-medium mb-2">Question {index + 1}: {q.question}</p>
              <p className="text-sm text-gray-600 mb-1">
                Your answer: <span className={selectedAnswers[q.id] === q.correctAnswer ? 'text-green-600' : 'text-red-600'}>
                  {selectedAnswers[q.id] || 'No answer'}
                </span>
              </p>
              <p className="text-sm text-gray-600 mb-1">
                Correct answer: <span className="text-green-600">{q.correctAnswer}</span>
              </p>
              <p className="text-sm text-gray-500">{q.explanation}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentQuestion = quizQuestions[currentQuestionIndex] || { 
    id: '', 
    question: '', 
    options: [], 
    correctAnswer: '', 
    explanation: '' 
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="text-sm text-gray-600">
          Question {currentQuestionIndex + 1} of {quizQuestions.length}
        </div>
        <div className="text-sm text-gray-600">
          Time: {formatTime(timeSpent)}
        </div>
      </div>

      <h3 className="text-lg font-semibold mb-4">{currentQuestion.question}</h3>
      
      <div className="space-y-3 mb-6">
        {currentQuestion.options.map((option, index) => (
          <label key={index} className="flex items-center space-x-3 cursor-pointer">
            <input
              type="radio"
              name={`question-${currentQuestion.id}`}
              value={option}
              checked={selectedAnswers[currentQuestion.id] === option}
              onChange={() => handleAnswerSelect(currentQuestion.id, option)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-gray-700">{option}</span>
          </label>
        ))}
      </div>

      <div className="flex justify-between">
        <button
          onClick={previousQuestion}
          disabled={currentQuestionIndex === 0}
          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Previous
        </button>
        
        <button
          onClick={nextQuestion}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          {currentQuestionIndex === quizQuestions.length - 1 ? 'Finish Quiz' : 'Next'}
        </button>
      </div>
    </div>
  );
}

export default QuizMode;
