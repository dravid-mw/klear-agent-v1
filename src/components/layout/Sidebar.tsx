import { useState } from 'react';
import { NavLink, useParams, useLocation, useNavigate } from 'react-router-dom';
import { Tooltip } from './Tooltip';
import { useCredits } from '../../context/CreditsContext';
import './Sidebar.css';

interface SidebarProps {
  mode: 'projects' | 'campaign';
  campaignName?: string;
}

// Outline gear icon (replaces far fa-cog which is Pro-only in FA5)
function CogIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: '1em', height: '1em', display: 'inline-block', verticalAlign: '-0.125em' }}
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

// Klear diamond icon
function KlearIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 0.82)} viewBox="0 0 18 15" fill="none">
      <path d="M9 0L18 5.5V9.5L9 15L0 9.5V5.5L9 0Z" fill="#2299CC" opacity="0.4"/>
      <path d="M9 0L18 5.5L9 7.2L0 5.5L9 0Z" fill="#2299CC"/>
    </svg>
  );
}

const TOP_NAV_ITEMS = [
  { label: 'Agent',      path: '/dashboard',  icon: 'far fa-comment-alt' },
  { label: 'Candidates', path: '/candidates', icon: 'far fa-user' },
  { label: 'Shortlist',  path: '/shortlist',  icon: 'far fa-check-circle' },
];


export function Sidebar({ mode, campaignName }: SidebarProps) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const { credits } = useCredits();

  // Animate in only when arriving from All Projects page
  const [animateIn] = useState(() => Boolean((location.state as Record<string, unknown>)?.fromProjects));
  // Animate out when leaving back to All Projects
  const [exiting, setExiting] = useState(false);

  const handleBackToProjects = (e: React.MouseEvent) => {
    e.preventDefault();
    if (exiting) return;
    setExiting(true);
    setTimeout(() => navigate('/projects'), 260);
  };

  const formattedCredits = credits.toLocaleString();
  const MAX_CREDITS = 2_450;
  const creditsPct = Math.round((credits / MAX_CREDITS) * 100);

  const base = `/agent/${id}`;

  if (mode === 'projects') {
    return (
      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
        <div className="sidebar__header sidebar__header--projects">
          <div className="sidebar__logo">
            <KlearIcon />
            {!collapsed && <span className="sidebar__logo-text">Klear</span>}
          </div>
          <button className="sidebar__toggle" onClick={() => setCollapsed(v => !v)} title="Toggle sidebar">
            <i className={`far ${collapsed ? 'fa-arrow-alt-circle-right' : 'fa-arrow-alt-circle-left'}`} />
          </button>
        </div>

        <nav className="sidebar__nav">
          <Tooltip label="All Projects" enabled={collapsed}>
            <NavLink
              to="/projects"
              className={({ isActive }) => `sidebar__item${isActive ? ' sidebar__item--active' : ''}`}
            >
              <i className="far fa-th sidebar__icon" />
              {!collapsed && <span className="sidebar__label">All Projects</span>}
            </NavLink>
          </Tooltip>
        </nav>

        <div className="sidebar__bottom">
          <Tooltip label="Settings" enabled={collapsed}>
            <button className="sidebar__item">
              <CogIcon className="sidebar__icon" />
              {!collapsed && <span className="sidebar__label">Settings</span>}
            </button>
          </Tooltip>
          <div className="sidebar__divider" />
          <Tooltip label={`${formattedCredits} credits`} enabled={collapsed}>
            <div className="sidebar__credits">
              <i className="fas fa-bolt sidebar__credits-icon" />
              {!collapsed && (
                <div className="sidebar__credits-info">
                  <span className="sidebar__credits-val">{formattedCredits}</span>
                  <span className="sidebar__credits-label">Credits</span>
                  <div className="sidebar__credits-bar">
                    <div className="sidebar__credits-bar-fill" style={{ width: `${creditsPct}%` }} />
                  </div>
                </div>
              )}
            </div>
          </Tooltip>
        </div>
      </aside>
    );
  }

  return (
    <aside className={[
      'sidebar sidebar--campaign',
      collapsed  ? 'sidebar--collapsed'  : '',
      animateIn  ? 'sidebar--animate-in' : '',
      exiting    ? 'sidebar--exiting'    : '',
    ].filter(Boolean).join(' ')}>
      {/* Header */}
      <div className="sidebar__header">
        <div className="sidebar__campaign-header">
          <div className="sidebar__campaign-icon">
            <KlearIcon size={14} />
          </div>
          {!collapsed && (
            <span className="sidebar__campaign-name" title={campaignName}>
              {campaignName ?? 'Campaign'}
            </span>
          )}
        </div>
        <button className="sidebar__toggle" onClick={() => setCollapsed(v => !v)} title="Toggle sidebar">
          <i className={`far ${collapsed ? 'fa-arrow-alt-circle-right' : 'fa-arrow-alt-circle-left'}`} />
        </button>
      </div>

      {/* Main nav */}
      <nav className="sidebar__nav">
        {TOP_NAV_ITEMS.map(item => (
          <Tooltip key={item.label} label={item.label} enabled={collapsed}>
            <NavLink
              to={`${base}${item.path}`}
              end={item.path === ''}
              className={({ isActive }) => `sidebar__item${isActive ? ' sidebar__item--active' : ''}`}
            >
              <i className={`${item.icon} sidebar__icon`} />
              {!collapsed && <span className="sidebar__label">{item.label}</span>}
            </NavLink>
          </Tooltip>
        ))}

        <Tooltip label="Outreach" enabled={collapsed}>
          <NavLink
            to={`${base}/outreach`}
            className={({ isActive }) => `sidebar__item${isActive ? ' sidebar__item--active' : ''}`}
          >
            <i className="far fa-envelope sidebar__icon" />
            {!collapsed && <span className="sidebar__label">Outreach</span>}
          </NavLink>
        </Tooltip>
      </nav>

      {/* Bottom */}
      <div className="sidebar__bottom">
        <div className="sidebar__divider" />
        <Tooltip label="Agent Settings" enabled={collapsed}>
          <NavLink
            to={`${base}/settings`}
            className={({ isActive }) => `sidebar__item${isActive ? ' sidebar__item--active' : ''}`}
          >
            <CogIcon className="sidebar__icon" />
            {!collapsed && <span className="sidebar__label">Agent Settings</span>}
          </NavLink>
        </Tooltip>
        <Tooltip label="All Projects" enabled={collapsed}>
          <button className="sidebar__item sidebar__item--back" onClick={handleBackToProjects}>
            <i className="far fa-arrow-left sidebar__icon" />
            {!collapsed && <span className="sidebar__label">All Projects</span>}
          </button>
        </Tooltip>
        <div className="sidebar__divider" />
        <Tooltip label={`${formattedCredits} credits`} enabled={collapsed}>
          <div className="sidebar__credits">
            <i className="fas fa-bolt sidebar__credits-icon" />
            {!collapsed && (
              <div className="sidebar__credits-info">
                <span className="sidebar__credits-val">{formattedCredits}</span>
                <span className="sidebar__credits-label">Credits</span>
                <div className="sidebar__credits-bar">
                  <div className="sidebar__credits-bar-fill" style={{ width: `${creditsPct}%` }} />
                </div>
              </div>
            )}
          </div>
        </Tooltip>
      </div>
    </aside>
  );
}
