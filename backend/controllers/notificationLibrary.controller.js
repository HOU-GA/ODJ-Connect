// controllers/notificationLibrary.controller.js
/*
const NotificationLibrary = require("../models/NotificationLibrary");

// ✅ RÉCUPÉRER LES NOTIFICATIONS DE L'UTILISATEUR
const getUserNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 20, type } = req.query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        let query = { recipient: userId };

        // Filtrer par type si spécifié
        if (type && type !== 'all') {
            query.type = type;
        }

        const notifications = await NotificationLibrary.find(query)
            .populate('sender', 'name profile_picture current_career_plan grade')
            .populate('library', 'document_title document_type')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await NotificationLibrary.countDocuments(query);

        res.status(200).json({
            success: true,
            notifications,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                total: total,
                limit: limitNum
            }
        });

    } catch (error) {
        console.error("❌ Get user notifications error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la récupération des notifications" }] 
        });
    }
};

// ✅ MARQUER LES NOTIFICATIONS COMME LUES
const markNotificationsAsRead = async (req, res) => {
    try {
        const { notificationIds } = req.body;
        const userId = req.user.id;

        if (!notificationIds || !Array.isArray(notificationIds)) {
            return res.status(400).json({ 
                errors: [{ msg: "Liste des notifications requise" }] 
            });
        }

        const result = await NotificationLibrary.updateMany(
            {
                _id: { $in: notificationIds },
                recipient: userId
            },
            {
                $set: { is_read: true }
            }
        );

        res.status(200).json({
            success: true,
            message: `${result.modifiedCount} notification(s) marquée(s) comme lue(s)`,
            updatedCount: result.modifiedCount
        });

    } catch (error) {
        console.error("❌ Mark notifications as read error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors du marquage des notifications" }] 
        });
    }
};

// ✅ MARQUER TOUTES LES NOTIFICATIONS COMME LUES
const markAllNotificationsAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await NotificationLibrary.updateMany(
            {
                recipient: userId,
                is_read: false
            },
            {
                $set: { is_read: true }
            }
        );

        res.status(200).json({
            success: true,
            message: `${result.modifiedCount} notification(s) marquée(s) comme lue(s)`,
            updatedCount: result.modifiedCount
        });

    } catch (error) {
        console.error("❌ Mark all notifications as read error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors du marquage des notifications" }] 
        });
    }
};

// ✅ SUPPRIMER UNE NOTIFICATION
const deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;
        const userId = req.user.id;

        const notification = await NotificationLibrary.findOne({
            _id: notificationId,
            recipient: userId
        });

        if (!notification) {
            return res.status(404).json({ 
                errors: [{ msg: "Notification non trouvée" }] 
            });
        }

        await NotificationLibrary.findByIdAndDelete(notificationId);

        res.status(200).json({
            success: true,
            message: "Notification supprimée avec succès"
        });

    } catch (error) {
        console.error("❌ Delete notification error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la suppression de la notification" }] 
        });
    }
};

// ✅ COMPTER LES NOTIFICATIONS NON LUES
const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const unreadCount = await NotificationLibrary.countDocuments({
            recipient: userId,
            is_read: false
        });

        res.status(200).json({
            success: true,
            unreadCount
        });

    } catch (error) {
        console.error("❌ Get unread count error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors du comptage des notifications non lues" }] 
        });
    }
};

// ✅ COMPTER LES DOCUMENTS NON CONSULTÉS
const getUnviewedLibrariesCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const unviewedCount = await NotificationLibrary.countDocuments({
            recipient: userId,
            library_viewed: false
        });

        res.status(200).json({
            success: true,
            unviewedCount
        });

    } catch (error) {
        console.error("❌ Get unviewed libraries count error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors du comptage des documents non consultés" }] 
        });
    }
};

module.exports = {
    getUserNotifications,
    markNotificationsAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    getUnreadCount,
    getUnviewedLibrariesCount
};*/