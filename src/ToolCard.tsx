import {Link} from 'react-router-dom';
import {FileText} from 'lucide-react';
import {essentialMeta} from './essential/meta';
import {nepaliMeta} from './nepali/meta';
import {officeMeta} from './office/meta';
import {imageMeta} from './image/meta';
import {pdfMeta} from './pdf/meta';
import {tools,toolName} from './registry';
import {useText} from './locale';
import {FavoriteButton} from './toolkit';
export default function ToolCard({tool}:{tool:typeof tools[number]}){const t=useText(),meta=essentialMeta[tool.id]??nepaliMeta[tool.id]??officeMeta[tool.id]??imageMeta[tool.id]??pdfMeta[tool.id],Icon=meta?.icon??FileText;return <div className="tool-card-shell"><Link className="tool-card" to={`/tools/${tool.id}`}><div className="card-top"><span className={`tool-icon ${tool.category}`}><Icon size={23}/></span></div><h3>{t(tool.name,toolName(tool.id,true))}</h3><p>{meta?t(meta.en,meta.ne):''}</p></Link><FavoriteButton id={tool.id}/></div>}
