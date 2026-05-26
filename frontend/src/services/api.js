const BASE_URL = '/api';

export async function fetchFiles(folderId = null) {
  const url = folderId ? `${BASE_URL}/files?folderId=${folderId}` : `${BASE_URL}/files`;
  const res = await fetch(url);
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to fetch files');
  return res.json();
}

export async function fetchFileMetadata(fileId) {
  const res = await fetch(`${BASE_URL}/files/${fileId}/metadata`);
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to fetch metadata');
  return res.json();
}

export function getFileDownloadUrl(fileId) {
  return `${BASE_URL}/files/${fileId}/download`;
}

export async function deleteFile(fileId) {
  const res = await fetch(`${BASE_URL}/files/${fileId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to delete file');
  return res.json();
}

export async function createFolder(name, parentFolderId = null) {
  const res = await fetch(`${BASE_URL}/folders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parentFolderId }),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to create folder');
  return res.json();
}

export async function uploadFile(file, folderId = null, onProgress) {
  const formData = new FormData();
  formData.append('file', file);
  if (folderId) formData.append('folderId', folderId);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE_URL}/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        try { reject(new Error(JSON.parse(xhr.responseText).error || 'Upload failed')); }
        catch { reject(new Error('Upload failed')); }
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(formData);
  });
}

export async function sendChatMessage(fileId, message, history = []) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId, message, history }),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Chat request failed');
  return res.json();
}

export async function fetchChatHistory(fileId) {
  const res = await fetch(`${BASE_URL}/chat/${fileId}/history`);
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to fetch history');
  return res.json();
}

export async function clearChatHistory(fileId) {
  const res = await fetch(`${BASE_URL}/chat/${fileId}/history`, { method: 'DELETE' });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to clear history');
  return res.json();
}

export async function fetchSettingsStatus() {
  const res = await fetch(`${BASE_URL}/settings/status`);
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to fetch status');
  return res.json();
}

export async function fetchActivity() {
  const res = await fetch(`${BASE_URL}/settings/activity`);
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to fetch activity');
  return res.json();
}
