import { useState } from 'react';
import { NavLink, useParams, useLocation } from 'react-router-dom';
import './Sidebar.css';

interface SidebarProps {
  mode: 'projects' | 'campaign';
  campaignName?: string;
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
  { label: 'Agent',      path: '/dashboard',      icon: 'fa-regular fa-message' },
  { label: 'Candidates', path: '/candidates',     icon: 'fa-regular fa-user' },
  { label: 'Shortlist',  path: '/shortlist',      icon: 'fa-regular fa-circle-check' },
];

const EMAIL_ITEMS = [
  { label: 'Outreach',         tab: 'outreach',        icon: 'fa-regular fa-paper-plane' },
  { label: 'Sequences',        tab: 'sequences',       icon: 'fa-regular fa-rectangle-list' },
  { label: 'Follow Ups',       tab: 'followups',       icon: 'fa-regular fa-clock' },
  { label: 'Replies',          tab: 'replies',         icon: 'fa-regular fa-comment' },
  { label: 'Campaign Invites', tab: 'campaign-invites',icon: 'fa-regular fa-calendar-check' },
];

export function Sidebar({ mode, campaignName }: SidebarProps) {
  const { id } = useParams();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [emailOpen, setEmailOpen] = useState(true);

  const base = `/agent/${id}`;
  const currentTab = new URLSearchParams(location.search).get('tab') ?? 'outreach';
  const isOnOutreach = location.pathname === `${base}/outreach`;

  if (mode === 'projects') {
    return (
      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
        <div className="sidebar__header sidebar__header--projects">
          <div className="sidebar__logo">
            <KlearIcon />
            {!collapsed && <span className="sidebar__logo-text">Klear</span>}
          </div>
          <button className="sidebar__toggle" onClick={() => setCollapsed(v => !v)} title="Toggle sidebar">
            <i className={`fa-solid ${collapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`} />
          </button>
        </div>

        <nav className="sidebar__nav">
          <NavLink
            to="/projects"
            className={({ isActive }) => `sidebar__item${isActive ? ' sidebar__item--active' : ''}`}
          >
            <i className="fa-regular fa-table-cells sidebar__icon" />
            {!collapsed && <span className="sidebar__label">All Projects</span>}
          </NavLink>
        </nav>

        <div className="sidebar__bottom">
          <button className="sidebar__item">
            <i className="fa-regular fa-gear sidebar__icon" />
            {!collapsed && <span className="sidebar__label">Settings</span>}
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className={`sidebar sidebar--campaign ${collapsed ? 'sidebar--collapsed' : ''}`}>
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
          <i className={`fa-solid ${collapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`} />
        </button>
      </div>

      {/* Main nav */}
      <nav className="sidebar__nav">
        {TOP_NAV_ITEMS.map(item => (
          <NavLink
            key={item.label}
            to={`${base}${item.path}`}
            end={item.path === ''}
            className={({ isActive }) => `sidebar__item${isActive ? ' sidebar__item--active' : ''}`}
            title={collapsed ? item.label : undefined}
          >
            <i className={`${item.icon} sidebar__icon`} />
            {!collapsed && <span className="sidebar__label">{item.label}</span>}
          </NavLink>
        ))}

        {/* Email group */}
        <div className="sidebar__group">
          <button
            className={`sidebar__item sidebar__group-toggle ${isOnOutreach ? 'sidebar__item--active' : ''}`}
            onClick={() => !collapsed && setEmailOpen(v => !v)}
            title={collapsed ? 'Emails' : undefined}
          >
            <i className="fa-regular fa-envelope sidebar__icon" />
            {!collapsed && (
              <>
                <span className="sidebar__label">Emails</span>
                <i className={`fa-solid ${emailOpen ? 'fa-chevron-up' : 'fa-chevron-down'} sidebar__chevron`} />
              </>
            )}
          </button>

          {!collapsed && emailOpen && (
            <div className="sidebar__group-items">
              {EMAIL_ITEMS.map(item => {
                const isActive = isOnOutreach && currentTab === item.tab;
                return (
                  <NavLink
                    key={item.tab}
                    to={`${base}/outreach?tab=${item.tab}`}
                    className={`sidebar__item sidebar__item--sub${isActive ? ' sidebar__item--active' : ''}`}
                  >
                    <i className={`${item.icon} sidebar__icon sidebar__icon--sub`} />
                    <span className="sidebar__label">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          )}

          {/* Collapsed: show email sub-items as icons */}
          {collapsed && (
            <div className="sidebar__group-items--collapsed">
              {EMAIL_ITEMS.map(item => {
                const isActive = isOnOutreach && currentTab === item.tab;
                return (
                  <NavLink
                    key={item.tab}
                    to={`${base}/outreach?tab=${item.tab}`}
                    className={`sidebar__item${isActive ? ' sidebar__item--active' : ''}`}
                    title={item.label}
                  >
                    <i className={`${item.icon} sidebar__icon`} />
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Bottom */}
      <div className="sidebar__bottom">
        <div className="sidebar__divider" />
        <button className="sidebar__item" title={collapsed ? 'Agent Settings' : undefined}>
          <i className="fa-regular fa-gear sidebar__icon" />
          {!collapsed && <span className="sidebar__label">Agent Settings</span>}
        </button>
        <NavLink to="/projects" className="sidebar__item sidebar__item--back" title={collapsed ? 'All Projects' : undefined}>
          <i className="fa-solid fa-arrow-left sidebar__icon" />
          {!collapsed && <span className="sidebar__label">All Projects</span>}
        </NavLink>
      </div>
    </aside>
  );
}
