import { NextRequest, NextResponse } from 'next/server';
import { cookieName } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL('/admin/login', req.url), 303);
  res.cookies.set(cookieName(), '', { path: '/', maxAge: 0 });
  return res;
}
