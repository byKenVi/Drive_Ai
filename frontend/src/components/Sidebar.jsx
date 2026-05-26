import React, { useState, useEffect, useCallback } from 'react';
import { fetchFiles } from '../services/api';
import UploadButton from './UploadButton';
import FolderModal from './FolderModal';

const FOLDER_MIME = 'application/vnd.google-apps.folder';

function fileIcon(mimeType) {
  if (mimeType === FOLDER_MIME) return '📁';
  if (mimeType === 'application/pdf') return '📄';
  if (mimeType?.startsWith('video/')) return '🎬';
  if (mimeType?.startsWith('audio/')) return '🎵';
  if (mimeType?.startsWith('image/')) return '🖼️';
  if (mimeType?.startsWith('text/')) return '📝';
  return '📎';
}

export default function Sidebar({ selectedFile, onSelectFile }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [folderStack, setFolderStack] = useState([{ id: null, name: 'My Drive' }]);
  const [showFolderModal, setShowFolderModal] = useState(false);

  const currentFolder = folderStack[folderStack.length - 1];

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchFiles(currentFolder.id);
      setFiles(data.files);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentFolder.id]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  function openFolder(folder) {
    setFolderStack((s) => [...s, { id: folder.id, name: folder.name }]);
  }

  function navigateTo(index) {
    setFolderStack((s) => s.slice(0, index + 1));
    onSelectFile(null);
  }

  function handleFileClick(file) {
    if (file.mimeType === FOLDER_MIME) {
      openFolder(file);
    } else {
      onSelectFile(file);
    }
  }

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-700">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-700">
        <div className="flex items-center gap-2 mb-1">
          <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <h1 className="text-white font-semibold text-sm">Smart Drive Assistant</h1>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-1 flex-wrap mt-2">
          {folderStack.map((f, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="text-slate-600 text-xs">/</span>}
              <button
                onClick={() => navigateTo(i)}
                className={`text-xs truncate max-w-[90px] transition-colors ${
                  i === folderStack.length - 1
                    ? 'text-blue-400 cursor-default'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f.name}
              </button>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-3 py-3 space-y-2 border-b border-slate-700">
        <UploadButton
          currentFolderId={currentFolder.id}
          onUploadComplete={() => loadFiles()}
        />
        <button
          onClick={() => setShowFolderModal(true)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-700 text-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Folder
        </button>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto py-2">
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="px-4 py-3">
            <p className="text-xs text-red-400">{error}</p>
            <button onClick={loadFiles} className="mt-1 text-xs text-blue-400 hover:underline">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && files.length === 0 && (
          <p className="px-4 py-6 text-sm text-slate-500 text-center">This folder is empty</p>
        )}

        {!loading &&
          files.map((file) => (
            <button
              key={file.id}
              onClick={() => handleFileClick(file)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-700/60 transition-colors group ${
                selectedFile?.id === file.id ? 'bg-blue-600/20 border-r-2 border-blue-500' : ''
              }`}
            >
              <span className="text-lg flex-shrink-0">{fileIcon(file.mimeType)}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-200 truncate group-hover:text-white transition-colors">
                  {file.name}
                </p>
                {file.mimeType !== FOLDER_MIME && (
                  <p className="text-xs text-slate-500 truncate">{file.mimeType?.split('/')[1] || 'file'}</p>
                )}
              </div>
              {file.mimeType === FOLDER_MIME && (
                <svg className="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
            </button>
          ))}
      </div>

      <FolderModal
        isOpen={showFolderModal}
        onClose={() => setShowFolderModal(false)}
        currentFolderId={currentFolder.id}
        onFolderCreated={() => loadFiles()}
      />
    </div>
  );
}
