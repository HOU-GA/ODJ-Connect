
//routes/activity.route.js
/*
const express = require('express');
const { 
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    likeActivity,
    addComment,
    getUserActivities,
    getUsersForMention,
    replyToComment,
    likeComment,
    likeReply,
    deleteComment,
    deleteReply,
    getFilteredActivities,
    searchActivities,
    getAdminStats,
    addIdentifiedUser,
    removeIdentifiedUser,
    getIdentifiedActivities,
    markAllActivitiesAsViewed // ✅ IMPORTATION CORRECTE
} = require('../controllers/activity.controller');
const isAuth = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const router = express.Router();

// ✅ Vérification que tous les contrôleurs sont bien définis
console.log('🟢 Activity Controller Functions:');
console.log('- createActivity:', typeof createActivity);
console.log('- getAllActivities:', typeof getAllActivities);
console.log('- getActivityById:', typeof getActivityById);
console.log('- getUsersForMention:', typeof getUsersForMention);
console.log('- markAllActivitiesAsViewed:', typeof markAllActivitiesAsViewed); // ✅ VÉRIFICATION

// ✅ Routes pour les activités
router.post('/', isAuth, createActivity);
router.get('/', isAuth, getAllActivities);
router.get('/filtered', isAuth, getFilteredActivities);
router.get('/search', isAuth, searchActivities);
router.get('/user/:userId', isAuth, getUserActivities);
router.get('/identified', isAuth, getIdentifiedActivities);
router.get('/:id', isAuth, getActivityById);
router.put('/:id', isAuth, updateActivity);
router.delete('/:id', isAdmin, deleteActivity);

// ✅ Routes pour les interactions
router.post('/:id/like', isAuth, likeActivity);
router.post('/:id/comment', isAuth, addComment);

// ✅ Routes pour les réponses et likes de commentaires
router.post('/:activityId/comments/:commentId/reply', isAuth, replyToComment);
router.post('/:activityId/comments/:commentId/like', isAuth, likeComment);
router.delete('/:activityId/comments/:commentId', isAuth, deleteComment);

// ✅ Routes pour les likes de réponses et suppression
router.post('/:activityId/comments/:commentId/replies/:replyId/like', isAuth, likeReply);
router.delete('/:activityId/comments/:commentId/replies/:replyId', isAuth, deleteReply);

// ✅ Routes pour l'identification des utilisateurs
router.post('/:activityId/identified-users', isAuth, addIdentifiedUser);
router.delete('/:activityId/identified-users/:userId', isAuth, removeIdentifiedUser);

// ✅ Route pour l'admin
router.get('/admin/stats', isAuth, getAdminStats);

// ✅ Route pour l'auto-complétion des utilisateurs
router.get('/mention/users', isAuth, getUsersForMention);

// ✅ NOUVELLE ROUTE POUR MARQUER TOUTES LES ACTIVITÉS COMME VUES
router.post('/mark-all-viewed', isAuth, markAllActivitiesAsViewed);

module.exports = router;

*/

/****************2 ok************** */

