import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  fetchMeetingTranscripts,
  generateInsights,
  saveMeetingTranscript,
} from '../services/api';

export default function AIHubLiveMeeting() {
  const navigate = useNavigate();
  const { meetingId } = useParams();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const [transcriptText, setTranscriptText] = useState('');
  const [saving, setSaving] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const [transcripts, setTranscripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshTranscripts = async () => {
    if (!user) return;
    const res = await fetchMeetingTranscripts(meetingId, user.email);
    setTranscripts(res.data.transcripts || []);
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError('');
        await refreshTranscripts();
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Failed to load transcript');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, meetingId]);

  const onSaveTranscript = async (e) => {
    e.preventDefault();
    if (!user) return;
    const text = transcriptText.trim();
    if (!text) return;

    setSaving(true);
    setError('');
    try {
      await saveMeetingTranscript(meetingId, {
        ownerEmail: user.email,
        ownerRole: user.role,
        text,
      });
      setTranscriptText('');
      await refreshTranscripts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save transcript');
    } finally {
      setSaving(false);
    }
  };

  const onGenerateSummary = async () => {
    if (!user) return;
    setSummaryLoading(true);
    setError('');
    try {
      await generateInsights(meetingId, {
        ownerEmail: user.email,
        ownerRole: user.role,
      });
      navigate(`/hub/meetings/${meetingId}/summary`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate summary');
    } finally {
      setSummaryLoading(false);
    }
  };

  const latestMeetingTitle = transcripts[0]?.meetingId?.title;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold">Live Meeting</h1>
      <p className="text-slate-600 mt-1">{latestMeetingTitle ? `Now: ${latestMeetingTitle}` : `Meeting: ${meetingId}`}</p>

      {error ? <p className="mt-4 text-red-700 font-semibold">{error}</p> : null}

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Real-time Transcription (MVP)</h2>
        <p className="text-sm text-slate-600 mt-1">
          MVP behavior: paste or type transcript text here and save it. Backend will generate summaries from the latest transcript.
        </p>

        <form onSubmit={onSaveTranscript} className="mt-4 space-y-4">
          <div>
            <label htmlFor="transcript" className="block text-sm font-semibold text-slate-700 mb-1">
              Transcript Text
            </label>
            <textarea
              id="transcript"
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-4 focus:ring-indigo-200 min-h-[140px]"
              placeholder="Type what the speaker says (or paste a captured transcript)..."
            />
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-indigo-600 text-white py-3 font-bold hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Transcript'}
            </button>

            <button
              type="button"
              onClick={onGenerateSummary}
              disabled={summaryLoading}
              className="flex-1 rounded-xl bg-slate-900 text-white py-3 font-bold hover:bg-slate-800 disabled:opacity-60"
            >
              {summaryLoading ? 'Generating...' : 'Generate AI Insights'}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Saved Transcript Segments</h2>
        {loading ? (
          <p className="mt-4 text-slate-600">Loading...</p>
        ) : transcripts.length ? (
          <div className="mt-4 space-y-3">
            {transcripts.map((t) => (
              <div key={t._id} className="border border-slate-200 rounded-xl p-4">
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{t.text}</p>
                <p className="text-xs text-slate-500 mt-2">
                  {new Date(t.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-slate-600">No transcript saved yet.</p>
        )}
      </section>
    </div>
  );
}

