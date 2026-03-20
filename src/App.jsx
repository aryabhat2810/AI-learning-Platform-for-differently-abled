import React from 'react';
import AuthPage from './pages/AuthPage';
import AIHubLayout from './pages/AIHubLayout';
import AIHubDashboard from './pages/AIHubDashboard';
import AIHubMeetings from './pages/AIHubMeetings';
import AIHubLiveMeeting from './pages/AIHubLiveMeeting';
import AIHubSummary from './pages/AIHubSummary';
import AIHubTranscripts from './pages/AIHubTranscripts';
import AIHubTasks from './pages/AIHubTasks';
import AIHubSettings from './pages/AIHubSettings';
import { Navigate, Route, Routes } from 'react-router-dom';

function App() {
  return (
    <div className="App w-full min-h-screen">
      <Routes>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/hub" element={<AIHubLayout />}>
          <Route index element={<AIHubDashboard />} />
          <Route path="meetings" element={<AIHubMeetings />} />
          <Route path="meetings/:meetingId/live" element={<AIHubLiveMeeting />} />
          <Route path="meetings/:meetingId/summary" element={<AIHubSummary />} />
          <Route path="transcripts" element={<AIHubTranscripts />} />
          <Route path="tasks" element={<AIHubTasks />} />
          <Route path="settings" element={<AIHubSettings />} />
        </Route>
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </div>
  );
}

export default App;
