import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ADMIN_COOKIE = 'el_admin_session';
// Toggle this to false when maintenance is finished
const MAINTENANCE_MODE = true;

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = req.cookies.get(ADMIN_COOKIE)?.value;
    if (!token || !token.includes('.')) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
  }

  if (pathname.startsWith('/api/admin') && pathname !== '/api/admin/login') {
    const token = req.cookies.get(ADMIN_COOKIE)?.value;
    if (!token || !token.includes('.')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  if (MAINTENANCE_MODE) {
    const isAllowed =
      pathname === '/maintenance' ||
      pathname.startsWith('/_next') ||
      pathname.startsWith('/assets') ||
      pathname.startsWith('/admin') ||
      pathname.startsWith('/api/admin') ||
      pathname === '/favicon.ico';

    if (!isAllowed) {
      return NextResponse.rewrite(new URL('/maintenance', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
