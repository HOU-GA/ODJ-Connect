
// routes/gallery.route.js - AVEC ROUTE DIRECTE AJOUTÉE
const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/gallery.controller');
const upload = require('../middleware/galleryUpload');
const isAuth = require('../middleware/isAuth');

// Appliquer l'authentification à toutes les routes
router.use(isAuth);

// ✅ NOUVELLE ROUTE : Accès direct aux fichiers (sans authentification pour les médias)
router.get('/media/:filename', galleryController.getMediaDirect);

// Routes principales
router.get('/', galleryController.getAllGalleryEvents);
router.get('/my-events', galleryController.getMyGalleryEvents);
router.get('/search', galleryController.searchGalleryEvents);
router.get('/:id', galleryController.getGalleryEventById);

// Routes médias
router.get('/:id/view/:fileId', galleryController.viewMedia);
router.get('/:id/download/:fileId', galleryController.downloadMedia);

// Routes d'action
router.post('/', upload.array('media_files', 20), galleryController.createGalleryEvent);
router.put('/:id', upload.array('media_files', 20), galleryController.updateGalleryEvent);
router.delete('/:id', galleryController.deleteGalleryEvent);
router.delete('/:id/files/:fileId', galleryController.deleteMediaFile);
router.patch('/:id/featured', galleryController.toggleFeatured);

module.exports = router;


/************************************* */
/*
// routes/gallery.route.js
const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/gallery.controller');
const upload = require('../middleware/galleryUpload');
const isAuth = require('../middleware/isAuth');

// ✅ Routes publiques pour les médias (avec token dans paramètres)
router.get('/media/:filename', galleryController.getMediaDirect);

// ✅ Appliquer l'authentification aux routes de gestion
router.use(isAuth);

// Routes principales
router.get('/', galleryController.getAllGalleryEvents);
router.get('/my-events', galleryController.getMyGalleryEvents);
router.get('/search', galleryController.searchGalleryEvents);
router.get('/:id', galleryController.getGalleryEventById);

// Routes médias (support token header ET paramètres)
router.get('/:id/view/:fileId', galleryController.viewMedia);
router.get('/:id/download/:fileId', galleryController.downloadMedia);

// Routes d'action
router.post('/', upload.array('media_files', 20), galleryController.createGalleryEvent);
router.put('/:id', upload.array('media_files', 20), galleryController.updateGalleryEvent);
router.delete('/:id', galleryController.deleteGalleryEvent);
router.delete('/:id/files/:fileId', galleryController.deleteMediaFile);
router.patch('/:id/featured', galleryController.toggleFeatured);

module.exports = router;*/