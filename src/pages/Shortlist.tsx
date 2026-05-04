import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import { ViewControlDropdown } from '../components/ui/ViewControlDropdown';
import { InfluencerProfilePanel } from '../components/ui/InfluencerProfilePanel';
import { Tooltip } from '../components/layout/Tooltip';
import { influencers, campaigns, type Influencer } from '../data/mockData';
import './Shortlist.css';

/* ── Platform icon map (FA Brands) ── */
const PLATFORM_ICONS: Record<string, string> = {
  instagram: 'fab fa-instagram',
  tiktok:    'fab fa-tiktok',
  x:         'fab fa-twitter',
  youtube:   'fab fa-youtube',
  facebook:  'fab fa-facebook',
};

/* ────────────────────────────────────────────────────────────
   Column definitions
──────────────────────────────────────────────────────────── */
interface ColDef {
  key: string;
  label: string;
  section: 'audience' | 'influencer' | 'social';
  /** FA Brand class prefix for social per-platform cols */
  icon?: string;
  defaultOn: boolean;
  sortable?: boolean;
}

const COLUMN_DEFS: ColDef[] = [
  // ── Default-visible columns in table order ──
  { key: 'email',            label: 'Email',               section: 'influencer', defaultOn: true,  sortable: true  },
  { key: 'vetting',          label: 'Vetting Analysis',    section: 'influencer', defaultOn: true,  sortable: true  },
  { key: 'stage',            label: 'Stage',               section: 'influencer', defaultOn: true,  sortable: false },
  { key: 'audienceLocation', label: 'Audience Location',   section: 'audience',   defaultOn: true,  sortable: true  },
  { key: 'trueReach',        label: 'True Reach',          section: 'influencer', defaultOn: true,  sortable: true  },
  { key: 'engRate',          label: 'Avg. Eng. Rate',      section: 'social',     defaultOn: true,  sortable: true  },
  // ── Extra audience ──
  { key: 'audienceAge',      label: 'Audience Age',        section: 'audience',   defaultOn: false, sortable: false },
  { key: 'audienceGender',   label: 'Audience Gender',     section: 'audience',   defaultOn: false, sortable: false },
  // ── Extra influencer attributes ──
  { key: 'inviteStatus',     label: 'Invite Status',       section: 'influencer', defaultOn: false, sortable: false },
  { key: 'infLocation',      label: 'Influencer Location', section: 'influencer', defaultOn: false, sortable: false },
  { key: 'budget',           label: 'Budget',              section: 'influencer', defaultOn: false, sortable: true  },
  { key: 'tags',             label: 'Tags',                section: 'influencer', defaultOn: false, sortable: false },
  { key: 'notes',            label: 'Notes',               section: 'influencer', defaultOn: false, sortable: false },
  // ── Social Stats ──
  { key: 'totalFollowers',   label: 'Total Followers',     section: 'social',     defaultOn: false, sortable: true  },
  { key: 'engPerPost',       label: 'Avg. Eng./Post',      section: 'social',     defaultOn: false, sortable: false },
  { key: 'igFollowers',      label: 'Followers',    icon: 'fab fa-instagram', section: 'social', defaultOn: false, sortable: false },
  { key: 'ttFollowers',      label: 'Followers',    icon: 'fab fa-tiktok',    section: 'social', defaultOn: false, sortable: false },
  { key: 'ytSubscribers',    label: 'Subscribers',  icon: 'fab fa-youtube',   section: 'social', defaultOn: false, sortable: false },
];

const DEFAULT_VISIBLE = new Set(COLUMN_DEFS.filter(c => c.defaultOn).map(c => c.key));

/* ── parse "7.2M" / "1.4K" / "$18,000/post" to a number ── */
function parseNum(s: string | undefined | null): number {
  if (!s) return 0;
  const n = parseFloat(s.replace(/[^0-9.]/g, ''));
  if (s.includes('M')) return n * 1_000_000;
  if (s.includes('K')) return n * 1_000;
  return n;
}

