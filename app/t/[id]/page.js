'use client';
import { useState } from 'react';

const box = { border: '1px solid #888', borderRadius: 6, padding: 8 };

export default function Teacher() {
  const [password, setPassword] = useState('');
  const [tests, setTests] = useState(null);
  const [message, setMessage] = useState('');

  async function load() {
    const res = await fetch('/api/teacher', { headers: { 'x-password': password } });
    if (!res.ok) return setMessage('Could not log in');
    setTests(await res.json());
    setMessage('');
  }

  function change(t, edit) {
    const copy = structuredClone(tests);
    edit(copy[t]);
    setTests(copy);
  }

  async function save(t, published) {
    const res = await fetch('/api/teacher', {
      method: 'PUT',
      headers: { 'x-password': password },
      body: JSON.stringify({ ...tests[t], published }),
    });
    if (!res.ok) return setMessage('Save failed');
    change(t, (x) => { x.published = published; });
    setMessage('Saved ✓');
  }

  return (
    <main style={{ maxWidth: 600, margin: '0 auto', padding: 16, display: 'grid', gap: 12 }}>
      <h1>TestLink: Teacher</h1>
      {!tests && (
        <>
          <input style={box} type="password" placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <button style={box} onClick={load}>Log in</button>
        </>
      )}
      <p style={{ position: 'sticky', top: 0 }}>{message}</p>
      {tests?.map((test, t) => (
        <details key={test.id} style={box}>
          <summary>{test.title} ({test.published ? 'Published' : 'Draft'})</summary>
          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            <input style={box} value={test.title}
              onChange={(e) => change(t, (x) => { x.title = e.target.value; })} />
            {test.questions.map((q, i) => (
              <div key={i} style={{ display: 'grid', gap: 4 }}>
                <b>Question {i + 1}</b>
                <input style={box} value={q.question}
                  onChange={(e) => change(t, (x) => { x.questions[i].question = e.target.value; })} />
                {q.options.map((option, o) => (
                  <label key={o} style={{ display: 'flex', gap: 8 }}>
                    <input type="radio" name={`${test.id}-${i}`} checked={q.answer === o}
                      onChange={() => change(t, (x) => { x.questions[i].answer = o; })} />
                    <input style={{ ...box, flex: 1 }} value={option}
                      onChange={(e) => change(t, (x) => { x.questions[i].options[o] = e.target.value; })} />
                  </label>
                ))}
              </div>
            ))}
            <button style={box} onClick={() => save(t, test.published)}>Save</button>
            <button style={box} onClick={() => save(t, true)}>Publish</button>
            {test.published && <p>Student link: /t/{test.id}</p>}
            <b>Results ({test.attempts.length})</b>
            {test.attempts.map((a, i) => (
              <div key={i}>{a.name}: {a.score} / {a.total}</div>
            ))}
          </div>
        </details>
      ))}
    </main>
  );
}