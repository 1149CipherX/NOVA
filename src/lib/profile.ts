// ─────────────────────────────────────────────────────────────────────────────
// NOVA ✦ · PROFILE PICTURE
// ─────────────────────────────────────────────────────────────────────────────
// The user's picture lives in IndexedDB (nova_profile_db → avatar → 'picture'),
// NEVER on a server. It is center-cropped to 256×256 on-device before storing,
// so localStorage stays tiny and the header loads instantly.
//
// FLOW:  ProfileModal upload → saveAvatarFromFile() → canvas crop → IDB
//        → 'nova:profile' event → useAvatarUrl() re-renders header + modal.
//
// TO CHANGE the crop size, edit SIZE below. To add avatar presets later,
// store a Blob the same way and call emit() — every subscriber updates live.
// ─────────────────────────────────────────────────────────────────────────────
import { createStore, get, set, del } from 'idb-keyval';
import { useEffect, useState } from 'react';

const store = createStore('nova_profile_db', 'avatar');
const SIZE = 256;
let cachedUrl: string | null = null;
let loaded = false;

function emit() { window.dispatchEvent(new CustomEvent('nova:profile')); }

export async function loadAvatarUrl(): Promise<string | null> {
  if (loaded) return cachedUrl;
  try {
    const blob = await get<Blob>('picture', store);
    if (blob) cachedUrl = URL.createObjectURL(blob);
  } catch { /* IDB blocked — initials fallback */ }
  loaded = true;
  return cachedUrl;
}

/** Center-crop any image file to a square, store it locally. Returns success. */
export async function saveAvatarFromFile(file: File): Promise<boolean> {
  if (!file.type.startsWith('image/')) return false;
  let url: string | null = null;
  try {
    const objectUrl = URL.createObjectURL(file);
    url = objectUrl;
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = objectUrl;
    });
    const cv = document.createElement('canvas');
    cv.width = SIZE; cv.height = SIZE;
    const ctx = cv.getContext('2d');
    if (!ctx) return false;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, SIZE, SIZE);
    URL.revokeObjectURL(url);
    url = null;
    const blob = await new Promise<Blob | null>(r => cv.toBlob(r, 'image/jpeg', 0.88));
    if (!blob) return false;
    await set('picture', blob, store);
    if (cachedUrl) URL.revokeObjectURL(cachedUrl);
    cachedUrl = URL.createObjectURL(blob);
    loaded = true;
    emit();
    return true;
  } catch {
    return false;
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}

export async function removeAvatar() {
  try { await del('picture', store); } catch { /* already gone */ }
  if (cachedUrl) URL.revokeObjectURL(cachedUrl);
  cachedUrl = null;
  loaded = true;
  emit();
}

export async function exportAvatarDataUrl(): Promise<string | null> {
  try {
    const blob = await get<Blob>('picture', store);
    if (!blob) return null;
    return await new Promise<string | null>(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function importAvatarDataUrl(dataUrl: string | null | undefined): Promise<boolean> {
  if (!dataUrl || typeof dataUrl !== 'string') return false;
  if (!/^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl) || dataUrl.length > 512 * 1024) return false;
  try {
    const [head, b64] = dataUrl.split(',');
    const mime = /data:([^;]+);/.exec(head)?.[1] || 'image/jpeg';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: mime });
    await set('picture', blob, store);
    if (cachedUrl) URL.revokeObjectURL(cachedUrl);
    cachedUrl = URL.createObjectURL(blob);
    loaded = true;
    emit();
    return true;
  } catch {
    return false;
  }
}

export async function restoreExactAvatarDataUrl(dataUrl: string | null): Promise<boolean> {
  if (!dataUrl) {
    await removeAvatar();
    return true;
  }
  return importAvatarDataUrl(dataUrl);
}

/** Live avatar URL — null means "show the gradient initials fallback". */
export function useAvatarUrl(): string | null {
  const [url, setUrl] = useState<string | null>(cachedUrl);
  useEffect(() => {
    let live = true;
    const refresh = () => { void loadAvatarUrl().then(u => { if (live) setUrl(u); }); };
    refresh();
    window.addEventListener('nova:profile', refresh);
    return () => { live = false; window.removeEventListener('nova:profile', refresh); };
  }, []);
  return url;
}
