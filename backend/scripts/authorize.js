/**
 * One-time OAuth2 authorization script.
 * Run: node scripts/authorize.js
 *
 * This opens your browser so you can log in with your Gmail account.
 * After approving, it prints the GOOGLE_REFRESH_TOKEN you need in .env.
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { google } = require('googleapis');
const http = require('http');

const CLIENT_ID     = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const PORT          = 3002;
const REDIRECT_URI  = `http://localhost:${PORT}/callback`;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('\n❌  GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required in backend/.env');
  console.error('    Follow Step 1 in the README to create an OAuth2 credential.\n');
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  prompt: 'consent',   // always return a refresh_token
  scope: ['https://www.googleapis.com/auth/drive'],
});

console.log('\n────────────────────────────────────────────────────────');
console.log('  DriveAI — One-time Google OAuth2 Authorization');
console.log('────────────────────────────────────────────────────────');
console.log('\nStep 1: Open this URL in your browser:\n');
console.log('  ' + authUrl);
console.log('\nWaiting for you to authorize… (listening on port ' + PORT + ')\n');

console.log('\n⚠️  If you see "access_denied" in the browser:');
console.log('   1. Go to https://console.cloud.google.com');
console.log('   2. APIs & Services → OAuth consent screen');
console.log('   3. Under "Test users", add your Gmail address');
console.log('   4. Run this script again\n');

// Start a temporary HTTP server to capture the redirect
const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
  const code   = reqUrl.searchParams.get('code');
  const error  = reqUrl.searchParams.get('error');

  if (error) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<h2 style="font-family:sans-serif;color:crimson">Authorization denied: ${error}</h2>`);
    server.close();
    console.error('\n❌  Authorization was denied:', error);
    process.exit(1);
  }

  if (!code) {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Waiting…');
    return;
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <html><body style="font-family:sans-serif;padding:40px;background:#0f0f13;color:#f0eff8">
        <h2 style="color:#7c6af7">✓ Authorization successful!</h2>
        <p>You can close this tab and return to your terminal.</p>
      </body></html>
    `);

    server.close();

    console.log('✅  Authorization successful!\n');
    console.log('Step 2: Add these lines to your  backend/.env  file:\n');
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    if (!tokens.refresh_token) {
      console.log('\n⚠️  No refresh_token returned.');
      console.log('    Go to https://myaccount.google.com/permissions, revoke access to');
      console.log('    your app, then run this script again.\n');
    } else {
      console.log('\nDone! Restart the backend server and uploads will work.\n');
    }
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Error exchanging code: ' + err.message);
    server.close();
    console.error('\n❌  Failed to exchange code:', err.message);
    process.exit(1);
  }
});

server.listen(PORT, () => {
  // Try to auto-open the browser on Windows/Mac/Linux
  const { exec } = require('child_process');
  const cmd = process.platform === 'win32' ? `start "" "${authUrl}"`
            : process.platform === 'darwin' ? `open "${authUrl}"`
            : `xdg-open "${authUrl}"`;
  exec(cmd, (err) => {
    if (err) {
      // Browser couldn't auto-open — the URL is already printed above, that's fine
    }
  });
});