/* ── tooltip label per column ── */
function colTooltip(key: string, inf: Influencer): string {
  switch (key) {
    case 'audienceLocation': return `${inf.audienceMatch}% audience match · ${inf.audienceLocation}`;
    case 'audienceAge':      return `Primary age group: ${inf.audienceAgeGroup ?? 'N/A'}`;
    case 'audienceGender':   return 'Audience gender breakdown';
    case 'vetting':          return `Authenticity: ${inf.authenticityScore}/100 · Brand Safety: ${inf.brandSafety}`;
    case 'email':            return inf.email ? inf.email : 'Email not found — use Fetch Emails';
    case 'stage':            return `Vetting status: ${inf.vettingStatus}`;
    case 'inviteStatus':     return 'Campaign invite status';
    case 'trueReach':        return `Estimated true reach: ${inf.trueReach}`;
    case 'infLocation':      return inf.location ?? 'Location unavailable';
    case 'budget':           return `Estimated price: ${inf.estimatedPrice ?? 'N/A'}`;
    case 'tags':             return 'Influencer tags';
    case 'notes':            return 'Internal notes';
    case 'totalFollowers':   return `Total followers: ${inf.followers}`;
    case 'engRate':          return `Average engagement rate: ${inf.engagementRate}%`;
    case 'engPerPost':       return `Average engagement per post: ${inf.engPerPost}`;
    case 'igFollowers':      return `Instagram followers`;
    case 'ttFollowers':      return `TikTok followers`;
    case 'ytSubscribers':    return `YouTube subscribers`;
    default: return key;
  }
}

/* ── cell value renderer ── */
function CellValue({ colKey, inf, vettingStarted = false }: { colKey: string; inf: Influencer; vettingStarted?: boolean }) {
  switch (colKey) {
    case 'audienceLocation':
      return (
        <span className="sl-cell__location">
          <span className="sl-cell__flag">🇺🇸</span>
          <span className="sl-cell__pct">{inf.audienceMatch}%</span>
        </span>
      );
    case 'audienceAge':
      return <span>{inf.audienceAgeGroup ?? '–'}</span>;
    case 'audienceGender':
      return <span className="sl-dash">–</span>;
    case 'email':
      return inf.email
        ? <span className="sl-cell__email">{inf.email}</span>
        : (
          <span className="shortlist-table__missing-chip">
            <i className="fas fa-exclamation-circle" /> Missing Email
          </span>
        );
    case 'vetting': {
      if (!vettingStarted) {
        return (
          <span className="sl-vetting-badge sl-vetting--none">
            <i className="far fa-clock" /> No Analysis Yet
          </span>
        );
      }
      const score = inf.authenticityScore;
      const cls = inf.brandSafety === 'flag' || score < 70  ? 'sl-vetting--fail'
                : score < 85                                 ? 'sl-vetting--warn'
                :                                              'sl-vetting--pass';
      const icon = inf.brandSafety === 'flag' || score < 70 ? 'fas fa-exclamation-circle' : 'fas fa-shield-alt';
      return (
        <span className={`sl-vetting-badge ${cls}`}>
          <i className={icon} />
          {score}
        </span>
      );
    }
    case 'stage': {
      const label = inf.vettingStatus === 'approved' ? 'Approved'
                  : inf.vettingStatus === 'declined' ? 'Declined'
                  : 'Pending';
      return <span className={`sl-stage-chip sl-stage-chip--${inf.vettingStatus}`}>{label}</span>;
    }
    case 'inviteStatus':
      return <span className="sl-dash">–</span>;
    case 'trueReach':
      return <span>{inf.trueReach}</span>;
    case 'infLocation':
      return <span>{inf.location ?? '–'}</span>;
    case 'budget':
      return <span>{inf.estimatedPrice ?? '–'}</span>;
    case 'tags':
      return <span className="sl-dash">–</span>;
    case 'notes':
      return <span className="sl-dash">–</span>;
    case 'totalFollowers':
      return <span>{inf.followers}</span>;
    case 'engRate':
      return <span>{inf.engagementRate}%</span>;
    case 'engPerPost':
      return <span>{inf.engPerPost}</span>;
    case 'igFollowers':
      return inf.platforms.includes('instagram') ? <span>{inf.followers}</span> : <span className="sl-dash">–</span>;
    case 'ttFollowers':
      return inf.platforms.includes('tiktok') ? <span>{inf.followers}</span> : <span className="sl-dash">–</span>;
    case 'ytSubscribers':
      return inf.platforms.includes('youtube') ? <span>{inf.followers}</span> : <span className="sl-dash">–</span>;
    default:
      return <span className="sl-dash">–</span>;
  }
}

