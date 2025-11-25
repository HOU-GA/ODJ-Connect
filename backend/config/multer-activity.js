// config/multer-activity.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Créer le dossier uploads/activity s'il n'existe pas
const uploadDir = path.join(__dirname, '../uploads/activity');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log('✅ Dossier uploads/activity créé:', uploadDir);
}

// Configuration du stockage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const timestamp = Date.now();
        const originalName = path.parse(file.originalname).name;
        const extension = path.extname(file.originalname);
        const fileName = `activity-${timestamp}-${originalName}${extension}`;
        console.log('📁 Fichier uploadé Activity:', fileName);
        cb(null, fileName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB max
        files: 10 // Maximum 10 fichiers
    }
});

module.exports = upload;