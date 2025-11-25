// backend/services/libraryViewService.js
/*const NotificationLibrary = require("../models/NotificationLibrary");
const Library = require("../models/Library");

class LibraryViewService {
    
    // ✅ METHODE : Vérifier si un document est NOUVEAU pour l'utilisateur
    static async isLibraryNewForUser(libraryId, userId) {
        try {
            console.log(`🔍 Vérification si document ${libraryId} est nouveau pour utilisateur ${userId}`);
            
            // Vérifier s'il existe une notification NON VUE pour ce document
            const unviewedNotification = await NotificationLibrary.findOne({
                recipient: userId,
                library: libraryId,
                library_viewed: false,
                type: { 
                    $in: [
                        'library_created_public', 
                        'library_created_identified', 
                        'identified_in_library'
                    ] 
                }
            });

            const isNew = !!unviewedNotification;
            console.log(`📊 Document ${libraryId} est nouveau: ${isNew}`);
            
            return isNew;
            
        } catch (error) {
            console.error('❌ Erreur vérification document nouveau:', error);
            return false; // En cas d'erreur, considérer comme non nouveau
        }
    }

    // ✅ Marquer un document comme vu (quand l'utilisateur consulte le document)
    static async markLibraryAsViewed(libraryId, userId) {
        try {
            console.log(`👁️ Marquage document ${libraryId} comme vu par utilisateur ${userId}`);
            
            // Marquer toutes les notifications liées à ce document comme "document vu"
            const result = await NotificationLibrary.updateMany(
                {
                    recipient: userId,
                    library: libraryId,
                    library_viewed: false
                },
                {
                    $set: { 
                        library_viewed: true,
                        is_read: true // ✅ Marquer aussi comme lue
                    }
                }
            );

            console.log(`✅ ${result.modifiedCount} notifications marquées comme vues pour le document ${libraryId}`);
            return result.modifiedCount;
            
        } catch (error) {
            console.error('❌ Erreur marquage document vu:', error);
            throw error;
        }
    }

    // ✅ Récupérer le compteur de NOUVEAUX DOCUMENTS non consultés
    static async getUnviewedLibrariesCount(userId) {
        try {
            // Compter les documents avec des notifications non consultées
            const unviewedCount = await NotificationLibrary.countDocuments({
                recipient: userId,
                library_viewed: false,
                // Seulement les notifications de nouveaux documents, pas les likes/commentaires
                type: { 
                    $in: [
                        'library_created_public', 
                        'library_created_identified', 
                        'identified_in_library'
                    ] 
                }
            });

            console.log(`📊 ${unviewedCount} documents non consultés pour l'utilisateur ${userId}`);
            return unviewedCount;

        } catch (error) {
            console.error('❌ Erreur comptage documents non consultés:', error);
            return 0; // Retourner 0 en cas d'erreur
        }
    }

    // ✅ Marquer TOUS les documents comme consultés
    static async markAllLibrariesAsViewed(userId) {
        try {
            const result = await NotificationLibrary.updateMany(
                {
                    recipient: userId,
                    library_viewed: false,
                    type: { 
                        $in: [
                            'library_created_public', 
                            'library_created_identified', 
                            'identified_in_library'
                        ] 
                    }
                },
                {
                    $set: { 
                        library_viewed: true,
                        is_read: true
                    }
                }
            );

            console.log(`✅ ${result.modifiedCount} documents marqués comme consultés pour l'utilisateur ${userId}`);
            return result.modifiedCount;

        } catch (error) {
            console.error('❌ Erreur marquage tous documents consultés:', error);
            throw error;
        }
    }

    // ✅ Vérifier si un document spécifique a été consulté
    static async isLibraryViewed(libraryId, userId) {
        try {
            const notification = await NotificationLibrary.findOne({
                recipient: userId,
                library: libraryId,
                library_viewed: true
            });

            return !!notification; // Retourne true si au moins une notification est marquée comme vue
        } catch (error) {
            console.error('❌ Erreur vérification document consulté:', error);
            return false;
        }
    }

    // ✅ Récupérer les IDs des documents non consultés
    static async getUnviewedLibraryIds(userId) {
        try {
            const unviewedNotifications = await NotificationLibrary.find({
                recipient: userId,
                library_viewed: false,
                type: { 
                    $in: [
                        'library_created_public', 
                        'library_created_identified', 
                        'identified_in_library'
                    ] 
                }
            }).select('library').distinct('library');

            return unviewedNotifications;
        } catch (error) {
            console.error('❌ Erreur récupération IDs documents non consultés:', error);
            return [];
        }
    }

    // ✅ Récupérer les documents non consultés avec détails
    static async getUnviewedLibrariesWithDetails(userId) {
        try {
            const unviewedNotifications = await NotificationLibrary.find({
                recipient: userId,
                library_viewed: false,
                type: { 
                    $in: [
                        'library_created_public', 
                        'library_created_identified', 
                        'identified_in_library'
                    ] 
                }
            })
            .populate('library')
            .populate('sender', 'name profile_picture')
            .sort({ createdAt: -1 });

            return unviewedNotifications;
        } catch (error) {
            console.error('❌ Erreur récupération documents non consultés avec détails:', error);
            return [];
        }
    }
}

module.exports = LibraryViewService;*/