/* ────────────────────────────────────────────────────────────
   Row action menu
──────────────────────────────────────────────────────────── */
const ROW_MENU_ITEMS = [
  { label: 'Remove From List',     icon: 'fas fa-times',      danger: true  },
  { label: 'Run Vetting Analysis', icon: 'fas fa-shield-alt', danger: false },
  { label: 'Fetch Emails',         icon: 'fas fa-envelope',   danger: false },
  { label: 'Add Influencer Tag',   icon: 'fas fa-tag',        danger: false },
  { label: 'Create PDF Report',    icon: 'fas fa-file-pdf',   danger: false },
];

function InfluencerRowMenu({ influencerId, onRemove }: { influencerId: string; onRemove: (id: string) => void }) {
  const [open, setOpen]   = useState(false);
  const btnRef  = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey  = (e: KeyboardEvent)  => { if (e.key === 'Escape') setOpen(false); };
    const onDown = (e: MouseEvent) => {
      if (menuRef.current?.contains(e.target as Node) || btnRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  const rect = btnRef.current?.getBoundingClientRect();

  const handleItemClick = (label: string) => {
    if (label === 'Remove From List') {
      onRemove(influencerId);
    }
    setOpen(false);
  };

  return (
    <>
      <button
        ref={btnRef}
        className={`shortlist-table__more${open ? ' shortlist-table__more--open' : ''}`}
        onClick={() => setOpen(v => !v)}
        aria-label="Row actions"
      >
        <i className="fas fa-ellipsis-v" />
      </button>

      {open && rect && createPortal(
        <div
          ref={menuRef}
          className="row-menu"
          style={{ top: rect.bottom + 4, right: document.documentElement.clientWidth - rect.right }}
        >
          {ROW_MENU_ITEMS.map(item => (
            <button
              key={item.label}
              className={`row-menu__item${item.danger ? ' row-menu__item--danger' : ''}`}
              onClick={() => handleItemClick(item.label)}
            >
              <i className={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}

/* ────────────────────────────────────────────────────────────
   Column Picker — trigger button
──────────────────────────────────────────────────────────── */
function ColumnPickerButton({ onClick, open }: { onClick: () => void; open: boolean }) {
  return (
    <button
      className={`col-picker-btn${open ? ' col-picker-btn--open' : ''}`}
      onClick={onClick}
      title="Choose columns"
    >
      <i className="fas fa-columns col-picker-btn__icon" />
      <i className={`far col-picker-btn__chevron${open ? ' fa-chevron-up' : ' fa-chevron-down'}`} />
    </button>
  );
}

/* ────────────────────────────────────────────────────────────
   Column Picker — modal
──────────────────────────────────────────────────────────── */
function ColumnPickerModal({
  open, onClose, colSet, onToggle,
}: {
  open: boolean;
  onClose: () => void;
  colSet: Set<string>;
  onToggle: (key: string) => void;
}) {
  if (!open) return null;

  const bySection = (s: ColDef['section']) => COLUMN_DEFS.filter(c => c.section === s);

  const ColItem = ({ col }: { col: ColDef }) => {
    const checked = colSet.has(col.key);
    return (
      <div className="col-picker__item" onClick={() => onToggle(col.key)}>
        <i className={`far ${checked ? 'fa-check-square col-picker__cb--on' : 'fa-square col-picker__cb--off'}`} />
        {col.icon && <i className={`${col.icon} col-picker__platform-icon`} />}
        <span className="col-picker__item-label">{col.label}</span>
      </div>
    );
  };

  const Section = ({ title, cols }: { title: string; cols: ColDef[] }) => (
    <div className="col-picker__section">
      <div className="col-picker__section-title">{title}</div>
      <div className="col-picker__section-items">
        {cols.map(col => <ColItem key={col.key} col={col} />)}
      </div>
    </div>
  );

  return createPortal(
    <div className="col-picker-overlay" onMouseDown={onClose}>
      <div className="col-picker-modal" onMouseDown={e => e.stopPropagation()}>

        {/* Header */}
        <div className="col-picker-header">
          <div className="col-picker-header__left">
            <span className="col-picker-header__title">Columns</span>
            <span className="col-picker-header__sep" />
            <span className="col-picker-header__sub">Pre-selected based on your search prompt</span>
          </div>
          <button className="col-picker-header__close" onClick={onClose}>
            <i className="fas fa-times" />
          </button>
        </div>
        <div className="col-picker-hr" />

        {/* Body */}
        <div className="col-picker-body">
          <Section title="Audience Criterias"    cols={bySection('audience')} />
          <Section title="Influencer Attributes" cols={bySection('influencer')} />
          <Section title="Social Stats"          cols={bySection('social')} />
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ────────────────────────────────────────────────────────────
   Main page
──────────────────────────────────────────────────────────── */
export function Shortlist() {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign    = campaigns.find(c => c.id === id);
  const [shortlisted, setShortlisted] = useState(() => influencers.filter(i => i.vettingStatus === 'approved'));
  const [viewSortBy, setViewSortBy] = useState('Match Relevance');
  const [viewShowFilter, setViewShowFilter] = useState('All');

  const handleRemove = (infId: string) => {
    setShortlisted(prev => prev.filter(i => i.id !== infId));
  };

  const displayedRows = useMemo(() => {
    let list = [...shortlisted];
    // Filter
    if (viewShowFilter === 'Approved') list = list.filter(i => i.vettingStatus === 'approved');
    else if (viewShowFilter === 'Declined') list = list.filter(i => i.vettingStatus === 'declined');
    else if (viewShowFilter === 'Pending') list = list.filter(i => i.vettingStatus === 'pending');
    // Sort
    if (viewSortBy === 'Match Relevance') list.sort((a, b) => b.audienceMatch - a.audienceMatch);
    else if (viewSortBy === 'Influence') list.sort((a, b) => b.score - a.score);
    else if (viewSortBy === 'Total Followers') list.sort((a, b) => parseNum(b.followers) - parseNum(a.followers));
    else if (viewSortBy === 'Eng. Rate') list.sort((a, b) => b.engagementRate - a.engagementRate);
    return list;
  }, [shortlisted, viewSortBy, viewShowFilter]);

  /* selection */
  const [selected, setSelected] = useState<string[]>([]);
  const allSelected  = displayedRows.length > 0 && selected.length === displayedRows.length;
  const someSelected = selected.length > 0 && !allSelected;

  const handleSelectAll = () =>
    setSelected(allSelected ? [] : displayedRows.map(i => i.id));
  const toggleSelect = (id: string) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  /* profile panel */
  const [profilePanelInf, setProfilePanelInf] = useState<Influencer | null>(null);

  /* column visibility */
  const [visibleCols, setVisibleCols] = useState<Set<string>>(new Set(DEFAULT_VISIBLE));
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const toggleCol = (key: string) =>
    setVisibleCols(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  /* vetting */
  const [vettingStarted, setVettingStarted] = useState(false);

  /* sorting */
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: string) => {
    if (sortCol === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(key);
      setSortDir('asc');
    }
  };

  const visibleColDefs = useMemo(
    () => COLUMN_DEFS.filter(c => visibleCols.has(c.key)),
    [visibleCols],
  );

  const sortedRows = useMemo(() => {
    if (!sortCol) return displayedRows;
    return [...displayedRows].sort((a, b) => {
      let av: string | number = 0, bv: string | number = 0;
      switch (sortCol) {
        case 'email':            av = a.email ?? ''; bv = b.email ?? ''; break;
        case 'audienceLocation': av = a.audienceLocation; bv = b.audienceLocation; break;
        case 'trueReach':        av = parseNum(a.trueReach); bv = parseNum(b.trueReach); break;
        case 'totalFollowers':   av = parseNum(a.followers); bv = parseNum(b.followers); break;
        case 'engRate':          av = a.engagementRate; bv = b.engagementRate; break;
        case 'vetting':          av = a.authenticityScore; bv = b.authenticityScore; break;
        case 'budget':           av = parseNum(a.estimatedPrice); bv = parseNum(b.estimatedPrice); break;
        default: return 0;
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ?  1 : -1;
      return 0;
    });
  }, [shortlisted, sortCol, sortDir]);

  const handleChatAction = (action: string) => {
    if (action === 'Send Outreach') navigate(`/agent/${id}/outreach?tab=outreach`);
    if (action === 'start-vetting') setVettingStarted(true);
  };

  return (
    <div className="app-shell">
      <Sidebar mode="campaign" campaignName={campaign?.name} />
      <div className="split-view">

        {/* ── Live AI chat panel ── */}
        <ChatPanel context="shortlist" onAction={handleChatAction} />

        {/* ── Shortlist Table ── */}
        <main className="split-view__main">

          {/* Toolbar */}
          <div className="shortlist-toolbar">
            <div className="shortlist-toolbar__left">
              <span className="shortlist-toolbar__count">
                <i className="fas fa-tasks" /> {shortlisted.length} Shortlisted
                {displayedRows.length !== shortlisted.length && ` (${displayedRows.length} shown)`}
              </span>
            </div>
            <div className="shortlist-toolbar__right">
              <ViewControlDropdown
                label="Sort by"
                value="Match Relevance"
                options={['Match Relevance', 'Influence', 'Total Followers', 'Eng. Rate']}
                onChange={setViewSortBy}
              />
              <ViewControlDropdown
                label="Show"
                value="All"
                options={['All', 'Approved', 'Declined', 'Pending']}
                onChange={setViewShowFilter}
              />
              <ColumnPickerButton
                onClick={() => setColPickerOpen(v => !v)}
                open={colPickerOpen}
              />
            </div>
          </div>

          {/* Table body */}
          <div className="shortlist-body-wrap">
            <div className="shortlist-table-wrap">
              <table className="shortlist-table">
                <thead>
                  <tr>
                    {/* Checkbox */}
                    <th className="shortlist-table__th-check">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={el => { if (el) el.indeterminate = someSelected; }}
                        onChange={handleSelectAll}
                        title="Select all"
                      />
                    </th>

                    {/* Name */}
                    <th className="shortlist-table__th-name">Name</th>

                    {/* Dynamic columns */}
                    {visibleColDefs.map(col => {
                      const sorted = sortCol === col.key;
                      return (
                        <th
                          key={col.key}
                          className={[
                            'shortlist-table__th-data',
                            col.sortable ? 'shortlist-table__th--sortable' : '',
                            sorted      ? 'shortlist-table__th--sorted'   : '',
                          ].join(' ')}
                          onClick={col.sortable ? () => handleSort(col.key) : undefined}
                        >
                          <span className="shortlist-table__th-inner">
                            {col.icon && <i className={`${col.icon} sl-th-platform`} />}
                            {col.label}
                            {sorted && (
                              <i className={`fas fa-chevron-${sortDir === 'asc' ? 'up' : 'down'} sl-sort-chevron`} />
                            )}
                          </span>
                        </th>
                      );
                    })}

                    {/* Actions */}
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {sortedRows.map(inf => (
                    <tr
                      key={inf.id}
                      className={selected.includes(inf.id) ? 'shortlist-table__row--selected' : ''}
                    >
                      {/* Checkbox */}
                      <td className="shortlist-table__td-check">
                        <input
                          type="checkbox"
                          checked={selected.includes(inf.id)}
                          onChange={() => toggleSelect(inf.id)}
                        />
                      </td>

                      {/* Avatar + Name + Platforms */}
                      <td className="shortlist-table__td-name">
                        <div className="shortlist-table__name-cell">
                          <img
                            src={inf.avatar}
                            alt={inf.name}
                            className="shortlist-table__avatar"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setProfilePanelInf(inf)}
                          />
                          <div className="shortlist-table__name-wrap">
                            <div className="shortlist-table__name">{inf.name}</div>
                            <div className="shortlist-table__platforms">
                              {inf.platforms.slice(0, 5).map(p => {
                                const cls = PLATFORM_ICONS[p];
                                return cls
                                  ? <i key={p} className={`${cls} sl-platform-icon sl-platform-icon--${p}`} />
                                  : null;
                              })}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Dynamic cells */}
                      {visibleColDefs.map(col => (
                        <td key={col.key} className="shortlist-table__td-center">
                          <Tooltip label={colTooltip(col.key, inf)} placement="above" enabled>
                            <CellValue colKey={col.key} inf={inf} vettingStarted={vettingStarted} />
                          </Tooltip>
                        </td>
                      ))}

                      {/* Row menu */}
                      <td className="shortlist-table__td-actions">
                        <InfluencerRowMenu influencerId={inf.id} onRemove={handleRemove} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>

      {/* Column picker modal */}
      <ColumnPickerModal
        open={colPickerOpen}
        onClose={() => setColPickerOpen(false)}
        colSet={visibleCols}
        onToggle={toggleCol}
      />

      <InfluencerProfilePanel
        influencer={profilePanelInf}
        onClose={() => setProfilePanelInf(null)}
      />
    </div>
  );
}
