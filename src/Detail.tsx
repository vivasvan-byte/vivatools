import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { useText } from './locale';
import { tools, toolName, type ToolRecord } from './registry';
import { ToolIllustration, toolThemeVars } from './ToolIcons';
import { essentialMeta } from './essential/meta';

const EssentialTool = lazy(() => import('./essential/EssentialTool'));
const PdfTool = lazy(() => import('./pdf/PdfTool'));
const PdfEditor = lazy(() => import('./pdf/editor/PdfEditor'));
const OfficeConvTool = lazy(() => import('./office-conv/OfficeConvTool'));
const NepaliTool = lazy(() => import('./nepali/NepaliTool'));

const OFFICE_CONV_IDS = ['pdf-to-word', 'word-to-pdf', 'pdf-to-excel', 'excel-to-pdf'];

export default function Detail({ kind }: { kind?: string }) {
  const { id } = useParams();
  const tool = (tools as ToolRecord[]).find(t => t.id === id);
  const t = useText();

  if (tool && tool.status === 'available') {
    if (OFFICE_CONV_IDS.includes(tool.id)) {
      return (
        <Suspense fallback={<p className="wrap loading-msg">{t('Loading converter…', 'रूपान्तरक लोड हुँदैछ…')}</p>}>
          <OfficeConvTool key={tool.id} id={tool.id} />
        </Suspense>
      );
    }
    if (tool.id === 'pdf-edit') {
      return (
        <Suspense fallback={<p className="wrap loading-msg">{t('Loading editor…', 'सम्पादक लोड हुँदैछ…')}</p>}>
          <PdfEditor key={tool.id} />
        </Suspense>
      );
    }
    if (essentialMeta[tool.id]) {
      return (
        <Suspense fallback={<p className="wrap loading-msg">{t('Loading…', 'लोड हुँदैछ…')}</p>}>
          <EssentialTool key={tool.id} id={tool.id} />
        </Suspense>
      );
    }
    if (tool.category === 'pdf') {
      return (
        <Suspense fallback={<p className="wrap loading-msg">{t('Loading…', 'लोड हुँदैछ…')}</p>}>
          <PdfTool key={tool.id} id={tool.id} />
        </Suspense>
      );
    }
    if (tool.category === 'nepali') {
      return (
        <Suspense fallback={<p className="wrap loading-msg">{t('Loading…', 'लोड हुँदैछ…')}</p>}>
          <NepaliTool key={tool.id} id={tool.id} />
        </Suspense>
      );
    }
  }

  const title =
    kind === 'about'
      ? t('Thoughtful tools. Built for speed and privacy.', 'छिटो, सुन्दर र गोपनीय दैनिक उपकरण।')
      : kind === 'privacy'
      ? t('Your files deserve privacy.', 'तपाईंका फाइलको गोपनीयता महत्त्वपूर्ण छ।')
      : tool
      ? t(tool.name, toolName(tool.id, true))
      : t('Page not found', 'पृष्ठ भेटिएन');

  return (
    <article className="detail wrap">
      <Link className="back" to="/">
        <ArrowLeft size={17} />
        {t('Back to all tools', 'सबै उपकरणमा फर्कनुहोस्')}
      </Link>
      <div className="detail-panel" style={tool ? toolThemeVars(tool.id) : undefined}>
        {tool ? (
          <div className="v2-planned-hero">
            <ToolIllustration id={tool.id} size={72} />
            <div>
              <span className="v2-planned-pill">
                <Clock size={13} />
                {t('Scheduled for Phase 05', 'चरण ०५ मा आउँदैछ')}
              </span>
              <h1>{title}</h1>
            </div>
          </div>
        ) : kind === 'privacy' ? (
          <ShieldCheck size={40} />
        ) : (
          <Sparkles size={40} />
        )}
        {!tool && <h1>{title}</h1>}
        {tool ? (
          <>
            <p>
              {t(
                'This tool is part of the VivaTools 2.0 catalog and is scheduled for real browser-local implementation in Phase 05. No files are uploaded or processed here yet.',
                'यो उपकरण VivaTools 2.0 सूचीमा समावेश छ र चरण ०५ मा वास्तविक स्थानीय प्रशोधनसहित उपलब्ध हुनेछ। अहिले यहाँ फाइल अपलोड वा प्रशोधन हुँदैन।'
              )}
            </p>
            <p className="notice">
              {t(`Planned scope: ${tool.description}`, `योजना: ${tool.description}`)}
            </p>
          </>
        ) : kind === 'privacy' ? (
          <>
            <p>
              {t(
                'VivaTools 2.0 processes documents and Nepali calculations locally in your browser. There are no file uploads, mandatory accounts, ads, analytics, or paid backend APIs.',
                'VivaTools 2.0 ले कागजात र नेपाली गणना ब्राउजरमै प्रशोधन गर्छ। फाइल अपलोड, खाता, विज्ञापन, विश्लेषण वा सशुल्क ब्याकएन्ड छैन।'
              )}
            </p>
            <p>
              {t(
                'Theme, language, ordered favorites, and tool-page visit counts stay in browser storage only. Uploaded documents, passwords, and outputs are never cached.',
                'थिम, भाषा, मनपर्ने उपकरण र पृष्ठ भ्रमण सङ्ख्या ब्राउजरमै रहन्छ। अपलोड गरिएका फाइल, पासवर्ड र नतिजा कहिल्यै क्यास हुँदैनन्।'
              )}
            </p>
          </>
        ) : kind === 'about' ? (
          <>
            <p>
              {t(
                'VivaTools 2.0 brings 27 focused document and Nepali utilities into one colorful, fast, privacy-first web app — completely free with no registration, ads, or imposed watermarks.',
                'VivaTools 2.0 ले २७ उपयोगी कागजात र नेपाली उपकरणलाई एउटै छिटो, रंगीन र गोपनीय एपमा समेटेको छ — निःशुल्क, दर्ता, विज्ञापन र वाटरमार्कबिना।'
              )}
            </p>
            <p>
              {t(
                'Developed by Vivasvan Byte. Every supported tool runs locally in your browser and works offline once cached.',
                'Vivasvan Byte द्वारा विकसित। प्रत्येक समर्थित उपकरण ब्राउजरमै चल्छ र क्यास भएपछि अफलाइन काम गर्छ।'
              )}
            </p>
          </>
        ) : (
          <p>{t('This address does not match a page in VivaTools.', 'यो ठेगानामा VivaTools को पृष्ठ भेटिएन।')}</p>
        )}
      </div>
    </article>
  );
}
