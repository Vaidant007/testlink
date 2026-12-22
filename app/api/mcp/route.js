import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { db } from '@/lib/firebase';

const handler = createMcpHandler((server) => {
  server.registerTool(
    'create_test',
    {
      title: 'Create test',
      description: 'Save a multiple-choice test as a draft in TestLink',
      inputSchema: z.object({
        title: z.string(),
        questions: z.array(z.object({
          question: z.string(),
          options: z.array(z.string()).length(4),
          answer: z.number().int().min(0).max(3),
        })).min(1),
      }),
    },
    async ({ title, questions }) => {
      const doc = await db().collection('tests').add({
        title,
        questions,
        published: false,
        createdAt: new Date().toISOString(),
      });
      return {
        content: [{ type: 'text', text: `Saved draft "${title}" with ${questions.length} questions. Test ID: ${doc.id}` }],
      };
    },
  );
});

export { handler as GET, handler as POST };