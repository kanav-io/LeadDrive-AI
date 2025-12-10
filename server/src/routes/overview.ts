import { FastifyPluginAsync } from 'fastify';
import { eq, desc, and, gte } from 'drizzle-orm';
import { leads, messages } from '../db/schema';

const overviewRoutes: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', server.authenticate);

  server.get('/', async (req: any, reply) => {
    try {
      const clientId = Number(req.user.userId);
      const { range } = req.query as { range?: string };

      // 1. Calculate Date Range
      const now = new Date();
      const startDate = new Date();
      const days = range === '30d' ? 30 : range === '90d' ? 90 : 7;
      startDate.setDate(now.getDate() - days);

      // 2. Fetch Lead Data
      const allLeads = await server.db
        .select({ 
          id: leads.id, 
          status: leads.status, 
          platform: leads.platform
        })
        .from(leads)
        .where(eq(leads.clientId, clientId));

      // 3. Fetch Message Data
      const recentMessages = await server.db
        .select({ 
          id: messages.id, 
          createdAt: messages.createdAt,
          role: messages.role,
          leadId: messages.leadId
        })
        .from(messages)
        .innerJoin(leads, eq(messages.leadId, leads.id))
        .where(and(
          eq(leads.clientId, clientId),
          gte(messages.createdAt, startDate)
        ));

      // --- CALCULATIONS ---

      // A. KPI Totals
      const totalLeads = allLeads.length;
      // FIX 1: Added type ': any' to 'm'
      const totalMessagesSent = recentMessages.filter((m: any) => m.role === 'agent').length;

      // B. Status Breakdown
      const statusCounts: Record<string, number> = {};
      
      // FIX 2: Added type ': any' to 'l'
      allLeads.forEach((l: any) => {
        const s = l.status ? l.status.charAt(0).toUpperCase() + l.status.slice(1) : 'New';
        statusCounts[s] = (statusCounts[s] || 0) + 1;
      });
      
      const statusBreakdown = Object.keys(statusCounts).map(k => ({ 
        status: k, 
        count: statusCounts[k] 
      }));

      // C. Platform Distribution
      const platformCounts: Record<string, number> = {};
      
      // FIX 3: Added type ': any' to 'l'
      allLeads.forEach((l: any) => {
        const rawP = l.platform || 'whatsapp';
        const p = rawP.charAt(0).toUpperCase() + rawP.slice(1);
        platformCounts[p] = (platformCounts[p] || 0) + 1;
      });

      const platformDistribution = Object.keys(platformCounts).map(k => ({ 
        name: k, 
        value: platformCounts[k] 
      }));

      // D. Engagement Trends
      const trendsMap = new Map<string, number>();
      for (let i = 0; i < days; i++) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        trendsMap.set(d.toLocaleDateString('en-US', { weekday: 'short' }), 0);
      }

      // FIX 4: Added type ': any' to 'm'
      recentMessages.forEach((m: any) => {
        if (!m.createdAt) return;
        const key = m.createdAt.toLocaleDateString('en-US', { weekday: 'short' });
        if (trendsMap.has(key)) {
          trendsMap.set(key, (trendsMap.get(key) || 0) + 1);
        }
      });

      const engagementTrends = Array.from(trendsMap, ([name, replies]) => ({ 
        name, 
        replies 
      })).reverse();

      // E. Recent Activity Feed
      const activityFeed = await server.db
        .select({
          id: messages.id,
          leadName: leads.leadName,
          platform: leads.platform,
          role: messages.role,
          content: messages.content,
          createdAt: messages.createdAt
        })
        .from(messages)
        .innerJoin(leads, eq(messages.leadId, leads.id))
        .where(eq(leads.clientId, clientId))
        .orderBy(desc(messages.createdAt))
        .limit(10);

      return reply.send({
        totalLeads,
        totalMessagesSent,
        statusBreakdown,
        platformDistribution,
        engagementTrends,
        recentActivity: activityFeed
      });

    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ error: 'Failed to load overview stats' });
    }
  });
};

export default overviewRoutes;