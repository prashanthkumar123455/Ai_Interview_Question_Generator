import React from 'react';
import { toast } from 'react-hot-toast';

interface ExportButtonProps {
  questions: string;
  answers: {[key: string]: string};
  jobRole: string;
  domain: string;
  difficulty: string;
  questionType: string;
  subject: string;
}

function ExportButton({ questions, answers, jobRole, domain, difficulty, questionType, subject }: ExportButtonProps) {
  
  const exportToJSON = () => {
    const questionList = questions
      .substring(questions.indexOf("1") + 2)
      .split(/\d+\.\s/)
      .map((question, index) => {
        const cleanQuestion = question
          .replace(/\d\./g, "")
          .replace("}", "")
          .replace(/(\r\n|\n|\r)/gm, "");
        
        return {
          id: index + 1,
          question: cleanQuestion,
          answer: answers[`question_${index}`] || '',
          metadata: {
            jobRole,
            domain,
            difficulty,
            questionType,
            subject,
            timestamp: new Date().toISOString()
          }
        };
      })
      .filter(q => q.question.trim() !== '');

    const data = {
      session: {
        jobRole,
        domain,
        difficulty,
        questionType,
        subject,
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
    
    toast.success('Questions exported to JSON successfully!');
  };

  const exportToCSV = () => {
    const questionList = questions
      .substring(questions.indexOf("1") + 2)
      .split(/\d+\.\s/)
      .map((question, index) => {
        const cleanQuestion = question
          .replace(/\d\./g, "")
          .replace("}", "")
          .replace(/(\r\n|\n|\r)/gm, "");
        
        return {
          id: index + 1,
          question: cleanQuestion,
          answer: answers[`question_${index}`] || '',
          jobRole,
          domain,
          difficulty,
          questionType,
          subject
        };
      })
      .filter(q => q.question.trim() !== '');

    const csvContent = [
      ['ID', 'Question', 'Answer', 'Job Role', 'Domain', 'Difficulty', 'Question Type', 'Subject'].join(','),
      ...questionList.map(q => [
        q.id,
        `"${q.question.replace(/"/g, '""')}"`,
        `"${q.answer.replace(/"/g, '""')}"`,
        q.jobRole,
        q.domain,
        q.difficulty,
        q.questionType,
        q.subject
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-questions-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Questions exported to CSV successfully!');
  };

  const exportToPDF = () => {
    // Simple PDF generation using browser's print functionality
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const questionList = questions
      .substring(questions.indexOf("1") + 2)
      .split(/\d+\.\s/)
      .map((question, index) => {
        const cleanQuestion = question
          .replace(/\d\./g, "")
          .replace("}", "")
          .replace(/(\r\n|\n|\r)/gm, "");
        
        return {
          id: index + 1,
          question: cleanQuestion,
          answer: answers[`question_${index}`] || ''
        };
      })
      .filter(q => q.question.trim() !== '');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Interview Questions - ${jobRole}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .metadata { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          .question { margin-bottom: 20px; page-break-inside: avoid; }
          .question-number { font-weight: bold; color: #333; }
          .answer { margin-top: 10px; padding: 10px; background: #f9f9f9; border-left: 3px solid #007bff; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>AI Interview Questions</h1>
          <h2>${jobRole} - ${domain}</h2>
        </div>
        
        <div class="metadata">
          <p><strong>Job Role:</strong> ${jobRole}</p>
          <p><strong>Domain:</strong> ${domain}</p>
          <p><strong>Difficulty:</strong> ${difficulty}</p>
          <p><strong>Question Type:</strong> ${questionType}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        </div>

        ${questionList.map(q => `
          <div class="question">
            <div class="question-number">Question ${q.id}:</div>
            <div>${q.question}</div>
            ${q.answer ? `<div class="answer"><strong>Answer:</strong><br>${q.answer}</div>` : ''}
          </div>
        `).join('')}
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
    
    toast.success('PDF generated successfully!');
  };

  if (!questions) {
    return null;
  }

  return (
    <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
      <h3 className="text-lg font-semibold mb-3">Export Questions</h3>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={exportToJSON}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
        >
          Export JSON
        </button>
        <button
          onClick={exportToCSV}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
        >
          Export CSV
        </button>
        <button
          onClick={exportToPDF}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
        >
          Export PDF
        </button>
      </div>
    </div>
  );
}

export default ExportButton;
