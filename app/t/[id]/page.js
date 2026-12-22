'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const box = { border: '1px solid #888', borderRadius: 6, padding: 10 };
const wrap = { maxWidth: 600, margin: '0 auto', padding: 16, display: 'grid', gap: 12 };

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><Test /></Suspense>;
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
    if (!name.trim()) return setMessage('Enter your name first.');
    setSending(true);
    const res = await fetch('/api/student', {
      method: 'POST',
      body: JSON.stringify({ id, name, answers }),
    });
    setSending(false);
    if (!res.ok) return setMessage('Could not submit. Try again.');
    setResult(await res.json());
  }

  if (!test) return <main style={wrap}>{message}</main>;
  if (result) return <main style={wrap}><h1>Your score: {result.score} / {result.total}</h1></main>;

  return (
    <main style={wrap}>
      <h1>{test.title}</h1>
      <input style={box} placeholder="Your name" value={name}
        onChange={(e) => setName(e.target.value)} />
      {test.questions.map((q, i) => (
        <div key={i} style={{ display: 'grid', gap: 6 }}>
          <b>{i + 1}. {q.question}</b>
          {q.options.map((option, o) => (
            <label key={o} style={box}>
              <input type="radio" name={`q${i}`}
                onChange={() => setAnswers((a) => { const c = [...a]; c[i] = o; return c; })} /> {option}
            </label>
          ))}
        </div>
      ))}
      <button style={box} disabled={sending} onClick={submit}>
        {sending ? 'Submitting…' : 'Submit'}
      </button>
      <p>{message}</p>
    </main>
  );
}