import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';

const handler = createMcpHandler((server) => {
  server.registerTool(
    'create_test',
    {
      title: 'Create test',
      description: 'Create a multiple-choice test in TestLink',
      inputSchema: z.object({
        title: z.string(),
        questions: z.array(z.object({
          question: z.string(),
          options: z.array(z.string()).length(4),
          answer: z.number().int().min(0).max(3),
        })).min(1),
      }),
    },
    async ({ title, questions }) => ({
      content: [{ type: 'text', text: `Received "${title}" with ${questions.length} questions.` }],
    }),
  );
});

export { handler as GET, handler as POST };