import { isAuthed } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function LoginPage({ searchParams }: { searchParams: any }) {
  if (isAuthed()) redirect('/admin');
  const err = searchParams?.err;
  return (
    <div className="container" style={{ maxWidth: 400, paddingTop: 80 }}>
      <div className="card">
        <h1 style={{ fontSize: 22, marginTop: 0 }}>Admin Login</h1>
        {err ? <p style={{ color: '#dc2626', fontSize: 14 }}>Wrong password.</p> : null}
        <form action="/api/admin/login" method="post">
          <input
            type="password"
            name="password"
            placeholder="Password"
            required
            style={{ width: '100%', padding: 12, border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface)', color: 'var(--text)', marginBottom: 12 }}
          />
          <button className="btn" type="submit" style={{ width: '100%' }}>Sign in</button>
        </form>
      </div>
    </div>
  );
}
