'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function Page() {
  return <Suspense fallback={<main className="wrap">Loading…</main>}><Test /></Suspense>;
}

function Test() {
  const { id } = useParams();
  const [test, setTest] = useState(null);
  const [name, setName] = useState('');
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('Loading…');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch(`/api/student?id=${id}`).then(async (res) => {
      if (!res.ok) return setMessage('This test is not available.');
      setTest(await res.json());
      setMessage('');
    });
  }, [id]);

  async function submit() {
    if (!name.trim()) return setMessage('Enter your name at the top first.');
    const left = test.questions.length - answers.filter((a) => a !== undefined).length;
    if (left && !window.confirm(`${left} unanswered. Submit anyway?`)) return;
    setSending(true);
    const res = await fetch('/api/student', {
      method: 'POST',
      body: JSON.stringify({ id, name, answers }),
    });
    setSending(false);
    if (!res.ok) return setMessage('Could not submit. Try again.');
    setResult(await res.json());
  }

  if (!test) return <main className="wrap">{message}</main>;
  if (result) return (
    <main className="wrap">
      <div className="card head" style={{ textAlign: 'center' }}>
        <p>Well done, {name}. Your score is</p>
        <p className="score">{result.score} / {result.total}</p>
      </div>
      {result.review.map((r, i) => (
        <div key={i} className="card" style={{ borderLeft: `6px solid ${r.right ? '#17794a' : '#d9485f'}` }}>
          <b>{i + 1}. {r.question}</b>
          <p>Your answer: {r.yours} {r.right ? '✓' : '✗'}</p>
          {!r.right && <p>Correct answer: {r.correct}</p>}
        </div>
      ))}
    </main>
  );

  return (
    <main className="wrap">
      <div className="card head">
        <h1>{test.title}</h1>
        <input className="field" placeholder="Your name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <p>Answered {answers.filter((a) => a !== undefined).length} of {test.questions.length}</p>
      </div>
      {test.questions.map((q, i) => (
        <div key={i} className="card">
          <b>{i + 1}. {q.question}</b>
          {q.options.map((option, o) => (
            <label key={o} className="option">
              <input type="radio" name={`q${i}`}
                onChange={() => setAnswers((a) => { const c = [...a]; c[i] = o; return c; })} />
              <span className="bubble">{'ABCD'[o]}</span>
              <span>{option}</span>
            </label>
          ))}
        </div>
      ))}
      {message && <p>{message}</p>}
      <button className="btn" disabled={sending} onClick={submit}>
        {sending ? 'Submitting…' : 'Submit test'}
      </button>
    </main>
  );
}