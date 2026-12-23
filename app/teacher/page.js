'use client';
import { useState } from 'react';

export default function Teacher() {
  const [password, setPassword] = useState('');
  const [tests, setTests] = useState(null);
  const [message, setMessage] = useState('');

  async function load(e) {
    e.preventDefault();
    const res = await fetch('/api/teacher', { headers: { 'x-password': password } });
    if (!res.ok) return setMessage('Could not log in. Check your password.');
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
    if (!res.ok) return setMessage('Save failed. Try again.');
    change(t, (x) => { x.published = published; });
    setMessage(published ? 'Saved and published ✓' : 'Draft saved ✓');
  }

  return (
    <main className="wrap">
      <h1>Your tests</h1>
      {!tests && (
        <form className="card head" onSubmit={load}>
          <input className="field" type="password" placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn">Log in</button>
        </form>
      )}
      {message && <p className="card" style={{ position: 'sticky', top: 8, zIndex: 1 }}>{message}</p>}
      {tests?.length === 0 && <p className="card">No tests yet. Ask Claude to create one.</p>}
      {tests?.map((test, t) => (
        <details key={test.id} className="card">
          <summary>
            {test.title} <span className={test.published ? 'tag live' : 'tag'}>
              {test.published ? 'Published' : 'Draft'}
            </span>
          </summary>
          <div style={{ display: 'grid', gap: 16, marginTop: 16 }}>
            <input className="field" value={test.title}
              onChange={(e) => change(t, (x) => { x.title = e.target.value; })} />
            {test.questions.map((q, i) => (
              <div key={i} style={{ display: 'grid', gap: 8 }}>
                <b>Question {i + 1}</b>
                <input className="field" value={q.question}
                  onChange={(e) => change(t, (x) => { x.questions[i].question = e.target.value; })} />
                {q.options.map((option, o) => (
                  <div key={o} className="row">
                    <label className="option">
                      <input type="radio" name={`${test.id}-${i}`} checked={q.answer === o}
                        onChange={() => change(t, (x) => { x.questions[i].answer = o; })} />
                      <span className="bubble">{'ABCD'[o]}</span>
                    </label>
                    <input className="field" value={option}
                      onChange={(e) => change(t, (x) => { x.questions[i].options[o] = e.target.value; })} />
                  </div>
                ))}
              </div>
            ))}
            <div className="row">
              <button className="btn ghost" onClick={() => save(t, test.published)}>Save</button>
              <button className="btn" onClick={() => save(t, true)}>Publish</button>
            </div>
            {test.published && (
              <button className="btn ghost" onClick={async () => {
                await navigator.clipboard.writeText(`${location.origin}/t/${test.id}`);
                setMessage('Student link copied ✓');
              }}>Copy student link</button>
            )}
            {test.attempts.length > 0 && (
              <div style={{ display: 'grid', gap: 8 }}>
                <b>Class average: {(test.attempts.reduce((sum, a) => sum + a.score, 0) / test.attempts.length).toFixed(1)} / {test.questions.length}</b>
                <b>Most missed</b>
                {test.questions
                  .map((q, i) => ({ n: i + 1, text: q.question, wrong: test.attempts.filter((a) => a.answers[i] !== q.answer).length }))
                  .filter((q) => q.wrong > 0)
                  .sort((a, b) => b.wrong - a.wrong)
                  .slice(0, 5)
                  .map((q) => (
                    <div key={q.n}>
                      Q{q.n}. {q.text} ({q.wrong} of {test.attempts.length} wrong)
                      <div style={{ height: 8, borderRadius: 4, background: '#d9485f', width: `${(q.wrong / test.attempts.length) * 100}%` }} />
                    </div>
                  ))}
              </div>
            )}
            <b>Results ({test.attempts.length})</b>
            {test.attempts.map((a, i) => (
              <div key={i} className="row between">
                <span>{a.name}</span><b>{a.score} / {a.total}</b>
              </div>
            ))}
          </div>
        </details>
      ))}
    </main>
  );
}