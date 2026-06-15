export function LegalLayout({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="breadcrumb"><a href="/">Home</a> / {title}</div>
      <div className="legal">
        <h1>{title}</h1>
        <div className="updated">Last updated: {updated}</div>
        {children}
      </div>
    </div>
  );
}
