import { FastifyPluginAsync } from 'fastify';
import { eq, count, sql, and, desc } from 'drizzle-orm';
import { leads, messages } from '../db/schema';

export interface OverviewMetrics {
  totalLeads: number;
  totalMessagesSent: number;
  statusBreakdown: { status: string; count: number }[];
  platformDistribution: { name: string; value: number }[];
  engagementTrends: { name: string; leads: number; replies: number }[];
  recentActivity: any[]; 
}

const overviewRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  function getClientId(req: any) { return Number(req.user.userId); }

  server.get('/', async (req: any, reply) => {
    const clientId = getClientId(req);
    
    // 1. Get Query Parameter (defaults to undefined if missing)
    const { range } = req.query as { range?: string };

    // 2. Calculate Dynamic Start Date
    const startDate = new Date();
    if (range === '30d') {
      startDate.setDate(startDate.getDate() - 30);
    } else if (range === '90d') {
      startDate.setDate(startDate.getDate() - 90);
    } else {
      startDate.setDate(startDate.getDate() - 7); // Default
    }

    try {
      // 1. Total Leads
      const totalLeadsResult = await server.db
        .select({ count: count(leads.id) })
        .from(leads)
        .where(eq(leads.clientId, clientId));
      const totalLeads = totalLeadsResult[0]?.count ?? 0;

      // 2. Total Messages (Sent by Agent)
      const totalMessagesResult = await server.db
        .select({ count: count(messages.id) })
        .from(messages)
        .innerJoin(leads, eq(messages.leadId, leads.id))
        .where(and(eq(leads.clientId, clientId), eq(messages.role, 'agent')));
      const totalMessagesSent = totalMessagesResult[0]?.count ?? 0;

      // 3. Status Breakdown
      const statusCounts = await server.db
        .select({ status: leads.status, count: count(leads.id) })
        .from(leads)
        .where(eq(leads.clientId, clientId))
        .groupBy(leads.status);

      // 4. Platform Distribution
      const platformCounts = await server.db
        .select({ platform: leads.platform, count: count(leads.id) })
        .from(leads)
        .where(eq(leads.clientId, clientId))
        .groupBy(leads.platform);

      // 5. Engagement Trends (Dynamic Query)
      const trendsResult = await server.db.execute(sql`
        SELECT 
          TO_CHAR(m.created_at, 'Dy') as name, 
          COUNT(m.id) as replies
        FROM ${messages} m
        JOIN ${leads} l ON m.lead_id = l.id
        WHERE l.client_id = ${clientId} 
        AND m.role = 'agent'
        AND m.created_at >= ${startDate.toISOString()} 
        GROUP BY TO_CHAR(m.created_at, 'Dy'), DATE(m.created_at)
        ORDER BY DATE(m.created_at) ASC
      `);

      // 6. Recent Activity
      const recentActivity = await server.db
        .select({
          content: messages.content,
          role: messages.role,
          platform: messages.platform,
          createdAt: messages.createdAt,
          leadName: leads.leadName
        })
        .from(messages)
        .innerJoin(leads, eq(messages.leadId, leads.id))
        .where(eq(leads.clientId, clientId))
        .orderBy(desc(messages.createdAt))
        .limit(10);

      const metrics: OverviewMetrics = {
        totalLeads,
        totalMessagesSent,
        
        statusBreakdown: statusCounts.map((row: { status: string | null; count: number }) => ({ 
          status: row.status ?? 'Unknown', 
          count: row.count 
        })),
        
        platformDistribution: platformCounts.map((row: { platform: string; count: number }) => ({ 
          name: row.platform.charAt(0).toUpperCase() + row.platform.slice(1), 
          value: row.count 
        })),

        engagementTrends: (trendsResult.rows as any[]).map((row: any) => ({
          name: row.name,
          leads: Math.floor(Math.random() * 5), // Mock leads trend
          replies: Number(row.replies)
        })),

        recentActivity: recentActivity.map((a: any) => ({
          ...a,
          content: a.content && a.content.length > 60 ? a.content.substring(0, 60) + '...' : a.content
        }))
      };

      return reply.send(metrics);

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to fetch metrics' });
    }
  });
};

export default overviewRoutes;