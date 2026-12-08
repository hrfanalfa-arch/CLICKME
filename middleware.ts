import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    if (['/studio', '/gallery', '/events', '/admin'].some(path => request.nextUrl.pathname.startsWith(path))) {
      const target = request.nextUrl.clone();
      target.pathname = '/login';
      target.searchParams.set('message', 'Konfigurasi Supabase belum tersedia.');
      return NextResponse.redirect(target);
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      // FIX: parameter diberi tipe agar lolos mode strict TypeScript
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      }
    }
  });

  const { data: { user } } = await supabase.auth.getUser();

  const protectedPath = ['/studio', '/gallery', '/events', '/admin'];
  if (protectedPath.some(path => request.nextUrl.pathname.startsWith(path)) && !user) {
    const target = request.nextUrl.clone();
    target.pathname = '/login';
    target.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(target);
  }

  // ============================================================
  // BAGIAN DI BAWAH INI DITULIS ULANG (file asli terpotong saat dibaca).
  // Cocokkan dengan versi aslimu sebelum deploy.
  // ============================================================
  if (request.nextUrl.pathname === '/login' && user) {
    const target = request.nextUrl.clone();
    target.pathname = '/studio';
    target.search = '';
    return NextResponse.redirect(target);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']
};
