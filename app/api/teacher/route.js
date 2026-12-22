import { db } from '@/lib/firebase';

const allowed = (req) =>
  process.env.TEACHER_PASSWORD && req.headers.get('x-password') === process.env.TEACHER_PASSWORD;

export async function GET(req) {
  if (!allowed(req)) return new Response('Wrong password', { status: 401 });
  const snap = await db().collection('tests').orderBy('createdAt', 'desc').get();
  const all = (await db().collection('attempts').get()).docs.map((d) => d.data());
  return Response.json(snap.docs.map((d) => ({
    id: d.id, ...d.data(), attempts: all.filter((a) => a.testId === d.id),
  })));
}

export async function PUT(req) {
  if (!allowed(req)) return new Response('Wrong password', { status: 401 });
  const { id, title, questions, published } = await req.json();
  await db().collection('tests').doc(id).update({ title, questions, published });
  return Response.json({ ok: true });
}