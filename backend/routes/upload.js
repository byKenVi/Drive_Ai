const express = require('express');
const router = express.Router();
const multer = require('multer');
const driveService = require('../services/driveService');
const db = require('../db/database');
const { generateSummary, isSummarizable } = require('../services/summaryService');

// Store file in memory buffer (up to 100MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});

// POST /api/upload
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file received.' });
    }

    const { folderId } = req.body;
    const { buffer, originalname, mimetype } = req.file;

    console.log(`[Routes/upload] Uploading: ${originalname} (${mimetype}) size=${buffer.length}`);

    const driveFile = await driveService.uploadFile(buffer, originalname, mimetype, folderId || null);

    // Save metadata to SQLite — INSERT OR IGNORE preserves any existing summary
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO files (drive_file_id, name, mime_type, drive_folder_id)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(driveFile.id, driveFile.name, driveFile.mimeType, folderId || null);

    console.log(`[Routes/upload] File saved to DB: ${driveFile.id}`);

    // Respond immediately — don't block on summary generation
    res.status(201).json({ ...driveFile, summary: null });

    // Generate summary in the background (non-blocking, never regenerated)
    if (isSummarizable(mimetype)) {
      generateSummary(buffer, mimetype, originalname)
        .then(summary => {
          if (summary) {
            db.saveSummary(driveFile.id, summary);
            console.log('[Summary] Saved for:', originalname);
          }
        })
        .catch(err => console.error('[Summary] Error:', err.message));
    }
  } catch (err) {
    console.error('[Routes/upload] Upload error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
