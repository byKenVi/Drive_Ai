const express = require('express');
const router = express.Router();
const driveService = require('../services/driveService');

// POST /api/folders
router.post('/', async (req, res) => {
  try {
    console.log('[Routes/folders] POST /api/folders req.body:', req.body);

    const { name, parentFolderId } = req.body || {};

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Folder name is required and must be a non-empty string' });
    }

    if (parentFolderId !== undefined && parentFolderId !== null && typeof parentFolderId !== 'string') {
      return res.status(400).json({ error: 'parentFolderId must be a string if provided' });
    }

    const cleanParent = parentFolderId && parentFolderId.trim() ? parentFolderId.trim() : null;
    console.log(`[Routes/folders] Creating folder "${name.trim()}" in parent: ${cleanParent || 'root'}`);

    const folder = await driveService.createFolder(name.trim(), cleanParent);
    res.status(201).json(folder);
  } catch (err) {
    console.error('[Routes/folders] Error creating folder:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
