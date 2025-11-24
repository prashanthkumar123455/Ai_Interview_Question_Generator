import React, { useState } from 'react';
import { SessionProvider } from 'next-auth/react';
import Layout from '@/components/layout/Layout';
import Dashboard from '@/components/dashboard/Dashboard';
import QuestionGenerator from '@/components/generator/QuestionGenerator';
import QuizMode from '@/components/QuizMode/QuizMode';
import ScoreDashboard from '@/components/ScoreDashboard/ScoreDashboard';

export default function Home() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'generator' | 'quiz' | 'analytics'>('dashboard');
  const [generatedQuestions, setGeneratedQuestions] = useState('');

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'generator':
        return (
          <QuestionGenerator 
            onQuestionsGenerated={setGeneratedQuestions}
          />
        );
      case 'quiz':
        return (
          <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <QuizMode
                questions={generatedQuestions}
                jobRole="Software Engineer"
                domain="Frontend"
                difficulty="Intermediate"
                questionType="Theory"
                subject="React"
                onQuizComplete={async (score) => {
                  console.log('Quiz completed:', score);
                  try {
                    const response = await fetch('/api/save-score', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({ scoreData: score }),
                    });
                    
                    if (response.ok) {
                      // toast.success('Score saved successfully!'); // Assuming toast is available or added
                    } else {
                      console.error('Failed to save score');
                    }
                  } catch (error) {
                    console.error('Error saving score:', error);
                  }
                  setCurrentView('analytics');
                }}
              />
            </div>
          </div>
        );
      case 'analytics':
        return (
          <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <ScoreDashboard />
            </div>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <SessionProvider>
      <Layout title="AI Interview Question Generator - Modern Interview Preparation Platform">
        <div className="min-h-screen">
          {/* Navigation Tabs */}
          <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <nav className="flex space-x-8">
                {[
                  { id: 'dashboard', name: 'Dashboard', icon: '📊' },
                  { id: 'generator', name: 'Generator', icon: '✨' },
                  { id: 'quiz', name: 'Quiz Mode', icon: '🎯' },
                  { id: 'analytics', name: 'Analytics', icon: '📈' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setCurrentView(tab.id as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      currentView === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          {renderContent()}
        </div>
      </Layout>
    </SessionProvider>
  );
}