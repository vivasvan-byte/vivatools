import type { CSSProperties } from 'react';

export type ToolTheme = {
  accent: string;
  accentDark: string;
  tint: string;
  tintDark: string;
  border: string;
  shortDescEn: string;
  shortDescNe: string;
};

export const toolThemes: Record<string, ToolTheme> = {
  'pdf-merge': {
    accent: '#10b981', accentDark: '#059669', tint: '#ecfdf5', tintDark: '#064e3b55', border: '#a7f3d0',
    shortDescEn: 'Combine multiple PDF files into one.',
    shortDescNe: 'धेरै PDF फाइल एउटैमा जोड्नुहोस्।',
  },
  'pdf-split': {
    accent: '#2563eb', accentDark: '#1d4ed8', tint: '#eff6ff', tintDark: '#1e3a8a55', border: '#bfdbfe',
    shortDescEn: 'Split a PDF into separate single pages.',
    shortDescNe: 'PDF लाई छुट्टाछुट्टै पृष्ठमा विभाजन गर्नुहोस्।',
  },
  'pdf-compress-basic': {
    accent: '#8b5cf6', accentDark: '#7c3aed', tint: '#f5f3ff', tintDark: '#4c1d9555', border: '#ddd6fe',
    shortDescEn: 'Reduce PDF size while preserving quality.',
    shortDescNe: 'गुणस्तर कायम राखी PDF आकार घटाउनुहोस्।',
  },
  'pdf-to-word': {
    accent: '#f97316', accentDark: '#ea580c', tint: '#fff7ed', tintDark: '#7c2d1255', border: '#fed7aa',
    shortDescEn: 'Convert PDF files to editable Word.',
    shortDescNe: 'PDF लाई सम्पादन योग्य Word मा बदल्नुहोस्।',
  },
  'word-to-pdf': {
    accent: '#0d9488', accentDark: '#0f766e', tint: '#f0fdfa', tintDark: '#134e4a55', border: '#99f6e4',
    shortDescEn: 'Convert Word documents to PDF easily.',
    shortDescNe: 'Word कागजातलाई सजिलै PDF बनाउनुहोस्।',
  },
  'pdf-to-excel': {
    accent: '#059669', accentDark: '#047857', tint: '#ecfdf5', tintDark: '#064e3b55', border: '#a7f3d0',
    shortDescEn: 'Extract PDF tables into Excel sheets.',
    shortDescNe: 'PDF तालिकालाई Excel पानामा निकाल्नुहोस्।',
  },
  'excel-to-pdf': {
    accent: '#16a34a', accentDark: '#15803d', tint: '#f0fdf4', tintDark: '#14532d55', border: '#bbf7d0',
    shortDescEn: 'Convert Excel spreadsheets to PDF.',
    shortDescNe: 'Excel स्प्रेडसिटलाई PDF मा बदल्नुहोस्।',
  },
  'pdf-edit': {
    accent: '#2563eb', accentDark: '#1e40af', tint: '#eff6ff', tintDark: '#1e3a8a55', border: '#bfdbfe',
    shortDescEn: 'Add text, images, shapes & signatures.',
    shortDescNe: 'पाठ, तस्बिर, आकार र हस्ताक्षर थप्नुहोस्।',
  },
  'pdf-to-jpg': {
    accent: '#f59e0b', accentDark: '#d97706', tint: '#fffbeb', tintDark: '#78350f55', border: '#fde68a',
    shortDescEn: 'Convert PDF pages to crisp JPG images.',
    shortDescNe: 'PDF पृष्ठलाई स्पष्ट JPG तस्बिर बनाउनुहोस्।',
  },
  'pdf-jpg-to-pdf': {
    accent: '#ef4444', accentDark: '#dc2626', tint: '#fef2f2', tintDark: '#7f1d1d55', border: '#fecaca',
    shortDescEn: 'Turn JPG images into sized PDF pages.',
    shortDescNe: 'JPG तस्बिरलाई उचित आकारको PDF बनाउनुहोस्।',
  },
  'pdf-protect': {
    accent: '#dc2626', accentDark: '#b91c1c', tint: '#fef2f2', tintDark: '#7f1d1d55', border: '#fecaca',
    shortDescEn: 'Lock your PDF with AES-256 encryption.',
    shortDescNe: 'AES-256 पासवर्डबाट PDF सुरक्षित गर्नुहोस्।',
  },
  'pdf-text-extract': {
    accent: '#06b6d4', accentDark: '#0891b2', tint: '#ecfeff', tintDark: '#164e6355', border: '#a5f3fc',
    shortDescEn: 'Extract copyable text from your PDF.',
    shortDescNe: 'PDF बाट प्रतिलिपि गर्न मिल्ने पाठ निकाल्नुहोस्।',
  },
  'pdf-rotate': {
    accent: '#0284c7', accentDark: '#0369a1', tint: '#f0f9ff', tintDark: '#0c4a6e55', border: '#bae6fd',
    shortDescEn: 'Rotate pages 90°, 180°, or 270°.',
    shortDescNe: 'पृष्ठ ९०°, १८०° वा २७०° घुमाउनुहोस्।',
  },
  'pdf-delete-pages': {
    accent: '#e11d48', accentDark: '#be123c', tint: '#fff1f2', tintDark: '#88133755', border: '#fecdd3',
    shortDescEn: 'Remove unwanted pages from a PDF.',
    shortDescNe: 'अनावश्यक पृष्ठ PDF बाट हटाउनुहोस्।',
  },
  'pdf-organize': {
    accent: '#0f766e', accentDark: '#115e59', tint: '#f0fdfa', tintDark: '#134e4a55', border: '#99f6e4',
    shortDescEn: 'Preview and rearrange page order.',
    shortDescNe: 'पृष्ठको क्रम हेरेर मिलाउनुहोस्।',
  },
  'pdf-page-numbers': {
    accent: '#4f46e5', accentDark: '#4338ca', tint: '#eef2ff', tintDark: '#312e8155', border: '#c7d2fe',
    shortDescEn: 'Insert clean page numbers cleanly.',
    shortDescNe: 'सजिलै पृष्ठ सङ्ख्या थप्नुहोस्।',
  },
  'pdf-watermark': {
    accent: '#9333ea', accentDark: '#7e22ce', tint: '#faf5ff', tintDark: '#581c8755', border: '#e9d5ff',
    shortDescEn: 'Stamp translucent text across pages.',
    shortDescNe: 'पृष्ठमा अर्धपारदर्शी वाटरमार्क राख्नुहोस्।',
  },
  'pdf-unlock': {
    accent: '#16a34a', accentDark: '#15803d', tint: '#f0fdf4', tintDark: '#14532d55', border: '#bbf7d0',
    shortDescEn: 'Remove password with owner key.',
    shortDescNe: 'स्वामी पासवर्डबाट PDF खोल्नुहोस्।',
  },
  'nepali-bs-to-ad': {
    accent: '#0d9488', accentDark: '#0f766e', tint: '#f0fdfa', tintDark: '#134e4a55', border: '#99f6e4',
    shortDescEn: 'Convert validated BS dates to AD.',
    shortDescNe: 'मान्य वि.सं. मितिलाई ई.सं.मा बदल्नुहोस्।',
  },
  'nepali-ad-to-bs': {
    accent: '#0284c7', accentDark: '#0369a1', tint: '#f0f9ff', tintDark: '#0c4a6e55', border: '#bae6fd',
    shortDescEn: 'Convert Gregorian AD dates to BS.',
    shortDescNe: 'ई.सं. मितिलाई वि.सं.मा बदल्नुहोस्।',
  },
  'nepali-calendar': {
    accent: '#e11d48', accentDark: '#be123c', tint: '#fff1f2', tintDark: '#88133755', border: '#fecdd3',
    shortDescEn: 'Browse and print BS monthly grids.',
    shortDescNe: 'वि.सं. मासिक पात्रो हेर्नुहोस् र छाप्नुहोस्।',
  },
  'nepali-preeti-to-unicode': {
    accent: '#7c3aed', accentDark: '#6d28d9', tint: '#f5f3ff', tintDark: '#4c1d9555', border: '#ddd6fe',
    shortDescEn: 'Convert Preeti text to Nepali Unicode.',
    shortDescNe: 'प्रीति पाठलाई युनिकोडमा बदल्नुहोस्।',
  },
  'nepali-unicode-to-preeti': {
    accent: '#ea580c', accentDark: '#c2410c', tint: '#fff7ed', tintDark: '#7c2d1255', border: '#fed7aa',
    shortDescEn: 'Convert Unicode text to Preeti font.',
    shortDescNe: 'युनिकोड पाठलाई प्रीतिमा बदल्नुहोस्।',
  },
  'nepali-age': {
    accent: '#ec4899', accentDark: '#db2777', tint: '#fdf2f8', tintDark: '#83184355', border: '#fbcfe8',
    shortDescEn: 'Exact age & next birthday calculator.',
    shortDescNe: 'सटीक उमेर र जन्मदिन गणना गर्नुहोस्।',
  },
  'nepali-number-words': {
    accent: '#4f46e5', accentDark: '#4338ca', tint: '#eef2ff', tintDark: '#312e8155', border: '#c7d2fe',
    shortDescEn: 'Spell numbers & NPR in EN/NE words.',
    shortDescNe: 'अङ्क र रुपैयाँलाई अक्षरमा लेख्नुहोस्।',
  },
  'nepali-land-area': {
    accent: '#059669', accentDark: '#047857', tint: '#ecfdf5', tintDark: '#064e3b55', border: '#a7f3d0',
    shortDescEn: 'Convert Ropani, Bigha & metric units.',
    shortDescNe: 'रोपनी, बिघा र मिटर एकाइ रूपान्तरण।',
  },
  'nepali-vat': {
    accent: '#d97706', accentDark: '#b45309', tint: '#fffbeb', tintDark: '#78350f55', border: '#fde68a',
    shortDescEn: 'Inclusive/exclusive 13% VAT math.',
    shortDescNe: '१३% भ्याट समावेशी वा बाहेक गणना।',
  },
};

