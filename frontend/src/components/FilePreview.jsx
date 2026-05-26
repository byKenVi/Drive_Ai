import React from 'react';
import { getFileDownloadUrl } from '../services/api';

export default function FilePreview({ file }) {
  if (!file) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-800/50 text-slate-500">
        <svg className="w-16 h-16 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm">Select a file to preview</p>
      </div>
    );
  }

  const url = getFileDownloadUrl(file.id);
  const mime = file.mimeType || '';

  function renderPreview() {
    if (mime.startsWith('video/')) {
      return (
        <video
          key={file.id}
          src={url}
          controls
          className="max-h-full max-w-full rounded-lg shadow-lg"
        />
      );
    }

    if (mime.startsWith('audio/')) {
      return (
        <div className="flex flex-col items-center gap-4 p-8">
          <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center">
            <span className="text-4xl">🎵</span>
          </div>
          <p className="text-white font-medium">{file.name}</p>
          <audio key={file.id} src={url} controls className="w-full max-w-sm" />
        </div>
      );
    }

    if (mime === 'application/pdf') {
      return (
        <iframe
          key={file.id}
          src={url}
          className="w-full h-full rounded-lg"
          title={file.name}
        />
      );
    }

    if (mime.startsWith('image/')) {
      return (
        <img
          key={file.id}
          src={url}
          alt={file.name}
          className="max-h-full max-w-full object-contain rounded-lg shadow-lg"
        />
      );
    }

    if (mime.startsWith('text/')) {
      return (
        <iframe
          key={file.id}
          src={url}
          className="w-full h-full rounded-lg bg-white"
          title={file.name}
        />
      );
    }

    // Fallback — can't preview
    return (
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <span className="text-5xl">📎</span>
        <p className="text-sm">{mime || 'Unknown type'}</p>
        <a
          href={url}
          download={file.name}
          className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg transition-colors"
        >
          Download file
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-800/30">
      {/* File header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-700 bg-slate-800/60 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm">
            {mime.startsWith('video/') ? '🎬' : mime.startsWith('audio/') ? '🎵' : mime === 'application/pdf' ? '📄' : mime.startsWith('image/') ? '🖼️' : '📎'}
          </span>
          <span className="text-sm text-slate-200 truncate font-medium">{file.name}</span>
          <span className="text-xs text-slate-500 flex-shrink-0">{mime?.split('/')[1] || ''}</span>
        </div>
        {file.webViewLink && (
          <a
            href={file.webViewLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 flex-shrink-0 ml-2 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Open in Drive
          </a>
        )}
      </div>

      {/* Preview area */}
      <div className="flex-1 overflow-hidden flex items-center justify-center p-2">
        {renderPreview()}
      </div>
    </div>
  );
}
