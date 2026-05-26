# Smart Drive Assistant (DriveAI)

A full-stack web app to browse, upload, and chat with files stored in Google Drive — powered by Google Gemini AI.

Works with a **regular @gmail.com account** — no Google Workspace required.

## Features

- Browse and navigate your Google Drive folders
- Upload files (PDF, TXT, MP3, MP4, images, etc.)
- Create subfolders in Drive
- Preview files directly in the browser
- Chat with an AI assistant about any selected file
  - PDF / TXT: text extracted and used as context
  - Video / Audio: sent to Gemini for native transcription

---

## Prerequisites

- [Node.js](https://nodejs.org/) v22+
- A Google account (regular Gmail is fine)
- A Gemini API key (free tier available)

---

## Step 1: Google Cloud — Create a Project & Enable the Drive API

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Click **Select a project → New Project**, give it a name, click **Create**
3. Go to **APIs & Services → Library**, search for **Google Drive API**, click **Enable**

---

## Step 2: Create an OAuth2 Credential (Desktop app)

> This lets the app access Google Drive **on behalf of your Gmail account**.
> Files you upload count against your own Drive quota (15 GB free).
> No Shared Drive or Google Workspace required.

1. Go to **APIs & Services → Credentials**
2. Click **Create Credentials → OAuth client ID**
3. If prompted, configure the consent screen first:
   - User type: **External** → fill in any app name → Save
   - No need to add scopes or testers in the wizard — just save & continue
4. Back in **Create OAuth client ID**:
   - Application type: **Desktop app**
   - Name: anything (e.g. `DriveAI Desktop`)
   - Click **Create**
5. Copy the **Client ID** and **Client Secret** — you'll need them in `.env`

---

## Step 3: Get a Google Drive Folder ID

1. Open [drive.google.com](https://drive.google.com)
2. Create a new folder (or use an existing one)
3. Open the folder — copy the ID from the URL:
   ```
   https://drive.google.com/drive/folders/THIS_IS_THE_FOLDER_ID
   ```

---

## Step 4: Get a Gemini API Key

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click **Get API key → Create API key**
3. Copy the key

---

## Step 5: Configure the `.env` file

Copy `.env.example` to `.env` inside the `/backend` folder:

```bash
# Windows
copy backend\.env.example backend\.env
```

Fill in the values (leave `GOOGLE_REFRESH_TOKEN` blank for now):

```env
PORT=3001
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your_client_secret
GOOGLE_REFRESH_TOKEN=                    ← leave blank for now
GOOGLE_DRIVE_ROOT_FOLDER_ID=your_folder_id
GEMINI_API_KEY=your_gemini_api_key
```

---

## Step 6: Install dependencies

```bash
npm install              # root (installs concurrently)
npm install --prefix backend
npm install --prefix frontend
```

---

## Step 7: Authorize Google Drive (one-time)

This opens your browser so you can log in with your Gmail account:

```bash
node backend/scripts/authorize.js
```

- Your browser will open the Google sign-in page
- Log in with the Gmail account that owns the Drive folder
- Click **Allow**
- The terminal will print a `GOOGLE_REFRESH_TOKEN=…` line
- Copy that line and paste it into `backend/.env`

> You only need to run this script **once**. The refresh token doesn't expire unless
> you revoke access at [myaccount.google.com/permissions](https://myaccount.google.com/permissions).
>
> If the script prints "No refresh_token returned", revoke the app's access at the
> link above, then run the script again.

---

## Step 8: Run the app

```bash
npm run dev
```

This starts both servers:
- Backend API: [http://localhost:3001](http://localhost:3001)
- Frontend:    [http://localhost:5173](http://localhost:5173)

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Project Structure

```
project/
├── backend/
│   ├── .env.example            # Environment variable template
│   ├── server.js               # Express entry point
│   ├── scripts/
│   │   └── authorize.js        # One-time OAuth2 token generator
│   ├── routes/
│   │   ├── files.js            # GET /api/files, download
│   │   ├── folders.js          # POST /api/folders
│   │   ├── upload.js           # POST /api/upload
│   │   └── chat.js             # POST /api/chat, GET history
│   ├── services/
│   │   ├── driveService.js     # Google Drive API (OAuth2)
│   │   └── geminiService.js    # Gemini AI
│   └── db/
│       └── database.js         # SQLite (file metadata + chat history)
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # 3-column layout
│   │   ├── components/
│   │   │   ├── LeftNav.jsx
│   │   │   ├── FileGrid.jsx    # Center: file browser
│   │   │   ├── FileCard.jsx
│   │   │   ├── ChatPanel.jsx   # Right: AI assistant
│   │   │   ├── FilePreviewModal.jsx
│   │   │   ├── FolderModal.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── TopProgressBar.jsx
│   │   └── services/
│   │       └── api.js
└── package.json                # Root — runs both with concurrently
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/files?folderId=` | List files in a Drive folder |
| GET | `/api/files/:id/download` | Stream file content (for preview) |
| GET | `/api/files/:id/metadata` | Get file name, mimeType, etc. |
| POST | `/api/folders` | Create a folder in Drive |
| POST | `/api/upload` | Upload a file to Drive |
| POST | `/api/chat` | Ask Gemini about a file |
| GET | `/api/chat/:fileId/history` | Fetch chat history for a file |
| DELETE | `/api/chat/:fileId/history` | Clear chat history for a file |

---

## Supported File Types

| Type | In-browser preview | AI chat |
|------|--------------------|---------|
| PDF | `<iframe>` | Text extracted via pdf-parse |
| TXT / plain text | `<iframe>` | Direct text |
| Video (MP4, WebM…) | `<video>` | Gemini native transcription |
| Audio (MP3, WAV…) | `<audio>` | Gemini native transcription |
| Images | `<img>` | Sent inline to Gemini |
| Other | Download link | Best-effort response |

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `GOOGLE_REFRESH_TOKEN missing` | Run `node backend/scripts/authorize.js` |
| `GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET missing` | Fill in `.env` from Step 5 |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID is not set` | Paste your folder ID into `.env` |
| `invalid_grant` on startup | Refresh token expired or revoked — run authorize script again |
| `GEMINI_API_KEY not set` | Add your Gemini key to `.env` and restart |
| CORS errors | Frontend must be on port 5173, backend on 3001 |
| No refresh_token returned by authorize script | Revoke app access at myaccount.google.com/permissions then re-run |
