import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { API_URL } from './config/config';

const TTL = 5 * 60 * 1000;
const redirectCache = new Map<string, { url: string | null; expires: number }>();

async function findRedirect(slug: string): Promise<string | null> {
  const hit = redirectCache.get(slug);
  if (hit && hit.expires > Date.now()) return hit.url;

  try {
    const res = await fetch(`${API_URL}redirect/${slug}`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok && res.status !== 404) return null;

    const json = res.ok ? await res.json() : null;
    const url: string | null = (json?.success && json?.data?.new_url) || null;

    if (redirectCache.size >= 5000) redirectCache.clear();
    redirectCache.set(slug, { url, expires: Date.now() + TTL });
    return url;
  } catch (err) {
    console.error('Redirect API error:', err);
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const slug = pathname.replace(/^\/+/, '');

  if (!slug) return NextResponse.next();

  const newUrl = await findRedirect(slug);
  if (newUrl) {
    const redirectUrl = new URL(`/${newUrl.replace(/^\/+/, '')}`, request.url);
    if (redirectUrl.pathname !== pathname) {
      return NextResponse.redirect(redirectUrl, 301);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|api/|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|css|js|woff2?|ttf|mp4|xml|txt)$).*)',
  ],
};