// routes/activity.route.js
/*
const express = require('express');
const { 
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    likeActivity,
    addComment,
    getUserActivities,
    getUsersForMention,
    replyToComment,
    likeComment,
    likeReply,
    deleteComment,
    deleteReply,
    getFilteredActivities,
    searchActivities,
    getAdminStats,
    addIdentifiedUser,
    removeIdentifiedUser,
    getIdentifiedActivities,
    markAllActivitiesAsViewed,
    getActivityFile // ✅ NOUVEAU CONTRÔLEUR POUR LES FICHIERS
} = require('../controllers/activity.controller');
const isAuth = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const { uploadActivityFiles, handleUploadErrors } = require('../middleware/activityStorage'); // ✅ IMPORT DES MIDDLEWARES DE STOCKAGE

const router = express.Router();

// ✅ Vérification que tous les contrôleurs sont bien définis
console.log('🟢 Activity Controller Functions:');
console.log('- createActivity:', typeof createActivity);
console.log('- getAllActivities:', typeof getAllActivities);
console.log('- getActivityById:', typeof getActivityById);
console.log('- getUsersForMention:', typeof getUsersForMention);
console.log('- markAllActivitiesAsViewed:', typeof markAllActivitiesAsViewed);
console.log('- getActivityFile:', typeof getActivityFile); // ✅ VÉRIFICATION DU NOUVEAU CONTRÔLEUR

// ✅ ROUTE POUR TÉLÉCHARGER LES FICHIERS - DOIT ÊTRE AVANT LES ROUTES AVEC PARAMÈTRES
router.get('/files/:filename', getActivityFile);

// ✅ ROUTES PRINCIPALES AVEC GESTION DES FICHIERS
router.post('/', 
    isAuth, 
    uploadActivityFiles.array('files', 10), // ✅ MIDDLEWARE D'UPLOAD
    handleUploadErrors, // ✅ GESTION DES ERREURS D'UPLOAD
    createActivity
);

router.put('/:id', 
    isAuth, 
    uploadActivityFiles.array('files', 10), // ✅ MIDDLEWARE D'UPLOAD POUR LA MODIFICATION
    handleUploadErrors, // ✅ GESTION DES ERREURS D'UPLOAD
    updateActivity
);

// ✅ ROUTES DE LECTURE (SANS UPLOAD)
router.get('/', isAuth, getAllActivities);
router.get('/filtered', isAuth, getFilteredActivities);
router.get('/search', isAuth, searchActivities);
router.get('/user/:userId', isAuth, getUserActivities);
router.get('/identified', isAuth, getIdentifiedActivities);

// ✅ ROUTES POUR LES INTERACTIONS
router.post('/:id/like', isAuth, likeActivity);
router.post('/:id/comment', isAuth, addComment);

// ✅ ROUTES POUR LES RÉPONSES ET LIKES DE COMMENTAIRES
router.post('/:activityId/comments/:commentId/reply', isAuth, replyToComment);
router.post('/:activityId/comments/:commentId/like', isAuth, likeComment);
router.delete('/:activityId/comments/:commentId', isAuth, deleteComment);

// ✅ ROUTES POUR LES LIKES DE RÉPONSES ET SUPPRESSION
router.post('/:activityId/comments/:commentId/replies/:replyId/like', isAuth, likeReply);
router.delete('/:activityId/comments/:commentId/replies/:replyId', isAuth, deleteReply);

// ✅ ROUTES POUR L'IDENTIFICATION DES UTILISATEURS
router.post('/:activityId/identified-users', isAuth, addIdentifiedUser);
router.delete('/:activityId/identified-users/:userId', isAuth, removeIdentifiedUser);

// ✅ ROUTE POUR L'ACTIVITÉ SPÉCIFIQUE - DOIT ÊTRE APRÈS LES ROUTES SPÉCIFIQUES
router.get('/:id', isAuth, getActivityById);

// ✅ ROUTE DE SUPPRESSION (ADMIN SEULEMENT)
router.delete('/:id', isAdmin, deleteActivity);

// ✅ ROUTE POUR L'ADMIN
router.get('/admin/stats', isAuth, getAdminStats);

// ✅ ROUTE POUR L'AUTO-COMPLÉTION DES UTILISATEURS
router.get('/mention/users', isAuth, getUsersForMention);

// ✅ ROUTE POUR MARQUER TOUTES LES ACTIVITÉS COMME VUES
router.post('/mark-all-viewed', isAuth, markAllActivitiesAsViewed);

module.exports = router; */


