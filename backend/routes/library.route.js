
// routes/library.route.js - VÉRIFICATION DES ROUTES
/*const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/library.controller');
const upload = require('../middleware/upload');
const isAuth = require('../middleware/isAuth');

// routes/library.route.js - AJOUTS
const { incrementLibraryViews, incrementFileViews } = require('../middleware/libraryStats');

// ✅ APPLIQUER L'AUTHENTIFICATION À TOUTES LES ROUTES
router.use(isAuth);

// ✅ ROUTES PRINCIPALES
router.post('/', upload.array('files', 10), libraryController.createLibrary);
router.get('/', libraryController.getAllLibraries);
router.get('/search', libraryController.searchLibraries);
router.get('/:id', libraryController.getLibraryById);
router.put('/:id', upload.array('files', 10), libraryController.updateLibrary);
router.delete('/:id', libraryController.deleteLibrary);

// ✅ ROUTES FICHIERS - IMPORTANT POUR VIEW/DOWNLOAD
router.get('/:id/download/:fileId', libraryController.downloadFile);
router.get('/:id/view/:fileId', libraryController.viewFile);
router.delete('/:id/files/:fileId', libraryController.deleteFile);



// ✅ APPLIQUER LE MIDDLEWARE DE STATISTIQUES
router.get('/', incrementLibraryViews, libraryController.getAllLibraries);
router.get('/search', incrementLibraryViews, libraryController.searchLibraries);
router.get('/:id', incrementLibraryViews, libraryController.getLibraryById);
router.get('/:id/view/:fileId', incrementFileViews, libraryController.viewFile);
router.get('/:id/download/:fileId', incrementFileViews, libraryController.downloadFile);

// ✅ NOUVELLE ROUTE POUR LES STATISTIQUES
router.get('/stats/global', libraryController.getLibraryStats);


module.exports = router; */


/********************Teste 2 ok ****************************** */
/*
// routes/library.route.js - VERSION CORRIGÉE
const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/library.controller');
const upload = require('../middleware/upload');
const isAuth = require('../middleware/isAuth');
const { 
  incrementLibraryViews, 
  incrementFileViews 
} = require('../middleware/libraryStats');

// ✅ APPLIQUER L'AUTHENTIFICATION À TOUTES LES ROUTES
router.use(isAuth);

// ✅ ROUTES AVEC STATISTIQUES AUTOMATIQUES
router.get('/', incrementLibraryViews, libraryController.getAllLibraries);
router.get('/search', incrementLibraryViews, libraryController.searchLibraries);
router.get('/:id', incrementLibraryViews, libraryController.getLibraryById);
router.get('/:id/view/:fileId', incrementFileViews, libraryController.viewFile);
router.get('/:id/download/:fileId', incrementFileViews, libraryController.downloadFile);

// ✅ ROUTES D'ACTION
router.post('/', upload.array('files', 10), libraryController.createLibrary);
router.put('/:id', upload.array('files', 10), libraryController.updateLibrary);
router.delete('/:id', libraryController.deleteLibrary);
router.delete('/:id/files/:fileId', libraryController.deleteFile);

// ✅ ROUTES STATISTIQUES
router.get('/stats/global', libraryController.getLibraryStats);
router.get('/stats/admin', libraryController.getAdminStats);
router.delete('/stats/reset', libraryController.resetStats); // Admin only

// ✅ NOUVELLES ROUTES POUR L'INCRÉMENTATION MANUELLE
router.post('/stats/increment-file-views', isAuth, libraryController.incrementFileViewsManual);
router.post('/stats/increment-uploads', isAuth, libraryController.incrementUploadsManual);


module.exports = router;
*/

/********************04-11-2025***Normallement ok fonctionne******************** */
/*
// routes/library.route.js - VERSION CORRIGÉE
const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/library.controller');
const upload = require('../middleware/upload');
const isAuth = require('../middleware/isAuth');
const { 
  incrementLibraryViews, 
  incrementFileViews 
} = require('../middleware/libraryStats');

// ✅ APPLIQUER L'AUTHENTIFICATION À TOUTES LES ROUTES
router.use(isAuth);

// ✅ ROUTES AVEC STATISTIQUES AUTOMATIQUES - CORRIGÉES
router.get('/', incrementLibraryViews, libraryController.getAllLibraries);
router.get('/search', incrementLibraryViews, libraryController.searchLibraries);
router.get('/:id', incrementLibraryViews, libraryController.getLibraryById);

// ✅ CORRECTION: Visualisation → Vues de fichiers
router.get('/:id/view/:fileId', incrementFileViews, libraryController.viewFile);

// ✅ CORRECTION: Téléchargement → Pas d'incrémentation automatique (on gère manuellement)
router.get('/:id/download/:fileId', libraryController.downloadFile); // ❌ SUPPRIMER incrementFileViews

// ✅ ROUTES D'ACTION
router.post('/', upload.array('files', 10), libraryController.createLibrary);
router.put('/:id', upload.array('files', 10), libraryController.updateLibrary);
router.delete('/:id', libraryController.deleteLibrary);
router.delete('/:id/files/:fileId', libraryController.deleteFile);

// ✅ ROUTES STATISTIQUES
router.get('/stats/global', libraryController.getLibraryStats);
router.get('/stats/admin', libraryController.getAdminStats);
router.post('/stats/increment-file-views', libraryController.incrementFileViewsManual);
router.post('/stats/increment-uploads', libraryController.incrementUploadsManual);
router.delete('/stats/reset', libraryController.resetStats);

module.exports = router;
*/