export function toolThemeVars(id: string): CSSProperties {
  const th = toolThemes[id] ?? toolThemes['pdf-merge'];
  return {
    '--tool-accent': th.accent,
    '--tool-accent-dark': th.accentDark,
    '--tool-tint': th.tint,
    '--tool-tint-dark': th.tintDark,
    '--tool-border': th.border,
  } as CSSProperties;
}

function DocShell({
  id,
  accent,
  accentDark,
  children,
}: {
  id: string;
  accent: string;
  accentDark: string;
  children: React.ReactNode;
}) {
  const gid = `g-${id}`;
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" className="tool-svg">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor={accentDark} />
        </linearGradient>
      </defs>
      <rect x="11" y="6" width="38" height="50" rx="7" fill={`url(#${gid})`} />
      <path d="M37 6h5a7 7 0 0 1 7 7v5h-6a6 6 0 0 1-6-6V6z" fill="#ffffff" fillOpacity="0.28" />
      <rect x="17" y="18" width="18" height="3.2" rx="1.6" fill="#ffffff" fillOpacity="0.65" />
      <rect x="17" y="25" width="24" height="3.2" rx="1.6" fill="#ffffff" fillOpacity="0.48" />
      {children}
    </svg>
  );
}

export function ToolIllustration({ id, size = 56 }: { id: string; size?: number }) {
  const th = toolThemes[id] ?? toolThemes['pdf-merge'];
  const wrapStyle: CSSProperties = { width: size, height: size, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };

  const renderSvg = () => {
    switch (id) {
      case 'pdf-merge':
        return (
          <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" className="tool-svg">
            <defs>
              <linearGradient id="g-merge" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
            <rect x="6" y="8" width="30" height="38" rx="6" fill="#d1fae5" stroke="#10b981" strokeWidth="2.5" />
            <rect x="12" y="17" width="18" height="3" rx="1.5" fill="#10b981" opacity="0.65" />
            <rect x="12" y="24" width="14" height="3" rx="1.5" fill="#10b981" opacity="0.5" />
            <rect x="12" y="31" width="16" height="3" rx="1.5" fill="#10b981" opacity="0.4" />
            <rect x="24" y="16" width="30" height="38" rx="6" fill="url(#g-merge)" />
            <rect x="30" y="26" width="18" height="3" rx="1.5" fill="#fff" opacity="0.7" />
            <rect x="30" y="33" width="13" height="3" rx="1.5" fill="#fff" opacity="0.55" />
            <circle cx="47" cy="46" r="11" fill="#065f46" stroke="#fff" strokeWidth="2.5" />
            <path d="M47 41v10M42 46h10" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        );
      case 'pdf-split':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="17" y="32" width="16" height="3.2" rx="1.6" fill="#fff" fillOpacity="0.42" />
            <line x1="11" y1="39" x2="49" y2="39" stroke="#fff" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="45" cy="45" r="11" fill="#1e3a8a" stroke="#fff" strokeWidth="2.5" />
            <circle cx="41.5" cy="48.5" r="2.6" fill="none" stroke="#fff" strokeWidth="2" />
            <circle cx="48.5" cy="48.5" r="2.6" fill="none" stroke="#fff" strokeWidth="2" />
            <path d="M43 46.5l5.5-7M47 46.5l-5.5-7" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          </DocShell>
        );
      case 'pdf-compress-basic':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="27" y="6" width="6" height="30" fill="#fff" fillOpacity="0.32" />
            <rect x="25" y="13" width="10" height="3" rx="1" fill="#fff" fillOpacity="0.85" />
            <rect x="25" y="20" width="10" height="3" rx="1" fill="#fff" fillOpacity="0.85" />
            <rect x="25" y="27" width="10" height="3" rx="1" fill="#fff" fillOpacity="0.85" />
            <rect x="25" y="35" width="10" height="12" rx="4" fill="#fff" />
            <circle cx="30" cy="42" r="2.2" fill={th.accentDark} />
          </DocShell>
        );
      case 'pdf-to-word':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="17" y="32" width="18" height="3" rx="1.5" fill="#fff" fillOpacity="0.45" />
            <rect x="28" y="31" width="26" height="24" rx="6" fill="#fff" stroke={th.accentDark} strokeWidth="2.5" />
            <text x="41" y="48.5" textAnchor="middle" fontSize="15" fontWeight="800" fill={th.accentDark} fontFamily="system-ui,sans-serif">W</text>
          </DocShell>
        );
      case 'word-to-pdf':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="28" y="31" width="26" height="24" rx="6" fill="#fff" stroke={th.accentDark} strokeWidth="2.5" />
            <text x="41" y="47.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#dc2626" fontFamily="system-ui,sans-serif">PDF</text>
          </DocShell>
        );
      case 'pdf-to-excel':
      case 'excel-to-pdf':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="17" y="32" width="26" height="16" rx="3" fill="#fff" fillOpacity="0.25" stroke="#fff" strokeWidth="1.5" />
            <line x1="17" y1="38" x2="43" y2="38" stroke="#fff" strokeWidth="1.5" />
            <line x1="17" y1="43" x2="43" y2="43" stroke="#fff" strokeWidth="1.5" />
            <line x1="27" y1="32" x2="27" y2="48" stroke="#fff" strokeWidth="1.5" />
            <rect x="31" y="33" width="24" height="22" rx="6" fill="#fff" stroke={th.accentDark} strokeWidth="2.5" />
            <text x="43" y="48.5" textAnchor="middle" fontSize={id === 'pdf-to-excel' ? '14' : '10'} fontWeight="800" fill={id === 'pdf-to-excel' ? th.accentDark : '#dc2626'} fontFamily="system-ui,sans-serif">
              {id === 'pdf-to-excel' ? 'X' : 'PDF'}
            </text>
          </DocShell>
        );
      case 'pdf-edit':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="17" y="32" width="20" height="3.2" rx="1.6" fill="#fff" fillOpacity="0.45" />
            <path d="M35 47l15-15 6 6-15 15-8 2 2-8z" fill="#fbbf24" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
            <path d="M47 35l6 6" stroke="#fff" strokeWidth="2" />
          </DocShell>
        );
      case 'pdf-to-jpg':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="16" y="30" width="28" height="20" rx="4" fill="#fff" fillOpacity="0.95" />
            <circle cx="23" cy="36" r="2.8" fill="#f59e0b" />
            <path d="M18 47l7-8 6 5 4-4 7 7H18z" fill="#f59e0b" />
          </DocShell>
        );
      case 'pdf-jpg-to-pdf':
        return (
          <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" className="tool-svg">
            <rect x="7" y="12" width="34" height="28" rx="6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
            <circle cx="16" cy="21" r="3.2" fill="#f59e0b" />
            <path d="M10 37l9-10 7 6 5-5 8 9H10z" fill="#f59e0b" />
            <rect x="26" y="20" width="30" height="36" rx="6" fill="#ef4444" />
            <rect x="32" y="30" width="18" height="3" rx="1.5" fill="#fff" opacity="0.7" />
            <rect x="32" y="37" width="14" height="3" rx="1.5" fill="#fff" opacity="0.55" />
            <text x="41" y="50" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fff" fontFamily="system-ui,sans-serif">PDF</text>
          </svg>
        );
      case 'pdf-protect':
        return (
          <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" className="tool-svg">
            <defs>
              <linearGradient id="g-shield" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ef4444" /><stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
            </defs>
            <path d="M32 6l22 8v16c0 15-9.5 24.5-22 29-12.5-4.5-22-14-22-29V14l22-8z" fill="url(#g-shield)" />
            <path d="M32 11l17 6v13c0 11.5-7 19-17 23-10-4-17-11.5-17-23V17l17-6z" fill="#fff" fillOpacity="0.14" />
            <rect x="24" y="30" width="16" height="13" rx="3" fill="#fff" />
            <path d="M27 30v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="36.5" r="2" fill="#dc2626" />
          </svg>
        );
      case 'pdf-text-extract':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="17" y="32" width="22" height="3.2" rx="1.6" fill="#fff" fillOpacity="0.55" />
            <rect x="17" y="39" width="16" height="3.2" rx="1.6" fill="#fff" fillOpacity="0.45" />
            <circle cx="46" cy="45" r="11" fill="#0e7490" stroke="#fff" strokeWidth="2.5" />
            <text x="46" y="49.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="system-ui,sans-serif">T</text>
          </DocShell>
        );
      case 'pdf-rotate':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <circle cx="44" cy="44" r="12" fill="#0369a1" stroke="#fff" strokeWidth="2.5" />
            <path d="M49 41a6 6 0 1 0 1 5" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M49 36v5h-5" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </DocShell>
        );
      case 'pdf-delete-pages':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <circle cx="44" cy="44" r="12" fill="#9f1239" stroke="#fff" strokeWidth="2.5" />
            <path d="M39 40h10M41 40v-2h6v2M40.5 40l.8 9h5.4l.8-9" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </DocShell>
        );
      case 'pdf-organize':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="17" y="32" width="11" height="14" rx="2.5" fill="#fff" fillOpacity="0.9" />
            <rect x="31" y="32" width="11" height="14" rx="2.5" fill="#fff" fillOpacity="0.55" />
            <path d="M45 38v12M41 42l4-4 4 4M52 50V38M48 46l4 4 4-4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </DocShell>
        );
      case 'pdf-page-numbers':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="18" y="32" width="24" height="17" rx="4" fill="#fff" />
            <text x="30" y="44.5" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={th.accentDark} fontFamily="system-ui,sans-serif">1·2</text>
          </DocShell>
        );
      case 'pdf-watermark':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <path d="M30 28c0 0-9 10-9 16a9 9 0 0 0 18 0c0-6-9-16-9-16z" fill="#fff" fillOpacity="0.92" />
            <path d="M27 44a3 3 0 0 0 3 3" fill="none" stroke={th.accentDark} strokeWidth="2" strokeLinecap="round" />
          </DocShell>
        );
      case 'pdf-unlock':
        return (
          <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" className="tool-svg">
            <path d="M32 6l22 8v16c0 15-9.5 24.5-22 29-12.5-4.5-22-14-22-29V14l22-8z" fill="#16a34a" />
            <rect x="24" y="31" width="16" height="13" rx="3" fill="#fff" />
            <path d="M27 31v-5a5 5 0 0 1 9.5-2" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="37.5" r="2" fill="#15803d" />
          </svg>
        );
      case 'nepali-bs-to-ad':
      case 'nepali-ad-to-bs':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="15" y="31" width="32" height="18" rx="4" fill="#fff" />
            <text x="31" y="43.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={th.accentDark} fontFamily="system-ui,sans-serif">
              {id === 'nepali-bs-to-ad' ? 'BS→AD' : 'AD→BS'}
            </text>
          </DocShell>
        );
      case 'nepali-calendar':
        return (
          <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" className="tool-svg">
            <rect x="8" y="13" width="48" height="43" rx="8" fill="#fff" stroke="#e11d48" strokeWidth="2.5" />
            <path d="M8 21a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v5H8v-5z" fill="#e11d48" />
            <rect x="19" y="7" width="4.5" height="11" rx="2.2" fill="#be123c" />
            <rect x="40.5" y="7" width="4.5" height="11" rx="2.2" fill="#be123c" />
            <text x="32" y="46" textAnchor="middle" fontSize="18" fontWeight="800" fill="#be123c" fontFamily="system-ui,sans-serif">२०८२</text>
          </svg>
        );
      case 'nepali-preeti-to-unicode':
      case 'nepali-unicode-to-preeti':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="15" y="30" width="32" height="20" rx="4" fill="#fff" />
            <text x="31" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill={th.accentDark} fontFamily="system-ui,sans-serif">
              {id === 'nepali-preeti-to-unicode' ? 'क→अ' : 'अ→क'}
            </text>
          </DocShell>
        );
      case 'nepali-age':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="18" y="35" width="24" height="14" rx="4" fill="#fff" />
            <path d="M24 35v-4M30 35v-5M36 35v-4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="24" cy="29" r="1.8" fill="#fde047" />
            <circle cx="30" cy="28" r="1.8" fill="#fde047" />
            <circle cx="36" cy="29" r="1.8" fill="#fde047" />
          </DocShell>
        );
      case 'nepali-number-words':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="15" y="30" width="32" height="20" rx="4" fill="#fff" />
            <text x="31" y="44.5" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={th.accentDark} fontFamily="system-ui,sans-serif">123→अ</text>
          </DocShell>
        );
      case 'nepali-land-area':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="16" y="30" width="28" height="18" rx="3.5" fill="#fff" fillOpacity="0.22" stroke="#fff" strokeWidth="2" />
            <path d="M16 40h28M26 30v18M35 30v18" stroke="#fff" strokeWidth="1.5" />
          </DocShell>
        );
      case 'nepali-vat':
        return (
          <DocShell id={id} accent={th.accent} accentDark={th.accentDark}>
            <rect x="15" y="30" width="32" height="20" rx="4" fill="#fff" />
            <text x="31" y="44.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={th.accentDark} fontFamily="system-ui,sans-serif">13%</text>
          </DocShell>
        );
      default:
        return <DocShell id={id} accent={th.accent} accentDark={th.accentDark}><circle cx="30" cy="40" r="5" fill="#fff" /></DocShell>;
    }
  };

  return <span className="tool-illustration" style={wrapStyle}>{renderSvg()}</span>;
}

