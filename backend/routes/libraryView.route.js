// routes/libraryView.route.js
/*
const express = require('express');
const {
    getUnviewedLibraries,
    checkLibraryViewStatus,
    markLibraryAsViewed
} = require('../controllers/library.controller'); // ✅ Même contrôleur principal
const isAuth = require('../middleware/isAuth');

const router = express.Router();

// ✅ Routes pour la gestion des vues des documents
router.get('/unviewed', isAuth, getUnviewedLibraries);
router.get('/:libraryId/view-status', isAuth, checkLibraryViewStatus);
router.post('/:libraryId/mark-viewed', isAuth, markLibraryAsViewed);

module.exports = router;*/