/**************2 ok************************************ */
/*
// routes/activity.route.js
const express = require('express');
const { 
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    likeActivity,
    addComment,
    getUserActivities,
    getUsersForMention,
    replyToComment,
    likeComment,
    likeReply,
    deleteComment,
    deleteReply,
    getFilteredActivities,
    searchActivities,
    getAdminStats,
    addIdentifiedUser,
    removeIdentifiedUser,
    getIdentifiedActivities,
    markAllActivitiesAsViewed,
    getActivityFile,
    getActivityFileDirect,
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles // ✅ NOUVELLE FONCTION AJOUTÉE
} = require('../controllers/activity.controller');
const isAuth = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const { uploadActivityFiles, handleUploadErrors } = require('../middleware/activityStorage');

const router = express.Router();

// ✅ Vérification que tous les contrôleurs sont bien définis (optionnel - pour le debug)
console.log('🟢 Activity Controller Functions:');
console.log('- createActivity:', typeof createActivity);
console.log('- getAllActivities:', typeof getAllActivities);
console.log('- getActivityById:', typeof getActivityById);
console.log('- getUsersForMention:', typeof getUsersForMention);
console.log('- markAllActivitiesAsViewed:', typeof markAllActivitiesAsViewed);
console.log('- getActivityFile:', typeof getActivityFile);
console.log('- getActivityFileDirect:', typeof getActivityFileDirect);
console.log('- viewActivityFile:', typeof viewActivityFile);
console.log('- downloadActivityFile:', typeof downloadActivityFile);
console.log('- testActivityFiles:', typeof testActivityFiles);

// =============================================
// ✅ ROUTES DIRECTES POUR FICHIERS (COMME GALLERY)
// =============================================

router.get('/files/direct/:filename', getActivityFileDirect);
router.get('/files/:activityId/view/:fileId', viewActivityFile);
router.get('/files/:activityId/download/:fileId', downloadActivityFile);

// ✅ ROUTE DE TEST
router.get('/test-activity-files', testActivityFiles);

// ✅ Route existante pour télécharger les fichiers par nom
router.get('/files/:filename', getActivityFile);

// =============================================
// ✅ ROUTES PRINCIPALES AVEC GESTION DES FICHIERS
// =============================================

// ✅ Créer une activité avec upload de fichiers
router.post('/', 
    isAuth, 
    uploadActivityFiles.array('files', 10),
    handleUploadErrors,
    createActivity
);

// ✅ Modifier une activité avec upload de fichiers
router.put('/:id', 
    isAuth, 
    uploadActivityFiles.array('files', 10),
    handleUploadErrors,
    updateActivity
);

// =============================================
// ✅ ROUTES DE LECTURE (SANS UPLOAD)
// =============================================

router.get('/', isAuth, getAllActivities);
router.get('/filtered', isAuth, getFilteredActivities);
router.get('/search', isAuth, searchActivities);
router.get('/user/:userId', isAuth, getUserActivities);
router.get('/identified', isAuth, getIdentifiedActivities);

// =============================================
// ✅ ROUTES POUR LES INTERACTIONS
// =============================================

router.post('/:id/like', isAuth, likeActivity);
router.post('/:id/comment', isAuth, addComment);

// =============================================
// ✅ ROUTES POUR LES RÉPONSES ET LIKES DE COMMENTAIRES
// =============================================

router.post('/:activityId/comments/:commentId/reply', isAuth, replyToComment);
router.post('/:activityId/comments/:commentId/like', isAuth, likeComment);
router.delete('/:activityId/comments/:commentId', isAuth, deleteComment);

// =============================================
// ✅ ROUTES POUR LES LIKES DE RÉPONSES ET SUPPRESSION
// =============================================

router.post('/:activityId/comments/:commentId/replies/:replyId/like', isAuth, likeReply);
router.delete('/:activityId/comments/:commentId/replies/:replyId', isAuth, deleteReply);

// =============================================
// ✅ ROUTES POUR L'IDENTIFICATION DES UTILISATEURS
// =============================================

router.post('/:activityId/identified-users', isAuth, addIdentifiedUser);
router.delete('/:activityId/identified-users/:userId', isAuth, removeIdentifiedUser);

// =============================================
// ✅ ROUTES SPÉCIFIQUES
// =============================================

// ✅ Route pour une activité spécifique - DOIT ÊTRE APRÈS LES ROUTES SPÉCIFIQUES
router.get('/:id', isAuth, getActivityById);

// ✅ Route de suppression (Admin seulement)
router.delete('/:id', isAdmin, deleteActivity);

// =============================================
// ✅ ROUTES ADMIN ET UTILITAIRES
// =============================================

// ✅ Route pour les statistiques admin
router.get('/admin/stats', isAuth, getAdminStats);

// ✅ Route pour l'auto-complétion des utilisateurs
router.get('/mention/users', isAuth, getUsersForMention);

// ✅ Route pour marquer toutes les activités comme vues
router.post('/mark-all-viewed', isAuth, markAllActivitiesAsViewed);

module.exports = router; */


