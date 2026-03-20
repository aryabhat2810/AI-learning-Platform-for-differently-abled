import React, { useMemo, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';

export default function AIHubLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('aiHubHighContrast') === '1');
  const [largeText, setLargeText] = useState(() => localStorage.getItem('aiHubLargeText') === '1');

  if (!user) return <Navigate to="/auth" replace />;

  const hc = highContrast;
  const lt = largeText;

  const rootCls = [
    'min-h-screen w-full transition-all duration-300',
    hc ? 'bg-black text-white' : 'bg-slate-50 text-slate-900',
    lt ? 'text-lg' : '',
  ].join(' ');

  const linkCls = (active) =>
    [
      'block px-4 py-2 rounded-xl font-semibold transition-all',
      active
        ? hc
          ? 'bg-yellow-400 text-black'
          : 'bg-indigo-100 text-indigo-900'
        : hc
          ? 'text-gray-300 hover:bg-white/10'
          : 'text-slate-700 hover:bg-slate-200',
    ].join(' ');

  const setHC = (v) => {
    setHighContrast(v);
    localStorage.setItem('aiHubHighContrast', v ? '1' : '0');
  };

  const setLT = (v) => {
    setLargeText(v);
    localStorage.setItem('aiHubLargeText', v ? '1' : '0');
  };

  const logout = () => {
    localStorage.removeItem('user');
    navigate('/auth', { replace: true });
  };

  const activePath = location.pathname;

  return (
    <div className={rootCls}>
      <div className="flex">
        <aside className={hc ? 'w-72 border-r border-white/20 bg-black/50' : 'w-72 border-r border-slate-200 bg-white'}>
          <div className="p-5">
            <div className={hc ? 'text-yellow-300 font-extrabold text-xl' : 'text-indigo-700 font-extrabold text-xl'}>
              BoundlessEd Hub
            </div>
            <div className="mt-2 text-sm opacity-80">
              Signed in as <span className="font-semibold">{user.email}</span>
            </div>

            <nav className="mt-6 space-y-2" aria-label="Hub navigation">
              <Link to="/hub" className={linkCls(activePath === '/hub')}>Dashboard</Link>
              <Link
                to="/hub/meetings"
                className={linkCls(activePath.startsWith('/hub/meetings'))}
              >
                Meetings
              </Link>
              <Link
                to="/hub/transcripts"
                className={linkCls(activePath.startsWith('/hub/transcripts'))}
              >
                Transcripts
              </Link>
              <Link to="/hub/tasks" className={linkCls(activePath.startsWith('/hub/tasks'))}>Tasks</Link>
              <Link
                to="/hub/settings"
                className={linkCls(activePath.startsWith('/hub/settings'))}
              >
                Settings
              </Link>
            </nav>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setLT(!lt)}
                className={hc ? 'rounded-xl bg-white/10 px-3 py-2 font-semibold' : 'rounded-xl bg-slate-100 px-3 py-2 font-semibold'}
                aria-pressed={lt}
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setHC(!hc)}
                className={hc ? 'rounded-xl bg-yellow-400 px-3 py-2 font-semibold text-black' : 'rounded-xl bg-slate-100 px-3 py-2 font-semibold'}
                aria-pressed={hc}
              >
                Contrast
              </button>
            </div>

            <button
              type="button"
              onClick={logout}
              className={hc ? 'mt-6 w-full rounded-xl bg-white/10 px-4 py-2 font-semibold' : 'mt-6 w-full rounded-xl bg-slate-100 px-4 py-2 font-semibold'}
            >
              Logout
            </button>
          </div>
        </aside>

        <main className={hc ? 'flex-1 p-6' : 'flex-1 p-6 bg-slate-50'}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

