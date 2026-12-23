'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const colour = (p) => (p < 50 ? '#d9485f' : p < 75 ? '#e59a1a' : '#17794a');
const label = (p) => (p < 50 ? 'Reteach' : p < 75 ? 'Practise' : 'Strong');

export default function Page() {
  return <Suspense fallback={<main className="wrap">Loading…</main>}><Report /></Suspense>;
}

function Report() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [message, setMessage] = useState('Loading…');

  useEffect(() => {
    fetch(`/api/report?id=${id}`).then(async (res) => {
      if (!res.ok) return setMessage('Report not found.');
      setR(await res.json());
    });
  }, [id]);

  if (!r) return <main className="wrap">{message}</main>;
  return (
    <main className="wrap">
      <div className="card head">
        <h1>{r.title}</h1>
        <p>{r.summary}</p>
        <p>Tests: {r.tests.map((t) => t.title).join(', ')}</p>
      </div>
      <div className="card" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', textAlign: 'center' }}>
        {r.topics.map((t) => (
          <div key={t.topic} style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', display: 'grid', placeItems: 'center',
              background: `conic-gradient(${colour(t.percent)} ${t.percent}%, #e6e9f0 0)`, printColorAdjust: 'exact' }}>
              <b style={{ background: '#fff', borderRadius: '50%', width: 70, height: 70, display: 'grid', placeItems: 'center' }}>{t.percent}%</b>
            </div>
            <b>{t.topic}</b>
            <span style={{ color: colour(t.percent) }}>{label(t.percent)}</span>
          </div>
        ))}
      </div>
      <div className="card">
        <b>Action plan</b>
        {r.actionPlan.map((step, i) => <p key={i}>{i + 1}. {step}</p>)}
      </div>
      <div className="card">
        <b>Students and their weakest topic</b>
        {r.students.map((s) => (
          <div key={s.name} className="row between">
            <span>{s.name}</span>
            <span>{s.topics[0].topic}: {s.topics[0].percent}%</span>
          </div>
        ))}
      </div>
      <button className="btn" onClick={() => window.print()}>Save as PDF</button>
    </main>
  );
}