/********************Code Valider ********************************** */
/*
// routes/activity.route.js - VERSION COMPLÈTE CORRIGÉE
const express = require('express');
const { 
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    likeActivity,
    addComment,
    getUserActivities,
    getUsersForMention,
    replyToComment,
    likeComment,
    likeReply,
    deleteComment,
    deleteReply,
    getFilteredActivities,
    searchActivities,
    getAdminStats,
    addIdentifiedUser,
    removeIdentifiedUser,
    getIdentifiedActivities,
    markAllActivitiesAsViewed,
    getActivityFileDirect, // ✅ Route directe comme gallery
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles,
    deleteActivityFile, // ✅ Nouvelle fonction pour suppression fichier
    getActivityFileBlob // ✅ AJOUT IMPORT MANQUANT
} = require('../controllers/activity.controller');
const isAuth = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const { uploadActivityFiles, handleUploadErrors } = require('../middleware/activityStorage');

const router = express.Router();

// ✅ APPLIQUER L'AUTHENTIFICATION À TOUTES LES ROUTES COMME GALLERY
router.use(isAuth);

// =============================================
// ✅ ROUTES DIRECTES POUR FICHIERS (COMME GALLERY)
// =============================================

// ✅ ROUTE DIRECTE POUR ACCÈS AUX FICHIERS (comme gallery/media/:filename)
router.get('/files/direct/:filename', getActivityFileDirect);

// ✅ ROUTE BLOB POUR ACTIVITÉS (comme Library)
router.get('/files/blob/:filename', getActivityFileBlob);

// ✅ ROUTES POUR CONSULTATION ET TÉLÉCHARGEMENT (avec authentification)
router.get('/:id/view/:fileId', viewActivityFile);
router.get('/:id/download/:fileId', downloadActivityFile);

// ✅ ROUTE POUR SUPPRIMER UN FICHIER (comme gallery)
router.delete('/:id/files/:fileId', deleteActivityFile);

// =============================================
// ✅ ROUTES PRINCIPALES (IDENTIQUES À GALLERY)
// =============================================

// ✅ Route de test
router.get('/test/files', testActivityFiles);

// ✅ Obtenir toutes les activités
router.get('/', getAllActivities);

// ✅ Obtenir mes activités
router.get('/my-activities', getUserActivities); // Adaptation de getUserActivities

// ✅ Recherche d'activités
router.get('/search', searchActivities);

// ✅ Activités filtrées
router.get('/filtered', getFilteredActivities);

// ✅ Activités où je suis identifié
router.get('/identified/list', getIdentifiedActivities);

// ✅ Obtenir une activité spécifique
router.get('/:id', getActivityById);

// =============================================
// ✅ ROUTES DE CRÉATION/MODIFICATION (COMME GALLERY)
// =============================================

// ✅ Créer une activité avec upload de fichiers
router.post('/', 
    uploadActivityFiles.array('files', 10),
    handleUploadErrors,
    createActivity
);

// ✅ Modifier une activité avec upload de fichiers
router.put('/:id', 
    uploadActivityFiles.array('files', 10),
    handleUploadErrors,
    updateActivity
);

// =============================================
// ✅ ROUTES POUR LES INTERACTIONS
// =============================================

router.post('/:id/like', likeActivity);
router.post('/:id/comment', addComment);

// =============================================
// ✅ ROUTES POUR LES RÉPONSES ET LIKES DE COMMENTAIRES
// =============================================

router.post('/:id/comments/:commentId/reply', replyToComment);
router.post('/:id/comments/:commentId/like', likeComment);
router.delete('/:id/comments/:commentId', deleteComment);

// =============================================
// ✅ ROUTES POUR LES LIKES DE RÉPONSES ET SUPPRESSION
// =============================================

router.post('/:id/comments/:commentId/replies/:replyId/like', likeReply);
router.delete('/:id/comments/:commentId/replies/:replyId', deleteReply);

// =============================================
// ✅ ROUTES POUR L'IDENTIFICATION DES UTILISATEURS
// =============================================

router.post('/:id/identified-users', addIdentifiedUser);
router.delete('/:id/identified-users/:userId', removeIdentifiedUser);

// =============================================
// ✅ ROUTES ADMIN ET UTILITAIRES
// =============================================

// ✅ Route pour les statistiques admin
router.get('/admin/stats', getAdminStats);

// ✅ Route pour l'auto-complétion des utilisateurs
router.get('/mention/users', getUsersForMention);

// ✅ Route pour marquer toutes les activités comme vues
router.post('/mark-all-viewed', markAllActivitiesAsViewed);

// ✅ Route de suppression (Admin seulement)
router.delete('/:id', isAdmin, deleteActivity);

module.exports = router; 
*/
/************************************************** */

// routes/activity.route.js - VERSION COMPLÈTE CORRIGÉE

