import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.redirect('http://localhost:3000/api/auth/sso/callback');
}
