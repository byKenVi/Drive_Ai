/**
 * Diagnostic script — run with: node backend/scripts/test-token.js
 * Tests whether your OAuth2 credentials work end-to-end.
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { google } = require('googleapis');

const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REFRESH_TOKEN,
  GOOGLE_DRIVE_ROOT_FOLDER_ID,
} = process.env;

// ── 1. Print what was read from .env (first chars only, for safety) ──────────
console.log('\n── Credentials read from .env ──────────────────────────────');
console.log('CLIENT_ID      :', GOOGLE_CLIENT_ID
  ? GOOGLE_CLIENT_ID.slice(0, 30) + '…  (length: ' + GOOGLE_CLIENT_ID.length + ')'
  : '❌  MISSING');
console.log('CLIENT_SECRET  :', GOOGLE_CLIENT_SECRET
  ? GOOGLE_CLIENT_SECRET.slice(0, 12) + '…  (length: ' + GOOGLE_CLIENT_SECRET.length + ')'
  : '❌  MISSING');
console.log('REFRESH_TOKEN  :', GOOGLE_REFRESH_TOKEN
  ? GOOGLE_REFRESH_TOKEN.slice(0, 20) + '…  (length: ' + GOOGLE_REFRESH_TOKEN.length + ')'
  : '❌  MISSING');
console.log('FOLDER_ID      :', GOOGLE_DRIVE_ROOT_FOLDER_ID || '❌  MISSING');

// ── 2. Check for common formatting issues ────────────────────────────────────
const problems = [];
if (GOOGLE_REFRESH_TOKEN?.startsWith('"') || GOOGLE_REFRESH_TOKEN?.endsWith('"'))
  problems.push('GOOGLE_REFRESH_TOKEN has surrounding quotes — remove them from .env');
if (GOOGLE_CLIENT_ID?.startsWith('"') || GOOGLE_CLIENT_ID?.endsWith('"'))
  problems.push('GOOGLE_CLIENT_ID has surrounding quotes — remove them from .env');
if (GOOGLE_CLIENT_SECRET?.startsWith('"') || GOOGLE_CLIENT_SECRET?.endsWith('"'))
  problems.push('GOOGLE_CLIENT_SECRET has surrounding quotes — remove them from .env');
if (GOOGLE_REFRESH_TOKEN && GOOGLE_REFRESH_TOKEN.length < 40)
  problems.push('GOOGLE_REFRESH_TOKEN looks too short — did you copy the whole value?');

if (problems.length) {
  console.log('\n── ⚠  Formatting issues detected ───────────────────────────');
  problems.forEach((p) => console.log('   •', p));
}

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) {
  console.log('\n❌  One or more credentials are missing. Fix .env and retry.\n');
  process.exit(1);
}

// ── 3. Try to get an access token (this calls Google's token endpoint) ───────
console.log('\n── Testing token refresh ────────────────────────────────────');

const oauth2 = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  'http://localhost:3002/callback'
);
oauth2.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });

(async () => {
  try {
    const { token } = await oauth2.getAccessToken();
    console.log('✅  Access token obtained:', token.slice(0, 20) + '…');

    // ── 4. Try a real Drive API call ─────────────────────────────────────────
    console.log('\n── Testing Drive API ────────────────────────────────────────');
    const drive = google.drive({ version: 'v3', auth: oauth2 });

    try {
      const res = await drive.files.list({
        q: `'${GOOGLE_DRIVE_ROOT_FOLDER_ID}' in parents and trashed = false`,
        pageSize: 5,
        fields: 'files(id, name)',
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
      });
      console.log('✅  Drive folder accessible. Files found:', res.data.files.length);
      if (res.data.files.length) {
        res.data.files.forEach((f) => console.log('   •', f.name));
      }
      console.log('\n🎉  Everything works! Restart the backend server.\n');
    } catch (driveErr) {
      console.error('❌  Drive API error:', driveErr.message);
      if (driveErr.message.includes('notFound') || driveErr.message.includes('404'))
        console.error('   → The folder ID is wrong or you do not have access to it.');
      if (driveErr.message.includes('forbidden') || driveErr.message.includes('403'))
        console.error('   → You are not an Editor/Owner of this folder.');
    }
  } catch (err) {
    console.error('\n❌  Token refresh failed:', err.message);

    if (err.response?.data) {
      console.error('    Google response:', JSON.stringify(err.response.data));
    }

    const msg = err.message || '';
    if (msg.includes('invalid_grant')) {
      console.error('\n   Likely causes:');
      console.error('   1. The CLIENT_ID or CLIENT_SECRET in .env does not match the');
      console.error('      credentials used to generate the refresh token.');
      console.error('      → Double-check both in Google Cloud Console → Credentials.');
      console.error('   2. The token was generated while app was in Testing mode and');
      console.error('      has now expired (7-day limit).');
      console.error('      → Publish the app, then run: node backend/scripts/authorize.js');
      console.error('   3. You revoked access at myaccount.google.com/permissions.');
      console.error('      → Run: node backend/scripts/authorize.js\n');
    }
  }
})();
