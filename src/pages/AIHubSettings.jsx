import React, { useState } from 'react';

export default function AIHubSettings() {
  const [highContrast, setHighContrast] = useState(localStorage.getItem('aiHubHighContrast') === '1');
  const [largeText, setLargeText] = useState(localStorage.getItem('aiHubLargeText') === '1');

  const persist = (next) => {
    if (typeof next.highContrast === 'boolean') {
      localStorage.setItem('aiHubHighContrast', next.highContrast ? '1' : '0');
    }
    if (typeof next.largeText === 'boolean') {
      localStorage.setItem('aiHubLargeText', next.largeText ? '1' : '0');
    }
    window.location.reload();
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold">Settings</h1>
      <p className="text-slate-600 mt-1">Accessibility options for differently-abled learners.</p>

      <section className="mt-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xl font-bold">Accessibility</h2>

        <div className="mt-4 space-y-4">
          <label className="flex items-center justify-between gap-4">
            <span className="font-semibold text-slate-800">High Contrast Mode</span>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={(e) => {
                setHighContrast(e.target.checked);
                persist({ highContrast: e.target.checked, largeText });
              }}
            />
          </label>

          <label className="flex items-center justify-between gap-4">
            <span className="font-semibold text-slate-800">Large Text</span>
            <input
              type="checkbox"
              checked={largeText}
              onChange={(e) => {
                setLargeText(e.target.checked);
                persist({ highContrast, largeText: e.target.checked });
              }}
            />
          </label>
        </div>
      </section>
    </div>
  );
}

