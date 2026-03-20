import React, { useEffect, useState } from 'react';

import { fetchMeetings, searchTranscripts } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function AIHubDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [recentTranscripts, setRecentTranscripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('user') || 'null');
      setUser(stored);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError('');

        const [m, t] = await Promise.all([
          fetchMeetings(user.email),
          searchTranscripts({ ownerEmail: user.email, query: '', limit: 6 }),
        ]);

        if (cancelled) return;
        setMeetings(m.data.meetings || []);
        setRecentTranscripts(t.data.transcripts || []);
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold">Dashboard</h1>
      <p className="text-slate-600 mt-1">Overview of meetings and recent AI-ready transcripts.</p>

      {error ? <p className="mt-4 text-red-700 font-semibold">{error}</p> : null}

      {loading ? (
        <p className="mt-6 text-slate-600">Loading...</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-xl font-bold">Recent Meetings</h2>
            {meetings.length ? (
              <div className="mt-4 space-y-3">
                {meetings.slice(0, 5).map((m) => (
                  <div key={m._id} className="border border-slate-200 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-extrabold">{m.title}</p>
                        <p className="text-sm text-slate-600">{m.status}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/hub/meetings/${m._id}/live`)}
                        className="rounded-xl bg-indigo-600 text-white px-4 py-2 font-semibold"
                      >
                        Live
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-slate-600">No meetings yet. Start one from the Meetings tab.</p>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-xl font-bold">Recent Transcripts</h2>
            {recentTranscripts.length ? (
              <div className="mt-4 space-y-3">
                {recentTranscripts.map((t) => (
                  <div key={t._id} className="border border-slate-200 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-extrabold">{t.meetingId?.title || 'Meeting'}</p>
                        <p className="text-sm text-slate-600">
                          {String(t.text).slice(0, 120)}
                          {t.text.length > 120 ? '...' : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/hub/meetings/${t.meetingId?._id}/live`)}
                        className="rounded-xl bg-slate-100 text-slate-900 px-4 py-2 font-semibold"
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-slate-600">No transcripts yet.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

