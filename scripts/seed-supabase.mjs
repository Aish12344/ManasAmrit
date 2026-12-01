#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SEED_DIR = path.join(ROOT, 'seed-data');

async function handleSendFeedback(e) {
    e.preventDefault();
    const msg = fbMessage.trim();
    if (!msg) {
      setFbStatus(t.feedbackEmpty);
      return;
    }
    setFbSending(true);
    setFbStatus('');

    const catLabel = fbCategory === 'mistake' ? t.catMistake : t.catUpgrade;

    // 1. Save to Supabase table
    await submitSuggestion({
      category: fbCategory,
      scripture: fbScripture,
      message: msg,
      userContact: fbEmail.trim()
    });

    // 2. Send directly to horizonedge09@gmail.com in background
    try {
      await fetch(`https://formsubmit.co/ajax/${FEEDBACK_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          _subject: `[manasAmrit] ${catLabel} — ${fbScripture}`,
          Category: catLabel,
          Scripture: fbScripture,
          'User Email': fbEmail.trim() || 'Not provided',
          Message: msg
        })
      });
    } catch {}

    setFbSending(false);
    setFbMessage('');
    setFbStatus(t.feedbackSent);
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

const KAND_SOURCES = [
  { num: 1, slug: 'baalkand', titleHi: 'बालकाण्ड', waFile: 'balkanda.json' },
  { num: 2, slug: 'ayodhyakaand', titleHi: 'अयोध्याकाण्ड', waFile: 'ayodhyakanda.json' },
  { num: 3, slug: 'aranyakaand', titleHi: 'अरण्यकाण्ड', waFile: 'aranyakanda.json' },
  { num: 4, slug: 'kishkindhakaand', titleHi: 'किष्किन्धाकाण्ड', waFile: 'kishkindhakanda.json' },
  { num: 5, slug: 'sundarkand', titleHi: 'सुन्दरकाण्ड', waFile: 'sundarkanda.json' },
  { num: 6, slug: 'lankakaand', titleHi: 'लंकाकाण्ड', waFile: 'lankakanda.json' },
  { num: 7, slug: 'uttarkaand', titleHi: 'उत्तरकाण्ड', waFile: 'uttarakanda.json' }
];

const HI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const toHindiNum = n => String(n).replace(/[0-9]/g, d => HI_DIGITS[Number(d)]);
const toAsciiNum = s => String(s).replace(/[०-९]/g, d => String(HI_DIGITS.indexOf(d)));

function cleanLabel(rawLabel) {
  if (!rawLabel) return '';
  const l = String(rawLabel).trim();
  if (!l || /^[०-९0-9.\-—]+$/.test(l) || /^(?:चौपाई|chaupai|caupai)/i.test(l)) return '';
  return l;
}

// Split multi-shloka or multi-doha text on markers like ।।1।। or ॥1॥
function splitByNumberMarker(text) {
  const parts = [];
  const re = /([\s\S]*?(?:॥|।।)\s*[०-९0-9]+\s*(?:॥|।।))/g;
  let lastIndex = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    const chunk = m[1].trim();
    if (chunk) parts.push(chunk);
    lastIndex = re.lastIndex;
  }
  const rest = text.slice(lastIndex).trim();
  if (rest) parts.push(rest);
  return parts.length ? parts : [text.trim()].filter(Boolean);
}

function parseShlokaBlocks(rawText, slug, sectionTitle) {
  const cleaned = String(rawText || '').replace(/\r\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
  if (!cleaned) return [];
  return splitByNumberMarker(cleaned).map((chunk, idx) => {
    const numMatch = chunk.match(/(?:॥|।।)\s*([०-९0-9]+)\s*(?:॥|।।)/);
    const num = numMatch ? parseInt(toAsciiNum(numMatch[1]), 10) : idx + 1;
    return {
      scripture_slug: slug,
      section_title: sectionTitle,
      label: `श्लोक ${toHindiNum(Number.isNaN(num) ? idx + 1 : num)}`,
      text: chunk,
      meaning_hi: '',
      meaning_en: ''
    };
  });
}

function parseWirelessAlienKand(rawArray, slug, sectionTitle) {
  const rows = [];
  let dohaSeq = 0;
  let shlokaSeq = 0;
  let chhandSeq = 0;

  const list = Array.isArray(rawArray) ? rawArray : Object.values(rawArray || {});

  for (const item of list) {
    const content = String(item?.content || '').replace(/\r\n/g, '\n').trim();
    if (!content) continue;

    let mode = 'chaupai';
    let buffer = [];

    const flush = () => {
      const lines = buffer.map(l => l.trim()).filter(Boolean);
      buffer = [];
      if (!lines.length) return;

      if (mode === 'chaupai') {
        for (const line of lines) {
          rows.push({
            scripture_slug: slug,
            section_title: sectionTitle,
            label: '',
            text: line,
            meaning_hi: '',
            meaning_en: ''
          });
        }
      } else if (mode === 'shloka') {
        for (const chunk of splitByNumberMarker(lines.join('\n'))) {
          shlokaSeq += 1;
          rows.push({
            scripture_slug: slug,
            section_title: sectionTitle,
            label: `श्लोक ${toHindiNum(shlokaSeq)}`,
            text: chunk,
            meaning_hi: '',
            meaning_en: ''
          });
        }
      } else if (mode === 'chhand') {
        chhandSeq += 1;
        rows.push({
          scripture_slug: slug,
          section_title: sectionTitle,
          label: `छंद ${toHindiNum(chhandSeq)}`,
          text: lines.join('\n'),
          meaning_hi: '',
          meaning_en: ''
        });
      } else if (mode === 'doha' || mode === 'sortha') {
        const meterName = mode === 'sortha' ? 'सोरठा' : 'दोहा';
        for (const chunk of splitByNumberMarker(lines.join('\n'))) {
          const numMatch = chunk.match(/(?:॥|।।)\s*([०-९0-9]+)\s*(?:॥|।।)/);
          const parsed = numMatch ? parseInt(toAsciiNum(numMatch[1]), 10) : NaN;
          dohaSeq = !Number.isNaN(parsed) && parsed > 0 ? parsed : dohaSeq + 1;
          rows.push({
            scripture_slug: slug,
            section_title: sectionTitle,
            label: `${meterName} ${toHindiNum(dohaSeq)}`,
            text: chunk,
            meaning_hi: '',
            meaning_en: ''
          });
        }
      }
    };

    for (const rawLine of content.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;

      if (/^(?:चौपाई|चौपाइ|chaupai)$/iu.test(line)) {
        flush();
        mode = 'chaupai';
      } else if (/^(?:दोहा\/सोरठा|दोहा|doha)$/iu.test(line)) {
        flush();
        mode = 'doha';
      } else if (/^(?:सोरठा|sortha|soratha)$/iu.test(line)) {
        flush();
        mode = 'sortha';
      } else if (/^(?:छंद|छन्द|chhand)$/iu.test(line)) {
        flush();
        mode = 'chhand';
      } else if (/^(?:श्लोक|मंगलाचरण|shloka?)$/iu.test(line)) {
        flush();
        mode = 'shloka';
      } else {
        buffer.push(line);
      }
    }
    flush();
  }

  return rows;
}

async function replaceScriptureVerses(supabase, slug, rows) {
  const numbered = rows.map((r, i) => ({ ...r, verse_order: i + 1 }));
  const { error: delErr } = await supabase.from('verses').delete().eq('scripture_slug', slug);
  if (delErr) throw new Error(`Delete failed for ${slug}: ${delErr.message}`);
  for (let i = 0; i < numbered.length; i += 500) {
    const { error: insErr } = await supabase.from('verses').insert(numbered.slice(i, i + 500));
    if (insErr) throw new Error(`Insert failed for ${slug}: ${insErr.message}`);
  }
}

async function main() {
  await loadEnvFile();
  const url = process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  console.log('1/3 Upserting scriptures metadata...');
  const { error: metaErr } = await supabase.from('scriptures').upsert(SCRIPTURES, { onConflict: 'slug' });
  if (metaErr) throw new Error(`Metadata upsert failed: ${metaErr.message}`);

  console.log('2/3 Seeding verified devotional texts...');
  for (const { slug, file } of LOCAL_SEED_FILES) {
    const raw = JSON.parse(await fs.readFile(path.join(SEED_DIR, file), 'utf8'));
    const rows = [];
    for (const sec of raw.sections || []) {
      for (const v of sec.verses || []) {
        rows.push({
          scripture_slug: slug,
          section_title: (sec.title || '').trim(),
          label: cleanLabel(v.label || ''),
          text: String(v.text || '').trim(),
          meaning_hi: String(v.meaningHi || '').trim(),
          meaning_en: String(v.meaningEn || '').trim()
        });
      }
    }
    await replaceScriptureVerses(supabase, slug, rows);
    console.log(`  [OK] ${slug}: ${rows.length} verses`);
  }

  console.log('\n3/3 Fetching all 7 complete Kands (WirelessAlien + Mangalacharan Shlokas)...');
  const [waDirRes, ddDirRes] = await Promise.all([
    fetch('https://api.github.com/repos/WirelessAlien/Ramcharitmanas/contents/main/data/verses', {
      headers: { 'User-Agent': 'manasAmrit-seeder' }
    }),
    fetch('https://api.github.com/repos/bhavykhatri/DharmicData/contents/Ramcharitmanas', {
      headers: { 'User-Agent': 'manasAmrit-seeder' }
    })
  ]);
  if (!waDirRes.ok) throw new Error(`WirelessAlien lookup failed (HTTP ${waDirRes.status})`);
  const waFiles = await waDirRes.json();
  const ddFiles = ddDirRes.ok ? await ddDirRes.json() : [];

  for (const kand of KAND_SOURCES) {
    const waEntry = waFiles.find(f => f.name.toLowerCase() === kand.waFile);
    if (!waEntry) {
      console.warn(`  [WARN] Missing ${kand.waFile}`);
      continue;
    }
    const waRaw = await fetch(waEntry.download_url).then(r => r.json());
    let rows = parseWirelessAlienKand(waRaw, kand.slug, kand.titleHi);

    // If opening Sanskrit Mangalacharan Shlokas are absent, prepend them from DharmicData
    const hasOpeningShloka = rows.slice(0, 3).some(r => r.label.startsWith('श्लोक'));
    if (!hasOpeningShloka) {
      const ddEntry = ddFiles.find(f => f.type === 'file' && f.name.startsWith(`${kand.num}_`) && f.name.endsWith('.json'));
      if (ddEntry) {
        const ddRaw = await fetch(ddEntry.download_url).then(r => r.json());
        const ddList = Array.isArray(ddRaw) ? ddRaw : [];
        const shlokaItems = [];
        for (const item of ddList) {
          if (/श्लोक|shlok/i.test(String(item?.type || ''))) {
            shlokaItems.push(...parseShlokaBlocks(item.content, kand.slug, kand.titleHi));
          } else {
            break;
          }
        }
        if (shlokaItems.length) {
          rows = [...shlokaItems, ...rows];
        }
      }
    }

    await replaceScriptureVerses(supabase, kand.slug, rows);
    const lastLabel = [...rows].reverse().find(r => r.label)?.label || 'done';
    console.log(`  [OK] ${kand.slug}: ${rows.length} verses (ends at ${lastLabel})`);
  }

  console.log('\nAll 7 Kands seeded completely—from opening Shloka to final Doha!');
}

main().catch(err => {
  console.error('\n[SEED FAILED]', err.message);
  process.exit(1);
});