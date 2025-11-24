import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';

interface QuizScore {
  id: number;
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

interface UserStats {
  totalQuizzes: number;
  averageScore: number;
  bestScore: number;
  totalQuestions: number;
  correctAnswers: number;
}

function ScoreDashboard() {
  const { data: session } = useSession();
  const [scores, setScores] = useState<QuizScore[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchScores();
    }
  }, [session]);

  const fetchScores = async () => {
    try {
      const response = await fetch('/api/user-scores');
      if (response.ok) {
        const data = await response.json();
        setScores(data.scores);
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching scores:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!session) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 border max-w-4xl mx-auto">
        <h3 className="text-xl font-semibold mb-4">Login Required</h3>
        <p className="text-gray-600 mb-4">
          Please sign in with Google to view your quiz scores and statistics.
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
      <div className="bg-white rounded-xl shadow-md p-6 border max-w-4xl mx-auto text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your scores...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border max-w-6xl mx-auto">
      <h3 className="text-2xl font-semibold mb-6">Your Quiz Dashboard</h3>
      
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-blue-50 p-4 rounded-lg text-center"
          >
            <div className="text-2xl font-bold text-blue-600">{stats.totalQuizzes}</div>
            <div className="text-sm text-gray-600">Total Quizzes</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-green-50 p-4 rounded-lg text-center"
          >
            <div className="text-2xl font-bold text-green-600">{Math.round(stats.averageScore)}%</div>
            <div className="text-sm text-gray-600">Average Score</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-yellow-50 p-4 rounded-lg text-center"
          >
            <div className="text-2xl font-bold text-yellow-600">{stats.bestScore}%</div>
            <div className="text-sm text-gray-600">Best Score</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-purple-50 p-4 rounded-lg text-center"
          >
            <div className="text-2xl font-bold text-purple-600">{stats.correctAnswers}/{stats.totalQuestions}</div>
            <div className="text-sm text-gray-600">Correct Answers</div>
          </motion.div>
        </div>
      )}

      <div className="mb-6">
        <h4 className="text-lg font-semibold mb-4">Recent Quiz Results</h4>
        
        {scores.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No quiz results yet. Take a quiz to see your scores here!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {scores.map((score, index) => (
              <motion.div
                key={score.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border rounded-lg p-4 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h5 className="font-semibold text-gray-800">
                      {score.jobRole} - {score.domain}
                    </h5>
                    <p className="text-sm text-gray-600">
                      {score.difficulty} • {score.questionType} • {score.subject}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${
                      score.score >= 80 ? 'text-green-600' : 
                      score.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {score.score}%
                    </div>
                    <div className="text-sm text-gray-500">
                      {score.correctAnswers}/{score.totalQuestions} correct
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Time: {formatTime(score.timeSpent)}</span>
                  <span>{formatDate(score.createdAt)}</span>
                </div>
                
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        score.score >= 80 ? 'bg-green-500' : 
                        score.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${score.score}%` }}
                    ></div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ScoreDashboard;
