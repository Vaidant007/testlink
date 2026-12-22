import { db } from '@/lib/firebase';

async function getTest(id) {
  if (!/^\w+$/.test(id || '')) return null;
  const doc = await db().collection('tests').doc(id).get();
  return doc.exists && doc.data().published ? doc.data() : null;
}

export async function GET(req) {
  const test = await getTest(req.nextUrl.searchParams.get('id'));
  if (!test) return new Response('Not found', { status: 404 });
  return Response.json({
    title: test.title,
    questions: test.questions.map(({ question, options }) => ({ question, options })),
  });
}

export async function POST(req) {
  const { id, name, answers } = await req.json();
  const test = await getTest(id);
  if (!test || !name?.trim() || !Array.isArray(answers)) {
    return new Response('Bad request', { status: 400 });
  }
  const score = test.questions.filter((q, i) => q.answer === answers[i]).length;
  const total = test.questions.length;
  await db().collection('attempts').add({
    testId: id, name: name.trim(), answers, score, total,
    createdAt: new Date().toISOString(),
  });
  return Response.json({ score, total });
}