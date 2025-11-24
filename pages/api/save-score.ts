import { getServerSession } from 'next-auth';
import { authOptions } from './auth/[...nextauth]';
import { dbService } from '@/lib/database';

const handler = async (req: any, res: any) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { scoreData } = req.body;

  if (!scoreData) {
    res.status(400).json({ error: 'Score data is required' });
    return;
  }

  try {
    // Save user information
    await dbService.saveUser({
      id: session.user?.email || '',
      name: session.user?.name || '',
      email: session.user?.email || '',
      image: session.user?.image || ''
    });

    // Save quiz score
    const scoreId = await dbService.saveQuizScore({
      userId: session.user?.email || '',
      userName: session.user?.name || '',
      userEmail: session.user?.email || '',
      jobRole: scoreData.jobRole,
      domain: scoreData.domain,
      difficulty: scoreData.difficulty,
      questionType: scoreData.questionType,
      subject: scoreData.subject,
      score: scoreData.score,
      totalQuestions: scoreData.totalQuestions,
      correctAnswers: scoreData.correctAnswers,
      timeSpent: scoreData.timeSpent,
      answers: scoreData.answers
    });

    res.status(200).json({ 
      success: true, 
      scoreId,
      message: 'Score saved successfully' 
    });

  } catch (error: any) {
    console.error('Error saving score:', error);
    res.status(500).json({ error: 'Failed to save score' });
  }
};

export default handler;
