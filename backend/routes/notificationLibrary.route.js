// routes/notificationLibrary.route.js
/*
const express = require('express');
const {
    getUserNotifications,
    markNotificationsAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    getUnreadCount,
    getUnviewedLibrariesCount
} = require('../controllers/notificationLibrary.controller');
const isAuth = require('../middleware/isAuth');

const router = express.Router();

// ✅ Routes pour les notifications des documents
router.get('/', isAuth, getUserNotifications);
router.post('/mark-read', isAuth, markNotificationsAsRead);
router.post('/mark-all-read', isAuth, markAllNotificationsAsRead);
router.delete('/:notificationId', isAuth, deleteNotification);
router.get('/unread-count', isAuth, getUnreadCount);
router.get('/unviewed-count', isAuth, getUnviewedLibrariesCount);

module.exports = router;*/