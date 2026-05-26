import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchFiles, uploadFile, deleteFile } from '../services/api';
import FileCard from './FileCard';
import SkeletonCard from './SkeletonCard';
import FolderModal from './FolderModal';
import FilePreviewModal from './FilePreviewModal';
import { useToast } from './Toast';

export default function FileGrid({ selectedFile, onSelectFile, onUploadProgress }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [folderStack, setFolderStack] = useState([{ id: null, name: 'My Drive' }]);
  const [search, setSearch] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const addToast = useToast();

  const currentFolder = folderStack[folderStack.length - 1];

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchFiles(currentFolder.id);
      setFiles(data.files || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentFolder.id]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const filtered = search.trim()
    ? files.filter((f) => f.name.toLowerCase().includes(search.trim().toLowerCase()))
    : files;

  function handleFolderOpen(folder) {
    setFolderStack((s) => [...s, { id: folder.id, name: folder.name }]);
    onSelectFile(null);
    setSearch('');
  }

  function handleBreadcrumb(index) {
    setFolderStack((s) => s.slice(0, index + 1));
    onSelectFile(null);
    setSearch('');
  }

  async function handleDelete(file) {
    try {
      await deleteFile(file.id);
      addToast(`"${file.name}" deleted`, 'info');
      if (selectedFile?.id === file.id) onSelectFile(null);
      await loadFiles();
    } catch (err) {
      addToast(`Delete failed: ${err.message}`, 'error');
    }
  }

  function handleSelect(file) {
    if (file.mimeType === 'application/vnd.google-apps.folder') {
      handleFolderOpen(file);
    } else {
      onSelectFile(selectedFile?.id === file.id ? null : file);
    }
  }

  async function handleUploadFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    setUploading(true);
    onUploadProgress(1);
    try {
      await uploadFile(file, currentFolder.id, (pct) => onUploadProgress(pct));
      onUploadProgress(100);
      addToast(`"${file.name}" uploaded successfully`, 'success');
      await loadFiles();
    } catch (err) {
      onUploadProgress(0);
      addToast(`Upload failed: ${err.message}`, 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function onDragOver(e) {
    e.preventDefault();
    setDragging(true);
  }
  function onDragLeave(e) {
    if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
  }
  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleUploadFiles(e.dataTransfer.files);
  }

  return (
    <div
      className={`flex-1 flex flex-col min-w-0 transition-colors duration-200 ${dragging ? 'bg-accent-dim' : ''}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Top bar */}
      <div className="flex-shrink-0 px-6 pt-6 pb-4 border-b border-border">
        {/* Title row */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">My Drive</h1>
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1 mt-1 flex-wrap">
              {folderStack.map((f, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <span className="text-text-secondary text-xs">›</span>}
                  <button
                    onClick={() => handleBreadcrumb(i)}
                    className={`text-xs transition-colors ${
                      i === folderStack.length - 1
                        ? 'text-accent cursor-default font-medium'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {f.name}
                  </button>
                </React.Fragment>
              ))}
            </nav>
          </div>

          {/* Search */}
          <div className="relative flex-shrink-0 w-52">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary pointer-events-none"
              fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search files…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface border border-border rounded-full pl-9 pr-4 py-2 text-xs text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent/60 transition-colors"
            />
          </div>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-2.5 mt-4">
          {/* Upload button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 rounded-btn bg-accent hover:bg-accent/90 text-white text-sm font-medium transition-all shadow-glow-sm disabled:opacity-50"
          >
            {uploading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            )}
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
          <input ref={fileInputRef} type="file" className="hidden"
            onChange={(e) => handleUploadFiles(e.target.files)} />

          {/* New folder */}
          <button
            onClick={() => setShowFolderModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-btn border border-border hover:border-accent/50 hover:bg-surface-hi text-text-secondary hover:text-text-primary text-sm font-medium transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Folder
          </button>

          {/* Drag hint */}
          {dragging && (
            <span className="text-xs text-accent animate-pulse2 ml-2">Drop to upload…</span>
          )}

          {/* File count */}
          {!loading && !error && (
            <span className="ml-auto text-xs text-text-secondary">
              {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>
      </div>

      {/* File grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Error */}
        {error && (
          <div className="flex flex-col items-center justify-center h-48 gap-3 text-center">
            <svg className="w-10 h-10 text-accent-pink opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-sm text-text-secondary">{error}</p>
            <button onClick={loadFiles}
              className="text-xs text-accent hover:underline">Retry</button>
          </div>
        )}

        {/* Skeleton */}
        {loading && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-surface-hi flex items-center justify-center">
              <svg className="w-8 h-8 text-text-secondary opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">
                {search ? 'No files match your search' : 'This folder is empty'}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {search ? 'Try a different keyword' : 'Upload your first file to get started'}
              </p>
            </div>
            {!search && (
              <button onClick={() => fileInputRef.current?.click()}
                className="mt-1 px-4 py-2 rounded-btn bg-accent hover:bg-accent/90 text-white text-sm font-medium transition-colors shadow-glow-sm">
                Upload a file
              </button>
            )}
          </div>
        )}

        {/* File cards */}
        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((file, i) => (
              <FileCard
                key={file.id}
                file={file}
                isSelected={selectedFile?.id === file.id}
                onSelect={handleSelect}
                onPreview={(f) => setPreviewFile(f)}
                onDelete={handleDelete}
                style={{ animationDelay: `${i * 40}ms` }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <FolderModal
        isOpen={showFolderModal}
        onClose={() => setShowFolderModal(false)}
        currentFolderId={currentFolder.id}
        onFolderCreated={(folder) => {
          addToast(`Folder "${folder.name}" created`, 'success');
          loadFiles();
        }}
      />

      {previewFile && (
        <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}
