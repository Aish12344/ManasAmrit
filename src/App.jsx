import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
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
  Download,
  MessageSquare,
  Bell,
  Mail
} from 'lucide-react';
import { library, kandMeta } from './data';
import { fetchScriptureBySlug, isSupabaseConfigured, trackAppEvent, submitSuggestion } from './lib/supabase';

const FEEDBACK_EMAIL = 'horizonedge09@gmail.com';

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
    continueReading: 'Continue reading',
    resume: 'Resume',
    lastReadTag: 'Last read',
    markLastRead: 'Mark as last read',
    jumpLastRead: 'Jump to last read',
    home: 'Home',
    bookmarks: 'Saved',
    feedback: 'Feedback',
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
    reminderTitle: 'Daily reading reminder',
    reminderDesc: 'Gentle daily notification at your chosen time.',
    reminderOn: 'Enabled',
    reminderOff: 'Off',
    reminderTime: 'Reminder time',
    reminderBanner: 'Time for your daily sacred reading.',
    reminderUnsupported: 'Notifications are blocked or not supported in this browser.',
    feedbackEyebrow: 'SUGGESTIONS & CONTACT',
    feedbackTitle: 'Feedback & Contact',
    feedbackDesc: 'Report a mistake in any verse or send an upgrade idea.',
    categoryLabel: 'Category',
    catMistake: 'Report Mistake',
    catUpgrade: 'Upgrade Idea',
    scriptureLabel: 'Select Scripture (optional)',
    generalOption: 'General / App-wide',
    messageLabel: 'Your message',
    messagePlaceholder: 'Describe the mistake or suggestion...',
    emailLabel: 'Your Email (optional)',
    emailPlaceholder: 'you@example.com',
    sendFeedback: 'Send Feedback',
    sending: 'Sending…',
    feedbackSent: 'Thank you! Your feedback has been saved and sent.',
    feedbackEmpty: 'Please write your message before sending.',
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
    tapHint: 'Tap any verse for meaning, or tap the bookmark icon to mark your last read.',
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
    continueReading: 'जहाँ छोड़ा था वहाँ से पढ़ें',
    resume: 'जारी रखें',
    lastReadTag: 'यहीं तक पढ़ा',
    markLastRead: 'अंतिम पठित चिह्नित करें',
    jumpLastRead: 'अंतिम पठित पर जाएँ',
    home: 'होम',
    bookmarks: 'सहेजे गए',
    feedback: 'सुझाव',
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
    reminderTitle: 'दैनिक पाठ अनुस्मारक',
    reminderDesc: 'आपके चुने हुए समय पर दैनिक पाठ की याद दिलाता है।',
    reminderOn: 'चालू',
    reminderOff: 'बंद',
    reminderTime: 'समय चुनें',
    reminderBanner: 'आज के पवित्र पाठ का समय हो गया है।',
    reminderUnsupported: 'इस ब्राउज़र में नोटिफिकेशन बंद हैं।',
    feedbackEyebrow: 'सुझाव एवं संपर्क',
    feedbackTitle: 'सुझाव और संपर्क',
    feedbackDesc: 'किसी चौपाई/दोहे की त्रुटि बताएँ या नया सुधार सुझाएँ।',
    categoryLabel: 'श्रेणी',
    catMistake: 'त्रुटि सुधार',
    catUpgrade: 'नया सुझाव',
    scriptureLabel: 'ग्रंथ चुनें (वैकल्पिक)',
    generalOption: 'सामान्य / पूरा ऐप',
    messageLabel: 'आपका संदेश',
    messagePlaceholder: 'त्रुटि या सुझाव यहाँ लिखें...',
    emailLabel: 'आपका ईमेल (वैकल्पिक)',
    emailPlaceholder: 'you@example.com',
    sendFeedback: 'सुझाव भेजें',
    sending: 'भेजा जा रहा है…',
    feedbackSent: 'धन्यवाद! आपका सुझाव सहेजा और भेज दिया गया है।',
    feedbackEmpty: 'कृपया भेजने से पहले अपना संदेश लिखें।',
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
    tapHint: 'अर्थ के लिए पद पर टैप करें, या पठन स्थान सहेजने के लिए बुकमार्क चिह्न दबाएँ।',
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
    continueReading: 'पुढील वाचन सुरू करा',
    resume: 'सुरू करा',
    lastReadTag: 'येथपर्यंत वाचले',
    markLastRead: 'शेवटचे वाचलेले चिन्हांकित करा',
    jumpLastRead: 'शेवटच्या वाचनावर जा',
    home: 'मुख्यपृष्ठ',
    bookmarks: 'जतन केलेले',
    feedback: 'सूचना',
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
    reminderTitle: 'दैनंदिन वाचन स्मरणपत्र',
    reminderDesc: 'तुमच्या निवडलेल्या वेळी रोज वाचनाची आठवण करून देते.',
    reminderOn: 'चालू',
    reminderOff: 'बंद',
    reminderTime: 'वेळ निवडा',
    reminderBanner: 'आजच्या पवित्र वाचनाची वेळ झाली आहे.',
    reminderUnsupported: 'या ब्राउझरमध्ये सूचना बंद आहेत.',
    feedbackEyebrow: 'त्रुटी व संपर्क',
    feedbackTitle: 'अभिप्राय आणि संपर्क',
    feedbackDesc: 'एखाद्या पदातील चूक कळवा किंवा नवीन सुधारणा सुचवा.',
    categoryLabel: 'प्रकार',
    catMistake: 'चूक कळवा',
    catUpgrade: 'सुधारणा सुचवा',
    scriptureLabel: 'ग्रंथ निवडा (ऐच्छिक)',
    generalOption: 'सर्वसाधारण / संपूर्ण अ‍ॅप',
    messageLabel: 'तुमचा संदेश',
    messagePlaceholder: 'चूक किंवा सूचना येथे लिहा...',
    emailLabel: 'तुमचा ईमेल (ऐच्छिक)',
    emailPlaceholder: 'you@example.com',
    sendFeedback: 'सूचना पाठवा',
    sending: 'पाठवत आहे…',
    feedbackSent: 'धन्यवाद! तुमची सूचना जतन झाली आणि पाठवली गेली आहे.',
    feedbackEmpty: 'कृपया पाठवण्यापूर्वी तुमचा संदेश लिहा.',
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
    tapHint: 'अर्थासाठी पदावर टॅप करा, किंवा वाचन खूण जतन करण्यासाठी बुकमार्क चिन्ह दाबा.',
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

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function fireNotification(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg?.showNotification) {
      await reg.showNotification(title, {
        body,
        icon: '/manasamrit-logo.webp',
        badge: '/manasamrit-logo.webp',
        tag: 'manasamrit-daily-reminder'
      });
      return;
    }
  } catch {}
  try {
    new Notification(title, { body, icon: '/manasamrit-logo.webp' });
  } catch {}
}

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

  // Last-read highlight & resume state
  const [lastReadMap, setLastReadMap] = useState(() => readStore('manasamrit-last-read-map', {}));
  const [lastReadGlobal, setLastReadGlobal] = useState(() => readStore('manasamrit-last-read', null));
  const [pendingScrollTarget, setPendingScrollTarget] = useState(null);

  const [activeScripture, setActiveScripture] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches
  );
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  const [reminderEnabled, setReminderEnabledState] = useState(() => readStore('manasamrit-reminder-on', false));
  const [reminderTime, setReminderTimeState] = useState(() => readStore('manasamrit-reminder-time', '07:00'));
  const [reminderBanner, setReminderBanner] = useState(false);
  const [reminderNotice, setReminderNotice] = useState('');

  const [fbCategory, setFbCategory] = useState('mistake');
  const [fbScripture, setFbScripture] = useState('general');
  const [fbMessage, setFbMessage] = useState('');
  const [fbEmail, setFbEmail] = useState('');
  const [fbStatus, setFbStatus] = useState('');
  const [fbSending, setFbSending] = useState(false);

  const lang = language || 'en';
  const t = copy[lang];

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

  useEffect(() => {
    if (!reminderEnabled) {
      setReminderBanner(false);
      return;
    }
    const checkReminder = () => {
      const [hh, mm] = String(reminderTime || '07:00').split(':').map(Number);
      const now = new Date();
      const pastTarget =
        now.getHours() > hh || (now.getHours() === hh && now.getMinutes() >= mm);
      const today = todayKey();
      const lastNotified = readStore('manasamrit-last-notified', '');
      if (pastTarget && lastNotified !== today) {
        persist('manasamrit-last-notified', today);
        setReminderBanner(true);
        fireNotification('manasAmrit', t.reminderBanner);
      }
    };
    checkReminder();
    const id = setInterval(checkReminder, 30000);
    return () => clearInterval(id);
  }, [reminderEnabled, reminderTime, t.reminderBanner]);

  async function toggleReminder(nextOn) {
    setReminderNotice('');
    if (!nextOn) {
      setReminderEnabledState(false);
      persist('manasamrit-reminder-on', false);
      return;
    }
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        setReminderNotice(t.reminderUnsupported);
      } else {
        fireNotification('manasAmrit', t.reminderDesc);
      }
    }
    setReminderEnabledState(true);
    persist('manasamrit-reminder-on', true);
  }

  function updateReminderTime(val) {
    setReminderTimeState(val);
    persist('manasamrit-reminder-time', val);
  }

  async function handleInstall() {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
  }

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
    await submitSuggestion({
      category: fbCategory,
      scripture: fbScripture,
      message: msg,
      userContact: fbEmail.trim()
    });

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

  // Smoothly scroll to the marked last-read verse once loaded
  useEffect(() => {
    if (!pendingScrollTarget || !activeScripture || loading) return;
    const elId = `verse-${pendingScrollTarget.sIdx}-${pendingScrollTarget.vIdx}`;
    const timer = setTimeout(() => {
      const el = document.getElementById(elId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setPendingScrollTarget(null);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [pendingScrollTarget, activeScripture, loading]);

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
    setReminderBanner(false);
    setPendingScrollTarget(null);
    const next = [item.id, ...history.filter(x => x !== item.id)].slice(0, 12);
    setHistory(next);
    persist('manasamrit-history', next);
    setPage('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openKand(kand) {
    setSelectedKand(kand);
    setExpandedVerses({});
    setPendingScrollTarget(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function markLastRead(sIdx, vIdx, verse) {
    if (!activeSlug || !selected) return;
    const isSame =
      lastReadMap[activeSlug]?.sIdx === sIdx && lastReadMap[activeSlug]?.vIdx === vIdx;

    if (isSame) {
      const nextMap = { ...lastReadMap };
      delete nextMap[activeSlug];
      setLastReadMap(nextMap);
      persist('manasamrit-last-read-map', nextMap);
      if (lastReadGlobal?.slug === activeSlug) {
        setLastReadGlobal(null);
        persist('manasamrit-last-read', null);
      }
      return;
    }

    const preview = String(verse.text || '').split('\n')[0].slice(0, 64);
    const entry = {
      scriptureId: selected.id,
      kandSlug: selectedKand?.slug || null,
      slug: activeSlug,
      sIdx,
      vIdx,
      label: verse.label || '',
      preview,
      updatedAt: Date.now()
    };

    const nextMap = { ...lastReadMap, [activeSlug]: entry };
    setLastReadMap(nextMap);
    persist('manasamrit-last-read-map', nextMap);
    setLastReadGlobal(entry);
    persist('manasamrit-last-read', entry);
  }

  function resumeLastRead() {
    if (!lastReadGlobal) return;
    const item = library.find(x => x.id === lastReadGlobal.scriptureId);
    if (!item) return;
    const kand = lastReadGlobal.kandSlug
      ? kandMeta.find(k => k.slug === lastReadGlobal.kandSlug) || null
      : null;
    setSelected(item);
    setSelectedKand(kand);
    setExpandedVerses({});
    setPendingScrollTarget({ sIdx: lastReadGlobal.sIdx, vIdx: lastReadGlobal.vIdx });
    setPage('reader');
  }

  function jumpToMarkedInCurrent() {
    const saved = activeSlug ? lastReadMap[activeSlug] : null;
    if (!saved) return;
    const el = document.getElementById(`verse-${saved.sIdx}-${saved.vIdx}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

  const lastReadTitle = useMemo(() => {
    if (!lastReadGlobal) return '';
    if (lastReadGlobal.kandSlug) {
      const k = kandMeta.find(x => x.slug === lastReadGlobal.kandSlug);
      if (k) return k.titles[lang];
    }
    const item = library.find(x => x.id === lastReadGlobal.scriptureId);
    return item ? item.titles[lang] : '';
  }, [lastReadGlobal, lang]);

  const currentSavedMark = activeSlug ? lastReadMap[activeSlug] : null;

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
            {reminderBanner && (
              <div className="reminder-banner" onClick={() => setReminderBanner(false)}>
                <Bell size={17} />
                <span>{t.reminderBanner}</span>
              </div>
            )}
            {lastReadGlobal && lastReadTitle && (
              <div className="continue-card">
                <div className="continue-copy">
                  <span className="continue-eyebrow">
                    <BookmarkCheck size={14} />
                    {t.continueReading}
                  </span>
                  <strong>
                    {lastReadTitle}
                    {lastReadGlobal.label ? ` • ${lastReadGlobal.label}` : ''}
                  </strong>
                  <p>{lastReadGlobal.preview}</p>
                </div>
                <button className="continue-pill" onClick={resumeLastRead}>
                  <span>{t.resume}</span>
                  <ChevronRight size={16} />
                </button>
              </div>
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
            {!isInstalled && installPrompt && (
              <div className="install-card">
                <img src="/manasamrit-logo.webp" alt="" className="install-icon" />
                <div className="install-copy">
                  <strong>Install manasAmrit</strong>
                  <span>Read offline anytime</span>
                </div>
                <button className="install-pill" onClick={handleInstall}>
                  <Download size={15} />
                  <span>Install</span>
                </button>
              </div>
            )}
            {!isInstalled && !installPrompt && isIos && (
              <p className="taphint">To install on iPhone: tap Share → Add to Home Screen.</p>
            )}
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

        {page === 'feedback' && (
          <>
            <section className="readerhead">
              <span className="eyebrow">{t.feedbackEyebrow}</span>
              <h1>{t.feedbackTitle}</h1>
              <p>{t.feedbackDesc}</p>
            </section>
            <form className="feedback-form" onSubmit={handleSendFeedback}>
              <label className="fb-label">{t.categoryLabel}</label>
              <div className="fb-pills">
                <button
                  type="button"
                  className={fbCategory === 'mistake' ? 'chosen' : ''}
                  onClick={() => setFbCategory('mistake')}
                >
                  {t.catMistake}
                </button>
                <button
                  type="button"
                  className={fbCategory === 'upgrade' ? 'chosen' : ''}
                  onClick={() => setFbCategory('upgrade')}
                >
                  {t.catUpgrade}
                </button>
              </div>

              <label className="fb-label" htmlFor="fb-scripture">{t.scriptureLabel}</label>
              <select
                id="fb-scripture"
                className="fb-input"
                value={fbScripture}
                onChange={e => setFbScripture(e.target.value)}
              >
                <option value="general">{t.generalOption}</option>
                {library.map(item => (
                  <option key={item.id} value={item.titles.en}>
                    {titleOf(item)}
                  </option>
                ))}
                {kandMeta.map(k => (
                  <option key={k.slug} value={k.titles.en}>
                    {k.titles[lang]}
                  </option>
                ))}
              </select>

              <label className="fb-label" htmlFor="fb-message">{t.messageLabel}</label>
              <textarea
                id="fb-message"
                className="fb-input fb-textarea"
                rows={4}
                value={fbMessage}
                onChange={e => setFbMessage(e.target.value)}
                placeholder={t.messagePlaceholder}
              />

              <label className="fb-label" htmlFor="fb-email">{t.emailLabel}</label>
              <input
                id="fb-email"
                type="email"
                className="fb-input"
                value={fbEmail}
                onChange={e => setFbEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
              />

              <button type="submit" className="fb-submit" disabled={fbSending}>
                <Mail size={18} />
                <span>{fbSending ? t.sending : t.sendFeedback}</span>
              </button>

              {fbStatus && <p className="fb-status">{fbStatus}</p>}
            </form>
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
                {currentSavedMark && (
                  <button className="jump-last-btn" onClick={jumpToMarkedInCurrent}>
                    <BookmarkCheck size={16} />
                    <span>{t.jumpLastRead}</span>
                  </button>
                )}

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
                  </>
                )}

                <p className="taphint">{t.tapHint}</p>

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
                          const isLastRead =
                            currentSavedMark?.sIdx === sIdx && currentSavedMark?.vIdx === vIdx;

                          return (
                            <div
                              id={`verse-${sIdx}-${vIdx}`}
                              className={`verse-block${hasVerseMeaning ? ' tappable' : ''}${isOpen ? ' open' : ''}${isLastRead ? ' last-read' : ''}`}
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
                              <div className="verse-top-badges">
                                {verse.label && <span className="verse-label">{verse.label}</span>}
                                {isLastRead && (
                                  <span className="last-read-badge">{t.lastReadTag}</span>
                                )}
                              </div>
                              <div className="verse-row">
                                <p className="verse-text">{verse.text}</p>
                                <div className="verse-actions-right">
                                  <button
                                    type="button"
                                    className={`verse-mark-btn${isLastRead ? ' active' : ''}`}
                                    aria-label={t.markLastRead}
                                    title={t.markLastRead}
                                    onClick={e => {
                                      e.stopPropagation();
                                      markLastRead(sIdx, vIdx, verse);
                                    }}
                                  >
                                    <BookmarkCheck size={16} />
                                  </button>
                                  {hasVerseMeaning && (
                                    <ChevronDown
                                      size={17}
                                      className={`verse-chevron${isOpen ? ' rotated' : ''}`}
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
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
              <h3><Bell size={17} />{t.reminderTitle}</h3>
              <p className="taphint">{t.reminderDesc}</p>
              <div className="choices">
                <button className={reminderEnabled ? 'chosen' : ''} onClick={() => toggleReminder(true)}>
                  {t.reminderOn}
                </button>
                <button className={!reminderEnabled ? 'chosen' : ''} onClick={() => toggleReminder(false)}>
                  {t.reminderOff}
                </button>
              </div>
              {reminderEnabled && (
                <div className="reminder-time-row">
                  <label htmlFor="rem-time">{t.reminderTime}</label>
                  <input
                    id="rem-time"
                    type="time"
                    value={reminderTime}
                    onChange={e => updateReminderTime(e.target.value)}
                  />
                </div>
              )}
              {reminderNotice && <p className="taphint">{reminderNotice}</p>}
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
        <button onClick={() => setPage('feedback')} className={page === 'feedback' ? 'active' : ''}>
          <MessageSquare size={19} />
          <span>{t.feedback}</span>
        </button>
        <button onClick={() => setPage('settings')} className={page === 'settings' ? 'active' : ''}>
          <Settings size={19} />
          <span>{t.settings}</span>
        </button>
      </nav>
    </div>
  );
}