const express = require('express');
const router = express.Router();
const driveService = require('../services/driveService');
const { chatWithDocument, chatWithDriveContext } = require('../services/groqService');
const db = require('../db/database');

const DRIVE_ASSISTANT_KEY = '__drive__';

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { fileId, message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'message is required' });
    }

    let aiResponse;

    if (!fileId) {
      // Drive Assistant mode — no file selected, use full file listing as context
      console.log(`[Routes/chat] Drive assistant mode: "${message.substring(0, 60)}"`);
      const allFiles = await driveService.listAllFiles();
      aiResponse = await chatWithDriveContext(allFiles, message.trim(), history);

      const insertMsg = db.prepare('INSERT INTO chat_messages (file_id, role, content) VALUES (?, ?, ?)');
      insertMsg.run(DRIVE_ASSISTANT_KEY, 'user', message.trim());
      insertMsg.run(DRIVE_ASSISTANT_KEY, 'assistant', aiResponse);
    } else {
      // File chat mode
      console.log(`[Routes/chat] File chat fileId=${fileId} message="${message.substring(0, 60)}"`);
      const metadata = await driveService.getFileMetadata(fileId);
      const fileBuffer = await driveService.getFileBuffer(fileId);
      console.log(`[Routes/chat] File buffer size: ${fileBuffer.length} bytes`);

      aiResponse = await chatWithDocument(
        fileBuffer,
        metadata.mimeType,
        metadata.name,
        message.trim(),
        history
      );

      const insertMsg = db.prepare('INSERT INTO chat_messages (file_id, role, content) VALUES (?, ?, ?)');
      insertMsg.run(fileId, 'user', message.trim());
      insertMsg.run(fileId, 'assistant', aiResponse);
    }

    res.json({ response: aiResponse });

  } catch (err) {
    console.error('[Routes/chat] Error:', err.message);

    if (err.status === 429) {
      return res.status(429).json({
        error: 'Free tier limit reached. Please wait a moment and try again.'
      });
    }

    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// GET /api/chat/:fileId/history
router.get('/:fileId/history', (req, res) => {
  try {
    const { fileId } = req.params;
    console.log(`[Routes/chat] GET /api/chat/${fileId}/history`);

    const messages = db
      .prepare('SELECT role, content, created_at FROM chat_messages WHERE file_id = ? ORDER BY created_at ASC')
      .all(fileId);

    res.json({ history: messages });
  } catch (err) {
    console.error('[Routes/chat] History error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/chat/:fileId/history — clear chat for a file
router.delete('/:fileId/history', (req, res) => {
  try {
    const { fileId } = req.params;
    db.prepare('DELETE FROM chat_messages WHERE file_id = ?').run(fileId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
