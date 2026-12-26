import seedData from '../data/fakemons.json';
import type { Fakemon } from '../types/fakemon';

const LOCAL_KEY = 'fakepedia_data_v1';

export async function loadFakemons(): Promise<{ data: Fakemon[]; source: 'api' | 'local' | 'seed' }> {
  // Static production build (GitHub Pages): always serve bundled JSON read-only
  if (!import.meta.env.DEV) {
    return { data: seedData as Fakemon[], source: 'seed' };
  }

  // Local dev server: read from disk so edits persist directly
  try {
    const res = await fetch('/api/fakemons', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as Fakemon[];
      if (Array.isArray(data) && data.length > 0) {
        return { data, source: 'api' };
      }
    }
  } catch {
    // Fallback
  }

  // Try localStorage next
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Fakemon[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { data: parsed, source: 'local' };
      }
    }
  } catch {
    // Ignore storage error
  }

  return { data: seedData as Fakemon[], source: 'seed' };
}

export async function saveFakemons(data: Fakemon[]): Promise<'api' | 'local' | 'error'> {
  // Always mirror to localStorage as safety backup
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }

  try {
    const res = await fetch('/api/fakemons', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      return 'api';
    }
    return 'local';
  } catch {
    return 'local';
  }
}

export async function resetToSeed(): Promise<Fakemon[]> {
  try {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as Fakemon[];
      localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
      return data;
    }
  } catch {
    // Ignore
  }
  const fallback = seedData as Fakemon[];
  localStorage.setItem(LOCAL_KEY, JSON.stringify(fallback));
  return fallback;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(file: File): Promise<string> {
  const dataUrl = await fileToDataUrl(file);
  try {
    const res = await fetch('/api/upload-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    if (res.ok) {
      const json = (await res.json()) as { ok: boolean; url: string };
      if (json.ok && json.url) return json.url;
    }
  } catch {
    // Fallback to inline data URL when running statically
  }
  return dataUrl;
}

export function downloadJson(data: Fakemon[], filename = 'fakemons.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
