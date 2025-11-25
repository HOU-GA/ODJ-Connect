// middleware/uploadLibrary.js - VERSION SANS LIMITE
/*const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ✅ CRÉATION AUTOMATIQUE DU DOSSIER UPLOAD
const uploadDir = path.join(__dirname, '..', 'uploads', 'libraryImg');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('✅ Dossier uploads/libraryImg créé:', uploadDir);
}

// ✅ CONFIGURATION MULTER SANS LIMITE DE TAILLE
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, fileExtension);
    
    const safeFilename = baseName.replace(/[^a-zA-Z0-9-_.]/g, '') + '-' + uniqueSuffix + fileExtension;
    cb(null, safeFilename);
  }
});

// ✅ FILTRAGE DES FICHIERS AMÉLIORÉ
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/jpeg',
    'image/png',
    'image/gif',
    'text/plain',
    'application/zip',
    'application/x-rar-compressed'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
    console.log(`✅ Fichier autorisé: ${file.originalname} (${file.mimetype})`);
  } else {
    console.log(`❌ Fichier rejeté: ${file.originalname} (${file.mimetype})`);
    cb(new Error(`نوع الملف غير مسموح به: ${file.mimetype}`), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: Infinity, // ✅ SUPPRESSION DE LA LIMITE
    files: 10 // Max 10 fichiers mais pas de limite de taille
  }
});

// ✅ MIDDLEWARE D'UPLOAD AMÉLIORÉ
const uploadLibrary = (req, res, next) => {
  console.log('🔄 Middleware uploadLibrary déclenché');
  console.log('📋 Corps de la requête:', Object.keys(req.body));
  console.log('📋 Fichiers reçus:', req.files);
  
  // Utiliser array pour multiple fichiers
  upload.array('files', 10)(req, res, function (err) {
    if (err) {
      console.error('❌ Erreur upload:', {
        message: err.message,
        code: err.code,
        name: err.name
      });
      
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            success: false,
            errors: [{ msg: 'حجم الملف كبير جداً' }]
          });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(413).json({
            success: false,
            errors: [{ msg: 'تم تجاوز الحد الأقصى لعدد الملفات (10 ملفات)' }]
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            errors: [{ msg: 'حقل الملف غير متوقع. استخدم "files" كاسم للحقل' }]
          });
        }
      }
      
      return res.status(400).json({
        success: false,
        errors: [{ msg: err.message }]
      });
    }
    
    // ✅ FICHIERS UPLOADÉS AVEC SUCCÈS
    if (req.files && req.files.length > 0) {
      console.log(`✅ ${req.files.length} fichier(s) uploadé(s) avec succès:`);
      
      req.uploadedFiles = req.files.map(file => ({
        originalname: file.originalname,
        filename: file.filename,
        path: file.path,
        url: `/uploads/libraryImg/${file.filename}`,
        size: file.size,
        mimetype: file.mimetype
      }));
      
      console.log('📁 Fichiers traités:', req.uploadedFiles);
    } else {
      console.log('ℹ️ Aucun fichier uploadé - Cela peut être normal pour les mises à jour');
      req.uploadedFiles = [];
    }
    
    next();
  });
};

module.exports = { uploadLibrary };*/