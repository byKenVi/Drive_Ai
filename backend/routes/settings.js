const express = require('express');
const router = express.Router();
const driveService = require('../services/driveService');
const db = require('../db/database');

// GET /api/settings/status — Drive + Gemini connection info
router.get('/status', async (req, res) => {
  const result = {
    drive: { connected: false, email: null, error: null },
    gemini: {
      configured: !!process.env.GEMINI_API_KEY,
      model: 'gemini-2.0-flash',
    },
    rootFolderId: process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || null,
  };

  try {
    const info = await driveService.getAboutInfo();
    result.drive.connected = true;
    result.drive.email = info.user?.emailAddress || null;
    result.drive.storageQuota = info.storageQuota || null;
  } catch (err) {
    result.drive.error = err.message;
  }

  res.json(result);
});

// GET /api/settings/activity — recent uploads + chat stats from SQLite
router.get('/activity', (req, res) => {
  try {
    const uploads = db
      .prepare('SELECT drive_file_id, name, mime_type, uploaded_at FROM files ORDER BY uploaded_at DESC LIMIT 40')
      .all();

    const chatStats = db
      .prepare(`
        SELECT file_id,
               COUNT(*) as message_count,
               MAX(created_at) as last_chat
        FROM chat_messages
        GROUP BY file_id
        ORDER BY last_chat DESC
        LIMIT 20
      `)
      .all();

    const totals = {
      files: db.prepare('SELECT COUNT(*) as c FROM files').get().c,
      messages: db.prepare('SELECT COUNT(*) as c FROM chat_messages').get().c,
      conversations: db
        .prepare('SELECT COUNT(DISTINCT file_id) as c FROM chat_messages')
        .get().c,
    };

    res.json({ uploads, chatStats, totals });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
