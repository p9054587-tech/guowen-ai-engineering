// One HTML entry, hash deep links retained from v2. Assets are served directly.
import shell from '../shell.html?raw'
export const dynamic = 'force-dynamic'
export function GET() {
  return new Response(shell,{headers:{
    'Content-Type':'text/html; charset=utf-8',
    'Cache-Control':'no-cache',
    'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer',
    'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy':"default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
  }})
}
