#!/usr/bin/env node
/**
 * manasAmrit v2.0 — One-Time Supabase Database Seeder
 *
 * 1. Uploads all 7 verified devotional texts (with Hindi & English meanings) from seed-data/.
 * 2. Downloads all 7 Kands of Shri Ramcharitmanas (clean Unicode Devanagari,
 *    including Kishkindha Kaand & Lanka Kaand) from bhavykhatri/DharmicData on GitHub
 *    and inserts them into Supabase PostgreSQL.
 *
 * Usage (Node.js 18+):
 *   npm run seed:supabase
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SEED_DIR = path.join(ROOT, 'seed-data');

// Load .env.local (or .env) without requiring dotenv
async function loadEnvFile() {
  for (const name of ['.env.local', '.env']) {
    try {
      const raw = await fs.readFile(path.join(ROOT, name), 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const idx = trimmed.indexOf('=');
        if (idx === -1) continue;
        const key = trimmed.slice(0, idx).trim();
        let val = trimmed.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) process.env[key] = val;
      }
    } catch {
      // File not present; continue
    }
  }
}

const SCRIPTURES = [
  { slug: 'baalkand', title_hi: 'बालकाण्ड', title_en: 'Bala Kand', category: 'kand', sort_order: 1 },
  { slug: 'ayodhyakaand', title_hi: 'अयोध्याकाण्ड', title_en: 'Ayodhya Kand', category: 'kand', sort_order: 2 },
  { slug: 'aranyakaand', title_hi: 'अरण्यकाण्ड', title_en: 'Aranya Kand', category: 'kand', sort_order: 3 },
  { slug: 'kishkindhakaand', title_hi: 'किष्किन्धाकाण्ड', title_en: 'Kishkindha Kand', category: 'kand', sort_order: 4 },
  { slug: 'sundarkand', title_hi: 'सुन्दरकाण्ड', title_en: 'Sundar Kand', category: 'kand', sort_order: 5 },
  { slug: 'lankakaand', title_hi: 'लंकाकाण्ड', title_en: 'Lanka Kand', category: 'kand', sort_order: 6 },
  { slug: 'uttarkaand', title_hi: 'उत्तरकाण्ड', title_en: 'Uttar Kand', category: 'kand', sort_order: 7 },
  { slug: 'hanuman-chalisa', title_hi: 'हनुमान चालीसा', title_en: 'Hanuman Chalisa', category: 'stotra', sort_order: 10 },
  { slug: 'bajrang-baan', title_hi: 'बजरंग बाण', title_en: 'Bajrang Baan', category: 'stotra', sort_order: 11 },
  { slug: 'ram-stuti', title_hi: 'श्रीराम स्तुति', title_en: 'Shri Ram Stuti', category: 'stuti', sort_order: 12 },
  { slug: 'ram-raksha', title_hi: 'श्रीराम रक्षा स्तोत्र', title_en: 'Shri Ram Raksha Stotra', category: 'stotra', sort_order: 13 },
  { slug: 'ram-aarti', title_hi: 'श्रीराम आरती', title_en: 'Shri Ram Aarti', category: 'aarti', sort_order: 14 },
  { slug: 'hanuman-aarti', title_hi: 'हनुमान आरती', title_en: 'Hanuman Aarti', category: 'aarti', sort_order: 15 },
  { slug: 'pushpanjali', title_hi: 'पुष्पांजलि', title_en: 'Pushpanjali', category: 'prayer', sort_order: 16 }
];

const LOCAL_SEED_FILES = [
  { slug: 'hanuman-chalisa', file: 'hanuman-chalisa.json' },
  { slug: 'bajrang-baan', file: 'bajrang-baan.json' },
  { slug: 'ram-stuti', file: 'ram-stuti.json' },
  { slug: 'ram-raksha', file: 'ram-raksha.json' },
  { slug: 'ram-aarti', file: 'ram-aarti.json' },
  { slug: 'hanuman-aarti', file: 'hanuman-aarti.json' },
  { slug: 'pushpanjali', file: 'pushpanjali.json' }
];

const DHARMIC_DATA_BASE =
  'https://raw.githubusercontent.com/bhavykhatri/DharmicData/main/Ramcharitmanas/';

const KAND_SOURCES = [
  { slug: 'baalkand', titleHi: 'बालकाण्ड', file: '1_बाल_काण्ड_data.json' },
  { slug: 'ayodhyakaand', titleHi: 'अयोध्याकाण्ड', file: '2_अयोध्या_काण्ड_data.json' },
  { slug: 'aranyakaand', titleHi: 'अरण्यकाण्ड', file: '3_अरण्य_काण्ड_data.json' },
  { slug: 'kishkindhakaand', titleHi: 'किष्किन्धाकाण्ड', file: '4_किष्किंधा_काण्ड_data.json' },
  { slug: 'sundarkand', titleHi: 'सुन्दरकाण्ड', file: '5_सुंदर_काण्ड_data.json' },
  { slug: 'lankakaand', titleHi: 'लंकाकाण्ड', file: '6_लंका_काण्ड_data.json' },
  { slug: 'uttarkaand', titleHi: 'उत्तरकाण्ड', file: '7_उत्तर_काण्ड_data.json' }
];

/**
 * Keep structural labels ONLY when a new Doha, Sortha, Shloka, or Chhand starts.
 * Never attach per-line "चौपाई" or bare number labels.
 */
