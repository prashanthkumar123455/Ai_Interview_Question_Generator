import { getServerSession } from 'next-auth';
import { authOptions } from './auth/[...nextauth]';
import { dbService } from '@/lib/database';

const handler = async (req: any, res: any) => {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const userId = session.user?.email || '';
    
    // Save user information
    await dbService.saveUser({
      id: userId,
      name: session.user?.name || '',
      email: session.user?.email || '',
      image: session.user?.image || ''
    });

    // Get user stats and recent quizzes
    const [stats, recentQuizzes] = await Promise.all([
      dbService.getUserStats(userId),
      dbService.getRecentQuizzes(userId, 5)
    ]);

    res.status(200).json({ 
      stats,
      recentQuizzes
    });

  } catch (error: any) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

export default handler;
