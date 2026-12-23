import {ArrowLeft} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useText} from '../locale';
import {tools,toolName} from '../registry';
import {ToolIllustration,toolThemeVars} from '../ToolIcons';
import {nepaliMeta} from './meta';
import {AgeTool,Calendar,DateConverter} from './DateTools';
import {LandTool,VatTool,WordsTool} from './CalculationTools';
import TextTool from './TextTool';
export default function NepaliTool({id}:{id:string}){const t=useText(),tool=tools.find(x=>x.id===id)!,meta=nepaliMeta[id];return <article className="wrap pdf-workspace nepali-workspace v2-workspace" style={toolThemeVars(id)}><Link className="back" to="/"><ArrowLeft size={17}/>{t('Back to all tools','सबै उपकरणमा फर्कनुहोस्')}</Link><div className="pdf-title v2-workspace-banner"><ToolIllustration id={id} size={68}/><div><h1>{t(tool.name,toolName(id,true))}</h1><p>{t(meta.en,meta.ne)}</p></div></div><p className="muted">{t('Browser-local · No uploads or saved personal data','ब्राउजरमै गणना · अपलोड वा व्यक्तिगत डेटा भण्डारण हुँदैन')}</p>{id==='nepali-calendar'?<Calendar/>:id==='nepali-age'?<AgeTool/>:id==='nepali-number-words'?<WordsTool/>:id==='nepali-land-area'?<LandTool/>:id==='nepali-vat'?<VatTool/>:id.includes('preeti')?<TextTool reverse={id==='nepali-unicode-to-preeti'}/>:<DateConverter bs={id==='nepali-bs-to-ad'}/>}<p className="muted"><a href="/nepali-data-notes.txt" target="_blank" rel="noreferrer">{t('Data sources, supported ranges and limitations','डेटा स्रोत, समर्थित सीमा र सीमितता')}</a> · <a href="/nepali-third-party-notices.txt" target="_blank" rel="noreferrer">{t('Data licenses','डेटाका इजाजतपत्र')}</a></p></article>}
