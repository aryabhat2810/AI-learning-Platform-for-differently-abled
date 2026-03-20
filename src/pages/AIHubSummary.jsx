import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { fetchInsights } from '../services/api';

export default function AIHubSummary() {
  const navigate = useNavigate();
  const { meetingId } = useParams();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const [loading, setLoading] = useState(true);
  const [insight, setInsight] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetchInsights(meetingId);
        if (cancelled) return;
        setInsight(res.data.insight || null);
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Failed to load summary');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [meetingId, user]);

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold">Meeting Summary</h1>
      <p className="text-slate-600 mt-1">AI-generated summary and action items (from latest transcript).</p>

      {error ? <p className="mt-4 text-red-700 font-semibold">{error}</p> : null}

      {loading ? (
        <p className="mt-6 text-slate-600">Loading...</p>
      ) : insight ? (
        <div className="mt-6 space-y-5">
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-xl font-bold">Summary</h2>
            <p className="mt-3 whitespace-pre-wrap">{insight.summary || ''}</p>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-xl font-bold">Action Items</h2>
            {insight.actionItems?.length ? (
              <ul className="mt-3 list-disc pl-6 space-y-2">
                {insight.actionItems.map((a, idx) => (
                  <li key={`${a}-${idx}`} className="text-slate-800">{a}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-slate-600">No action items found.</p>
            )}

            <div className="mt-5 flex flex-col md:flex-row gap-3">
              <button
                type="button"
                onClick={() => navigate('/hub/tasks')}
                className="flex-1 rounded-xl bg-indigo-600 text-white py-3 font-bold hover:bg-indigo-700"
              >
                Go to Tasks
              </button>
              <button
                type="button"
                onClick={() => navigate(`/hub/meetings/${meetingId}/live`)}
                className="flex-1 rounded-xl bg-slate-100 text-slate-900 py-3 font-bold hover:bg-slate-200"
              >
                Back to Live
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-slate-600">No insights found yet. Generate AI insights from the Live Meeting screen.</p>
          <button
            type="button"
            onClick={() => navigate(`/hub/meetings/${meetingId}/live`)}
            className="mt-4 rounded-xl bg-indigo-600 text-white py-3 px-4 font-bold hover:bg-indigo-700"
          >
            Go to Live Meeting
          </button>
        </div>
      )}
    </div>
  );
}

