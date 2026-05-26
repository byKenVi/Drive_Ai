const express = require('express');
const router = express.Router();
const driveService = require('../services/driveService');
const db = require('../db/database');

// GET /api/files?folderId=xxx
router.get('/', async (req, res) => {
  try {
    const { folderId } = req.query;
    console.log(`[Routes/files] GET /api/files folderId=${folderId || 'root'}`);
    const files = await driveService.listFiles(folderId);

    // Attach summary from SQLite (null for files with no summary yet)
    const filesWithSummary = files.map(file => ({
      ...file,
      summary: db.getSummary(file.id) || null,
    }));

    res.json({ files: filesWithSummary });
  } catch (err) {
    console.error('[Routes/files] Error listing files:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/files/:fileId/metadata
router.get('/:fileId/metadata', async (req, res) => {
  try {
    const { fileId } = req.params;
    console.log(`[Routes/files] GET /api/files/${fileId}/metadata`);
    const metadata = await driveService.getFileMetadata(fileId);
    res.json(metadata);
  } catch (err) {
    console.error('[Routes/files] Error getting metadata:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/files/:fileId/download — proxy file stream from Drive
router.get('/:fileId/download', async (req, res) => {
  try {
    const { fileId } = req.params;
    console.log(`[Routes/files] GET /api/files/${fileId}/download`);

    const metadata = await driveService.getFileMetadata(fileId);
    const stream = await driveService.getFileStream(fileId);

    res.setHeader('Content-Type', metadata.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${metadata.name}"`);
    // Allow embedding in iframes from same origin
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');

    stream.pipe(res);
  } catch (err) {
    console.error('[Routes/files] Error downloading file:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/files/:fileId — delete from Drive + SQLite
router.delete('/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    console.log(`[Routes/files] DELETE /api/files/${fileId}`);

    await driveService.deleteFile(fileId);

    db.prepare('DELETE FROM files WHERE drive_file_id = ?').run(fileId);
    db.prepare('DELETE FROM chat_messages WHERE file_id = ?').run(fileId);

    res.json({ success: true });
  } catch (err) {
    console.error('[Routes/files] Delete error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
