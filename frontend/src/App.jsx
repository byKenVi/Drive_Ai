import React, { useState } from 'react';
import LeftNav from './components/LeftNav';
import FileGrid from './components/FileGrid';
import ChatPanel from './components/ChatPanel';
import Settings from './components/Settings';
import TopProgressBar from './components/TopProgressBar';
import { ToastProvider } from './components/Toast';

export default function App() {
  const [activePage, setActivePage] = useState('files');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);

  function handleNavigate(page) {
    setActivePage(page);
    if (page !== 'files') setSelectedFile(null);
  }

  return (
    <ToastProvider>
      <div className="flex h-screen bg-bg text-text-primary font-sans overflow-hidden">
        <TopProgressBar progress={uploadProgress} />

        <LeftNav activePage={activePage} onNavigate={handleNavigate} />

        {activePage === 'settings' ? (
          <Settings />
        ) : (
          <>
            <FileGrid
              selectedFile={selectedFile}
              onSelectFile={setSelectedFile}
              onUploadProgress={setUploadProgress}
            />

            <ChatPanel
              file={selectedFile}
              mobileOpen={chatOpen}
              onMobileClose={() => setChatOpen(false)}
            />

            {/* Mobile floating chat button */}
            <button
              onClick={() => setChatOpen(true)}
              className={`
                lg:hidden fixed bottom-6 right-6 z-30
                w-13 h-13 rounded-full bg-accent shadow-glow
                flex items-center justify-center
                transition-all duration-200
                ${chatOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}
              `}
              style={{ width: 52, height: 52 }}
              aria-label="Open AI chat"
            >
              {selectedFile && (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-bg" />
              )}
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </button>
          </>
        )}
      </div>
    </ToastProvider>
  );
}
