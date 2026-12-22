import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { db } from '@/lib/firebase';

const text = (t) => ({ content: [{ type: 'text', text: t }] });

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
        title, questions, published: false, createdAt: new Date().toISOString(),
      });
      return text(`Saved draft "${title}". Test ID: ${doc.id}. Review and publish at https://testlink-tau-one.vercel.app/teacher`);
    },
  );

  server.registerTool(
    'get_results',
    {
      title: 'Get results',
      description: 'Get student scores and most-missed questions. Leave testId empty for the most recently attempted test.',
      inputSchema: z.object({ testId: z.string().regex(/^\w+$/).optional() }),
    },
    async ({ testId }) => {
      let id = testId;
      if (!id) {
        const last = await db().collection('attempts').orderBy('createdAt', 'desc').limit(1).get();
        if (last.empty) return text('No attempts yet.');
        id = last.docs[0].data().testId;
      }
      const test = (await db().collection('tests').doc(id).get()).data();
      if (!test) return text('Test not found.');
      const snap = await db().collection('attempts').where('testId', '==', id).get();
      const attempts = snap.docs.map((d) => d.data());
      return text(JSON.stringify({
        title: test.title,
        students: attempts.map((a) => ({ name: a.name, score: a.score, total: a.total })),
        questions: test.questions.map((q, i) => ({
          question: q.question,
          correct: q.options[q.answer],
          wrongCount: attempts.filter((a) => a.answers[i] !== q.answer).length,
        })),
      }));
    },
  );
});

export { handler as GET, handler as POST };