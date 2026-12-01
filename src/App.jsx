import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Home,
  Search,
  Settings,
  Type,
  Share2,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  Languages,
  BookMarked,
  Loader2,
  Download
} from 'lucide-react';
import { library, kandMeta } from './data';
import { fetchScriptureBySlug, isSupabaseConfigured, trackAppEvent } from './lib/supabase';

const copy = {
  en: {
    tagline: 'Read • Reflect • Remember',
    welcome: 'A quiet space for the words that nourish your heart.',
    eyebrow: 'YOUR DAILY READING SPACE',
    heading: 'Find a moment of peace.',
    search: 'Search prayers and scripture',
    library: 'LIBRARY',
    explore: 'Explore sacred texts',
    texts: 'texts',
    saved: 'Saved reading',
    savedEmpty: 'Your bookmarked texts will appear here.',
    home: 'Home',
    bookmarks: 'Saved',
    settings: 'Settings',
    back: 'Back',
    preferences: 'PREFERENCES',
    settingsTitle: 'Reading settings',
    settingsDesc: 'Make your reading comfortable.',
    appearance: 'Reading theme',
    light: 'Light',
    sepia: 'Sepia',
    dark: 'Dark',
    textSize: 'Text size',
    lineSpacing: 'Line spacing',
    language: 'App language',
    history: 'Recently opened',
    noHistory: 'No reading history yet.',
    bookmark: 'Bookmark',
    savedButton: 'Saved',
    share: 'Share',
    category: { epic: 'Epic', stotra: 'Stotra', kand: 'Kand', stuti: 'Stuti', aarti: 'Aarti', prayer: 'Prayer' },
    choose: 'Choose your language',
    chooseDesc: 'Select the language for the manasAmrit interface. You can change it anytime in Settings.',
    continue: 'Continue',
    kandPrompt: 'Select any Kand above to begin reading.',
    comingSoon: 'No verses found for this text yet.',
    loading: 'Loading sacred text…',
    loadError: 'Could not load this text. Please check your connection and try again.',
    setupNeeded: 'Connect your Supabase database in .env.local and run npm run seed:supabase to load all scriptures.',
    retry: 'Try again',
    tapHint: 'Tap any verse to view its meaning.',
    emptySearch: 'No texts found. Try another search.',
    savedTitle: 'Your saved texts',
    savedNone: 'You have not bookmarked any texts yet.',
    meaningLabel: 'Meaning',
    meaningModes: { none: 'Original', hi: 'Hindi', en: 'English', both: 'Both' },
    verses: 'verses',
    backToKands: 'All 7 Kands'
  },
  hi: {
    tagline: 'पढ़ें • मनन करें • स्मरण रखें',
    welcome: 'मन को पोषित करने वाले पवित्र शब्दों के लिए एक शांत स्थान।',
    eyebrow: 'आपका दैनिक पाठ स्थल',
    heading: 'शांति के कुछ पल पाएँ।',
    search: 'प्रार्थना और ग्रंथ खोजें',
    library: 'पुस्तकालय',
    explore: 'पवित्र ग्रंथ पढ़ें',
    texts: 'ग्रंथ',
    saved: 'सहेजे गए पाठ',
    savedEmpty: 'आपके बुकमार्क किए गए पाठ यहाँ दिखाई देंगे।',
    home: 'होम',
    bookmarks: 'सहेजे गए',
    settings: 'सेटिंग्स',
    back: 'वापस',
    preferences: 'प्राथमिकताएँ',
    settingsTitle: 'पठन सेटिंग्स',
    settingsDesc: 'अपने पाठ को सुविधाजनक बनाएँ।',
    appearance: 'पठन थीम',
    light: 'लाइट',
    sepia: 'सेपिया',
    dark: 'डार्क',
    textSize: 'अक्षरों का आकार',
    lineSpacing: 'पंक्ति अंतर',
    language: 'ऐप की भाषा',
    history: 'हाल ही में पढ़े',
    noHistory: 'अभी तक कोई पाठ इतिहास नहीं।',
    bookmark: 'बुकमार्क करें',
    savedButton: 'सहेजा गया',
    share: 'साझा करें',
    category: { epic: 'महाकाव्य', stotra: 'स्तोत्र', kand: 'काण्ड', stuti: 'स्तुति', aarti: 'आरती', prayer: 'प्रार्थना' },
    choose: 'अपनी भाषा चुनें',
    chooseDesc: 'manasAmrit के इंटरफ़ेस की भाषा चुनें। आप इसे कभी भी सेटिंग्स में बदल सकते हैं।',
    continue: 'आगे बढ़ें',
    kandPrompt: 'पाठ प्रारंभ करने के लिए ऊपर किसी भी काण्ड को चुनें।',
    comingSoon: 'इस पाठ के पद अभी डेटाबेस में नहीं जुड़े हैं।',
    loading: 'पवित्र पाठ लोड हो रहा है…',
    loadError: 'पाठ लोड नहीं हो सका। कृपया इंटरनेट जाँचें और पुनः प्रयास करें।',
    setupNeeded: 'सभी ग्रंथ लोड करने के लिए .env.local में Supabase कुंजी जोड़ें और npm run seed:supabase चलाएँ।',
    retry: 'पुनः प्रयास करें',
    tapHint: 'अर्थ देखने के लिए किसी भी श्लोक या पद पर टैप करें।',
    emptySearch: 'कोई पाठ नहीं मिला। दूसरा शब्द खोजें।',
    savedTitle: 'आपके सहेजे गए पाठ',
    savedNone: 'आपने अभी तक कोई पाठ बुकमार्क नहीं किया है।',
    meaningLabel: 'अर्थ प्रदर्शन',
    meaningModes: { none: 'मूल पाठ', hi: 'हिन्दी अर्थ', en: 'EN', both: 'दोनों' },
    verses: 'पद',
    backToKands: 'सभी सात काण्ड'
  },
  mr: {
    tagline: 'वाचा • चिंतन करा • स्मरण ठेवा',
    welcome: 'मनाला समृद्ध करणाऱ्या पवित्र शब्दांसाठी एक शांत जागा.',
    eyebrow: 'तुमचे दैनंदिन वाचनस्थळ',
    heading: 'शांततेचे काही क्षण अनुभवा.',
    search: 'प्रार्थना आणि ग्रंथ शोधा',
    library: 'ग्रंथालय',
    explore: 'पवित्र ग्रंथ वाचा',
    texts: 'ग्रंथ',
    saved: 'जतन केलेले वाचन',
    savedEmpty: 'तुम्ही बुकमार्क केलेले ग्रंथ येथे दिसतील.',
    home: 'मुख्यपृष्ठ',
    bookmarks: 'जतन केलेले',
    settings: 'सेटिंग्ज',
    back: 'मागे',
    preferences: 'प्राधान्ये',
    settingsTitle: 'वाचन सेटिंग्ज',
    settingsDesc: 'तुमच्या सोयीनुसार वाचन बदला.',
    appearance: 'वाचन थीम',
    light: 'लाइट',
    sepia: 'सेपिया',
    dark: 'डार्क',
    textSize: 'अक्षरांचा आकार',
    lineSpacing: 'ओळींमधील अंतर',
    language: 'अॅपची भाषा',
    history: 'अलीकडे उघडलेले',
    noHistory: 'अद्याप वाचन इतिहास नाही.',
    bookmark: 'बुकमार्क करा',
    savedButton: 'जतन केले',
    share: 'शेअर करा',
    category: { epic: 'महाकाव्य', stotra: 'स्तोत्र', kand: 'कांड', stuti: 'स्तुती', aarti: 'आरती', prayer: 'प्रार्थना' },
    choose: 'तुमची भाषा निवडा',
    chooseDesc: 'manasAmrit इंटरफेससाठी भाषा निवडा. ती तुम्ही सेटिंग्जमध्ये कधीही बदलू शकता.',
    continue: 'पुढे चला',
    kandPrompt: 'वाचन सुरू करण्यासाठी वरील कोणतेही कांड निवडा.',
    comingSoon: 'या पाठाची पदे अद्याप डेटाबेसमध्ये जोडलेली नाहीत.',
    loading: 'पवित्र पाठ लोड होत आहे…',
    loadError: 'पाठ लोड करता आला नाही. कृपया कनेक्शन तपासून पुन्हा प्रयत्न करा.',
    setupNeeded: 'सर्व ग्रंथ लोड करण्यासाठी .env.local मध्ये Supabase की जोडा आणि npm run seed:supabase चालवा.',
    retry: 'पुन्हा प्रयत्न करा',
    tapHint: 'अर्थ पाहण्यासाठी कोणत्याही श्लोक किंवा पदावर टॅप करा.',
    emptySearch: 'ग्रंथ सापडला नाही. दुसरा शब्द शोधा.',
    savedTitle: 'तुमचे जतन केलेले ग्रंथ',
    savedNone: 'तुम्ही अद्याप कोणताही ग्रंथ बुकमार्क केलेला नाही.',
    meaningLabel: 'अर्थ दाखवा',
    meaningModes: { none: 'मूळ पाठ', hi: 'हिंदी अर्थ', en: 'EN', both: 'दोन्ही' },
    verses: 'पदे',
    backToKands: 'सर्व सात कांड'
  }
};

