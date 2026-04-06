import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import { influencers, campaigns } from '../data/mockData';
import './Shortlist.css';

export function Shortlist() {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign = campaigns.find(c => c.id === id);
  const shortlisted = influencers.filter(i => i.vettingStatus === 'approved');
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelect = (infId: string) => {
    setSelected(prev =>
      prev.includes(infId) ? prev.filter(x => x !== infId) : [...prev, infId]
    );
  };

  const handleChatAction = (action: string) => {
    if (action === 'Run Analysis') {
      // Could open an analysis modal in future
    } else if (action === 'Send Outreach') {
      navigate(`/agent/${id}/outreach?tab=outreach`);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar mode="campaign" campaignName={campaign?.name} />
      <div className="split-view">

        {/* ── Live AI chat panel ── */}
        <ChatPanel
          context="candidates"
          onAction={handleChatAction}
        />

        {/* ── Shortlist Table ── */}
        <main className="split-view__main">
          <div className="shortlist-toolbar">
            <div className="shortlist-toolbar__left">
              <span className="shortlist-toolbar__count">
                <i className="fa-solid fa-list-check" /> {shortlisted.length} Shortlisted
              </span>
              <button className="btn-secondary btn-secondary--sm">
                <i className="fa-solid fa-wand-magic-sparkles" /> Run Analysis
              </button>
            </div>
            <div className="shortlist-toolbar__right">
              <button className="btn-secondary btn-secondary--sm">
                <i className="fa-solid fa-arrow-up-wide-short" /> Sort
              </button>
              <button className="btn-secondary btn-secondary--sm">
                <i className="fa-solid fa-sliders" /> Filter
              </button>
            </div>
          </div>

          <div className="shortlist-table-wrap">
            <table className="shortlist-table">
              <thead>
                <tr>
                  <th><input type="checkbox" /></th>
                  <th colSpan={2}>Name</th>
                  <th className="shortlist-table__sort">
                    Email <i className="fa-solid fa-sort fa-xs" />
                  </th>
                  <th>Analysis</th>
                  <th>Audience Location</th>
                  <th>Eng. Rate</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {shortlisted.map(inf => (
                  <tr key={inf.id} className={selected.includes(inf.id) ? 'shortlist-table__row--selected' : ''}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.includes(inf.id)}
                        onChange={() => toggleSelect(inf.id)}
                      />
                    </td>
                    <td>
                      <img src={inf.avatar} alt={inf.name} className="shortlist-table__avatar" />
                    </td>
                    <td>
                      <div className="shortlist-table__name">{inf.name}</div>
                      <div className="shortlist-table__platforms">
                        {inf.platforms.slice(0, 4).map(p => (
                          <span key={p} className="shortlist-table__platform">{p[0].toUpperCase()}</span>
                        ))}
                      </div>
                    </td>
                    <td className="shortlist-table__email">
                      {inf.email
                        ? <span className="shortlist-table__email-val">{inf.email}</span>
                        : <span className="shortlist-table__fetching">
                            <i className="fa-solid fa-rotate fa-spin" /> Fetching
                          </span>
                      }
                    </td>
                    <td><span className="shortlist-table__dash">–</span></td>
                    <td>
                      <span className="shortlist-table__flag">🇺🇸</span>
                      <span className="shortlist-table__pct">{inf.audienceMatch}%</span>
                    </td>
                    <td>{inf.engagementRate}%</td>
                    <td>
                      <button className="shortlist-table__more">
                        <i className="fa-solid fa-ellipsis-vertical" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selected.length > 0 && (
            <div className="shortlist-footer">
              <span>{selected.length} selected</span>
              <button
                className="btn-primary"
                onClick={() => navigate(`/agent/${id}/outreach?tab=outreach`)}
              >
                <i className="fa-solid fa-paper-plane" /> Start Outreach
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
