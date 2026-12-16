import { useState, type ReactNode } from 'react';
import { LayoutDashboard, Server, Database, ShieldCheck } from 'lucide-react';
import { skillGroups } from '../data/portfolio';

const icons: Record<string, ReactNode> = {
  frontend: <LayoutDashboard size={22} />,
  backend: <Server size={22} />,
  data: <Database size={22} />,
  devops: <ShieldCheck size={22} />,
};

export default function Skills() {
  const [focus, setFocus] = useState<string>('all');
  const total = skillGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      <div className="skill-tabs" role="group" aria-label="Filter skills by area">
        <button className="skill-tab" aria-pressed={focus === 'all'} onClick={() => setFocus('all')}>
          All ({total})
        </button>
        {skillGroups.map((g) => (
          <button key={g.id} className="skill-tab" aria-pressed={focus === g.id} onClick={() => setFocus(g.id)}>
            {g.name}
          </button>
        ))}
      </div>

      <div className="skill-grid">
        {skillGroups.map((g) => (
          <article key={g.id} className="skill-card" data-dim={focus !== 'all' && focus !== g.id}>
            <span className="skill-icon" style={{ color: 'var(--blue)' }}>{icons[g.id]}</span>
            <h3>{g.name}</h3>
            <p className="skill-blurb">{g.blurb}</p>
            <ul className="chips">
              {g.items.map((s) => (
                <li key={s} className="chip">{s}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
