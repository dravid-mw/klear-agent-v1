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
          {/* Symbol */}
          <svg width="18" height="14" viewBox="0 0 39 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20.0884 0C19.5981 0 19.1404 0.230769 18.8462 0.626374L10.2649 12.1319C9.70914 12.8736 10.4774 13.9615 11.3273 13.6813L32.2003 6.42857C33.508 5.98352 33.8676 4.28571 32.8705 3.31319L30.2879 0.725275C29.8303 0.263736 29.1928 0 28.5553 0H20.0884Z" fill="#4C4D4F"/>
            <path d="M36.6299 7.69781C36.8914 7.5989 37.1857 7.68132 37.3982 7.87912L38.3298 8.83517C39.3596 9.85715 39.1634 11.7528 38.1337 12.7747L28.1794 22.8132C27.0352 23.9506 25.0901 23.011 25.0901 21.3626L25.0738 12.8077C25.0738 12.1978 25.4497 11.5879 26.0218 11.3901L36.6299 7.69781Z" fill="#4C4D4F"/>
            <path d="M21.9028 12.7912C22.197 12.6923 22.4422 12.8571 22.4422 13.2857V27.9725C22.4422 28.3517 22.2951 28.7308 22.0172 28.9945L21.6085 29.4066C20.7422 30.2802 18.9606 30.3791 17.0319 28.4341L7.24099 18.5604C7.0285 18.3462 7.12657 17.9341 7.40444 17.8352L21.9028 12.7912Z" fill="#4C4D4F"/>
            <path d="M13.665 3.1978C14.613 1.96154 14.1717 0 12.6515 0H10.2651C9.61131 0 8.58155 0.362637 8.00947 0.956044L0.768478 8.27473C-0.261278 9.2967 -0.261278 10.9945 0.768478 12.0165L3.87409 15.1648C4.13562 15.4451 4.59329 15.3297 4.75674 15.1154L13.665 3.1978Z" fill="#4C4D4F"/>
          </svg>
          {/* Wordmark */}
          <svg width="53" height="17" viewBox="0 0 114 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.89136 28.3938L10.1626 24.1841L16.8886 35.94H23.1727L14.1884 20.4527L23.0745 11.2678H15.9067L5.94045 21.553L5.4986 21.3616C5.69498 19.9743 5.89136 17.5346 5.89136 15.4776V0H0V35.94H5.89136V28.3938Z" fill="#4C4D4F"/>
            <path d="M33.8826 35.94V0H24.0637V5.94H27.9912V35.94H33.8826Z" fill="#4C4D4F"/>
            <path d="M62.5274 31.5989L59.2872 27.9154C57.9616 29.207 55.7033 30.977 52.2175 30.977C47.8972 30.977 45.2952 29.3984 44.8533 25.5235H62.822C62.9693 24.6624 63.0184 23.61 63.0184 22.4141C63.0184 16.0516 58.9926 10.7895 51.432 10.7895C44.166 10.7895 39.3057 16.0995 39.3057 23.3708C39.3057 31.4076 44.1169 36 52.0703 36C56.4888 36 60.1709 34.23 62.5274 31.5989ZM51.1866 15.8124C54.525 15.8124 57.0288 17.2954 57.4707 21.0746H44.9024C45.3443 17.2954 47.8481 15.8124 51.1866 15.8124Z" fill="#4C4D4F"/>
            <path d="M66.7787 23.3708C66.7787 31.9816 71.7864 36 77.7759 36C81.8508 36 84.4037 34.3735 85.7784 31.8859H86.2202C86.122 32.9862 86.0238 34.1822 86.0238 35.2824V35.94H91.9152V11.2678H86.2693V15.3341H85.7784C84.6492 12.5595 81.8017 10.7895 77.7268 10.7895C71.1972 10.7895 66.7787 15.5254 66.7787 23.3708ZM72.6701 23.3708C72.6701 19.0654 74.8793 15.8124 79.347 15.8124C83.52 15.8124 86.0238 18.4914 86.0238 22.9403V23.8013C86.0238 28.2981 83.52 30.977 79.347 30.977C74.8793 30.977 72.6701 27.7241 72.6701 23.3708Z" fill="#4C4D4F"/>
            <path d="M104.525 15.4776H104.034V11.2678H98.3879V35.94H104.279V22.3184C104.279 18.7305 106.341 16.7692 111.742 16.7692H114V11.2678H112.134C107.863 11.2678 105.31 13.0378 104.525 15.4776Z" fill="#4C4D4F"/>
          </svg>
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
          <i className="fas fa-grip" />
        </button>
        <button className="top-nav__icon-btn" title="Magic / AI">
          <i className="fas fa-magic" />
        </button>
        <button className="top-nav__icon-btn" title="Notifications">
          <i className="fas fa-bell" />
        </button>
        <button className="top-nav__icon-btn" title="Help">
          <i className="fas fa-question-circle" />
        </button>
        <div className="top-nav__user-row">
          <div className="top-nav__user-avatar">RK</div>
          <span className="top-nav__user">Ran Klear</span>
        </div>
      </div>
    </header>
  );
}
