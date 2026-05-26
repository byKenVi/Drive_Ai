import React, { useEffect } from 'react';
import { getFileDownloadUrl } from '../services/api';

export default function FilePreviewModal({ file, onClose }) {
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!file) return null;
  const url = getFileDownloadUrl(file.id);
  const mime = file.mimeType || '';

  function renderContent() {
    if (mime.startsWith('video/')) {
      return <video src={url} controls autoPlay className="max-h-full max-w-full rounded-card" />;
    }
    if (mime.startsWith('audio/')) {
      return (
        <div className="flex flex-col items-center gap-6 p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-surface-hi flex items-center justify-center">
            <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <p className="text-text-primary font-semibold">{file.name}</p>
          <audio src={url} controls autoPlay className="w-72" />
        </div>
      );
    }
    if (mime === 'application/pdf' || mime.startsWith('text/')) {
      return <iframe src={url} title={file.name} className="w-full h-full rounded-card bg-white" />;
    }
    if (mime.startsWith('image/')) {
      return <img src={url} alt={file.name} className="max-h-full max-w-full object-contain rounded-card" />;
    }
    return (
      <div className="flex flex-col items-center gap-4 text-text-secondary p-8">
        <svg className="w-16 h-16 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm">Preview not available for this file type</p>
        <a href={url} download={file.name}
          className="px-4 py-2 rounded-btn bg-accent hover:bg-accent/90 text-white text-sm font-medium transition-colors">
          Download
        </a>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative z-10 flex flex-col bg-surface border border-border rounded-card shadow-card-hover w-[90vw] max-w-4xl h-[85vh] max-h-[900px] animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border flex-shrink-0">
          <p className="text-sm font-medium text-text-primary truncate max-w-[70%]">{file.name}</p>
          <div className="flex items-center gap-3 flex-shrink-0">
            {file.webViewLink && (
              <a href={file.webViewLink} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-accent hover:text-accent/80 transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Open in Drive
              </a>
            )}
            <button onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-btn text-text-secondary hover:text-text-primary hover:bg-surface-hi transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex items-center justify-center p-3 bg-bg/50">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
