import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_ANON_PUBLIC_KEY')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const memoryCache = new Map();
const PAGE_SIZE = 1000;
const STORAGE_PREFIX = 'manasamrit-offline-v1:';

function readOfflineCache(slug) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slug);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeOfflineCache(slug, data) {
  try {
    localStorage.setItem(STORAGE_PREFIX + slug, JSON.stringify(data));
  } catch {}
}

export async function fetchScriptureBySlug(slug) {
  if (memoryCache.has(slug)) return memoryCache.get(slug);

  const cached = readOfflineCache(slug);
  if (!navigator.onLine && cached) {
    memoryCache.set(slug, cached);
    return cached;
  }

  if (!supabase) {
    if (cached) return cached;
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  try {
    const allRows = [];
    let from = 0;

    while (true) {
      const { data, error } = await supabase
        .from('verses')
        .select('section_title, verse_order, label, text, meaning_hi, meaning_en')
        .eq('scripture_slug', slug)
        .order('verse_order', { ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (error) throw error;
      if (!data || data.length === 0) break;

      allRows.push(...data);
      if (data.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }

    const sections = [];
    for (const row of allRows) {
      const title = (row.section_title || '').trim();
      const last = sections[sections.length - 1];
      if (!last || last.title !== title) {
        sections.push({ title, verses: [] });
      }
      sections[sections.length - 1].verses.push({
        label: row.label || '',
        text: row.text || '',
        meaningHi: row.meaning_hi || '',
        meaningEn: row.meaning_en || ''
      });
    }

    const result = { id: slug, totalVerses: allRows.length, sections };
    memoryCache.set(slug, result);
    writeOfflineCache(slug, result);
    return result;
  } catch (err) {
    if (cached) {
      memoryCache.set(slug, cached);
      return cached;
    }
    throw err;
  }
}

export async function trackAppEvent(eventType) {
  if (!supabase || !navigator.onLine) return;
  try {
    const platform = /android/i.test(navigator.userAgent)
      ? 'android'
      : /iphone|ipad|ipod/i.test(navigator.userAgent)
        ? 'ios'
        : 'desktop';
    await supabase.from('app_events').insert({ event_type: eventType, platform });
  } catch {}
}

export async function submitSuggestion({ category, scripture, message, userContact }) {
  if (!supabase || !navigator.onLine) return false;
  try {
    const { error } = await supabase.from('suggestions').insert({
      category,
      scripture: scripture || '',
      message,
      user_contact: userContact || ''
    });
    return !error;
  } catch {
    return false;
  }
}