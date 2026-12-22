import Link from 'next/link';

export default function Home() {
  return (
    <main className="wrap">
      <div className="card head">
        <h1>Turn a Claude chat into a live test</h1>
        <p>Ask Claude for a test, check it, share one link and see scores instantly.</p>
        <Link className="btn" href="/teacher">Open teacher page</Link>
      </div>
    </main>
  );
}