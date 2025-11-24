import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import QuestionGenerator from "@/components/generator/QuestionGenerator";
import QuizMode from "@/components/QuizMode/QuizMode";

export default function QuizPage() {
  const [generatedQuestions, setGeneratedQuestions] = useState("");

  return (
    <Layout title="Quiz - AI Interview Generator">
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <QuestionGenerator onQuestionsGenerated={setGeneratedQuestions} />

          {generatedQuestions ? (
            <div className="pt-4">
              <QuizMode
                questions={generatedQuestions}
                jobRole="Software Engineer"
                domain="Frontend"
                difficulty="Intermediate"
                questionType="MCQ"
                subject="General"
                onQuizComplete={async (score) => {
                  try {
                    const response = await fetch('/api/save-score', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({ scoreData: score }),
                    });

                    if (!response.ok) {
                      console.error('Failed to save score');
                    }
                  } catch (error) {
                    console.error('Error saving score:', error);
                  }
                }}
              />
            </div>
          ) : (
            <div className="text-center text-gray-600">Generate questions above to start a quiz.</div>
          )}
        </div>
      </div>
    </Layout>
  );
}