function cleanLabel(rawLabel) {
  if (!rawLabel) return '';
  const l = String(rawLabel).trim();
  if (!l) return '';
  if (/^[०-९0-9.\-—]+$/.test(l)) return '';
  if (/^(?:चौपाई|chaupai|caupai)/i.test(l)) return '';
  if (/^(?:दोहा|doha)/i.test(l)) return l.replace(/^doha/i, 'दोहा');
  if (/^(?:सोरठा|sortha|soratha)/i.test(l)) return l.replace(/^sora?tha/i, 'सोरठा');
  if (/^(?:श्लोक|shloka?|sloka?)/i.test(l)) return l.replace(/^s?hloka?/i, 'श्लोक');
  if (/^(?:छंद|छन्द|chhand|chanda?)/i.test(l)) return l.replace(/^chh?anda?/i, 'छंद');
  return l;
}

/**
 * Normalizes any of the common JSON structures used in DharmicData into
 * flat rows ready for the Supabase `verses` table.
 */
function normalizeDharmicJson(raw, slug, defaultSection) {
  const rows = [];
  let order = 1;

  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.verses)
      ? raw.verses
      : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.content)
          ? raw.content
          : [];

  for (const item of list) {
    if (typeof item === 'string') {
      const text = item.trim();
      if (!text) continue;
      rows.push({
        scripture_slug: slug,
        section_title: defaultSection,
        verse_order: order++,
        label: '',
        text,
        meaning_hi: '',
        meaning_en: ''
      });
      continue;
    }

    if (!item || typeof item !== 'object') continue;

    // Extract verse text from common field names
    const rawText =
      item.content ??
      item.text ??
      item.verse ??
      item.shloka ??
      item.chaupai ??
      item.doha ??
      item.devanagari ??
      '';

    const text = Array.isArray(rawText)
      ? rawText.map(s => String(s).trim()).filter(Boolean).join('\n')
      : String(rawText).trim();

    if (!text) continue;

    const rawType = item.type ?? item.label ?? item.chhand ?? item.verse_type ?? '';
    const num = item.doha_number ?? item.verse_number ?? item.number ?? '';
    let label = cleanLabel(rawType);
    if (label && num && !label.includes(String(num))) {
      label = `${label} ${num}`;
    }

    const section = String(item.section ?? item.section_title ?? defaultSection).trim();
    const meaningHi = String(
      item.meaning_hi ?? item.meaningHi ?? item.bhavarth ?? item.hindi ?? item.meaning ?? ''
    ).trim();
    const meaningEn = String(
      item.meaning_en ?? item.meaningEn ?? item.english ?? item.translation ?? ''
    ).trim();

    rows.push({
      scripture_slug: slug,
      section_title: section,
      verse_order: order++,
      label,
      text,
      meaning_hi: meaningHi,
      meaning_en: meaningEn
    });
  }

  return rows;
}

