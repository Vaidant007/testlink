import { db } from '@/lib/firebase';

export async function analyse(testIds) {
  const all = (await db().collection('attempts').get()).docs.map((d) => d.data());
  const ids = testIds?.length ? testIds
    : [...new Set(all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((a) => a.testId))].slice(0, 5);
  const tests = [], topics = {}, students = {};
  const add = (group, key, right) => {
    group[key] ??= { right: 0, total: 0 };
    group[key].total++;
    if (right) group[key].right++;
  };
    const snaps = await Promise.all(ids.map((id) => db().collection('tests').doc(id).get()));
  for (const [n, id] of ids.entries()) {
    const test = snaps[n].data();
    if (!test) continue;
    const attempts = all.filter((a) => a.testId === id);
    tests.push({ id, title: test.title, attempts: attempts.length });
    for (const a of attempts) {
      const name = a.name.trim().toLowerCase();
      students[name] ??= { name: a.name, topics: {} };
      test.questions.forEach((q, i) => {
        const topic = q.topic || 'General';
        add(topics, topic, a.answers[i] === q.answer);
        add(students[name].topics, topic, a.answers[i] === q.answer);
      });
    }
  }
  const list = (group) => Object.entries(group)
    .map(([topic, s]) => ({ topic, percent: Math.round((s.right / s.total) * 100) }))
    .sort((a, b) => a.percent - b.percent);
  return {
    tests,
    topics: list(topics),
    students: Object.values(students).map((s) => ({ name: s.name, topics: list(s.topics) })),
  };
}