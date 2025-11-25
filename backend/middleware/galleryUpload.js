/*const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Créer les dossiers s'ils n'existent pas
const createUploadDirs = () => {
    const dirs = [
        'uploads/gallery',
        'uploads/gallery/images',
        'uploads/gallery/videos',
        'uploads/gallery/thumbnails'
    ];
    
    dirs.forEach(dir => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    });
};

createUploadDirs();

// Configuration du stockage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, 'uploads/gallery/images');
        } else if (file.mimetype.startsWith('video/')) {
            cb(null, 'uploads/gallery/videos');
        } else {
            cb(new Error('Type de fichier non supporté'));
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Filtrage des fichiers
const fileFilter = (req, file, cb) => {
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/mkv', 'video/avi', 'video/mov', 'video/wmv'];
    
    if (file.mimetype.startsWith('image/') && allowedImageTypes.includes(file.mimetype)) {
        cb(null, true);
    } else if (file.mimetype.startsWith('video/') && allowedVideoTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Type de fichier non supporté. Images: JPEG, PNG, GIF, WebP. Vidéos: MP4, MKV, AVI, MOV, WMV'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 500 * 1024 * 1024,
        files: 20
    }
});

module.exports = upload;*/


/*********************************** */


// middleware/galleryUpload.js - VERSION SIMPLIFIÉE
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Créer les dossiers s'ils n'existent pas
const createUploadDirs = () => {
    const baseDir = path.join(__dirname, '..', 'uploads', 'gallery');
    const dirs = ['images', 'videos'];
    
    dirs.forEach(dir => {
        const fullPath = path.join(baseDir, dir);
        if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
            console.log('✅ Dossier créé:', fullPath);
        }
    });
};
createUploadDirs();

// ✅ CORRECTION : Configuration multer simplifiée
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, 'uploads/gallery/images');
        } else if (file.mimetype.startsWith('video/')) {
            cb(null, 'uploads/gallery/videos');
        } else {
            cb(new Error('Type de fichier non supporté'));
        }
    },
    filename: (req, file, cb) => {
        // Nom de fichier simple et unique
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, extension);
        const fileName = baseName + '-' + uniqueSuffix + extension;
        
        cb(null, fileName);
    }
});

// Filtrage simple des fichiers
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('Seules les images et vidéos sont autorisées'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024, // 100MB
        files: 20
    }
});

module.exports = upload;