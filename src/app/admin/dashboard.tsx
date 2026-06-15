'use client';
import * as React from 'react';

const SITE_URL = 'https://loker.ag5r.app';

export default function AdminDashboard({ settings, total, presets, logs, bySource, sources, cronToken }: any) {
  const [tab, setTab] = React.useState('import');
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState('');

  // import form
  const [src, setSrc] = React.useState('__all_free__');
  const [q, setQ] = React.useState('');
  const [country, setCountry] = React.useState('');
  const [pages, setPages] = React.useState(2);

  const [form, setForm] = React.useState<any>(settings);
  const upd = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  async function runImport() {
    setBusy(true); setMsg('Importing… this can take up to a minute.');
    try {
      const res = await fetch('/api/admin/import', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: src, query: q, country, pages: Number(pages) }),
      });
      const data = await res.json();
      if (data.ok) {
        const ins = data.totals ? data.totals.inserted : data.result?.inserted;
        const fet = data.totals ? data.totals.fetched : data.result?.fetched;
        setMsg(`✓ Done. Fetched ${fet}, imported ${ins} new jobs.`);
        setTimeout(() => location.reload(), 1200);
      } else { setMsg('✗ ' + (data.error || data.result?.error || 'failed')); }
    } catch (e: any) { setMsg('✗ ' + e.message); }
    setBusy(false);
  }

  async function saveSettings() {
    setBusy(true); setMsg('Saving…');
    const res = await fetch('/api/admin/settings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    setMsg(res.ok ? '✓ Settings saved.' : '✗ Save failed.');
    setBusy(false);
  }

  async function presetAction(action: string, payload: any = {}) {
    setBusy(true);
    await fetch('/api/admin/presets', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...payload }),
    });
    setBusy(false); location.reload();
  }

  async function runSweepNow() {
    setBusy(true); setMsg('Sweep 12 jam dimulai di background. Cek tab Logs untuk progress…');
    try {
      const res = await fetch(`/api/cron/linkedin12h?token=${cronToken}`, { method: 'GET' });
      const data = await res.json();
      if (data.ok) {
        setMsg(data.status === 'already_running'
          ? '⏳ Sweep sebelumnya masih berjalan — trigger ini di-skip (anti-overlap).'
          : '✓ Sweep dimulai. Loker baru akan muncul bertahap. Cek tab Logs.');
      } else { setMsg('✗ ' + (data.error || 'gagal')); }
    } catch (e: any) { setMsg('✗ ' + e.message); }
    setBusy(false);
  }

  const cronUrl = `${SITE_URL}/api/cron?token=${cronToken}`;
  const tabs = [['import', 'Job Browser / Import'], ['presets', 'Presets'], ['jobspy', 'JobSpy Scraper'], ['sweep12h', '12h Auto-Sweep'], ['ads', 'Ads & SEO'], ['sources', 'API Keys'], ['settings', 'Settings'], ['logs', 'Logs']];

  const wrap: React.CSSProperties = { display: 'flex', minHeight: '100vh' };
  const sidebar: React.CSSProperties = { width: 220, background: '#0f172a', color: '#cbd5e1', padding: '20px 0', flexShrink: 0 };
  const content: React.CSSProperties = { flex: 1, padding: 28, maxWidth: 900 };
  const navItem = (active: boolean): React.CSSProperties => ({ padding: '11px 22px', cursor: 'pointer', background: active ? '#1e293b' : 'transparent', borderLeft: active ? '3px solid #3b82f6' : '3px solid transparent', color: active ? '#fff' : '#cbd5e1', fontSize: 14, fontWeight: active ? 600 : 400 });
  const card: React.CSSProperties = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 20, marginBottom: 18 };
  const label: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 5, marginTop: 12 };
  const input: React.CSSProperties = { width: '100%', padding: 9, border: '1px solid var(--border)', borderRadius: 7, background: 'var(--bg)', color: 'var(--text)', fontSize: 14 };

  return (
    <div style={wrap}>
      <div style={sidebar}>
        <div style={{ padding: '0 22px 18px', fontWeight: 800, fontSize: 18, color: '#fff' }}>Loker AGC</div>
        {tabs.map(([id, lbl]) => (
          <div key={id} style={navItem(tab === id)} onClick={() => { setTab(id); setMsg(''); }}>{lbl}</div>
        ))}
        <form action="/api/admin/logout" method="post" style={{ padding: '18px 22px' }}>
          <button className="btn btn-outline" style={{ width: '100%', color: '#cbd5e1', borderColor: '#334155' }}>Logout</button>
        </form>
      </div>

      <div style={content}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>{(tabs.find((t) => t[0] === tab) || [])[1]}</h1>
          <div style={{ fontSize: 14, color: 'var(--muted)' }}><strong>{total.toLocaleString()}</strong> jobs total · <a href="/" target="_blank">View site ↗</a></div>
        </div>
        {msg ? <div style={{ ...card, padding: '10px 16px', background: 'var(--accent)' }}>{msg}</div> : null}

        {tab === 'import' && (
          <div style={card}>
            <p style={{ marginTop: 0, color: 'var(--muted)', fontSize: 14 }}>Search and import jobs from any source. "All free sources" pulls from The Muse, Arbeitnow, Remotive, and Jobicy at once.</p>
            <label style={label}>Source</label>
            <select style={input} value={src} onChange={(e) => setSrc(e.target.value)}>
              <option value="__all_free__">⭐ All free sources (recommended)</option>
              {sources.map((s: any) => <option key={s.id} value={s.id}>{s.label}{s.needsKey ? ' (needs API key)' : ''}</option>)}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label style={label}>Keyword / category (optional)</label><input style={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. developer, marketing" /></div>
              <div><label style={label}>Country (optional)</label><input style={input} value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. gb, us, Germany" /></div>
            </div>
            {src === '__all_free__' && <><label style={label}>Pages per source (more = more jobs)</label><input type="number" min={1} max={10} style={input} value={pages} onChange={(e) => setPages(Number(e.target.value))} /></>}
            <button className="btn" style={{ marginTop: 16 }} disabled={busy} onClick={runImport}>{busy ? 'Working…' : 'Run import'}</button>
            <div style={{ marginTop: 20 }}>
              <h4 style={{ fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>Jobs by source</h4>
              {bySource.map((b: any) => <div key={b.source} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14, borderBottom: '1px solid var(--border)' }}><span>{b.source}</span><strong>{b.c.toLocaleString()}</strong></div>)}
            </div>
          </div>
        )}

        {tab === 'presets' && (
          <div>
            <div style={card}>
              <h4 style={{ marginTop: 0 }}>Create preset (auto-runs daily)</h4>
              <PresetForm sources={sources} onCreate={(p: any) => presetAction('create', p)} busy={busy} />
            </div>
            <div style={card}>
              <h4 style={{ marginTop: 0 }}>Saved presets</h4>
              {presets.length === 0 ? <p style={{ color: 'var(--muted)' }}>No presets yet.</p> : presets.map((p: any) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{p.name} <span style={{ fontSize: 12, color: 'var(--muted)' }}>({p.source})</span></div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>{[p.query && `q: ${p.query}`, p.country && `country: ${p.country}`].filter(Boolean).join(' · ') || 'no filters'} · last: {p.last_run || 'never'} ({p.last_count})</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => presetAction('toggle', { id: p.id })}>{p.enabled ? 'Disable' : 'Enable'}</button>
                    <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 13, color: '#dc2626' }} onClick={() => presetAction('delete', { id: p.id })}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
            <div style={card}>
              <h4 style={{ marginTop: 0 }}>Daily auto-import</h4>
              <p style={{ fontSize: 14, color: 'var(--muted)' }}>A system cron calls this URL daily to run all enabled presets + refresh free sources:</p>
              <code style={{ display: 'block', padding: 10, background: 'var(--bg)', borderRadius: 6, fontSize: 12, wordBreak: 'break-all' }}>{cronUrl}</code>
            </div>
          </div>
        )}

        {tab === 'jobspy' && (
          <div style={card}>
            <p style={{ marginTop: 0, color: 'var(--muted)', fontSize: 14 }}>
              JobSpy scrapes LinkedIn, Indeed, Glassdoor, Google, ZipRecruiter & Bayt via Python. After saving, run it from the <strong>Job Browser / Import</strong> tab (pick "JobSpy" as source) or add it as a daily preset.
            </p>
            <div style={{ background: '#fef3c7', color: '#92400e', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 14 }}>
              ⚠️ LinkedIn rate-limits hard from a single server IP. For reliable LinkedIn scraping, add proxies below. Indeed & Google work without a proxy.
            </div>
            <label style={label}>Sites (comma-separated)</label>
            <input style={input} value={form.jobspy_sites || ''} onChange={(e) => upd('jobspy_sites', e.target.value)} placeholder="indeed,linkedin,google,glassdoor,zip_recruiter,bayt" />
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Options: indeed, linkedin, google, glassdoor, zip_recruiter, bayt, naukri, bdjobs</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label style={label}>Default search term</label><input style={input} value={form.jobspy_query || ''} onChange={(e) => upd('jobspy_query', e.target.value)} placeholder="software engineer" /></div>
              <div><label style={label}>Country (Indeed/Glassdoor)</label><input style={input} value={form.jobspy_country || ''} onChange={(e) => upd('jobspy_country', e.target.value)} placeholder="USA, UK, Germany…" /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label style={label}>Results per site</label><input type="number" style={input} value={form.jobspy_results || ''} onChange={(e) => upd('jobspy_results', e.target.value)} /></div>
              <div><label style={label}>Max age (hours)</label><input type="number" style={input} value={form.jobspy_hours_old || ''} onChange={(e) => upd('jobspy_hours_old', e.target.value)} /></div>
            </div>
            <label style={label}><input type="checkbox" checked={form.jobspy_linkedin_desc === '1'} onChange={(e) => upd('jobspy_linkedin_desc', e.target.checked ? '1' : '0')} /> Fetch full LinkedIn descriptions (slower, more requests)</label>
            <label style={label}>Proxies (one per line — user:pass@host:port)</label>
            <textarea style={{ ...input, minHeight: 70, fontFamily: 'monospace', fontSize: 12 }} value={form.jobspy_proxies || ''} onChange={(e) => upd('jobspy_proxies', e.target.value)} placeholder="user:pass@1.2.3.4:8000&#10;user:pass@5.6.7.8:8000" />
            <button className="btn" style={{ marginTop: 16 }} disabled={busy} onClick={saveSettings}>Save JobSpy config</button>
          </div>
        )}

        {tab === 'sweep12h' && (
          <div>
            <div style={card}>
              <p style={{ marginTop: 0, color: 'var(--muted)', fontSize: 14 }}>
                Auto-sweep mengambil <strong>semua loker terbaru</strong> dalam rentang jam yang kamu set (default 12 jam), tanpa filter keyword, terbaru dulu — meniru filter LinkedIn <code>f_TPR</code> + <code>sortBy=DD</code>. Berjalan otomatis 2× sehari (00:00 & 12:00 WIB) via cron, plus bisa dijalankan manual di bawah.
              </p>
              <div style={{ background: '#fef3c7', color: '#92400e', padding: '10px 14px', borderRadius: 8, fontSize: 13 }}>
                ⚠️ LinkedIn rate-limit per-IP. Untuk hasil konsisten tiap sweep, isi proxy di tab <strong>JobSpy Scraper</strong>. Indeed & Google stabil tanpa proxy.
              </div>
            </div>
            <div style={card}>
              <h4 style={{ marginTop: 0 }}>Konfigurasi sweep</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={label}>Rentang waktu (jam)</label><input type="number" min={1} max={168} style={input} value={form.jobspy_12h_hours || ''} onChange={(e) => upd('jobspy_12h_hours', e.target.value)} /></div>
                <div><label style={label}>Results per negara per situs</label><input type="number" min={10} max={1000} style={input} value={form.jobspy_12h_results || ''} onChange={(e) => upd('jobspy_12h_results', e.target.value)} /></div>
              </div>
              <label style={label}>Situs (comma-separated)</label>
              <input style={input} value={form.jobspy_12h_sites || ''} onChange={(e) => upd('jobspy_12h_sites', e.target.value)} placeholder="linkedin,indeed,google" />
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Opsi: linkedin, indeed, google, glassdoor, zip_recruiter, bayt</div>
              <label style={label}>Negara yang disapu (comma-separated)</label>
              <input style={input} value={form.jobspy_12h_countries || ''} onChange={(e) => upd('jobspy_12h_countries', e.target.value)} placeholder="USA,UK,Canada,Australia,Germany" />
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Tiap negara disapu berurutan. Makin banyak negara/results = makin lama (LinkedIn lebih rentan rate-limit).</div>
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button className="btn" disabled={busy} onClick={saveSettings}>Simpan konfigurasi</button>
                <button className="btn btn-outline" disabled={busy} onClick={runSweepNow}>▶ Jalankan sweep sekarang</button>
              </div>
            </div>
            <div style={card}>
              <h4 style={{ marginTop: 0 }}>Jadwal cron</h4>
              <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 0 }}>Sistem cron memanggil URL ini setiap 00:00 & 12:00 WIB:</p>
              <code style={{ display: 'block', padding: 10, background: 'var(--bg)', borderRadius: 6, fontSize: 12, wordBreak: 'break-all' }}>{`${SITE_URL}/api/cron/linkedin12h?token=${cronToken}`}</code>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>Sweep berjalan di background (fire-and-forget). Progress & jumlah loker baru tampil di tab <strong>Logs</strong>.</p>
            </div>
          </div>
        )}

        {tab === 'ads' && (
          <div style={card}>
            <label style={label}>Header Script (inside &lt;head&gt;)</label>
            <textarea style={{ ...input, minHeight: 80, fontFamily: 'monospace', fontSize: 12 }} value={form.ads_header || ''} onChange={(e) => upd('ads_header', e.target.value)} placeholder="<script>...adsterra/adsense...</script>" />
            <label style={label}>Footer Script / In-content ad (end of &lt;body&gt; + job pages)</label>
            <textarea style={{ ...input, minHeight: 80, fontFamily: 'monospace', fontSize: 12 }} value={form.ads_footer || ''} onChange={(e) => upd('ads_footer', e.target.value)} />
            <label style={label}><input type="checkbox" checked={form.ads_floating_enabled === '1'} onChange={(e) => upd('ads_floating_enabled', e.target.checked ? '1' : '0')} /> Enable floating ad (bottom-right)</label>
            <label style={label}>Floating Ad HTML</label>
            <textarea style={{ ...input, minHeight: 70, fontFamily: 'monospace', fontSize: 12 }} value={form.ads_floating || ''} onChange={(e) => upd('ads_floating', e.target.value)} />
            <button className="btn" style={{ marginTop: 16 }} disabled={busy} onClick={saveSettings}>Save ads</button>
          </div>
        )}

        {tab === 'sources' && (
          <div style={card}>
            <p style={{ marginTop: 0, color: 'var(--muted)', fontSize: 14 }}>Optional free API keys. Leave blank to skip that source. The 4 default sources work without any key.</p>
            <label style={label}>Adzuna App ID</label><input style={input} value={form.adzuna_app_id || ''} onChange={(e) => upd('adzuna_app_id', e.target.value)} />
            <label style={label}>Adzuna App Key</label><input style={input} value={form.adzuna_app_key || ''} onChange={(e) => upd('adzuna_app_key', e.target.value)} />
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Free at developer.adzuna.com — 16+ countries.</div>
            <label style={label}>Jooble API Key</label><input style={input} value={form.jooble_key || ''} onChange={(e) => upd('jooble_key', e.target.value)} />
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Free at jooble.org/api/about.</div>
            <label style={label}>USAJobs Email</label><input style={input} value={form.usajobs_email || ''} onChange={(e) => upd('usajobs_email', e.target.value)} />
            <label style={label}>USAJobs API Key</label><input style={input} value={form.usajobs_key || ''} onChange={(e) => upd('usajobs_key', e.target.value)} />
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Free at developer.usajobs.gov.</div>
            <button className="btn" style={{ marginTop: 16 }} disabled={busy} onClick={saveSettings}>Save keys</button>
          </div>
        )}

        {tab === 'settings' && (
          <div style={card}>
            <label style={label}>Site name</label><input style={input} value={form.site_name || ''} onChange={(e) => upd('site_name', e.target.value)} />
            <label style={label}>Site description</label><textarea style={{ ...input, minHeight: 60 }} value={form.site_desc || ''} onChange={(e) => upd('site_desc', e.target.value)} />
            <label style={label}>Default theme</label>
            <select style={input} value={form.theme_default || 'light'} onChange={(e) => upd('theme_default', e.target.value)}><option value="light">Light</option><option value="dark">Dark</option></select>
            <label style={label}>Change admin password (leave blank to keep)</label><input type="password" style={input} value={form.new_password || ''} onChange={(e) => upd('new_password', e.target.value)} />
            <button className="btn" style={{ marginTop: 16 }} disabled={busy} onClick={saveSettings}>Save settings</button>
          </div>
        )}

        {tab === 'logs' && (
          <div style={card}>
            <h4 style={{ marginTop: 0 }}>Recent imports</h4>
            <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
              <thead><tr style={{ textAlign: 'left', color: 'var(--muted)' }}><th style={{ padding: 6 }}>When</th><th>Source</th><th>Fetched</th><th>New</th><th>Error</th></tr></thead>
              <tbody>{logs.map((l: any) => <tr key={l.id} style={{ borderTop: '1px solid var(--border)' }}><td style={{ padding: 6 }}>{l.ran_at}</td><td>{l.source}</td><td>{l.fetched}</td><td>{l.inserted}</td><td style={{ color: '#dc2626' }}>{l.error || ''}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function PresetForm({ sources, onCreate, busy }: any) {
  const [name, setName] = React.useState('');
  const [source, setSource] = React.useState(sources[0]?.id || 'themuse');
  const [query, setQuery] = React.useState('');
  const [country, setCountry] = React.useState('');
  const input: React.CSSProperties = { width: '100%', padding: 9, border: '1px solid var(--border)', borderRadius: 7, background: 'var(--bg)', color: 'var(--text)', fontSize: 14, marginBottom: 8 };
  return (
    <div>
      <input style={input} placeholder="Preset name" value={name} onChange={(e) => setName(e.target.value)} />
      <select style={input} value={source} onChange={(e) => setSource(e.target.value)}>{sources.map((s: any) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
      <input style={input} placeholder="Keyword (optional)" value={query} onChange={(e) => setQuery(e.target.value)} />
      <input style={input} placeholder="Country (optional)" value={country} onChange={(e) => setCountry(e.target.value)} />
      <button className="btn" disabled={busy || !name} onClick={() => onCreate({ name, source, query, country })}>Create preset</button>
    </div>
  );
}
