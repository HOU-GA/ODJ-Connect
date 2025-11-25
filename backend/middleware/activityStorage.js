
//middleware/activityStorage.js
/*const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ✅ CRÉER LES DOSSIERS S'ILS N'EXISTENT PAS
const createActivityDirs = () => {
  const baseDir = path.join(__dirname, '..', 'uploads', 'activities');
  const dirs = ['documents', 'images', 'videos', 'presentations', 'other'];
  
  dirs.forEach(dir => {
    const fullPath = path.join(baseDir, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log('✅ Dossier activité créé:', fullPath);
    }
  });
};

// ✅ INITIALISATION
createActivityDirs();

// ✅ CONFIGURATION MULTER SIMPLIFIÉE (comme library)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = 'other';
    
    if (file.mimetype.startsWith('image/')) {
      folder = 'images';
    } else if (file.mimetype.startsWith('video/')) {
      folder = 'videos';
    } else if (file.mimetype.includes('pdf') || file.mimetype.includes('document') || file.mimetype.includes('text')) {
      folder = 'documents';
    } else if (file.mimetype.includes('presentation') || file.mimetype.includes('powerpoint')) {
      folder = 'presentations';
    }
    
    const destinationPath = path.join(__dirname, '..', 'uploads', 'activities', folder);
    cb(null, destinationPath);
  },
  filename: function (req, file, cb) {
    // ✅ MÊME LOGIQUE QUE LIBRARY - Noms sécurisés
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const originalName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const filename = `${path.parse(originalName).name}-${uniqueSuffix}${path.extname(originalName)}`;
    cb(null, filename);
  }
});

// ✅ FILTRAGE DES FICHIERS
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp',
    'video/mp4', 'video/mkv', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm',
    'application/pdf', 
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'application/zip',
    'application/x-rar-compressed',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Type de fichier non supporté: ${file.mimetype}`), false);
  }
};

const uploadActivityFiles = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max
    files: 10 // max 10 fichiers
  }
});

// ✅ MIDDLEWARE DE GESTION DES ERREURS
const handleUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        errors: [{ msg: 'Fichier trop volumineux. Taille maximale: 100MB' }]
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        errors: [{ msg: 'Trop de fichiers. Maximum: 10 fichiers' }]
      });
    }
  }
  
  if (err) {
    return res.status(400).json({
      errors: [{ msg: err.message }]
    });
  }
  
  next();
};

module.exports = {
  uploadActivityFiles,
  handleUploadErrors
};*/


/****************************************************** */

// middleware/activityStorage.js - UNIQUEMENT la config multi-fichiers

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ✅ CRÉER LES DOSSIERS S'ILS N'EXISTENT PAS
const createActivityDirs = () => {
  const baseDir = path.join(__dirname, '..', 'uploads', 'activities');
  const dirs = ['documents', 'images', 'videos', 'presentations', 'other'];
  
  dirs.forEach(dir => {
    const fullPath = path.join(baseDir, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
};

createActivityDirs();

// ✅ CONFIGURATION MULTER POUR MULTIPLES FICHIERS
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = 'other';
    
    if (file.mimetype.startsWith('image/')) folder = 'images';
    else if (file.mimetype.startsWith('video/')) folder = 'videos';
    else if (file.mimetype.includes('pdf') || file.mimetype.includes('document') || file.mimetype.includes('text')) folder = 'documents';
    else if (file.mimetype.includes('presentation') || file.mimetype.includes('powerpoint')) folder = 'presentations';
    
    const destinationPath = path.join(__dirname, '..', 'uploads', 'activities', folder);
    
    if (!fs.existsSync(destinationPath)) {
      fs.mkdirSync(destinationPath, { recursive: true });
    }
    
    cb(null, destinationPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const originalName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const filename = `${path.parse(originalName).name}-${uniqueSuffix}${path.extname(originalName)}`;
    cb(null, filename);
  }
});

// ✅ FILTRAGE DES FICHIERS
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/svg+xml',
    'video/mp4', 'video/mkv', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm',
    'application/pdf', 
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain', 'text/csv', 'text/html',
    'application/zip', 'application/x-rar-compressed',
    'audio/mpeg', 'audio/wav', 'audio/ogg'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Type de fichier non supporté: ${file.mimetype}`), false);
  }
};

// ✅ CONFIGURATION MULTI-FICHIERS
const uploadActivityFiles = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max
    files: 10 // ✅ 10 FICHIERS MAXIMUM
  }
});

// ✅ MIDDLEWARE D'ERREURS
const handleUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        errors: [{ msg: 'Fichier trop volumineux. Taille maximale: 100MB' }]
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        errors: [{ msg: 'Trop de fichiers. Maximum: 10 fichiers' }]
      });
    }
  }
  
  if (err) {
    return res.status(400).json({
      errors: [{ msg: err.message }]
    });
  }
  
  next();
};

module.exports = {
  uploadActivityFiles,
  handleUploadErrors
};