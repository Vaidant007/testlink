import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { db } from '@/lib/firebase';
import { analyse } from '@/lib/analysis';

const text = (t) => ({ content: [{ type: 'text', text: t }] });
const testIds = z.array(z.string().regex(/^\w+$/)).max(10).optional();

const handler = createMcpHandler((server) => {
  server.registerTool('create_test', {
    description: 'Save a multiple-choice test as a draft. Give each question a short chapter topic, reusing the same topic names across tests.',
    inputSchema: z.object({
      title: z.string(),
      questions: z.array(z.object({
        question: z.string(),
        topic: z.string(),
        options: z.array(z.string()).length(4),
        answer: z.number().int().min(0).max(3),
      })).min(1),
    }),
  }, async ({ title, questions }) => {
    const doc = await db().collection('tests').add({
      title, questions, published: false, createdAt: new Date().toISOString(),
    });
    return text(`Saved draft "${title}". Test ID: ${doc.id}. Publish at https://testlink-tau-one.vercel.app/teacher`);
  });

  server.registerTool('get_analysis', {
    description: 'Topic-wise and student-wise results across tests. Leave testIds empty for the 5 most recently attempted tests.',
    inputSchema: z.object({ testIds }),
  }, async ({ testIds }) => text(JSON.stringify(await analyse(testIds))));

  server.registerTool('save_report', {
    description: 'Save a shareable report with charts. Call get_analysis first and use the same testIds.',
    inputSchema: z.object({
      title: z.string(),
      testIds,
      summary: z.string(),
      actionPlan: z.array(z.string()).min(1),
    }),
  }, async ({ title, testIds, summary, actionPlan }) => {
    const doc = await db().collection('reports').add({
      title, summary, actionPlan, ...(await analyse(testIds)), createdAt: new Date().toISOString(),
    });
    return text(`Report saved: https://testlink-tau-one.vercel.app/report/${doc.id}`);
  });
});

function guard(req) {
  const key = new URL(req.url).searchParams.get('key');
  if (!process.env.MCP_KEY || key !== process.env.MCP_KEY) {
    return new Response('Wrong or missing key', { status: 403 });
  }
  return handler(req);
}

export { guard as GET, guard as POST };