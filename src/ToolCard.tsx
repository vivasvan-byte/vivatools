import { Link } from 'react-router-dom';
import { ToolIllustration, toolThemes, toolThemeVars } from './ToolIcons';
import { toolName, type ToolRecord } from './registry';
import { useText } from './locale';
import { FavoriteButton } from './toolkit';

export default function ToolCard({ tool }: { tool: ToolRecord }) {
  const t = useText();
  const th = toolThemes[tool.id];
  const isPlanned = tool.status === 'planned';
  const desc = th ? t(th.shortDescEn, th.shortDescNe) : tool.description;

  return (
    <div className={`v2-card-shell${isPlanned ? ' is-planned' : ''}`} style={toolThemeVars(tool.id)}>
      <Link className="v2-card" to={`/tools/${tool.id}`}>
        <div className="v2-card-icon-wrap">
          <ToolIllustration id={tool.id} size={58} />
        </div>
        <div className="v2-card-body">
          <h3>{t(tool.name, toolName(tool.id, true))}</h3>
          <p>{desc}</p>
        </div>
        {isPlanned && (
          <span className="v2-planned-pill">{t('Phase 05', 'चरण ०५')}</span>
        )}
      </Link>
      {!isPlanned && <FavoriteButton id={tool.id} />}
    </div>
  );
}
