import cron from 'node-cron';
import { getSqlClient } from '../db';

const startCleanupJob = () => {

  const sql = getSqlClient();

  cron.schedule('*/15 * * * *', async () => {
    try {

      const result = await sql`
        DELETE FROM pending_registrations 
        WHERE created_at < NOW() - INTERVAL '15 minutes'
      `;

      if (result.count > 0) {
        console.log(`[Cron] ✅ Deleted ${result.count} expired requests.`);
      }
    } catch (error) {
      console.error('[Cron] 💥 Cleanup Job Failed:', error);
    }
  });

  console.log('[System] 🕒 Cron Service Initialized.');
};

export default startCleanupJob;