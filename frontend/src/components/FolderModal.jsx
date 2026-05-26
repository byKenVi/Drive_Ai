import React, { useState, useEffect, useRef } from 'react';
import { createFolder } from '../services/api';

export default function FolderModal({ isOpen, onClose, currentFolderId, onFolderCreated }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError('');
    try {
      const folder = await createFolder(name.trim(), currentFolderId);
      onFolderCreated(folder);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-surface border border-border rounded-card shadow-card-hover w-full max-w-sm mx-4 p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-btn bg-accent-dim flex items-center justify-center">
            <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-semibold text-text-primary">New Folder</h2>
            <p className="text-xs text-text-secondary">Create a folder in your Drive</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Folder name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-bg border border-border text-text-primary placeholder-text-secondary rounded-inp px-3.5 py-2.5 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors"
          />
          {error && <p className="mt-2 text-xs text-accent-pink">{error}</p>}

          <div className="flex gap-3 mt-5">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-btn bg-surface-hi hover:bg-border text-text-secondary hover:text-text-primary text-sm font-medium transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading || !name.trim()}
              className="flex-1 px-4 py-2.5 rounded-btn bg-accent hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors shadow-glow-sm">
              {loading ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