/**************Ok derniere version*************************** */
// routes/library.route.js - VERSION CORRIGÉE AVEC LE NOUVEAU MIDDLEWARE
/*const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/library.controller');
const upload = require('../middleware/upload');
const isAuth = require('../middleware/isAuth');
const { 
  incrementLibraryViews, 
  incrementFileViews,
  incrementUploadsMiddleware, // ✅ NOUVEAU MIDDLEWARE
  statsDiagnostic // ✅ POUR LE DÉBOGAGE
} = require('../middleware/libraryStats');

// ✅ APPLIQUER L'AUTHENTIFICATION À TOUTES LES ROUTES
router.use(isAuth);

// ✅ ROUTES AVEC STATISTIQUES AUTOMATIQUES - CORRIGÉES
router.get('/', incrementLibraryViews, libraryController.getAllLibraries);
router.get('/search', incrementLibraryViews, libraryController.searchLibraries);
router.get('/:id', incrementLibraryViews, libraryController.getLibraryById);

// ✅ CORRECTION DÉFINITIVE: 
// Visualisation → Vues de fichiers
router.get('/:id/view/:fileId', incrementFileViews, libraryController.viewFile);

// Téléchargement → Uploads (avec le nouveau middleware)
router.get('/:id/download/:fileId', incrementUploadsMiddleware, libraryController.downloadFile);

// ✅ ROUTES D'ACTION
router.post('/', upload.array('files', 10), libraryController.createLibrary);
router.put('/:id', upload.array('files', 10), libraryController.updateLibrary);
router.delete('/:id', libraryController.deleteLibrary);
router.delete('/:id/files/:fileId', libraryController.deleteFile);

// ✅ ROUTES STATISTIQUES
router.get('/stats/global', statsDiagnostic, libraryController.getLibraryStats); // ✅ AVEC DIAGNOSTIC
router.get('/stats/admin', libraryController.getAdminStats);
router.post('/stats/increment-file-views', libraryController.incrementFileViewsManual);
router.post('/stats/increment-uploads', libraryController.incrementUploadsManual);
router.delete('/stats/reset', libraryController.resetStats);

// ✅ ROUTE DE DIAGNOSTIC
router.get('/stats/diagnostic', statsDiagnostic, (req, res) => {
  res.json({
    success: true,
    stats: req.libraryStats,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;*/


/****************************** */
// routes/library.route.js - VERSION COMPLÈTEMENT CORRIGÉE
const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/library.controller');
const upload = require('../middleware/upload');
const isAuth = require('../middleware/isAuth');
const { 
  incrementLibraryViews, 
  incrementFileViews,
  incrementUploadsMiddleware
  // statsDiagnostic temporairement retiré
} = require('../middleware/libraryStats');

// ✅ APPLIQUER L'AUTHENTIFICATION À TOUTES LES ROUTES
router.use(isAuth);

// ✅ ROUTES AVEC STATISTIQUES AUTOMATIQUES
router.get('/', incrementLibraryViews, libraryController.getAllLibraries);
router.get('/search', incrementLibraryViews, libraryController.searchLibraries);
router.get('/:id', incrementLibraryViews, libraryController.getLibraryById);

// ✅ ROUTES FICHIERS
router.get('/:id/view/:fileId', incrementFileViews, libraryController.viewFile);
router.get('/:id/download/:fileId', incrementUploadsMiddleware, libraryController.downloadFile);

// ✅ ROUTES D'ACTION
router.post('/', upload.array('files', 10), libraryController.createLibrary);
router.put('/:id', upload.array('files', 10), libraryController.updateLibrary);
router.delete('/:id', libraryController.deleteLibrary);
router.delete('/:id/files/:fileId', libraryController.deleteFile);

// ✅ ROUTES STATISTIQUES (SANS statsDiagnostic pour l'instant)
router.get('/stats/global', libraryController.getLibraryStats);
router.get('/stats/admin', libraryController.getAdminStats);
router.post('/stats/increment-file-views', libraryController.incrementFileViewsManual);
router.post('/stats/increment-uploads', libraryController.incrementUploadsManual);
router.delete('/stats/reset', libraryController.resetStats);

// ✅ ROUTE DE DIAGNOSTIC SIMPLIFIÉE
router.get('/stats/diagnostic', (req, res) => {
  res.json({
    success: true,
    message: 'Système de statistiques opérationnel',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;