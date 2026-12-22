// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · CREATOR, GITHUB REPOSITORIES & SUPPORT LINKS (`src/lib/creatorLinks.ts`)
// Single source of truth for developer info, docs, sibling projects & Buy Me a Coffee.
// ═════════════════════════════════════════════════════════════════════════════
import { brandText } from './brand';
import { lsGet, lsRemove, lsSet } from './storage';

export interface CreatorLinkItem {
  id: string;
  category: 'info' | 'project' | 'support';
  title: string;
  subtitle: string;
  url: string;
  badge?: string;
}

export const CREATOR_GITHUB_HANDLE = '1149CipherX';
export const CREATOR_GITHUB_PROFILE_URL = 'https://github.com/1149CipherX';
export const NOVA_REPO_URL = 'https://github.com/1149CipherX/NOVA';
export const NOVA_WIKI_URL = 'https://github.com/1149CipherX/NOVA/wiki';
export const NOVA_ARCHITECTURE_URL = 'https://github.com/1149CipherX/NOVA/blob/main/docs/APP-ARCHITECTURE.md';
export const NOVA_RELEASES_URL = 'https://github.com/1149CipherX/NOVA/releases';
export const PC_CONNECT_REPO_URL = 'https://github.com/1149CipherX/PC-Connect';
export const MINI_PROJECTS_REPO_URL = 'https://github.com/1149CipherX/mini-projects';

/** Defaults to Sami's GitHub Profile until a dedicated Buy Me a Coffee / Sponsor URL is saved. */
export const DEFAULT_SUPPORT_URL = CREATOR_GITHUB_PROFILE_URL;
export const SUPPORT_URL_KEY = 'nova_support_url';

export function normalizeExternalHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!u.hostname || u.hostname.length > 253) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function getSupportUrl(): string {
  const stored = lsGet<string | null>(SUPPORT_URL_KEY, null);
  if (typeof stored === 'string' && stored.trim()) {
    const valid = normalizeExternalHttpUrl(stored);
    if (valid) return valid;
  }
  return DEFAULT_SUPPORT_URL;
}

export function setSupportUrl(raw: string): { ok: true; url: string; isCustom: boolean } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    lsRemove(SUPPORT_URL_KEY);
    return { ok: true, url: DEFAULT_SUPPORT_URL, isCustom: false };
  }
  const valid = normalizeExternalHttpUrl(trimmed);
  if (!valid) {
    return { ok: false, error: 'Enter a valid http:// or https:// support URL.' };
  }
  lsSet(SUPPORT_URL_KEY, valid);
  return { ok: true, url: valid, isCustom: valid !== DEFAULT_SUPPORT_URL };
}

export function isCustomSupportUrl(): boolean {
  const stored = lsGet<string | null>(SUPPORT_URL_KEY, null);
  return typeof stored === 'string' && !!normalizeExternalHttpUrl(stored) && stored !== DEFAULT_SUPPORT_URL;
}

export function getCreatorInfoLinks(): CreatorLinkItem[] {
  return [
    {
      id: 'nova-repo',
      category: 'info',
      title: brandText('NOVA GitHub Repository'),
      subtitle: 'Source code, README & issue tracker',
      url: NOVA_REPO_URL,
      badge: '1149CipherX/NOVA',
    },
    {
      id: 'nova-wiki',
      category: 'info',
      title: brandText('NOVA Wiki & Guides'),
      subtitle: 'Study modules, offline architecture & help docs',
      url: NOVA_WIKI_URL,
      badge: 'Wiki',
    },
    {
      id: 'nova-arch',
      category: 'info',
      title: 'App Architecture Docs',
      subtitle: 'Modules, storage keys & native Android shell notes',
      url: NOVA_ARCHITECTURE_URL,
      badge: 'Docs',
    },
    {
      id: 'nova-releases',
      category: 'info',
      title: brandText('NOVA Releases & APKs'),
      subtitle: 'All signed Glasiar APK builds & changelogs',
      url: NOVA_RELEASES_URL,
      badge: 'Releases',
    },
  ];
}

export function getOtherProjectLinks(): CreatorLinkItem[] {
  return [
    {
      id: 'pc-connect',
      category: 'project',
      title: 'PC Connect',
      subtitle: 'Phone-to-PC bridge & desktop companion app by Sami',
      url: PC_CONNECT_REPO_URL,
      badge: 'Repo',
    },
    {
      id: 'mini-projects',
      category: 'project',
      title: 'Mini Projects',
      subtitle: 'Utilities, MessageVault, automation scripts & experiments',
      url: MINI_PROJECTS_REPO_URL,
      badge: 'Collection',
    },
    {
      id: 'github-profile',
      category: 'project',
      title: `GitHub · @${CREATOR_GITHUB_HANDLE}`,
      subtitle: 'All public repositories & updates from Sami',
      url: CREATOR_GITHUB_PROFILE_URL,
      badge: 'Profile',
    },
  ];
}
