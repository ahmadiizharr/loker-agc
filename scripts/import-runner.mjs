#!/usr/bin/env node
// CLI runner for cron-based imports (alternative to the HTTP /api/cron endpoint).
// Usage: node scripts/import-runner.mjs            -> run presets + free sources
//        node scripts/import-runner.mjs all 3      -> run all free sources, 3 pages
import { spawnSync } from 'node:child_process';

// We call the running app's cron endpoint to reuse the exact same logic.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const envPath = path.join(process.cwd(), '.env');
let secret = process.env.BETTER_AUTH_SECRET || '';
if (!secret && fs.existsSync(envPath)) {
  const m = fs.readFileSync(envPath, 'utf8').match(/BETTER_AUTH_SECRET=(.+)/);
  if (m) secret = m[1].trim();
}
const token = crypto.createHmac('sha256', secret || 'loker-fallback-secret-change-me-32chars').update('cron').digest('hex').slice(0, 32);
const port = process.env.PORT || 3170;
const url = `http://127.0.0.1:${port}/api/cron?token=${token}`;

const res = spawnSync('curl', ['-s', '--max-time', '290', url], { encoding: 'utf8' });
console.log(res.stdout || res.stderr);