export function HeroDocumentGraphic() {
  return (
    <svg viewBox="0 0 320 260" className="hero-graphic" aria-hidden="true">
      <defs>
        <linearGradient id="hg-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="hg-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <circle cx="165" cy="130" r="108" fill="url(#hg-glow)" />
      {/* Main white PDF document */}
      <g transform="rotate(6 165 130)">
        <rect x="108" y="32" width="120" height="162" rx="14" fill="url(#hg-paper)" />
        <path d="M192 32h22a14 14 0 0 1 14 14v22h-22a14 14 0 0 1-14-14V32z" fill="#cbd5e1" />
        <rect x="98" y="54" width="66" height="28" rx="6" fill="#dc2626" />
        <text x="131" y="74" textAnchor="middle" fontSize="16" fontWeight="800" fill="#fff" fontFamily="system-ui,sans-serif">PDF</text>
        <rect x="124" y="98" width="84" height="8" rx="4" fill="#cbd5e1" />
        <rect x="124" y="116" width="68" height="8" rx="4" fill="#cbd5e1" />
        <rect x="124" y="134" width="88" height="44" rx="8" fill="#e2e8f0" />
        <circle cx="144" cy="150" r="6" fill="#94a3b8" />
        <path d="M132 172l14-14 12 10 10-8 16 12z" fill="#94a3b8" />
      </g>
      {/* Floating vibrant tool tiles */}
      <g transform="translate(26 30)">
        <rect width="48" height="48" rx="12" fill="#10b981" />
        <path d="M15 24h18M24 15v18" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <g transform="translate(18 110)">
        <rect width="48" height="48" rx="12" fill="#2563eb" />
        <text x="24" y="31" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" fontFamily="system-ui,sans-serif">T</text>
      </g>
      <g transform="translate(36 186)">
        <rect width="44" height="44" rx="11" fill="#8b5cf6" />
        <rect x="13" y="12" width="18" height="20" rx="3" fill="none" stroke="#fff" strokeWidth="2.8" />
        <path d="M18 18h8M18 23h8" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g transform="translate(254 22)">
        <rect width="46" height="46" rx="12" fill="#06b6d4" />
        <rect x="12" y="12" width="10" height="10" rx="2" fill="#fff" />
        <rect x="24" y="12" width="10" height="10" rx="2" fill="#fff" opacity="0.7" />
        <rect x="12" y="24" width="10" height="10" rx="2" fill="#fff" opacity="0.7" />
        <rect x="24" y="24" width="10" height="10" rx="2" fill="#fff" />
      </g>
      <g transform="translate(260 100)">
        <rect width="46" height="46" rx="12" fill="#ef4444" />
        <path d="M16 30l12-12 4 4-12 12-6 1 2-5z" fill="#fff" />
      </g>
      <g transform="translate(242 178)">
        <rect width="48" height="48" rx="12" fill="#16a34a" />
        <rect x="15" y="23" width="18" height="14" rx="3" fill="#fff" />
        <path d="M19 23v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#fff" strokeWidth="2.8" />
      </g>
    </svg>
  );
}