async function replaceScriptureVerses(supabase, slug, rows) {
  const { error: delErr } = await supabase
    .from('verses')
    .delete()
    .eq('scripture_slug', slug);
  if (delErr) throw new Error(`Delete failed for ${slug}: ${delErr.message}`);

  const BATCH = 500;
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    const { error: insErr } = await supabase.from('verses').insert(chunk);
    if (insErr) throw new Error(`Insert failed for ${slug} (batch ${i}): ${insErr.message}`);
  }
}

async function main() {
  await loadEnvFile();

  const url = process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey || url.includes('YOUR_PROJECT_ID') || serviceKey.includes('YOUR_SERVICE_ROLE_KEY')) {
    console.error('\n[ERR] Missing Supabase credentials in .env.local');
    console.error('Please copy .env.example to .env.local and fill in:');
    console.error('  VITE_SUPABASE_URL');
    console.error('  VITE_SUPABASE_ANON_KEY');
    console.error('  SUPABASE_SERVICE_ROLE_KEY\n');
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false }
  });

  console.log('1/3 Upserting scriptures metadata...');
  const { error: metaErr } = await supabase
    .from('scriptures')
    .upsert(SCRIPTURES, { onConflict: 'slug' });
  if (metaErr) throw new Error(`Metadata upsert failed: ${metaErr.message}`);
  console.log(`  [OK] ${SCRIPTURES.length} scriptures registered.\n`);

  console.log('2/3 Seeding verified devotional texts (with Hindi & English meanings)...');
  for (const { slug, file } of LOCAL_SEED_FILES) {
    const raw = JSON.parse(await fs.readFile(path.join(SEED_DIR, file), 'utf8'));
    const rows = [];
    let order = 1;
    for (const sec of raw.sections || []) {
      const secTitle = (sec.title || '').trim();
      for (const v of sec.verses || []) {
        rows.push({
          scripture_slug: slug,
          section_title: secTitle,
          verse_order: order++,
          label: cleanLabel(v.label || ''),
          text: String(v.text || '').trim(),
          meaning_hi: String(v.meaningHi || '').trim(),
          meaning_en: String(v.meaningEn || '').trim()
        });
      }
    }
    await replaceScriptureVerses(supabase, slug, rows);
    console.log(`  [OK] ${slug}: ${rows.length} verses uploaded.`);
  }

  console.log('\n3/3 Fetching & seeding all 7 Kands from bhavykhatri/DharmicData...');
  for (const kand of KAND_SOURCES) {
    const fetchUrl = `${DHARMIC_DATA_BASE}${encodeURIComponent(kand.file)}`;
    const res = await fetch(fetchUrl);
    if (!res.ok) {
      throw new Error(`Failed to download ${kand.file} (HTTP ${res.status})`);
    }
    const raw = await res.json();
    const rows = normalizeDharmicJson(raw, kand.slug, kand.titleHi);
    if (rows.length === 0) {
      const sampleKeys = Array.isArray(raw) && raw[0] ? Object.keys(raw[0]).join(', ') : Object.keys(raw || {}).join(', ');
      console.warn(`  [WARN] ${kand.slug}: 0 rows parsed. Detected JSON keys: [${sampleKeys}]`);
      continue;
    }
    await replaceScriptureVerses(supabase, kand.slug, rows);
    console.log(`  [OK] ${kand.slug}: ${rows.length} verses uploaded.`);
  }

  console.log('\nAll done! Your Supabase database is seeded and ready for publishing.');
}

main().catch(err => {
  console.error('\n[SEED FAILED]', err.message);
  process.exit(1);
});
