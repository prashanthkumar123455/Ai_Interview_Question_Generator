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
    const scores = await dbService.getUserScores(userId);
    const stats = await dbService.getUserStats(userId);

    res.status(200).json({ 
      scores,
      stats
    });

  } catch (error: any) {
    console.error('Error fetching scores:', error);
    res.status(500).json({ error: 'Failed to fetch scores' });
  }
};

export default handler;
