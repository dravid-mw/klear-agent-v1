import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaigns, type Campaign } from '../data/mockData';
import './AllProjects.css';

/* ── Stat item inside a card ── */
function StatItem({ icon, label, value }: { icon: string; label: string; value: string | number | null }) {
  return (
    <div className="stat-item">
      <div className="stat-item__label">
        <i className={`fas ${icon} stat-item__icon`} />
        {label}
      </div>
      <div className="stat-item__value">{value ?? '–'}</div>
    </div>
  );
}

/* ── Campaign card (grid view) ── */
function CampaignCard({ campaign }: { campaign: Campaign }) {
  const navigate = useNavigate();
  return (
    <div className="campaign-card ds-card">
      {/* Cover strip */}
      <div className={`campaign-card__cover campaign-card__cover--${campaign.status}`}>
        <span className={`campaign-card__status-badge campaign-card__status-badge--${campaign.status}`}>
          {campaign.status}
        </span>
        <button className="campaign-card__menu" onClick={e => e.stopPropagation()}>
          <i className="fas fa-ellipsis-v" />
        </button>
      </div>

      {/* Body */}
      <div className="campaign-card__body">
        <div className="campaign-card__title-row">
          <h3 className="campaign-card__name">{campaign.name}</h3>
        </div>
        <span className="campaign-card__date">
          <i className="far fa-calendar-alt" /> {campaign.date}
        </span>

        <div className="campaign-card__stats">
          <StatItem icon="fa-search"     label="Found"       value={campaign.influencersFound} />
          <StatItem icon="fa-check"      label="Shortlisted" value={campaign.shortlisted} />
          <StatItem icon="fa-paper-plane" label="Contacted"  value={campaign.contacted} />
          <StatItem icon="fa-star"       label="Recruited"   value={campaign.recruited} />
        </div>

        <div className="campaign-card__meta">
          <div className="campaign-card__meta-row">
            <span className="campaign-card__meta-label">Goal</span>
            <span className="campaign-card__meta-value">{campaign.goal}</span>
          </div>
          <div className="campaign-card__meta-row">
            <span className="campaign-card__meta-label">Budget</span>
            <span className="campaign-card__meta-value">{campaign.budget}</span>
          </div>
        </div>
      </div>

      <button
        className="campaign-card__cta btn-tertiary btn-tertiary--sm"
        onClick={() => navigate(`/agent/${campaign.id}`, { state: { fromProjects: true } })}
      >
        Enter Project <i className="fas fa-arrow-right" />
      </button>
    </div>
  );
}

/* ── Campaign row (list view) ── */
function CampaignRow({ campaign }: { campaign: Campaign }) {
  const navigate = useNavigate();
  return (
    <div className="campaign-row" onClick={() => navigate(`/agent/${campaign.id}`, { state: { fromProjects: true } })}>
      <div className={`campaign-row__dot campaign-row__dot--${campaign.status}`} />
      <div className="campaign-row__name">
        <span className="campaign-row__title">{campaign.name}</span>
        <span className="campaign-row__date">{campaign.date}</span>
      </div>
      <span className={`campaign-card__status-badge campaign-card__status-badge--${campaign.status}`}>
        {campaign.status}
      </span>
      <div className="campaign-row__stats">
        <span><i className="fas fa-search" /> {campaign.influencersFound ?? '–'}</span>
        <span><i className="fas fa-check" /> {campaign.shortlisted ?? '–'}</span>
        <span><i className="fas fa-paper-plane" /> {campaign.contacted ?? '–'}</span>
        <span><i className="fas fa-star" /> {campaign.recruited ?? '–'}</span>
      </div>
      <div className="campaign-row__goal">{campaign.goal}</div>
      <div className="campaign-row__budget">{campaign.budget}</div>
      <button className="campaign-row__menu" onClick={e => e.stopPropagation()}>
        <i className="fas fa-ellipsis-v" />
      </button>
    </div>
  );
}

/* ── Status filter options ── */
const STATUS_FILTERS = ['All', 'Active', 'Draft', 'Completed', 'Archived'] as const;
type StatusFilter = typeof STATUS_FILTERS[number];

const SORT_OPTIONS = ['Recently Updated', 'Recently Created', 'Name A–Z', 'Name Z–A'];

