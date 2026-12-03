import { PUBLIC_SITE_DOMAIN } from 'astro:env/client';

/** "https://www.Example.com/" -> "example.com" */
const bare = (d: string) =>
  d.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/:].*$/, '').replace(/^www\./, '');

/**
 * Hosts allowed to embed the Twitch player and chat: localhost, the live domain and its www version
 * (from PUBLIC_SITE_DOMAIN), plus the page's own host so Vercel preview deploys on *.vercel.app also play.
 */
export function twitchParents(currentHost?: string): string[] {
  const domain = bare(PUBLIC_SITE_DOMAIN ?? '');
  const hosts = ['localhost', domain, domain && `www.${domain}`, currentHost?.toLowerCase()];
  return [...new Set(hosts.filter((h): h is string => !!h))];
}

/** "parent=localhost&parent=example.com&..." */
export const parentQuery = (hosts: string[]) => hosts.map((h) => `parent=${encodeURIComponent(h)}`).join('&');