const express = require('express');
const { 
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    likeActivity,
    addComment,
    getUserActivities,
    getUsersForMention,
    replyToComment,
    likeComment,
    likeReply,
    deleteComment,
    deleteReply,
    getFilteredActivities,
    searchActivities,
    getAdminStats,
    addIdentifiedUser,
    removeIdentifiedUser,
    getIdentifiedActivities,
    markAllActivitiesAsViewed,
    getActivityFileDirect,
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles,
    deleteActivityFile,
    getActivityFileBlob
} = require('../controllers/activity.controller');
const isAuth = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const { uploadActivityFiles, handleUploadErrors } = require('../middleware/activityStorage');

const router = express.Router();

// ✅ APPLIQUER L'AUTHENTIFICATION À TOUTES LES ROUTES COMME GALLERY
router.use(isAuth);

// =============================================
// ✅ ROUTES DIRECTES POUR FICHIERS (COMME GALLERY)
// =============================================

// ✅ ROUTE DIRECTE POUR ACCÈS AUX FICHIERS (comme gallery/media/:filename)
router.get('/files/direct/:filename', getActivityFileDirect);

// ✅ ROUTE BLOB POUR ACTIVITÉS (comme Library)
router.get('/files/blob/:filename', getActivityFileBlob);

// ✅ ROUTES POUR CONSULTATION ET TÉLÉCHARGEMENT (avec authentification)
router.get('/:id/view/:fileId', viewActivityFile);
router.get('/:id/download/:fileId', downloadActivityFile);

// ✅ ROUTE POUR SUPPRIMER UN FICHIER (comme gallery)
router.delete('/:id/files/:fileId', deleteActivityFile);

// =============================================
// ✅ ROUTES PRINCIPALES (IDENTIQUES À GALLERY)
// =============================================

// ✅ Route de test
router.get('/test/files', testActivityFiles);

// ✅ Obtenir toutes les activités
router.get('/', getAllActivities);

// ✅ Obtenir mes activités
router.get('/my-activities', getUserActivities);

// ✅ Recherche d'activités
router.get('/search', searchActivities);

// ✅ Activités filtrées
router.get('/filtered', getFilteredActivities);

// ✅ Activités où je suis identifié
router.get('/identified/list', getIdentifiedActivities);

// =============================================
// ✅ ROUTES DE CRÉATION/MODIFICATION (COMME GALLERY)
// =============================================

// ✅ Créer une activité avec upload de fichiers
router.post('/', 
    uploadActivityFiles.array('files', 10),
    handleUploadErrors,
    createActivity
);

// ✅ Modifier une activité avec upload de fichiers
router.put('/:id', 
    uploadActivityFiles.array('files', 10),
    handleUploadErrors,
    updateActivity
);

// =============================================
// ✅ ROUTES POUR LES INTERACTIONS
// =============================================

router.post('/:id/like', likeActivity);
router.post('/:id/comment', addComment);

// =============================================
// ✅ ROUTES POUR LES RÉPONSES ET LIKES DE COMMENTAIRES
// ⚠️ IMPORTANT: Ces routes doivent être AVANT la route générique '/:id'
// =============================================

router.post('/:id/comments/:commentId/reply', replyToComment);
router.post('/:id/comments/:commentId/like', likeComment);
router.delete('/:id/comments/:commentId', deleteComment);

// =============================================
// ✅ ROUTES POUR LES LIKES DE RÉPONSES ET SUPPRESSION
// ⚠️ IMPORTANT: Ces routes doivent être AVANT la route générique '/:id'
// =============================================

router.post('/:id/comments/:commentId/replies/:replyId/like', likeReply);
router.delete('/:id/comments/:commentId/replies/:replyId', deleteReply);

// =============================================
// ✅ ROUTE ACTIVITÉ SPÉCIFIQUE (DOIT ÊTRE APRÈS LES ROUTES DE COMMENTAIRES)
// =============================================

router.get('/:id', getActivityById);

// =============================================
// ✅ ROUTES POUR L'IDENTIFICATION DES UTILISATEURS
// =============================================

router.post('/:id/identified-users', addIdentifiedUser);
router.delete('/:id/identified-users/:userId', removeIdentifiedUser);

// =============================================
// ✅ ROUTES ADMIN ET UTILITAIRES
// =============================================

// ✅ Route pour les statistiques admin
router.get('/admin/stats', getAdminStats);

// ✅ Route pour l'auto-complétion des utilisateurs
router.get('/mention/users', getUsersForMention);

// ✅ Route pour marquer toutes les activités comme vues
router.post('/mark-all-viewed', markAllActivitiesAsViewed);

// ✅ Route de suppression (Admin seulement)
router.delete('/:id', isAdmin, deleteActivity);

module.exports = router;