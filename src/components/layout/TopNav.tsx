import { NavLink } from 'react-router-dom';
import './TopNav.css';

const navItems = [
  { label: 'Discovery',  path: '/discovery' },
  { label: 'Influencers', path: '/influencers' },
  { label: 'Campaigns',  path: '/campaigns' },
  { label: 'Recruit',    path: '/recruit' },
  { label: 'Monitor',    path: '/monitor' },
  { label: 'AI Agent',   path: '/projects' },
];

export function TopNav() {
  return (
    <header className="top-nav">
      <div className="top-nav__left">
        {/* Klear Logo */}
        <div className="top-nav__logo">
          <svg width="20" height="16" viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 0L20 8L10 16L0 8L10 0Z" fill="#2299CC" opacity="0.5"/>
            <path d="M10 0L20 8L10 9.6L0 8L10 0Z" fill="#2299CC"/>
          </svg>
          <span className="top-nav__logo-text">Klear</span>
        </div>

        <nav className="top-nav__links">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `top-nav__link${isActive ? ' top-nav__link--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="top-nav__right">
        <button className="top-nav__icon-btn" title="App grid">
          <i className="fa-solid fa-grip" />
        </button>
        <button className="top-nav__icon-btn" title="Magic / AI">
          <i className="fa-solid fa-wand-magic-sparkles" />
        </button>
        <button className="top-nav__icon-btn" title="Notifications">
          <i className="fa-solid fa-bell" />
        </button>
        <button className="top-nav__icon-btn" title="Help">
          <i className="fa-solid fa-circle-question" />
        </button>
        <div className="top-nav__user">
          <span>Ran Klear</span>
        </div>
        <div className="top-nav__avatar">
          <svg width="22" height="18" viewBox="0 0 20 16" fill="none">
            <path d="M10 0L20 8L10 16L0 8L10 0Z" fill="#2299CC" opacity="0.5"/>
            <path d="M10 0L20 8L10 9.6L0 8L10 0Z" fill="#2299CC"/>
          </svg>
        </div>
      </div>
    </header>
  );
}
