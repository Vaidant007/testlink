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
  const [now, setNow] = useState(0);
  const [result, setResult] = useState(null);
  const [wrongOnly, setWrongOnly] = useState(false);
  const [message, setMessage] = useState('Loading…');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch(`/api/student?id=${id}`).then(async (res) => {
      if (!res.ok) return setMessage('This test is not available.');
      setTest(await res.json());
      setMessage('');
    });
  }, [id]);

  if (!test) return <main className="wrap">{message}</main>;

  const total = test.questions.length;
  const done = answers.filter((a) => a !== undefined).length;

  async function submit() {
    if (!name.trim()) return setMessage('Enter your name at the top first.');
    if (done < total && !window.confirm(`${total - done} unanswered. Submit anyway?`)) return;
    setSending(true);
    const res = await fetch('/api/student', {
      method: 'POST',
      body: JSON.stringify({ id, name, answers }),
    });
    setSending(false);
    if (!res.ok) return setMessage('Could not submit. Try again.');
    setResult(await res.json());
  }

  if (result) {
    const percent = Math.round((result.score / result.total) * 100);
    return (
      <main className="wrap">
        <div className="card head" style={{ justifyItems: 'center', textAlign: 'center' }}>
          <h1>{percent >= 75 ? 'Excellent' : percent >= 50 ? 'Good effort' : 'Keep practising'}, {name}!</h1>
          <div className="ring" style={{ '--p': `${percent}%`, '--c': '#ffc83d' }}><b>{percent}%</b></div>
          <p>You scored {result.score} out of {result.total}</p>
          <button className="btn" onClick={() => setWrongOnly(!wrongOnly)}>
            {wrongOnly ? 'Show all answers' : 'Show only mistakes'}
          </button>
        </div>
        {result.review.map((r, i) => (wrongOnly && r.right ? null : (
          <div key={i} className="card slide" style={{ borderLeft: `8px solid ${r.right ? '#17794a' : '#d9485f'}` }}>
            <b>{i + 1}. {r.question}</b>
            <p>Your answer: {r.yours} {r.right ? '✓' : '✗'}</p>
            {!r.right && <p>Correct answer: <b>{r.correct}</b></p>}
          </div>
        )))}
      </main>
    );
  }

  const q = test.questions[now];
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <div className="card head">
        <h1>{test.title}</h1>
        <input className="field" placeholder="Your name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <div className="bar"><i style={{ width: `${(done / total) * 100}%`, background: '#ffc83d' }} /></div>
        <p>{done} of {total} answered</p>
      </div>
      <div key={now} className="card slide">
        <p>Question {now + 1} of {total}</p>
        <h2 style={{ fontSize: 24, fontWeight: 700 }}>{q.question}</h2>
        {q.options.map((option, o) => (
          <label key={o} className="option">
            <input type="radio" name={`q${now}`} checked={answers[now] === o}
              onChange={() => setAnswers((a) => { const c = [...a]; c[now] = o; return c; })} />
            <span className="bubble">{'ABCD'[o]}</span>
            <span>{option}</span>
          </label>
        ))}
        <div className="row between">
          <button className="btn ghost" disabled={now === 0} onClick={() => setNow(now - 1)}>← Back</button>
          {now < total - 1
            ? <button className="btn" onClick={() => setNow(now + 1)}>Next →</button>
            : <button className="btn" disabled={sending} onClick={submit}>{sending ? 'Submitting…' : 'Submit test'}</button>}
        </div>
      </div>
      <div className="card dots">
        {test.questions.map((_, i) => (
          <button key={i} className={`dot ${i === now ? 'now' : answers[i] !== undefined ? 'done' : ''}`}
            onClick={() => setNow(i)}>{i + 1}</button>
        ))}
      </div>
      {message && <p className="card">{message}</p>}
    </main>
  );
}