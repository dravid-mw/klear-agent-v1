import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { TopNav } from './components/layout/TopNav';
import { ChatProvider } from './components/agent/ChatContext';
import { CreditsProvider } from './context/CreditsContext';
import { AllProjects } from './pages/AllProjects';
import { AgentChat } from './pages/AgentChat';
import { Candidates } from './pages/Candidates';
import { Shortlist } from './pages/Shortlist';
import { Outreach } from './pages/Outreach';
import { AgentDashboard } from './pages/AgentDashboard';
import { AgentSettings } from './pages/AgentSettings';

/**
 * Wraps all campaign-specific routes in a ChatProvider keyed by campaign ID.
 * Each campaign gets its own isolated, persistent chat history.
 * The `key` prop on ChatProvider resets the store if you switch campaigns.
 */
function CampaignRoutes() {
  const { id } = useParams<{ id: string }>();
  return (
    <ChatProvider key={id}>
      <Routes>
        <Route index element={<AgentChat />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="shortlist" element={<Shortlist />} />
        <Route path="outreach" element={<Outreach />} />
        <Route path="dashboard" element={<AgentDashboard />} />
        <Route path="settings" element={<AgentSettings />} />
      </Routes>
    </ChatProvider>
  );
}

export function App() {
  return (
    <CreditsProvider>
    <BrowserRouter>
      <TopNav />
      <Routes>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<AllProjects />} />
        <Route path="/agent/:id/*" element={<CampaignRoutes />} />
      </Routes>
    </BrowserRouter>
    </CreditsProvider>
  );
}
