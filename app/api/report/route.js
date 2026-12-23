import { db } from '@/lib/firebase';

export async function GET(req) {
  const id = req.nextUrl.searchParams.get('id');
  if (!/^\w+$/.test(id || '')) return new Response('Not found', { status: 404 });
  const doc = await db().collection('reports').doc(id).get();
  return doc.exists ? Response.json(doc.data()) : new Response('Not found', { status: 404 });
}