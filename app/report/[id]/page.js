'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const colour = (p) => (p < 50 ? '#d9485f' : p < 75 ? '#e59a1a' : '#17794a');
const label = (p) => (p < 50 ? 'Reteach' : p < 75 ? 'Practise' : 'Strong');

function Bar({ name, percent }) {
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <div className="row between"><span>{name}</span><b style={{ color: colour(percent) }}>{percent}%</b></div>
      <div className="bar"><i style={{ width: `${percent}%`, background: colour(percent) }} /></div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<main className="wrap">Loading…</main>}><Report /></Suspense>;
}

function Report() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [topic, setTopic] = useState(null);
  const [student, setStudent] = useState(null);
  const [message, setMessage] = useState('Loading…');

  useEffect(() => {
    fetch(`/api/report?id=${id}`).then(async (res) => {
      if (!res.ok) return setMessage('Report not found.');
      setR(await res.json());
    });
  }, [id]);

  if (!r) return <main className="wrap">{message}</main>;
  const chosen = topic || r.topics[0]?.topic;

  return (
    <main className="wrap">
      <div className="card head">
        <h1>{r.title}</h1>
        <p>{r.summary}</p>
        <p>{r.tests.length} tests · {r.students.length} students · Weakest: {r.topics[0]?.topic || 'none yet'}</p>
      </div>
      <p>Tap a topic to see each student’s score.</p>
      <div className="tiles">
        {r.topics.map((t) => (
          <button key={t.topic} className={`tile ${chosen === t.topic ? 'on' : ''}`} onClick={() => setTopic(t.topic)}>
            <div className="ring" style={{ '--p': `${t.percent}%`, '--c': colour(t.percent) }}><b>{t.percent}%</b></div>
            <b>{t.topic}</b>
            <span style={{ color: colour(t.percent) }}>{label(t.percent)}</span>
          </button>
        ))}
      </div>
      {chosen && (
        <div key={chosen} className="card slide">
          <b>{chosen}: student scores</b>
          {r.students.map((s) => {
            const found = s.topics.find((t) => t.topic === chosen);
            return found ? <Bar key={s.name} name={s.name} percent={found.percent} /> : null;
          })}
        </div>
      )}
      <div className="card">
        <b>Action plan</b>
        {r.actionPlan.map((step, i) => (
          <label key={i} className="row"><input type="checkbox" /> <span>{step}</span></label>
        ))}
      </div>
      <div className="card">
        <b>Tap a student</b>
        <div className="row" style={{ flexWrap: 'wrap' }}>
          {r.students.map((s) => (
            <button key={s.name} className={student === s.name ? 'btn' : 'btn ghost'} onClick={() => setStudent(s.name)}>{s.name}</button>
          ))}
        </div>
        {r.students.find((s) => s.name === student)?.topics.map((t) => (
          <Bar key={t.topic} name={t.topic} percent={t.percent} />
        ))}
      </div>
      <button className="btn" onClick={() => window.print()}>Save as PDF</button>
    </main>
  );
}