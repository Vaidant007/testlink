import Link from 'next/link';

export default function Home() {
  return (
    <main className="hero">
      <h1>Ask Claude. Share a link. <span>Know what to reteach.</span></h1>
      <p>TestLink turns a Claude chat into a live, auto-graded test with topic-wise reports.</p>
      <div className="steps">
        <div><b>1. Create</b>Claude writes the test, you approve it.</div>
        <div><b>2. Test</b>Students answer on any phone.</div>
        <div><b>3. Improve</b>See weak topics and an action plan.</div>
      </div>
      <Link className="btn" href="/teacher">Open teacher page</Link>
    </main>
  );
}