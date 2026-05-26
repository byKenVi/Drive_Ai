const { google } = require('googleapis');
const { Readable } = require('stream');

let drive        = null;
let oauth2Client = null;

function buildOAuth2Client() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    throw new Error(
      'GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET missing in .env — ' +
      'see README Step 2 to create an OAuth2 credential.'
    );
  }
  if (!GOOGLE_REFRESH_TOKEN) {
    throw new Error(
      'GOOGLE_REFRESH_TOKEN missing in .env — ' +
      'run:  node backend/scripts/authorize.js  to generate it.'
    );
  }

  const client = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    'http://localhost:3002/callback'
  );
  client.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });

  // Log whenever a new access token is silently refreshed
  client.on('tokens', (tokens) => {
    if (tokens.refresh_token) {
      console.log('[Drive] New refresh token received — update GOOGLE_REFRESH_TOKEN in .env');
      console.log('[Drive] GOOGLE_REFRESH_TOKEN=' + tokens.refresh_token);
    }
    console.log('[Drive] Access token refreshed successfully');
  });

  return client;
}

function getDriveClient() {
  if (drive) return drive;

  oauth2Client = buildOAuth2Client();
  drive = google.drive({ version: 'v3', auth: oauth2Client });
  console.log('[Drive] OAuth2 client initialized');
  return drive;
}

// Wraps every Drive call: resets the client on auth errors so the next request
// can retry after the user updates GOOGLE_REFRESH_TOKEN in .env
async function withAuth(fn) {
  try {
    return await fn(getDriveClient());
  } catch (err) {
    const msg = err.message || '';
    const isAuthError = msg.includes('invalid_grant')
      || msg.includes('invalid_client')
      || msg.includes('Token has been expired')
      || (err.code === 401);

    if (isAuthError) {
      drive        = null;
      oauth2Client = null;
      console.error('[Drive] ⚠  Authentication error:', msg);
      console.error('[Drive]    Fix: node backend/scripts/authorize.js');
      throw new Error(
        'Google Drive authentication failed. Your refresh token may have expired. ' +
        'Run:  node backend/scripts/authorize.js  to generate a new one, ' +
        'then update GOOGLE_REFRESH_TOKEN in backend/.env and restart the server.'
      );
    }
    throw err;
  }
}

function getRootFolderId() {
  const id = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
  if (!id) throw new Error('GOOGLE_DRIVE_ROOT_FOLDER_ID is not set in .env');
  return id;
}

async function listFiles(folderId) {
  return withAuth(async (client) => {
    const rootFolder = folderId || getRootFolderId();
    console.log(`[Drive] Listing files in folder: ${rootFolder}`);

    const res = await client.files.list({
      q: `'${rootFolder}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType, size, createdTime, modifiedTime, webViewLink, iconLink, thumbnailLink)',
      orderBy: 'folder,name',
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });

    return res.data.files || [];
  });
}

async function createFolder(name, parentId = null) {
  return withAuth(async (client) => {
    const parent = parentId || (process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || null);
    console.log(`[Drive] Creating folder: ${name} in ${parent || 'Drive root'}`);

    const res = await client.files.create({
      supportsAllDrives: true,
      requestBody: {
        name,
        mimeType: 'application/vnd.google-apps.folder',
        ...(parent ? { parents: [parent] } : {}),
      },
      fields: 'id, name, mimeType, createdTime, webViewLink',
    });

    return res.data;
  });
}

async function uploadFile(fileBuffer, fileName, mimeType, folderId = null) {
  return withAuth(async (client) => {
    const parent = folderId || (process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || null);
    console.log(`[Drive] Uploading: ${fileName} (${mimeType}) → ${parent || 'Drive root'}`);

    const res = await client.files.create({
      supportsAllDrives: true,
      requestBody: {
        name: fileName,
        mimeType,
        ...(parent ? { parents: [parent] } : {}),
      },
      media: {
        mimeType,
        body: Readable.from(fileBuffer),
      },
      fields: 'id, name, mimeType, size, createdTime, webViewLink',
    });

    console.log(`[Drive] Uploaded: ${res.data.id}`);
    return res.data;
  });
}

async function getFileStream(fileId) {
  return withAuth(async (client) => {
    console.log(`[Drive] Streaming file: ${fileId}`);
    const res = await client.files.get(
      { fileId, alt: 'media', supportsAllDrives: true },
      { responseType: 'stream' }
    );
    return res.data;
  });
}

async function getFileBuffer(fileId) {
  const stream = await getFileStream(fileId);
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data',  (chunk) => chunks.push(chunk));
    stream.on('end',   () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });
}

async function getFileMetadata(fileId) {
  return withAuth(async (client) => {
    const res = await client.files.get({
      fileId,
      supportsAllDrives: true,
      fields: 'id, name, mimeType, size, createdTime, modifiedTime, webViewLink, iconLink',
    });
    return res.data;
  });
}

async function deleteFile(fileId) {
  return withAuth(async (client) => {
    console.log(`[Drive] Deleting file: ${fileId}`);
    await client.files.delete({ fileId, supportsAllDrives: true });
  });
}

async function getAboutInfo() {
  return withAuth(async (client) => {
    const res = await client.about.get({
      fields: 'user(emailAddress,displayName), storageQuota',
    });
    return res.data;
  });
}

async function listAllFiles() {
  return withAuth(async (client) => {
    const res = await client.files.list({
      q: 'trashed = false',
      fields: 'files(id, name, mimeType, size, modifiedTime)',
      orderBy: 'modifiedTime desc',
      pageSize: 200,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });
    return res.data.files || [];
  });
}

module.exports = {
  listFiles,
  listAllFiles,
  createFolder,
  uploadFile,
  getFileStream,
  getFileBuffer,
  getFileMetadata,
  deleteFile,
  getAboutInfo,
};
