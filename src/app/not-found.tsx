export default function NotFound() {
  return (
    <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
      <h1 style={{ fontSize: 48, margin: 0 }}>404</h1>
      <p style={{ color: 'var(--muted)' }}>This job or page is no longer available.</p>
      <a className="btn" href="/jobs">Browse all jobs</a>
    </div>
  );
}
