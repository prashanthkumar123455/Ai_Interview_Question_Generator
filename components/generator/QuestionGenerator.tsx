import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { 
  SparklesIcon, 
  DocumentTextIcon, 
  ClipboardDocumentIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';

interface QuestionGeneratorProps {
  onQuestionsGenerated?: (questions: string) => void;
}

interface FormData {
  jobRole: string;
  domain: string;
  difficulty: string;
  questionType: string;
  subject: string;
  questionCount: string;
}

export default function QuestionGenerator({ onQuestionsGenerated }: QuestionGeneratorProps) {
  const [formData, setFormData] = useState<FormData>({
    jobRole: 'Software Engineer',
    domain: 'Frontend',
    difficulty: 'Intermediate',
    questionType: 'Theory',
    subject: '',
    questionCount: '5'
  });
  
  const [loading, setLoading] = useState(false);
  const [isRandomQuiz, setIsRandomQuiz] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState('');
  const [generatedAnswers, setGeneratedAnswers] = useState<{[key: string]: string}>({});

  const jobRoles = [
    'Software Engineer', 'Data Scientist', 'DevOps Engineer', 'Product Manager',
    'UI/UX Designer', 'QA Engineer', 'Full Stack Developer', 'Backend Developer',
    'Frontend Developer', 'Mobile Developer', 'Machine Learning Engineer'
  ];

  const domains = [
    'Frontend', 'Backend', 'DevOps', 'Data Science', 'Mobile Development',
    'Cloud Computing', 'Cybersecurity', 'Machine Learning', 'Web Development',
    'System Design', 'Database', 'Networking'
  ];

  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
  const questionTypes = ['Theory', 'MCQ', 'Coding', 'Behavioral', 'System Design'];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateQuestions = async () => {
    if (!formData.subject.trim()) {
      toast.error('Please enter a subject or topic');
      return;
    }

    setLoading(true);
    setIsRandomQuiz(false);
    setGeneratedQuestions('');
    setGeneratedAnswers({});

    try {
      // Show loading toast
      const loadingToast = toast.loading('Generating questions...');
      
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Generate ${formData.questionCount} ${formData.difficulty} ${formData.questionType} interview questions for a ${formData.jobRole} position in ${formData.domain} domain about ${formData.subject}. Make sure each generated question is clear, concise, unique and not too long. Format them as "1." , "2." and so on.`,
          jobRole: formData.jobRole,
          domain: formData.domain,
          difficulty: formData.difficulty,
          questionType: formData.questionType,
          subject: formData.subject,
        }),
      });

      // Dismiss loading toast
      toast.dismiss(loadingToast);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to generate questions');
      }

      const questions = await response.text();
      setGeneratedQuestions(questions);
      onQuestionsGenerated?.(questions);
      toast.success('Questions generated successfully!');

      // Track usage for analytics
      try {
        await fetch('/api/dashboard', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'generate_questions',
            metadata: {
              jobRole: formData.jobRole,
              domain: formData.domain,
              difficulty: formData.difficulty,
              questionType: formData.questionType,
              subject: formData.subject,
            }
          }),
        });
      } catch (analyticsError) {
        console.error('Analytics error:', analyticsError);
        // Non-blocking error - don't show to user
      }

    } catch (error) {
      console.error('Error generating questions:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const generateRandomQuiz = async () => {
    if (loading) return;
    if (!formData.subject.trim()) {
      toast.error('Please enter a subject or topic');
      return;
    }
    
    setLoading(true);
    setIsRandomQuiz(true);
    setGeneratedQuestions('');
    setGeneratedAnswers({});
 
    try {
      const loadingToast = toast.loading('Generating random quiz...');
      
      const response = await fetch('/api/generate-random-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          count: parseInt(formData.questionCount),
          difficulty: formData.difficulty,
          subject: formData.subject
        }),
      });
      
      toast.dismiss(loadingToast);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to generate random quiz');
      }
      
      const data = await response.json();
      // Create a formatted string from the quiz questions
      const randomQuizData = "RANDOM_QUIZ_" + JSON.stringify(data.questions);
      setGeneratedQuestions(randomQuizData);
      onQuestionsGenerated?.(randomQuizData);
      toast.success('Random quiz generated successfully!');
    } catch (error) {
      console.error('Error generating random quiz:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate random quiz');
    } finally {
      setLoading(false);
      setIsRandomQuiz(false);
    }
  };

  const generateAnswer = async (question: string, questionKey: string) => {
    try {
      const response = await fetch('/api/generate-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate answer');
      }

      const answer = await response.text();
      setGeneratedAnswers(prev => ({ ...prev, [questionKey]: answer }));
      toast.success('Answer generated successfully!');

    } catch (error) {
      console.error('Error generating answer:', error);
      toast.error('Failed to generate answer');
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${type} copied to clipboard!`);
  };

  const exportQuestions = (format: 'json' | 'pdf' | 'txt') => {
    const questionList = generatedQuestions
      .substring(generatedQuestions.indexOf("1") + 2)
      .split(/\d+\.\s/)
      .map((question, index) => {
        const cleanQuestion = question
          .replace(/\d\./g, "")
          .replace("}", "")
          .replace(/(\r\n|\n|\r)/gm, "");
        return {
          id: index + 1,
          question: cleanQuestion,
          answer: generatedAnswers[`question_${index}`] || '',
          metadata: {
            jobRole: formData.jobRole,
            domain: formData.domain,
            difficulty: formData.difficulty,
            questionType: formData.questionType,
            subject: formData.subject,
            timestamp: new Date().toISOString()
          }
        };
      })
      .filter(q => q.question.trim() !== '');

    if (format === 'json') {
      const data = {
        session: {
          ...formData,
          generatedAt: new Date().toISOString(),
          totalQuestions: questionList.length
        },
        questions: questionList
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interview-questions-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else if (format === 'txt') {
      const textContent = questionList.map(q => 
        `${q.id}. ${q.question}\n${q.answer ? `Answer: ${q.answer}\n` : ''}\n`
      ).join('');
      
      const blob = new Blob([textContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interview-questions-${Date.now()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    
    toast.success(`Questions exported as ${format.toUpperCase()}!`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8 text-white">
          <div className="flex items-center space-x-3 mb-4">
            <SparklesIcon className="w-8 h-8" />
            <h1 className="text-2xl font-bold">AI Question Generator</h1>
          </div>
          <p className="text-blue-100">
            Generate customized interview questions tailored to your specific needs
          </p>
        </div>

        {/* Form */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {/* Job Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Role
              </label>
              <select
                value={formData.jobRole}
                onChange={(e) => handleInputChange('jobRole', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {jobRoles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            {/* Domain */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Domain
              </label>
              <select
                value={formData.domain}
                onChange={(e) => handleInputChange('domain', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {domains.map(domain => (
                  <option key={domain} value={domain}>{domain}</option>
                ))}
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => handleInputChange('difficulty', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {difficulties.map(difficulty => (
                  <option key={difficulty} value={difficulty}>{difficulty}</option>
                ))}
              </select>
            </div>

            {/* Question Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Type
              </label>
              <select
                value={formData.questionType}
                onChange={(e) => handleInputChange('questionType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {questionTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Question Count */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Questions
              </label>
              <select
                value={formData.questionCount}
                onChange={(e) => handleInputChange('questionCount', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {[3, 5, 7, 10].map(count => (
                  <option key={count} value={count}>{count}</option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div className="md:col-span-2 lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject/Topic *
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => handleInputChange('subject', e.target.value)}
                placeholder="e.g., React hooks, Python algorithms..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          {/* Generate Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <button
              onClick={generateQuestions}
              disabled={loading || !formData.subject.trim()}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {loading && !isRandomQuiz ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5" />
                  <span>Generate Questions</span>
                </>
              )}
            </button>
            <button
              onClick={generateRandomQuiz}
              disabled={loading || !formData.subject.trim()}
              className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-400 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {loading && isRandomQuiz ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <LightBulbIcon className="w-5 h-5" />
                  <span>Random Quiz with Gemini</span>
                </>
              )}
            </button>
          </div>

          {/* Generated Questions */}
          {generatedQuestions && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Export Options */}
              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  onClick={() => exportQuestions('json')}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>Export JSON</span>
                </button>
                <button
                  onClick={() => exportQuestions('txt')}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
                >
                  <DocumentTextIcon className="w-4 h-4" />
                  <span>Export TXT</span>
                </button>
                <button
                  onClick={() => copyToClipboard(generatedQuestions, 'Questions')}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                >
                  <ClipboardDocumentIcon className="w-4 h-4" />
                  <span>Copy All</span>
                </button>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {generatedQuestions
                  .substring(generatedQuestions.indexOf("1") + 2)
                  .split(/\d+\.\s/)
                  .map((question, index) => {
                    const cleanQuestion = question
                      .replace(/\d\./g, "")
                      .replace("}", "")
                      .replace(/(\r\n|\n|\r)/gm, "");
                    
                    if (!cleanQuestion.trim()) return null;
                    
                    const questionKey = `question_${index}`;
                    const hasAnswer = generatedAnswers[questionKey];

                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-50 rounded-xl p-6 border border-gray-200"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-medium text-gray-900 flex-1 pr-4">
                            {index + 1}. {cleanQuestion}
                          </h3>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => copyToClipboard(cleanQuestion, 'Question')}
                              className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                              title="Copy question"
                            >
                              <ClipboardDocumentIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => generateAnswer(cleanQuestion, questionKey)}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                            >
                              {hasAnswer ? 'Regenerate Answer' : 'Generate Answer'}
                            </button>
                          </div>
                        </div>

                        {hasAnswer && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-4 p-4 bg-white rounded-lg border-l-4 border-blue-500"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-semibold text-gray-700">Answer:</h4>
                              <button
                                onClick={() => copyToClipboard(hasAnswer, 'Answer')}
                                className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                                title="Copy answer"
                              >
                                <ClipboardDocumentIcon className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="text-gray-600 whitespace-pre-wrap">
                              {hasAnswer}
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