const readStore = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const persist = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export default function App() {
  const [language, setLanguageState] = useState(() => readStore('manasamrit-language', null));
  const [theme, setThemeState] = useState(() => readStore('manasamrit-theme', 'light'));
  const [fontSize, setFontSizeState] = useState(() => readStore('manasamrit-font-size', 20));
  const [lineHeight, setLineHeightState] = useState(() => readStore('manasamrit-line-height', 1.8));
  const [meaningMode, setMeaningModeState] = useState(() => readStore('manasamrit-meaning-mode', 'none'));
  const [expandedVerses, setExpandedVerses] = useState({});
  const [bookmarks, setBookmarks] = useState(() => readStore('manasamrit-bookmarks', []));
  const [history, setHistory] = useState(() => readStore('manasamrit-history', []));
  const [page, setPage] = useState('home');
  const [selected, setSelected] = useState(null);
  const [selectedKand, setSelectedKand] = useState(null);
  const [query, setQuery] = useState('');

  const [activeScripture, setActiveScripture] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches
  );
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    if (!sessionStorage.getItem('manasamrit-visited')) {
      sessionStorage.setItem('manasamrit-visited', '1');
      trackAppEvent('visit');
    }
    const onBeforeInstall = e => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      trackAppEvent('install');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
  }

  const lang = language || 'en';
  const t = copy[lang];
  const setLanguage = v => { setLanguageState(v); persist('manasamrit-language', v); };
  const setTheme = v => { setThemeState(v); persist('manasamrit-theme', v); };
  const setFontSize = v => { setFontSizeState(v); persist('manasamrit-font-size', v); };
  const setLineHeight = v => { setLineHeightState(v); persist('manasamrit-line-height', v); };
  const setMeaningMode = v => {
    setMeaningModeState(v);
    persist('manasamrit-meaning-mode', v);
    setExpandedVerses({});
  };

  const activeSlug = selected
    ? selected.id === 'ramcharitmanas'
      ? selectedKand?.slug || null
      : selected.id
    : null;

  useEffect(() => {
    let cancelled = false;
    if (!activeSlug) {
      setActiveScripture(null);
      setLoading(false);
      setLoadError(null);
      return;
    }

    if (!isSupabaseConfigured) {
      setActiveScripture(null);
      setLoading(false);
      setLoadError('SETUP_NEEDED');
      return;
    }

    setLoading(true);
    setLoadError(null);
    fetchScriptureBySlug(activeSlug)
      .then(data => {
        if (!cancelled) {
          setActiveScripture(data);
          setLoading(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.error('Failed to load scripture:', err);
          setActiveScripture(null);
          setLoading(false);
          setLoadError(err?.message === 'SUPABASE_NOT_CONFIGURED' ? 'SETUP_NEEDED' : 'FETCH_ERROR');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeSlug, reloadNonce]);

  const titleOf = item => item.titles[lang];
  const filtered = useMemo(
    () =>
      library.filter(x =>
        Object.values(x.titles)
          .concat(Object.values(x.subtitles))
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [query]
  );
  const savedItems = library.filter(x => bookmarks.includes(x.id));

  function openItem(item) {
    setSelected(item);
    setSelectedKand(null);
    setExpandedVerses({});
    const next = [item.id, ...history.filter(x => x !== item.id)].slice(0, 12);
    setHistory(next);
    persist('manasamrit-history', next);
    setPage('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openKand(kand) {
    setSelectedKand(kand);
    setExpandedVerses({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleVerse(key) {
    setExpandedVerses(prev => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleBookmark() {
    if (!selected) return;
    const next = bookmarks.includes(selected.id)
      ? bookmarks.filter(x => x !== selected.id)
      : [...bookmarks, selected.id];
    setBookmarks(next);
    persist('manasamrit-bookmarks', next);
  }

  function share() {
    const title = selectedKand
      ? `${selectedKand.titles[lang]} — manasAmrit`
      : selected
        ? `${titleOf(selected)} — manasAmrit`
        : 'manasAmrit';
    if (navigator.share) navigator.share({ title, text: title }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(title);
  }

  const hasMeanings = Boolean(
    activeScripture?.sections?.some(sec => sec.verses.some(v => v.meaningHi || v.meaningEn))
  );

  if (!language) {
    return (
      <div className="app onboarding">
        <section className="language-card">
          <img className="onboard-logo" src="/manasamrit-logo.webp" alt="मानस अमृत — Ram Darbar logo" />
          <span className="eyebrow">MANASAMRIT</span>
          <h1>{copy.en.choose}</h1>
          <p>{copy.en.chooseDesc}</p>
          <div className="language-options">
            {[['hi', 'हिन्दी'], ['mr', 'मराठी'], ['en', 'English']].map(([code, label]) => (
              <button key={code} onClick={() => setLanguage(code)}>
                <span>{label}</span>
                <ChevronRight size={19} />
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={`app ${theme}`}>
      <header className="topbar">
        <button className="brand" onClick={() => { setPage('home'); setSelectedKand(null); }} aria-label="manasAmrit home">
          <img src="/manasamrit-logo.webp" alt="" className="brandlogo" />
          <span>
            <strong>manasAmrit</strong>
            <small>{t.tagline}</small>
          </span>
        </button>
        <button className="iconbtn" onClick={() => setPage('settings')} aria-label={t.settings}>
          <Settings size={21} />
        </button>
      </header>

      <main>
        {page === 'home' && (
          <>
            <section className="welcome">
              <span className="eyebrow">{t.eyebrow}</span>
              <h1>{t.heading}</h1>
              <p>{t.welcome}</p>
            </section>
            {!isInstalled && installPrompt && (
              <button className="install-banner" onClick={handleInstall}>
                <Download size={18} />
                <span>Install manasAmrit App</span>
              </button>
            )}
            {!isInstalled && !installPrompt && isIos && (
              <p className="taphint">To install on iPhone: tap Share → Add to Home Screen.</p>
            )}
            <div className="search">
              <Search size={18} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} />
            </div>
            <div className="sectionhead">
              <div>
                <span className="eyebrow">{t.library}</span>
                <h2>{t.explore}</h2>
              </div>
              <span className="count">{filtered.length} {t.texts}</span>
            </div>
            <div className="library">
              {filtered.map(item => (
                <button className="book" key={item.id} onClick={() => openItem(item)}>
                  <div className="bookicon"><BookOpen size={22} /></div>
                  <div className="bookcopy">
                    <strong>{titleOf(item)}</strong>
                    <span>{item.subtitles[lang]}</span>
                  </div>
                  <ChevronRight size={19} />
                </button>
              ))}
              {!filtered.length && <p className="empty">{t.emptySearch}</p>}
            </div>
            <section className="quick">
              <div><Bookmark size={18} /><strong>{t.saved}</strong></div>
              <p>{savedItems.length ? savedItems.map(titleOf).join(' • ') : t.savedEmpty}</p>
            </section>
          </>
        )}

        {page === 'saved' && (
          <>
            <section className="readerhead">
              <span className="eyebrow">{t.bookmarks}</span>
              <h1>{t.savedTitle}</h1>
            </section>
            <div className="library">
              {savedItems.length ? (
                savedItems.map(item => (
                  <button className="book" key={item.id} onClick={() => openItem(item)}>
                    <div className="bookicon"><BookMarked size={22} /></div>
                    <div className="bookcopy">
                      <strong>{titleOf(item)}</strong>
                      <span>{item.subtitles[lang]}</span>
                    </div>
                    <ChevronRight size={19} />
                  </button>
                ))
              ) : (
                <p className="empty">{t.savedNone}</p>
              )}
            </div>
          </>
        )}

        {page === 'reader' && selected && (
          <>
            <button
              className="back"
              onClick={() => (selectedKand ? setSelectedKand(null) : setPage('home'))}
            >
              <ArrowLeft size={18} />
              {selectedKand ? t.backToKands : t.back}
            </button>

            <section className="readerhead">
              <span className="eyebrow">{t.category[selected.category]}</span>
              <h1>{selectedKand ? selectedKand.titles[lang] : titleOf(selected)}</h1>
              <p>
                {activeScripture && activeScripture.totalVerses > 0
                  ? `${activeScripture.totalVerses.toLocaleString()} ${t.verses}`
                  : selectedKand
                    ? selectedKand.titles.en
                    : selected.subtitles[lang]}
              </p>
            </section>

            {selected.id === 'ramcharitmanas' && !selectedKand && (
              <>
                <div className="kandlist">
                  {kandMeta.map((kand, i) => (
                    <button
                      className="kandbtn"
                      key={kand.slug}
                      onClick={() => openKand(kand)}
                    >
                      <span className="kandnum">{String(i + 1).padStart(2, '0')}</span>
                      <div className="kandinfo">
                        <strong>{kand.titles[lang]}</strong>
                        <small>{kand.titles.hi}</small>
                      </div>
                      <ChevronRight size={17} />
                    </button>
                  ))}
                </div>
                <p className="taphint">{t.kandPrompt}</p>
              </>
            )}

            {activeSlug && loading && (
              <div className="reader-status" role="status">
                <Loader2 size={24} className="spin" />
                <p>{t.loading}</p>
              </div>
            )}

            {activeSlug && !loading && loadError && (
              <div className="reader-status">
                <p>{loadError === 'SETUP_NEEDED' ? t.setupNeeded : t.loadError}</p>
                {loadError === 'FETCH_ERROR' && (
                  <button className="retry-btn" onClick={() => setReloadNonce(n => n + 1)}>
                    {t.retry}
                  </button>
                )}
              </div>
            )}

            {activeSlug && !loading && !loadError && activeScripture && (
              <>
                {hasMeanings && (
                  <>
                    <div className="meaningbar" role="group" aria-label={t.meaningLabel}>
                      {['none', 'hi', 'en', 'both'].map(mode => (
                        <button
                          key={mode}
                          className={meaningMode === mode ? 'chosen' : ''}
                          onClick={() => setMeaningMode(mode)}
                        >
                          {t.meaningModes[mode]}
                        </button>
                      ))}
                    </div>
                    {meaningMode === 'none' && <p className="taphint">{t.tapHint}</p>}
                  </>
                )}

                {activeScripture.sections.length > 1 && (
                  <nav className="sectionjump" aria-label="Sections">
                    {activeScripture.sections.map((sec, idx) => (
                      <a key={idx} href={`#sec-${idx}`} className="jumpchip">
                        {sec.title || `${idx + 1}`}
                      </a>
                    ))}
                  </nav>
                )}

                {activeScripture.sections.length > 0 ? (
                  <article className="readertext scripturebody" style={{ fontSize, lineHeight }}>
                    {activeScripture.sections.map((sec, sIdx) => (
                      <section className="scripture-section" id={`sec-${sIdx}`} key={sIdx}>
                        {sec.title && <h2 className="section-title">{sec.title}</h2>}
                        {sec.verses.map((verse, vIdx) => {
                          const key = `${activeScripture.id}:${sIdx}:${vIdx}`;
                          const hasVerseMeaning = Boolean(verse.meaningHi || verse.meaningEn);
                          const isTapped = Boolean(expandedVerses[key]);
                          const showHi =
                            (meaningMode === 'hi' || meaningMode === 'both')
                              ? !isTapped
                              : meaningMode === 'none' && isTapped;
                          const showEn =
                            (meaningMode === 'en' || meaningMode === 'both')
                              ? !isTapped
                              : meaningMode === 'none' && isTapped;
                          const isOpen = (showHi && verse.meaningHi) || (showEn && verse.meaningEn);

                          return (
                            <div
                              className={`verse-block${hasVerseMeaning ? ' tappable' : ''}${isOpen ? ' open' : ''}`}
                              key={vIdx}
                              onClick={hasVerseMeaning ? () => toggleVerse(key) : undefined}
                              role={hasVerseMeaning ? 'button' : undefined}
                              tabIndex={hasVerseMeaning ? 0 : undefined}
                              aria-expanded={hasVerseMeaning ? Boolean(isOpen) : undefined}
                              onKeyDown={
                                hasVerseMeaning
                                  ? e => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        toggleVerse(key);
                                      }
                                    }
                                  : undefined
                              }
                            >
                              {verse.label && <span className="verse-label">{verse.label}</span>}
                              <div className="verse-row">
                                <p className="verse-text">{verse.text}</p>
                                {hasVerseMeaning && (
                                  <ChevronDown
                                    size={17}
                                    className={`verse-chevron${isOpen ? ' rotated' : ''}`}
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              {showHi && verse.meaningHi && (
                                <p className="verse-meaning hi">{verse.meaningHi}</p>
                              )}
                              {showEn && verse.meaningEn && (
                                <p className="verse-meaning en">{verse.meaningEn}</p>
                              )}
                            </div>
                          );
                        })}
                      </section>
                    ))}
                  </article>
                ) : (
                  <article className="readertext" style={{ fontSize, lineHeight }}>
                    <p className="placeholder">{t.comingSoon}</p>
                  </article>
                )}
              </>
            )}

            <div className="readeractions">
              <button onClick={toggleBookmark}>
                <Bookmark size={17} />
                {bookmarks.includes(selected.id) ? t.savedButton : t.bookmark}
              </button>
              <button onClick={share}>
                <Share2 size={17} />
                {t.share}
              </button>
            </div>
          </>
        )}

        {page === 'settings' && (
          <>
            <button className="back" onClick={() => setPage('home')}>
              <ArrowLeft size={18} />
              {t.back}
            </button>
            <section className="readerhead">
              <span className="eyebrow">{t.preferences}</span>
              <h1>{t.settingsTitle}</h1>
              <p>{t.settingsDesc}</p>
            </section>
            <section className="settinggroup">
              <h3>{t.appearance}</h3>
              <div className="choices">
                {['light', 'sepia', 'dark'].map(v => (
                  <button className={theme === v ? 'chosen' : ''} onClick={() => setTheme(v)} key={v}>
                    {t[v]}
                  </button>
                ))}
              </div>
            </section>
            <section className="settinggroup">
              <h3><Type size={17} />{t.textSize}<b>{fontSize}px</b></h3>
              <input
                aria-label={t.textSize}
                type="range"
                min="16"
                max="30"
                value={fontSize}
                onChange={e => setFontSize(+e.target.value)}
              />
              <h3>{t.lineSpacing}<b>{lineHeight.toFixed(1)}</b></h3>
              <input
                aria-label={t.lineSpacing}
                type="range"
                min="1.4"
                max="2.4"
                step=".1"
                value={lineHeight}
                onChange={e => setLineHeight(+e.target.value)}
              />
            </section>
            <section className="settinggroup">
              <h3><Languages size={17} />{t.language}</h3>
              <div className="choices">
                {[['hi', 'हिन्दी'], ['mr', 'मराठी'], ['en', 'English']].map(([code, label]) => (
                  <button className={language === code ? 'chosen' : ''} onClick={() => setLanguage(code)} key={code}>
                    {label}
                  </button>
                ))}
              </div>
            </section>
            <section className="settinggroup">
              <h3>{t.history}</h3>
              {history.length ? (
                history.map(id => {
                  const item = library.find(x => x.id === id);
                  return item ? (
                    <button className="history" key={id} onClick={() => openItem(item)}>
                      {titleOf(item)}
                      <ChevronRight size={16} />
                    </button>
                  ) : null;
                })
              ) : (
                <p>{t.noHistory}</p>
              )}
            </section>
          </>
        )}
      </main>

      <nav className="bottomnav">
        <button onClick={() => { setPage('home'); setSelectedKand(null); }} className={page === 'home' ? 'active' : ''}>
          <Home size={19} />
          <span>{t.home}</span>
        </button>
        <button onClick={() => setPage('saved')} className={page === 'saved' ? 'active' : ''}>
          <Bookmark size={19} />
          <span>{t.bookmarks}</span>
        </button>
        <button onClick={() => setPage('settings')} className={page === 'settings' ? 'active' : ''}>
          <Settings size={19} />
          <span>{t.settings}</span>
        </button>
      </nav>
    </div>
  );
}