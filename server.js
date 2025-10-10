const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

// Ensure folders exist
const baseUploadDir = path.join(__dirname, 'uploads');
const ordinanceDir = path.join(baseUploadDir, 'ordinance');
const resolutionDir = path.join(baseUploadDir, 'resolution');

[baseUploadDir, ordinanceDir, resolutionDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Set up storage to save in correct folder based on 'type'
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Multer parses fields only for multipart forms
        let folder = baseUploadDir;
        if (req.body.type === 'ordinance') {
            folder = ordinanceDir;
        } else if (req.body.type === 'resolution') {
            folder = resolutionDir;
        }
        cb(null, folder);
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});
const upload = multer({ storage: storage });



app.use(express.static(__dirname));

app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    res.send('File uploaded successfully.');
});

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/latest-ordinance', (req, res) => {
    const ordinanceDir = path.join(__dirname, 'uploads', 'ordinance');
    fs.readdir(ordinanceDir, (err, files) => {
        if (err || !files.length) return res.status(404).json({ error: 'No ordinance file found' });
        files = files.filter(f => !f.startsWith('.'));
        files.sort((a, b) => {
            return fs.statSync(path.join(ordinanceDir, b)).mtime - fs.statSync(path.join(ordinanceDir, a)).mtime;
        });
        const latest = files[0];
        const stat = fs.statSync(path.join(ordinanceDir, latest));
        res.json({
            name: latest,
            url: `uploads/ordinance/${latest}`,
            date: stat.mtime.toLocaleDateString()
        });
    });
});

app.get('/api/latest-resolution', (req, res) => {
    const resolutionDir = path.join(__dirname, 'uploads', 'resolution');
    fs.readdir(resolutionDir, (err, files) => {
        if (err || !files.length) return res.status(404).json({ error: 'No resolution file found' });
        files = files.filter(f => !f.startsWith('.'));
        files.sort((a, b) => {
            return fs.statSync(path.join(resolutionDir, b)).mtime - fs.statSync(path.join(resolutionDir, a)).mtime;
        });
        const latest = files[0];
        const stat = fs.statSync(path.join(resolutionDir, latest));
        res.json({
            name: latest,
            url: `uploads/resolution/${latest}`,
            date: stat.mtime.toLocaleDateString()
        });
    });
});