import { useNavigate } from 'react-router-dom';
import { campaigns, type Campaign } from '../data/mockData';
import { Sidebar } from '../components/layout/Sidebar';
import './AllProjects.css';

function StatItem({ icon, label, value }: { icon: string; label: string; value: string | number | null }) {
  return (
    <div className="stat-item">
      <div className="stat-item__label">
        <i className={`fa-solid ${icon} stat-item__icon`} />
        {label}
      </div>
      <div className="stat-item__value">{value ?? '–'}</div>
    </div>
  );
}

function CampaignCard({ campaign }: { campaign: Campaign }) {
  const navigate = useNavigate();

  return (
    <div className="campaign-card ds-card">
      <div className="campaign-card__header">
        <span className="campaign-card__date">{campaign.date}</span>
        <button className="campaign-card__menu">
          <i className="fa-solid fa-ellipsis-vertical" />
        </button>
      </div>
      <h3 className="campaign-card__name">{campaign.name}</h3>
      <span className={`ds-badge ds-badge--${campaign.status}`}>{campaign.status}</span>

      <div className="campaign-card__stats">
        <StatItem icon="fa-user-check"  label="Influencers Found" value={campaign.influencersFound} />
        <StatItem icon="fa-users"       label="Shortlisted"       value={campaign.shortlisted} />
        <StatItem icon="fa-envelope"    label="Contacted"         value={campaign.contacted} />
        <StatItem icon="fa-star"        label="Recruited"         value={campaign.recruited} />
      </div>

      <div className="campaign-card__meta">
        <div>
          <div className="campaign-card__meta-label">Goal</div>
          <div className="campaign-card__meta-value">{campaign.goal}</div>
        </div>
        <div>
          <div className="campaign-card__meta-label">Budget</div>
          <div className="campaign-card__meta-value">{campaign.budget}</div>
        </div>
      </div>

      <button className="campaign-card__cta btn-tertiary btn-tertiary--sm" onClick={() => navigate(`/agent/${campaign.id}`)}>
        Enter Agent <i className="fa-solid fa-arrow-right" />
      </button>
    </div>
  );
}

export function AllProjects() {
  const navigate = useNavigate();
  return (
    <div className="app-shell">
      <Sidebar mode="projects" />
      <main className="all-projects">
        <div className="all-projects__grid">
          {campaigns.map(c => <CampaignCard key={c.id} campaign={c} />)}
          <button className="new-campaign-card ds-card" onClick={() => navigate('/agent/new')}>
            <div className="new-campaign-card__plus">
              <i className="fa-solid fa-plus" />
            </div>
            <span>New Campaign</span>
          </button>
        </div>
      </main>
    </div>
  );
}
