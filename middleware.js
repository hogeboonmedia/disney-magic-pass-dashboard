import { NextResponse } from 'next/server';

export function middleware(request) {
  // No redirects — the Next.js page.js now renders the dashboard directly
  return NextResponse.next();
}

export const config = {
  matcher: '/',
};
