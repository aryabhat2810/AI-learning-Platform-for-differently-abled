import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { searchTranscripts } from '../services/api';

export default function AIHubTranscripts() {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(20);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const runSearch = async (q) => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const res = await searchTranscripts({ query: q, ownerEmail: user.email, limit });
      setResults(res.data.transcripts || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search transcripts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    runSearch('');
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold">Transcripts</h1>
      <p className="text-slate-600 mt-1">Searchable meeting transcripts with AI-ready text.</p>

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="transcript-query" className="block text-sm font-semibold text-slate-700 mb-1">
              Search Query
            </label>
            <input
              id="transcript-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type keywords to search..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-4 focus:ring-indigo-200"
            />
          </div>
          <div className="w-full md:w-40">
            <label htmlFor="transcript-limit" className="block text-sm font-semibold text-slate-700 mb-1">
              Limit
            </label>
            <input
              id="transcript-limit"
              type="number"
              min={1}
              max={50}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-4 focus:ring-indigo-200"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col md:flex-row gap-3">
          <button
            type="button"
            onClick={() => runSearch(query)}
            className="flex-1 rounded-xl bg-indigo-600 text-white py-3 font-bold hover:bg-indigo-700"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => runSearch('')}
            className="flex-1 rounded-xl bg-slate-100 text-slate-900 py-3 font-bold hover:bg-slate-200"
          >
            Clear Search
          </button>
        </div>

        {error ? <p className="mt-4 text-red-700 font-semibold">{error}</p> : null}
      </section>

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Results</h2>
        {loading ? (
          <p className="mt-4 text-slate-600">Loading...</p>
        ) : results.length ? (
          <div className="mt-4 space-y-3">
            {results.map((t) => (
              <div key={t._id} className="border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-extrabold">{t.meetingId?.title || 'Meeting'}</p>
                    <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
                      {String(t.text).slice(0, 160)}
                      {String(t.text).length > 160 ? '...' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/hub/meetings/${t.meetingId?._id}/live`)}
                    className="rounded-xl bg-slate-100 text-slate-900 px-4 py-2 font-semibold"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-slate-600">No transcripts found.</p>
        )}
      </section>
    </div>
  );
}

