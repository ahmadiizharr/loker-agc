import { NextRequest, NextResponse } from 'next/server';
import { checkPassword, makeToken, cookieName } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const password = String(form.get('password') || '');
  if (!checkPassword(password)) {
    return NextResponse.redirect(new URL('/admin/login?err=1', req.url), 303);
  }
  const res = NextResponse.redirect(new URL('/admin', req.url), 303);
  res.cookies.set(cookieName(), makeToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
    path: '/',
    maxAge: 30 * 86400,
  });
  return res;
}
