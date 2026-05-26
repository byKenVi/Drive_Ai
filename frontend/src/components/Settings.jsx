import React, { useState, useEffect } from 'react';
import { fetchSettingsStatus, fetchActivity } from '../services/api';

const TABS = ['General', 'Integrations', 'Activity Logs', 'File Processing'];

/* ── Helpers ── */
function StatusDot({ ok }) {
  return (
    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${ok ? 'bg-emerald-400' : 'bg-accent-pink'}`} />
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-surface border border-border rounded-card p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-btn bg-accent-dim flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xl font-bold text-text-primary">{value ?? '—'}</p>
        <p className="text-xs text-text-secondary">{label}</p>
      </div>
    </div>
  );
}

function TabButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-btn transition-colors whitespace-nowrap ${
        active
          ? 'bg-accent text-white shadow-glow-sm'
          : 'text-text-secondary hover:text-text-primary hover:bg-surface-hi'
      }`}
    >
      {label}
    </button>
  );
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function formatBytes(bytes) {
  if (!bytes) return '—';
  const b = parseInt(bytes);
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/* ── Tabs ── */

function GeneralTab({ status, activity }) {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div>
        <h3 className="text-sm font-semibold text-text-primary mb-3">Usage Stats</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <StatCard
            label="Files tracked"
            value={activity?.totals?.files ?? '—'}
            icon={<svg className="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>}
          />
          <StatCard
            label="AI messages sent"
            value={activity?.totals?.messages ?? '—'}
            icon={<svg className="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>}
          />
          <StatCard
            label="Active conversations"
            value={activity?.totals?.conversations ?? '—'}
            icon={<svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74L12 2z"/></svg>}
          />
        </div>
      </div>

      {/* App info */}
      <div>
        <h3 className="text-sm font-semibold text-text-primary mb-3">App Info</h3>
        <div className="bg-surface border border-border rounded-card divide-y divide-border">
          {[
            { label: 'App name',     value: 'DriveAI' },
            { label: 'Version',      value: '1.0.0' },
            { label: 'AI Model',     value: status?.gemini?.model || 'gemini-2.0-flash' },
            { label: 'Root Folder',  value: status?.rootFolderId || '—' },
            { label: 'Backend',      value: 'Node.js + Express' },
            { label: 'Database',     value: 'SQLite (node:sqlite)' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-text-secondary">{label}</span>
              <span className="text-sm text-text-primary font-medium font-mono">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IntegrationsTab({ status, loading }) {
  const driveOk = status?.drive?.connected;
  const geminiOk = status?.gemini?.configured;

  return (
    <div className="space-y-4">
      <p className="text-sm text-text-secondary">Connect with external services</p>

      {/* Google Drive card */}
      <div className="bg-surface border border-border rounded-card p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-btn bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6.28 3h11.44l3.54 6h-7.72l-3.54-6zm-2 3.44L.7 12l3.54 6h7.12L7.82 12l-3.54-5.56zm3.54 9.56l3.54 6h7.12l3.54-6H7.82z"/>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-text-primary">Google Drive</p>
                {!loading && <StatusDot ok={driveOk} />}
              </div>
              <p className="text-xs text-text-secondary mt-0.5">Sync and manage files from Google Drive</p>
              {!loading && driveOk && status.drive.email && (
                <p className="text-xs text-emerald-400 mt-1.5">Connected as {status.drive.email}</p>
              )}
              {!loading && !driveOk && status?.drive?.error && (
                <p className="text-xs text-accent-pink mt-1.5 max-w-xs">{status.drive.error}</p>
              )}
              {loading && <p className="text-xs text-text-secondary mt-1.5 animate-pulse2">Checking…</p>}
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full flex-shrink-0 font-medium ${
            loading ? 'bg-surface-hi text-text-secondary' :
            driveOk  ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20'
                     : 'bg-accent-pink/10 text-accent-pink border border-accent-pink/20'
          }`}>
            {loading ? '…' : driveOk ? 'Connected' : 'Error'}
          </span>
        </div>
      </div>

      {/* Gemini AI card */}
      <div className="bg-surface border border-border rounded-card p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-btn bg-accent-dim border border-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74L12 2z"/>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-text-primary">Gemini AI</p>
                {!loading && <StatusDot ok={geminiOk} />}
              </div>
              <p className="text-xs text-text-secondary mt-0.5">AI assistant powered by Google Gemini</p>
              {!loading && geminiOk && (
                <p className="text-xs text-emerald-400 mt-1.5">Model: {status.gemini.model}</p>
              )}
              {!loading && !geminiOk && (
                <p className="text-xs text-accent-pink mt-1.5">GEMINI_API_KEY not configured</p>
              )}
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full flex-shrink-0 font-medium ${
            loading ? 'bg-surface-hi text-text-secondary' :
            geminiOk ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20'
                     : 'bg-accent-pink/10 text-accent-pink border border-accent-pink/20'
          }`}>
            {loading ? '…' : geminiOk ? 'Configured' : 'Missing'}
          </span>
        </div>
      </div>

      {/* SharePoint — coming soon */}
      <div className="bg-surface border border-border rounded-card p-5 opacity-50">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-btn bg-blue-700/10 border border-blue-700/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.5 2C7.36 2 4 5.36 4 9.5c0 3.32 2.13 6.14 5.11 7.19L8 20h7l-1.11-3.31C16.87 15.64 19 12.82 19 9.5 19 5.36 15.64 2 11.5 2z"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">SharePoint</p>
              <p className="text-xs text-text-secondary mt-0.5">Integrate with Microsoft 365</p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-surface-hi text-text-secondary flex-shrink-0">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}

function ActivityLogsTab({ activity, loading }) {
  if (loading) return (
    <div className="flex justify-center py-12">
      <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const uploads = activity?.uploads || [];
  const chatStats = activity?.chatStats || [];

  return (
    <div className="space-y-6">
      {/* Recent uploads */}
      <div>
        <h3 className="text-sm font-semibold text-text-primary mb-3">Recent Uploads</h3>
        {uploads.length === 0 ? (
          <p className="text-sm text-text-secondary py-4 text-center">No uploads recorded yet</p>
        ) : (
          <div className="bg-surface border border-border rounded-card overflow-hidden">
            <div className="grid grid-cols-[1fr_auto] px-4 py-2 border-b border-border">
              <span className="text-xs text-text-secondary font-medium">File</span>
              <span className="text-xs text-text-secondary font-medium">Date</span>
            </div>
            {uploads.map((f) => (
              <div key={f.drive_file_id}
                className="grid grid-cols-[1fr_auto] px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-surface-hi/50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm text-text-primary truncate">{f.name}</p>
                  <p className="text-[11px] text-text-secondary">{f.mime_type?.split('/')[1] || 'file'}</p>
                </div>
                <span className="text-xs text-text-secondary ml-4 flex-shrink-0">{formatDate(f.uploaded_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chat activity */}
      <div>
        <h3 className="text-sm font-semibold text-text-primary mb-3">Chat Activity</h3>
        {chatStats.length === 0 ? (
          <p className="text-sm text-text-secondary py-4 text-center">No AI conversations yet</p>
        ) : (
          <div className="bg-surface border border-border rounded-card overflow-hidden">
            <div className="grid grid-cols-[1fr_auto_auto] px-4 py-2 border-b border-border">
              <span className="text-xs text-text-secondary font-medium">File ID</span>
              <span className="text-xs text-text-secondary font-medium text-center px-3">Messages</span>
              <span className="text-xs text-text-secondary font-medium">Last chat</span>
            </div>
            {chatStats.map((c) => (
              <div key={c.file_id}
                className="grid grid-cols-[1fr_auto_auto] px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-surface-hi/50 transition-colors items-center">
                <p className="text-xs text-text-secondary font-mono truncate">{c.file_id.slice(0, 24)}…</p>
                <span className="text-sm font-semibold text-accent text-center px-4">{c.message_count}</span>
                <span className="text-xs text-text-secondary flex-shrink-0">{formatDate(c.last_chat)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const FILE_TYPES = [
  { ext: 'PDF',  mime: 'application/pdf',  color: '#EF4444' },
  { ext: 'TXT',  mime: 'text/*',           color: '#7C6AF7' },
  { ext: 'MP4',  mime: 'video/mp4',        color: '#3B82F6' },
  { ext: 'MP3',  mime: 'audio/mpeg',       color: '#22C55E' },
  { ext: 'PNG',  mime: 'image/png',        color: '#F97316' },
  { ext: 'JPG',  mime: 'image/jpeg',       color: '#F97316' },
  { ext: 'DOCX', mime: 'application/vnd…', color: '#8B8AA0' },
  { ext: 'XLSX', mime: 'application/vnd…', color: '#8B8AA0' },
];

function FileProcessingTab() {
  const [maxSize, setMaxSize] = useState(() =>
    localStorage.getItem('driveai_max_size') || '100'
  );

  function handleMaxSize(val) {
    setMaxSize(val);
    localStorage.setItem('driveai_max_size', val);
  }

  return (
    <div className="space-y-6">
      {/* Max upload size */}
      <div>
        <h3 className="text-sm font-semibold text-text-primary mb-1">Max Upload Size</h3>
        <p className="text-xs text-text-secondary mb-3">
          Files larger than this limit will be rejected before upload.
        </p>
        <div className="flex gap-2">
          {['10', '50', '100'].map((val) => (
            <button
              key={val}
              onClick={() => handleMaxSize(val)}
              className={`px-4 py-2 rounded-btn text-sm font-medium border transition-colors ${
                maxSize === val
                  ? 'bg-accent border-accent text-white shadow-glow-sm'
                  : 'bg-surface border-border text-text-secondary hover:border-accent/50 hover:text-text-primary'
              }`}
            >
              {val} MB
            </button>
          ))}
        </div>
      </div>

      {/* Supported types */}
      <div>
        <h3 className="text-sm font-semibold text-text-primary mb-1">Supported File Types</h3>
        <p className="text-xs text-text-secondary mb-3">
          These types are fully supported for upload, preview, and AI chat.
        </p>
        <div className="flex flex-wrap gap-2">
          {FILE_TYPES.map(({ ext, color }) => (
            <span
              key={ext}
              className="px-3 py-1.5 rounded-btn text-xs font-semibold border"
              style={{
                color,
                borderColor: color + '40',
                background: color + '12',
              }}
            >
              {ext}
            </span>
          ))}
        </div>
      </div>

      {/* AI capabilities */}
      <div>
        <h3 className="text-sm font-semibold text-text-primary mb-3">AI Processing Capabilities</h3>
        <div className="bg-surface border border-border rounded-card divide-y divide-border">
          {[
            { type: 'PDF',   method: 'Text extraction via pdf-parse', model: 'Gemini 2.0 Flash' },
            { type: 'TXT',   method: 'Direct text context',           model: 'Gemini 2.0 Flash' },
            { type: 'Video', method: 'Native multimodal analysis',    model: 'Gemini 2.0 Flash' },
            { type: 'Audio', method: 'Native transcription',          model: 'Gemini 2.0 Flash' },
            { type: 'Image', method: 'Inline data (base64)',          model: 'Gemini 2.0 Flash' },
          ].map(({ type, method, model }) => (
            <div key={type} className="flex items-center justify-between px-4 py-3 gap-4">
              <span className="text-sm font-medium text-text-primary w-12">{type}</span>
              <span className="text-xs text-text-secondary flex-1">{method}</span>
              <span className="text-xs text-accent font-medium">{model}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Main Settings component ── */
export default function Settings() {
  const [activeTab, setActiveTab] = useState('Integrations');
  const [status, setStatus]       = useState(null);
  const [activity, setActivity]   = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    fetchSettingsStatus()
      .then(setStatus)
      .catch(() => {})
      .finally(() => setLoadingStatus(false));

    fetchActivity()
      .then(setActivity)
      .catch(() => {})
      .finally(() => setLoadingActivity(false));
  }, []);

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-bg">
      {/* Header */}
      <div className="flex-shrink-0 px-6 pt-6 pb-4 border-b border-border">
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Settings</h1>
        <p className="text-sm text-text-secondary mt-0.5">Manage your DriveAI configuration</p>

        {/* Tab bar */}
        <div className="flex gap-1.5 mt-5 overflow-x-auto pb-0.5">
          {TABS.map((tab) => (
            <TabButton
              key={tab}
              label={tab}
              active={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            />
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {activeTab === 'General' && (
          <GeneralTab status={status} activity={activity} />
        )}
        {activeTab === 'Integrations' && (
          <IntegrationsTab status={status} loading={loadingStatus} />
        )}
        {activeTab === 'Activity Logs' && (
          <ActivityLogsTab activity={activity} loading={loadingActivity} />
        )}
        {activeTab === 'File Processing' && (
          <FileProcessingTab />
        )}
      </div>
    </div>
  );
}
