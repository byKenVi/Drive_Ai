import React from 'react';

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74L12 2z" />
    </svg>
  );
}

const NAV_ITEMS = [
  {
    id: 'files',
    label: 'Files',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export default function LeftNav({ activePage, onNavigate }) {
  return (
    <aside className="w-[200px] flex-shrink-0 flex flex-col bg-bg py-5 px-3"
      style={{ boxShadow: '4px 0 24px rgba(0,0,0,0.4)' }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-3 mb-8">
        <div className="w-8 h-8 rounded-btn bg-accent flex items-center justify-center text-white shadow-glow-sm">
          <SparkIcon />
        </div>
        <div>
          <span className="text-text-primary font-bold text-base tracking-tight block leading-tight">DriveAI</span>
          <span className="text-text-secondary text-[10px]">Intelligent Workspace</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium transition-all ${
                active
                  ? 'text-accent bg-accent-dim border-l-2 border-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-hi border-l-2 border-transparent'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Storage indicator */}
      <div className="mt-auto px-3">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs text-text-secondary">Storage</p>
          <p className="text-xs text-text-secondary">16%</p>
        </div>
        <div className="w-full h-1 bg-surface-hi rounded-full overflow-hidden">
          <div className="h-full bg-accent rounded-full" style={{ width: '16%' }} />
        </div>
        <p className="text-[11px] text-text-secondary mt-1.5">2.4 GB used of 15 GB</p>
      </div>
    </aside>
  );
}
