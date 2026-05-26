import React, { useState } from 'react';

const FOLDER_MIME = 'application/vnd.google-apps.folder';

const TYPE_CONFIG = {
  [FOLDER_MIME]:       { bg: 'linear-gradient(135deg,rgba(165,180,252,.18),rgba(165,180,252,.06))', iconBg: '#A5B4FC',               color: '#4338CA', label: 'Folder' },
  'application/pdf':   { bg: 'linear-gradient(135deg,rgba(239,68,68,.18),rgba(239,68,68,.06))',    iconBg: 'rgba(239,68,68,.25)',    color: '#EF4444', label: 'PDF' },
  video:               { bg: 'linear-gradient(135deg,rgba(59,130,246,.18),rgba(59,130,246,.06))',  iconBg: 'rgba(59,130,246,.25)',   color: '#3B82F6', label: 'Video' },
  audio:               { bg: 'linear-gradient(135deg,rgba(34,197,94,.18),rgba(34,197,94,.06))',    iconBg: 'rgba(34,197,94,.25)',    color: '#22C55E', label: 'Audio' },
  image:               { bg: 'linear-gradient(135deg,rgba(249,115,22,.18),rgba(249,115,22,.06))',  iconBg: 'rgba(249,115,22,.25)',   color: '#F97316', label: 'Image' },
  text:                { bg: 'linear-gradient(135deg,rgba(124,106,247,.18),rgba(124,106,247,.06))',iconBg: 'rgba(124,106,247,.25)',  color: '#7C6AF7', label: 'Text' },
  default:             { bg: 'linear-gradient(135deg,rgba(139,138,160,.18),rgba(139,138,160,.06))',iconBg: 'rgba(139,138,160,.25)',  color: '#8B8AA0', label: 'File' },
};

function getTypeConfig(mimeType) {
  if (!mimeType) return TYPE_CONFIG.default;
  if (mimeType === FOLDER_MIME)        return TYPE_CONFIG[FOLDER_MIME];
  if (mimeType === 'application/pdf')  return TYPE_CONFIG['application/pdf'];
  if (mimeType.startsWith('video/'))   return TYPE_CONFIG.video;
  if (mimeType.startsWith('audio/'))   return TYPE_CONFIG.audio;
  if (mimeType.startsWith('image/'))   return TYPE_CONFIG.image;
  if (mimeType.startsWith('text/'))    return TYPE_CONFIG.text;
  return TYPE_CONFIG.default;
}

function FileTypeIcon({ mimeType, color }) {
  const is = (m) => mimeType?.startsWith(m);
  if (mimeType === FOLDER_MIME) return (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
    </svg>
  );
  if (mimeType === 'application/pdf') return (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
    </svg>
  );
  if (is('video/')) return (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.277A1 1 0 0121 8.677v6.646a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/>
    </svg>
  );
  if (is('audio/')) return (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
    </svg>
  );
  if (is('image/')) return (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
    </svg>
  );
  return (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
    </svg>
  );
}

function formatSize(bytes) {
  if (!bytes) return '';
  const b = parseInt(bytes);
  if (isNaN(b)) return '';
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function FileCard({ file, isSelected, onSelect, onPreview, onDelete, style }) {
  const [hovered, setHovered]     = useState(false);
  const [confirming, setConfirming] = useState(false);
  const cfg     = getTypeConfig(file.mimeType);
  const isFolder = file.mimeType === FOLDER_MIME;

  function handleDeleteClick(e) {
    e.stopPropagation();
    setConfirming(true);
  }

  function handleConfirm(e) {
    e.stopPropagation();
    setConfirming(false);
    onDelete(file);
  }

  function handleCancel(e) {
    e.stopPropagation();
    setConfirming(false);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !confirming && onSelect(file)}
      onDoubleClick={() => !isFolder && !confirming && onPreview?.(file)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(file)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); }}
      style={style}
      className={`
        file-card-enter relative bg-surface rounded-card overflow-hidden border cursor-pointer
        transition-all duration-200 select-none outline-none
        ${isSelected
          ? 'border-accent shadow-glow-sm'
          : 'border-border hover:border-accent/40 hover:shadow-card-hover'}
      `}
    >
      {/* Top icon area */}
      <div className="h-28 flex items-center justify-center relative" style={{ background: cfg.bg }}>
        <div className="w-14 h-14 rounded-card flex items-center justify-center" style={{ background: cfg.iconBg }}>
          <FileTypeIcon mimeType={file.mimeType} color={cfg.color} />
        </div>

        {isFolder && (
          <div className="absolute top-2 right-2">
            <svg className="w-4 h-4 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
            </svg>
          </div>
        )}

        {/* Hover action buttons */}
        {hovered && !confirming && (
          <div className="absolute top-2 right-2 flex gap-1">
            {!isFolder && onPreview && (
              <button
                onClick={(e) => { e.stopPropagation(); onPreview(file); }}
                className="w-7 h-7 rounded-btn bg-surface/80 backdrop-blur-sm border border-border text-text-secondary hover:text-text-primary hover:border-accent/50 flex items-center justify-center transition-colors"
                title="Preview"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
              </button>
            )}
            {onDelete && (
              <button
                onClick={handleDeleteClick}
                className="w-7 h-7 rounded-btn bg-surface/80 backdrop-blur-sm border border-border text-text-secondary hover:text-accent-pink hover:border-accent-pink/50 flex items-center justify-center transition-colors"
                title="Delete"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Delete confirm overlay */}
        {confirming && (
          <div
            className="absolute inset-0 bg-bg/90 backdrop-blur-sm flex flex-col items-center justify-center gap-2 p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs text-text-primary text-center font-medium">Delete this {isFolder ? 'folder' : 'file'}?</p>
            <div className="flex gap-2">
              <button onClick={handleCancel}
                className="px-3 py-1 rounded-btn text-xs bg-surface-hi hover:bg-border text-text-secondary transition-colors">
                Cancel
              </button>
              <button onClick={handleConfirm}
                className="px-3 py-1 rounded-btn text-xs bg-accent-pink/20 hover:bg-accent-pink/30 text-accent-pink border border-accent-pink/30 transition-colors">
                Delete
              </button>
            </div>
          </div>
        )}

        {isSelected && !confirming && (
          <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
            </svg>
          </div>
        )}
      </div>

      {/* Bottom info */}
      <div className="px-3 py-2.5">
        <p className="text-sm font-medium text-text-primary truncate leading-tight">{file.name}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded"
            style={{ background: cfg.iconBg, color: cfg.color }}>
            {cfg.label}
          </span>
          {file.size && <span className="text-[11px] text-text-secondary">{formatSize(file.size)}</span>}
        </div>
        {file.modifiedTime && (
          <p className="text-[11px] text-text-secondary mt-0.5">{formatDate(file.modifiedTime)}</p>
        )}
        {file.summary && (
          <p className="text-[11px] text-text-secondary mt-1.5 leading-relaxed line-clamp-2 opacity-80">
            {file.summary}
          </p>
        )}
      </div>
    </div>
  );
}