/* ── Main page ── */
export function AllProjects() {
  const navigate = useNavigate();
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortBy, setSortBy]           = useState('Recently Updated');
  const [view, setView]               = useState<'grid' | 'list'>('grid');
  const [sortOpen, setSortOpen]       = useState(false);

  const filtered = useMemo(() => {
    let list = [...campaigns];
    if (statusFilter !== 'All') list = list.filter(c => c.status === statusFilter.toLowerCase());
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.goal?.toLowerCase().includes(q));
    }
    if (sortBy === 'Name A–Z') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'Name Z–A') list.sort((a, b) => b.name.localeCompare(a.name));
    return list;
  }, [search, statusFilter, sortBy]);

  return (
    <div className="app-shell">
      <main className="all-projects">

        {/* ── Page header ── */}
        <div className="ap-header">
          <div className="ap-header__inner">
            <div className="ap-header__left">
              <h1 className="ap-header__title">AI Agent</h1>
              <span className="ap-header__count">{campaigns.length}</span>
            </div>
            <button
              className="btn-primary btn-primary--sm ap-header__new"
              onClick={() => navigate('/agent/new')}
            >
              <i className="fas fa-plus" /> New Project
            </button>
          </div>
        </div>

        {/* ── Toolbar ── */}
        <div className="ap-toolbar">
          <div className="ap-toolbar__inner">

            {/* Left: status pills */}
            <div className="ap-status-pills">
              {STATUS_FILTERS.map(s => (
                <button
                  key={s}
                  className={`ap-status-pill${statusFilter === s ? ' ap-status-pill--active' : ''}`}
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                  {s === 'All' && <span className="ap-status-pill__count">{campaigns.length}</span>}
                </button>
              ))}
            </div>

            {/* Right: search + sort + view toggle */}
            <div className="ap-toolbar__right">

              {/* Search */}
              <div className="ap-search">
                <i className="fas fa-search ap-search__icon" />
                <input
                  className="ap-search__input"
                  placeholder="Search projects…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {search && (
                  <button className="ap-search__clear" onClick={() => setSearch('')}>
                    <i className="fas fa-times" />
                  </button>
                )}
              </div>

              {/* Sort dropdown */}
              <div className="ap-sort">
                <button className="ap-sort__btn" onClick={() => setSortOpen(v => !v)}>
                  <i className="fas fa-sort-amount-down ap-sort__icon" />
                  <span>{sortBy}</span>
                  <i className={`fas fa-chevron-${sortOpen ? 'up' : 'down'} ap-sort__chevron`} />
                </button>
                {sortOpen && (
                  <div className="ap-sort__menu">
                    {SORT_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        className={`ap-sort__item${sortBy === opt ? ' ap-sort__item--active' : ''}`}
                        onClick={() => { setSortBy(opt); setSortOpen(false); }}
                      >
                        {sortBy === opt && <i className="fas fa-check ap-sort__check" />}
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* View toggle */}
              <div className="ap-view-toggle">
                <button
                  className={`ap-view-btn${view === 'grid' ? ' ap-view-btn--active' : ''}`}
                  onClick={() => setView('grid')}
                  title="Grid view"
                >
                  <i className="fas fa-th" />
                </button>
                <button
                  className={`ap-view-btn${view === 'list' ? ' ap-view-btn--active' : ''}`}
                  onClick={() => setView('list')}
                  title="List view"
                >
                  <i className="fas fa-list" />
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="ap-content">

          {filtered.length === 0 ? (
            <div className="ap-empty">
              <i className="fas fa-folder-open ap-empty__icon" />
              <p className="ap-empty__text">No projects match your filters</p>
              <button className="btn-tertiary btn-tertiary--sm" onClick={() => { setSearch(''); setStatusFilter('All'); }}>
                Clear filters
              </button>
            </div>
          ) : view === 'grid' ? (
            <div className="all-projects__grid">
              {filtered.map(c => <CampaignCard key={c.id} campaign={c} />)}
              <button className="new-campaign-card ds-card" onClick={() => navigate('/agent/new')}>
                <div className="new-campaign-card__plus">
                  <i className="fas fa-plus" />
                </div>
                <span>New Project</span>
              </button>
            </div>
          ) : (
            <div className="all-projects__list">
              <div className="campaign-list-header">
                <span />
                <span>Campaign</span>
                <span>Status</span>
                <span>Found · Listed · Contacted · Recruited</span>
                <span>Goal</span>
                <span>Budget</span>
                <span />
              </div>
              {filtered.map(c => <CampaignRow key={c.id} campaign={c} />)}
            </div>
          )}

        </div>

      </main>
    </div>
  );
}
