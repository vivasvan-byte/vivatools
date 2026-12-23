import Brand from './Brand';
import { ToolkitProvider, VisitBar, QuickAccess, useToolkit } from './toolkit';
import ToolCard from './ToolCard';
import MyToolkit from './MyToolkit';
import { OfflineStatus } from './OfflineStatus';
import { HeroDocumentGraphic } from './ToolIcons';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Routes, Route, useLocation } from 'react-router-dom';
import { Moon, Sun, ShieldCheck, Search, Languages, Sparkles, Lock, Zap, WifiOff } from 'lucide-react';
import { Locale, readPreference, savePreference, useText, type Language } from './locale';
import { essentialTools, additionalTools, nepaliTools, tools, toolName, type ToolRecord } from './registry';

const Detail = lazy(() => import('./Detail'));

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    readPreference('viva-language', 'en') === 'ne' ? 'ne' : 'en'
  );
  const [theme, setTheme] = useState(() =>
    readPreference('viva-theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  );
  const location = useLocation();
  const path = location.pathname;
  const isNepaliNav = path === '/' && location.hash === '#nepali-tools';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    savePreference('viva-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    savePreference('viva-language', language);
  }, [language]);

  useEffect(() => {
    if (location.hash === '#nepali-tools') {
      document.getElementById('nepali-tools')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [path, location.hash]);

  const t = (en: string, ne: string) => (language === 'ne' ? ne : en);

  return (
    <Locale.Provider value={language}>
      <ToolkitProvider>
        <a className="skip" href="#main">{t('Skip to content', 'मुख्य सामग्रीमा जानुहोस्')}</a>
        <header className="v2-header">
          <div className="nav wrap">
            <Link className="brand" to="/">
              <Brand />
              <span className="beta v2-badge">v2.0</span>
            </Link>
            <nav aria-label={t('Main navigation', 'मुख्य नेभिगेसन')}>
              <NavLink to="/" end className={path === '/' && !isNepaliNav ? 'active' : ''}>{t('Tools', 'उपकरण')}</NavLink>
              <Link to="/#nepali-tools" className={isNepaliNav ? 'active' : ''}>{t('Nepali', 'नेपाली')}</Link>
              <NavLink to="/my-toolkit">{t('My Toolkit', 'मेरो उपकरण')}</NavLink>
              <NavLink to="/about">{t('About', 'हाम्रो बारेमा')}</NavLink>
              <NavLink to="/privacy">{t('Privacy', 'गोपनीयता')}</NavLink>
            </nav>
            <div className="preferences">
              <button
                onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')}
                aria-label={t('Switch to Nepali', 'अङ्ग्रेजीमा बदल्नुहोस्')}
              >
                <Languages size={17} />
                {language === 'en' ? 'नेपाली' : 'English'}
              </button>
              <button
                aria-label={t('Toggle theme', 'थिम बदल्नुहोस्')}
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </header>

        <main id="main" tabIndex={-1}>
          <VisitBar />
          <Suspense fallback={<p className="wrap loading-msg">{t('Loading…', 'लोड हुँदैछ…')}</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/tools/:id" element={<Detail />} />
              <Route path="/my-toolkit" element={<MyToolkit />} />
              <Route path="/about" element={<Detail kind="about" />} />
              <Route path="/privacy" element={<Detail kind="privacy" />} />
              <Route path="*" element={<Detail kind="missing" />} />
            </Routes>
          </Suspense>
        </main>

        <OfflineStatus />

        <footer className="v2-footer">
          <div className="wrap footer-inner">
            <div>
              <Link className="brand" to="/"><Brand /></Link>
              <p>{t('Fast, private document & Nepali utilities. 100% browser-local.', 'छिटो, गोपनीय कागजात र नेपाली उपकरण। १००% ब्राउजरमै प्रशोधन।')}</p>
            </div>
            <div className="footer-links">
              <Link to="/privacy">{t('Privacy', 'गोपनीयता')}</Link>
              <Link to="/about">{t('About', 'हाम्रो बारेमा')}</Link>
              <p>{t('Developed by Vivasvan Byte · VivaTools 2.0', 'Vivasvan Byte द्वारा विकसित · VivaTools 2.0')}</p>
            </div>
          </div>
        </footer>
      </ToolkitProvider>
    </Locale.Provider>
  );
}

function Home() {
  const t = useText();
  const { favorites } = useToolkit();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'essential' | 'additional' | 'nepali' | 'favorites'>(() =>
    location.hash === '#nepali-tools' ? 'nepali' : 'all'
  );

  useEffect(() => {
    if (location.hash === '#nepali-tools') {
      setFilter('nepali');
    } else if (location.pathname === '/') {
      setFilter('all');
    }
  }, [location.pathname, location.hash]);

  const q = query.trim().toLowerCase();
  const matches = (tool: ToolRecord) => {
    if (filter === 'favorites' && !favorites.includes(tool.id)) return false;
    if (filter === 'essential' && tool.group !== 'essential') return false;
    if (filter === 'additional' && tool.group !== 'additional') return false;
    if (filter === 'nepali' && tool.group !== 'nepali') return false;
    if (!q) return true;
    return `${tool.name} ${tool.description} ${toolName(tool.id, true)}`.toLowerCase().includes(q);
  };

  const filteredAll = (tools as ToolRecord[]).filter(matches);
  const showGrouped = !q && filter === 'all';
  const showEssential = showGrouped ? essentialTools : filteredAll.filter(x => x.group === 'essential');
  const showAdditional = showGrouped ? additionalTools : filteredAll.filter(x => x.group === 'additional');
  const showNepali = showGrouped ? nepaliTools : filteredAll.filter(x => x.group === 'nepali');

  return (
    <>
      <section className="v2-hero">
        <div className="wrap v2-hero-grid">
          <div className="v2-hero-copy">
            <span className="v2-eyebrow">
              <Sparkles size={14} />
              {t('VIVATOOLS 2.0 · 27 FOCUSED TOOLS', 'VIVATOOLS 2.0 · २७ उपयोगी उपकरण')}
            </span>
            <h1>
              {t('BEST FREE', 'उत्कृष्ट निःशुल्क')}{' '}
              <span className="v2-cyan">{t('PDF & DOC TOOLS', 'PDF र कागजात उपकरण')}</span>
            </h1>
            <p className="v2-hero-sub">
              {t(
                'Powerful. Easy. 100% private. Every document and Nepali utility you need — running directly in your browser without uploads.',
                'शक्तिशाली। सरल। १००% गोपनीय। आवश्यक सबै कागजात र नेपाली उपकरण — अपलोड बिना तपाईंको ब्राउजरमै।'
              )}
            </p>
            <label className="v2-search">
              <Search size={20} />
              <input
                aria-label={t('Search tools', 'उपकरण खोज्नुहोस्')}
                placeholder={t('Search 27 document & Nepali tools…', '२७ उपकरण खोज्नुहोस्…')}
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              {query && (
                <button type="button" onClick={() => setQuery('')}>
                  {t('Clear', 'हटाउनुहोस्')}
                </button>
              )}
            </label>
          </div>
          <div className="v2-hero-art">
            <HeroDocumentGraphic />
          </div>
        </div>
        <div className="v2-trust-bar">
          <div className="wrap v2-trust-inner">
            <span><ShieldCheck size={16} />{t('100% Free & Local', '१००% निःशुल्क र स्थानीय')}</span>
            <span><Lock size={16} />{t('No Sign-Up Required', 'दर्ता आवश्यक छैन')}</span>
            <span><Zap size={16} />{t('Fast Browser Engine', 'छिटो ब्राउजर इन्जिन')}</span>
            <span><WifiOff size={16} />{t('Works Offline (PWA)', 'अफलाइनमा चल्छ')}</span>
          </div>
        </div>
      </section>

      <QuickAccess />

      <section className="wrap v2-filter-bar">
        <div className="filters" aria-label={t('Tool categories', 'उपकरण वर्ग')}>
          <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>{t('All 27 Tools', 'सबै २७ उपकरण')}</button>
          <button aria-pressed={filter === 'essential'} onClick={() => setFilter('essential')}>{t('Essential (12)', 'मुख्य (१२)')}</button>
          <button aria-pressed={filter === 'additional'} onClick={() => setFilter('additional')}>{t('More PDF (6)', 'थप PDF (६)')}</button>
          <button aria-pressed={filter === 'nepali'} onClick={() => setFilter('nepali')}>{t('Nepali Tools (9)', 'नेपाली (९)')}</button>
          <button aria-pressed={filter === 'favorites'} onClick={() => setFilter('favorites')}>{t('Favorites', 'मनपर्ने')}</button>
        </div>
        <p className="result-count" role="status">{filteredAll.length} {t('tools shown', 'उपकरण देखाइयो')}</p>
      </section>

      {filteredAll.length === 0 ? (
        <section className="wrap empty">
          <h3>{t('No matching tools', 'मिल्दो उपकरण भेटिएन')}</h3>
          <p>{t('Try another search term or reset your filter.', 'अर्को खोज शब्द प्रयोग गर्नुहोस् वा फिल्टर हटाउनुहोस्।')}</p>
          <button onClick={() => { setFilter('all'); setQuery(''); }}>
            {t('Reset filters', 'फिल्टर हटाउनुहोस्')}
          </button>
        </section>
      ) : (
        <>
          {showEssential.length > 0 && (
            <section className="wrap v2-section">
              <div className="v2-section-head">
                <h2>{t('Essential Document Tools', 'मुख्य कागजात उपकरण')}</h2>
                <span>{t('Merge, split, compress, convert, edit & protect', 'जोड्ने, विभाजन, सङ्कुचन, रूपान्तरण, सम्पादन र सुरक्षा')}</span>
              </div>
              <div className="v2-grid">
                {showEssential.map(tool => <ToolCard key={tool.id} tool={tool} />)}
              </div>
            </section>
          )}

          {showAdditional.length > 0 && (
            <section className="wrap v2-section">
              <div className="v2-section-head">
                <div className="v2-section-pill blue">{t('EXTRA HELPFUL TOOLS', 'थप उपयोगी उपकरण')}</div>
                <h2>{t('Page Management & Security', 'पृष्ठ व्यवस्थापन र सुरक्षा')}</h2>
              </div>
              <div className="v2-grid v2-grid-6">
                {showAdditional.map(tool => <ToolCard key={tool.id} tool={tool} />)}
              </div>
            </section>
          )}

          {showNepali.length > 0 && (
            <section id="nepali-tools" className="wrap v2-section v2-nepali-section">
              <div className="v2-section-head">
                <div className="v2-section-pill teal">{t('DEDICATED NEPALI SUITE', 'विशेष नेपाली खण्ड')}</div>
                <h2>{t('Nepali Utilities', 'नेपाली उपकरणहरू')}</h2>
                <span>{t('BS/AD dates, calendar, Preeti/Unicode, age, number words, land area & VAT', 'वि.सं./ई.सं. मिति, पात्रो, प्रीति/युनिकोड, उमेर, अङ्क शब्द, जग्गा र भ्याट')}</span>
              </div>
              <div className="v2-grid">
                {showNepali.map(tool => <ToolCard key={tool.id} tool={tool} />)}
              </div>
            </section>
          )}
        </>
      )}

      <section className="wrap v2-highlights">
        <div className="v2-highlight-card">
          <h3>{t('Why use VivaTools 2.0?', 'VivaTools 2.0 किन प्रयोग गर्ने?')}</h3>
          <ul>
            <li>{t('100% Free — no subscriptions, ads, or hidden charges', '१००% निःशुल्क — विज्ञापन वा लुकेको शुल्क छैन')}</li>
            <li>{t('Files stay on your device — zero silent uploads', 'फाइल आफ्नै उपकरणमा — गोप्य अपलोड हुँदैन')}</li>
            <li>{t('Offline PWA ready with integrity-verified local assets', 'अफलाइन PWA सहित सुरक्षित स्थानीय प्रशोधन')}</li>
            <li>{t('Original files are always preserved untouched', 'मूल फाइल सधैँ सुरक्षित र अपरिवर्तित रहन्छ')}</li>
          </ul>
        </div>
        <div className="v2-highlight-card">
          <h3>{t('Tips for best results', 'उत्कृष्ट नतिजाका सुझाव')}</h3>
          <ul>
            <li>{t('Use Protect PDF for sensitive confidential files', 'गोप्य कागजातका लागि PDF सुरक्षा प्रयोग गर्नुहोस्')}</li>
            <li>{t('Keep backups of important original documents', 'महत्त्वपूर्ण मूल कागजातको ब्याकअप राख्नुहोस्')}</li>
            <li>{t('Scanned PDFs require OCR before extracting text', 'स्क्यान PDF मा पाठ निकाल्न OCR आवश्यक हुन्छ')}</li>
            <li>{t('Star frequent tools to pin them in My Toolkit', 'धेरै प्रयोग हुने उपकरणमा तारा लगाई छिटो भेट्नुहोस्')}</li>
          </ul>
        </div>
      </section>
    </>
  );
}
