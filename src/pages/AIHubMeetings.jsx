import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { createMeeting, fetchMeetings } from '../services/api';

export default function AIHubMeetings() {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const [title, setTitle] = useState('');
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetchMeetings(user.email);
        if (cancelled) return;
        setMeetings(res.data.meetings || []);
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Failed to load meetings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const onCreateMeeting = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!user) return;

    setCreating(true);
    setError('');
    try {
      const res = await createMeeting({
        title: title.trim(),
        ownerEmail: user.email,
        ownerRole: user.role,
      });

      const meeting = res.data.meeting;
      setTitle('');
      const refreshed = await fetchMeetings(user.email);
      setMeetings(refreshed.data.meetings || []);
      navigate(`/hub/meetings/${meeting._id}/live`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create meeting');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold">Meetings</h1>
      <p className="text-slate-600 mt-1">Start or continue an accessible live learning session.</p>

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Start a Meeting</h2>
        <form onSubmit={onCreateMeeting} className="mt-4 space-y-4">
          <div>
            <label htmlFor="meeting-title" className="block text-sm font-semibold text-slate-700 mb-1">
              Meeting Title
            </label>
            <input
              id="meeting-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Math Lesson with Live Captions"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-4 focus:ring-indigo-200"
              required
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="w-full rounded-xl bg-indigo-600 text-white py-3 font-bold hover:bg-indigo-700 disabled:opacity-60"
          >
            {creating ? 'Creating...' : 'Start / Join'}
          </button>
          {error ? <p className="text-red-700 font-semibold">{error}</p> : null}
        </form>
      </section>

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Your Meetings</h2>
        {loading ? (
          <p className="mt-4 text-slate-600">Loading...</p>
        ) : meetings.length ? (
          <div className="mt-4 space-y-3">
            {meetings.map((m) => (
              <div key={m._id} className="border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold">{m.title}</p>
                    <p className="text-sm text-slate-600">{m.status}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/hub/meetings/${m._id}/live`)}
                    className="rounded-xl bg-slate-100 text-slate-900 px-4 py-2 font-semibold"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-slate-600">No meetings yet.</p>
        )}
      </section>
    </div>
  );
}

