import React, { useEffect, useMemo, useState } from 'react';

import { createTask, fetchMeetings, fetchTasks } from '../services/api';

export default function AIHubTasks() {
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const [meetings, setMeetings] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [meetingId, setMeetingId] = useState('');
  const [text, setText] = useState('');
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refresh = async () => {
    if (!user) return;
    const [m, t] = await Promise.all([fetchMeetings(user.email), fetchTasks(user.email)]);
    setMeetings(m.data.meetings || []);
    setTasks(t.data.tasks || []);
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError('');
        await refresh();
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Failed to load tasks');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!meetingId && meetings[0]?._id) {
      setMeetingId(meetings[0]._id);
    }
  }, [meetings, meetingId]);

  const onCreate = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!text.trim()) return;

    setCreating(true);
    setMessage('');
    setError('');

    try {
      await createTask({
        meetingId: meetingId || undefined,
        ownerEmail: user.email,
        ownerRole: user.role,
        text: text.trim(),
      });

      setText('');
      await refresh();
      setMessage('Task created!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold">Tasks</h1>
      <p className="text-slate-600 mt-1">AI-detected tasks and assignments derived from transcripts.</p>

      {error ? <p className="mt-4 text-red-700 font-semibold">{error}</p> : null}

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Add a Task</h2>
        <form onSubmit={onCreate} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1" htmlFor="task-meeting">
              Meeting (optional)
            </label>
            <select
              id="task-meeting"
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-4 focus:ring-indigo-200"
            >
              <option value="">No meeting</option>
              {meetings.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1" htmlFor="task-text">
              Task Text
            </label>
            <input
              id="task-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g., Follow up with teacher, review notes..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-4 focus:ring-indigo-200"
              required
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full rounded-xl bg-indigo-600 text-white py-3 font-bold hover:bg-indigo-700 disabled:opacity-60"
          >
            {creating ? 'Creating...' : 'Create Task'}
          </button>

          {message ? <p className="text-sm font-semibold text-green-700">{message}</p> : null}
        </form>
      </section>

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Your Tasks</h2>
        {loading ? (
          <p className="mt-4 text-slate-600">Loading...</p>
        ) : tasks.length ? (
          <div className="mt-4 space-y-3">
            {tasks.map((t) => (
              <div key={t._id} className="border border-slate-200 rounded-xl p-4">
                <p className="font-extrabold">{t.text}</p>
                <p className="text-sm text-slate-600 mt-1">
                  Status: {t.status} {t.meetingId?.title ? `• ${t.meetingId.title}` : ''}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-slate-600">No tasks yet. Generate a summary from Live Meeting to create tasks.</p>
        )}
      </section>
    </div>
  );
}

