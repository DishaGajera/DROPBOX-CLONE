const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const File = require('../models/File');
const fs = require('fs');
const { validateFile, generateAvailableName } = require('../utils/validateFile');
const requireAuth = require('../middleware/auth');
const { error } = require('console');


router.use(requireAuth);

// const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];
// const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const validation = validateFile(req.file);
        if (!validation.valid) {
            await fs.promises.unlink(req.file.path);
            return res.status(400).json({ error: validation.error });
        }

        const desiredName = req.body.customName || req.file.originalname;

        const existingFiles = await File.find({ userId: req.userId }).select('originalName');
        const existingNames = existingFiles.map((f) => f.originalName);

        // console.log('desiredName:', desiredName);
        // console.log('existingNames:', existingNames);

        if (existingNames.includes(desiredName)) {
            await fs.promises.unlink(req.file.path);
            const suggestedName = generateAvailableName(desiredName, existingNames);
            // console.log('suggestedName', suggestedName);
            return res.status(409).json({
                error: 'A file with this name already exists',
                suggestedName,
            });
        }

        const newFile = await File.create({
            originalName: desiredName,
            storedName: req.file.filename,
            size: req.file.size,
            mimeType: req.file.mimetype,
            userId: req.userId,
        });

        res.status(201).json(newFile);
    } catch (err) {
        console.error('Upload error:', err);
        res.status(500).json({ error: 'Something went wrong while uploading the file' });
    }
});

router.get('/', async (req, res) => {
    try {
        const files = await File.find({ userId: req.userId }).sort({ uploadedAt: -1 });
        res.status(200).json(files);

    } catch (err) {
        console.error('List files error:', err);
        res.status(500).json({ error: 'Could not retrieve files' });
    }
});

router.get('/:id/download', async (req, res) => {
    try {
        const file = await File.findOne({ _id: req.params.id, userId: req.userId });

        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        const filePath = `uploads/${file.storedName}`;

        res.download(filePath, file.originalName, (err) => {
            if (err) {
                console.error('Download error:', err);
                if (!res.headersSent) {
                    res.status(500).json({ error: 'Could not download file' });
                }
            }
        });
    } catch (err) {
        console.error('Download route error:', err);
        res.status(500).json({ error: 'Could not download file' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const file = await File.findOne({ _id: req.params.id, userId: req.userId });

        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }
        await File.deleteOne({ _id: file._id });
        await fs.promises.unlink(`uploads/${file.storedName}`);

        res.status(200).json({ message: 'File deleted successfully' });

    } catch (err) {
        console.error('Delete error:', err);
        res.status(500).json({ error: 'Could not delete file' });
    }
});

module.exports = router;