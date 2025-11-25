
// controllers/activity.controller.js - VERSION COMPLÈTE AVEC FILTRAGE HEURES
/*
const Activity = require("../models/Activity");
const User = require("../models/User");
const NotificationActivityService = require("../services/notificationActivityService");
const ActivityViewService = require("../services/activityViewService");

// ✅ Vérification que les modèles sont bien chargés
console.log('🟢 Loading Activity Controller...');
console.log('📦 Activity Model:', typeof Activity);
console.log('📦 User Model:', typeof User);
console.log('📦 NotificationActivityService:', typeof NotificationActivityService);
console.log('📦 ActivityViewService:', typeof ActivityViewService);

// ✅ CREATE ACTIVITY - CORRIGÉ AVEC NOTIFICATIONS
const createActivity = async (req, res) => {
    try {
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Données reçues:', req.body);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Utilisateur:', req.user.id);

        const {
            general_activity,
            activity_type,
            start_date,
            start_time,
            end_date,
            end_time,
            activity_subject,
            description,
            notes,
            visibility,
            identified_users_ids,
            uploads
        } = req.body;

        // Validation des champs requis
        if (!general_activity || !activity_type || !activity_subject || !start_date || !end_date) {
            return res.status(400).json({
                errors: [{ msg: 'Tous les champs obligatoires doivent être remplis' }]
            });
        }

        // ✅ CORRECTION : Préparer les utilisateurs identifiés
        let identifiedUsersData = [];
        if (identified_users_ids && identified_users_ids.length > 0) {
            console.log('🔍 RECHERCHE UTILISATEURS:', identified_users_ids);
            
            try {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                console.log('👥 UTILISATEURS TROUVÉS:', users.length);

                identifiedUsersData = users.map(user => {
                    const userData = {
                        user: user._id,
                        name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                        email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                        current: user.current_career_plan || 'Poste non spécifié',
                        profile_picture: user.profile_picture || null,
                        current_career_plan: user.current_career_plan || '',
                        grade: user.grade || ''
                    };
                    return userData;
                });

            } catch (userError) {
                console.error('❌ ERREUR RECHERCHE UTILISATEURS:', userError);
                return res.status(400).json({
                    errors: [{ msg: 'Erreur lors de la recherche des utilisateurs identifiés' }]
                });
            }
        }

        // Création de l'activité
        const activityData = {
            general_activity,
            activity_type,
            start_date,
            start_time: start_time || '00:00',
            end_date,
            end_time: end_time || '23:59',
            activity_subject: activity_subject || 'Sans titre',
            description: description || '',
            notes: notes || '',
            visibility: visibility || 'خاص',
            identified_users: identifiedUsersData,
            uploads: uploads || [],
            user: req.user.id,
            created_by: req.user.id,
            is_published: true
        };

        console.log('📦 DONNÉES ACTIVITÉ PRÊTES:', activityData);

        const newActivity = new Activity(activityData);

        // Validation avant sauvegarde
        try {
            await newActivity.validate();
        } catch (validationError) {
            console.error('❌ ERREUR VALIDATION:', validationError);
            return res.status(400).json({
                errors: [{ msg: 'Erreur de validation des données' }]
            });
        }

        // Sauvegarde
        const savedActivity = await newActivity.save();
        console.log('✅ ACTIVITÉ SAUVEGARDÉE:', savedActivity._id);

        // ✅ NOTIFICATIONS APRÈS CRÉATION
        try {
            const creator = await User.findById(req.user.id);
            
            if (savedActivity.visibility === 'عام') {
                // Notification pour tous les utilisateurs
                await NotificationActivityService.notifyPublicActivity(savedActivity, creator);
                console.log('📢 Notifications publiques envoyées');
            } 
            else if (savedActivity.visibility === 'مستخدمين محددين' && identifiedUsersData.length > 0) {
                // Notification seulement pour les utilisateurs identifiés
                await NotificationActivityService.notifyIdentifiedUsers(savedActivity, creator, identifiedUsersData);
                console.log('🎯 Notifications utilisateurs identifiés envoyées');
            }
            // Pas de notification pour 'خاص'
            
        } catch (notificationError) {
            console.error('⚠️ Erreur envoi notifications:', notificationError);
            // Ne pas bloquer la réponse si les notifications échouent
        }

        // Populer les données
        await savedActivity.populate('user', 'name profile_picture current_career_plan grade');
        await savedActivity.populate('identified_users.user', 'name profile_picture current_career_plan grade');

        res.status(201).json({
            success: [{ msg: 'Activité créée avec succès' }],
            activity: savedActivity
        });

    } catch (error) {
        console.error('❌ ERREUR CREATE ACTIVITY:', error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }

        res.status(500).json({
            errors: [{ msg: 'Erreur serveur lors de la création de l\'activité' }]
        });
    }
};

// ✅ GET ALL ACTIVITIES - CORRIGÉ POUR ADMIN
const getAllActivities = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('📥 GET ALL ACTIVITIES - User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        // ✅ CORRECTION CRITIQUE : Si c'est un admin, voir TOUTES les activités SANS restriction
        if (!isAdminUser) {
            // Logique normale pour les utilisateurs non-admin
            query.$or = [
                { visibility: 'عام' }, // Public
                { visibility: 'خاص', user: currentUserId }, // Privé - seulement propriétaire
                { visibility: 'مستخدمين محددين', "identified_users.user": currentUserId }, // Utilisateurs spécifiques
                { user: currentUserId } // Propriétaire de l'activité
            ];
            console.log('🔍 GET ALL ACTIVITIES - Mode utilisateur normal');
        } else {
            console.log('👑 GET ALL ACTIVITIES - Mode admin: accès à TOUTES les activités SANS restriction');
            // Pas de restriction de visibilité pour l'admin - query reste { is_published: true }
        }

        console.log('🔍 GET ALL ACTIVITIES - Query:', JSON.stringify(query));

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        // Ajouter les statuts like/identification
        const activitiesWithLikeStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes.some(like => {
                if (!like) return false;
                return like._id?.toString() === currentUserIdStr || like.toString() === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            // ✅ LOG ADMIN POUR CONFIRMER L'ACCÈS COMPLET
            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}: ${activityObj.activity_subject}`);
                console.log(`   👤 Créateur: ${activityObj.user?.name} (${activityObj.user?._id})`);
                console.log(`   🔒 Visibilité: ${activityObj.visibility}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithLikeStatus,
            count: activities.length,
            isAdmin: isAdminUser // ✅ Inclure l'info admin dans la réponse
        });
    } catch (error) {
        console.error("❌ Get all activities error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la récupération des activités" }]
        });
    }
};

// ✅ GET FILTERED ACTIVITIES - CORRIGÉ POUR ADMIN AVEC HEURES
const getFilteredActivities = async (req, res) => {
    try {
        const {
            viewMode = 'all',
            activityType,
            startDate,
            endDate,
            startTime,  // ✅ NOUVEAU
            endTime,    // ✅ NOUVEAU
            search,
            page = 1,
            limit = 20
        } = req.query;

        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('🎯 GET FILTERED ACTIVITIES - ViewMode:', viewMode, 'User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);
        console.log('⏰ FILTRES HEURES - startTime:', startTime, 'endTime:', endTime);

        let query = { is_published: true };

        // ✅ CORRECTION CRITIQUE : Gestion des viewModes avec logique admin COMPLÈTE
        if (viewMode === 'identified' && currentUserId) {
            query["identified_users.user"] = currentUserId;
            console.log('🎯 MODE IDENTIFIÉ - Filtrage par utilisateur identifié');
        }
        else if (viewMode === 'my' && currentUserId) {
            query.user = currentUserId;
            console.log('👤 MODE MES ACTIVITÉS - Filtrage par créateur');
        }
        else if (viewMode === 'public') {
            query.visibility = 'عام';
            console.log('🌍 MODE PUBLIC - Filtrage par visibilité publique');
        }
        else {
            // Mode 'all' - voir toutes les activités selon les permissions
            if (!isAdminUser) {
                query.$or = [
                    { visibility: 'عام' }, // Public
                    { user: currentUserId }, // Mes activités
                    { "identified_users.user": currentUserId } // Activités où je suis identifié
                ];
                console.log('📁 MODE TOUT - Filtrage par permissions utilisateur normal');
            } else {
                console.log('👑 MODE ADMIN - Accès à TOUTES les activités SANS restriction');
                // Pas de restriction pour l'admin - il voit tout
            }
        }

        // Autres filtres
        if (activityType) {
            query.general_activity = activityType;
            console.log('🔧 Filtre type activité:', activityType);
        }

        // ✅ CORRECTION : FILTRAGE PAR DATE AVEC HEURES
        if (startDate || endDate) {
            query.start_date = {};
            if (startDate) {
                query.start_date.$gte = new Date(startDate);
                console.log('📅 Filtre date début:', startDate);
            }
            if (endDate) {
                query.start_date.$lte = new Date(endDate);
                console.log('📅 Filtre date fin:', endDate);
            }
        }

        // ✅ NOUVEAU : FILTRAGE PAR HEURES
        if (startTime || endTime) {
            console.log('⏰ Application filtrage heures:', { startTime, endTime });
            
            query.$and = query.$and || [];
            
            if (startTime) {
                query.$and.push({
                    $or: [
                        { start_time: { $gte: startTime } },
                        { 
                            $and: [
                                { start_time: { $lte: startTime } },
                                { end_time: { $gte: startTime } }
                            ]
                        }
                    ]
                });
                console.log('🕐 Filtre heure début:', startTime);
            }
            
            if (endTime) {
                query.$and.push({
                    $or: [
                        { end_time: { $lte: endTime } },
                        { 
                            $and: [
                                { start_time: { $lte: endTime } },
                                { end_time: { $gte: endTime } }
                            ]
                        }
                    ]
                });
                console.log('🕔 Filtre heure fin:', endTime);
            }
        }

        // Recherche texte
        if (search) {
            const searchConditions = [
                { activity_subject: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { general_activity: { $regex: search, $options: 'i' } },
                { activity_type: { $regex: search, $options: 'i' } }
            ];

            // ✅ CORRECTION : Si on a déjà des conditions, on les combine
            if (query.$or || query.$and) {
                query = {
                    $and: [
                        query,
                        { $or: searchConditions }
                    ]
                };
            } else {
                query.$or = searchConditions;
            }
            console.log('🔍 Recherche texte:', search);
        }

        console.log('🔍 QUERY FINAL:', JSON.stringify(query, null, 2));

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        let activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        // ✅ CORRECTION : FILTRAGE HEURES AVANCÉ POUR LES CAS COMPLEXES
        if ((startTime || endTime) && activities.length > 0) {
            console.log('🔍 Application filtrage heures avancé après requête');
            activities = activities.filter(activity => {
                const activityStartTime = activity.start_time || '00:00';
                const activityEndTime = activity.end_time || '23:59';
                
                let matchesStartTime = true;
                let matchesEndTime = true;
                
                // Vérifier si l'activité chevauche la plage horaire demandée
                if (startTime) {
                    matchesStartTime = activityStartTime >= startTime || 
                                      (activityStartTime <= startTime && activityEndTime >= startTime);
                }
                
                if (endTime) {
                    matchesEndTime = activityEndTime <= endTime || 
                                    (activityStartTime <= endTime && activityEndTime >= endTime);
                }
                
                return matchesStartTime && matchesEndTime;
            });
            console.log(`⏰ Activités après filtrage heures: ${activities.length}`);
        }

        const total = await Activity.countDocuments(query);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            // ✅ DEBUG pour l'admin
            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}:`);
                console.log(`   👤 Créateur: ${activityObj.user?._id} (${activityObj.user?.name})`);
                console.log(`   🔒 Visibilité: ${activityObj.visibility}`);
                console.log(`   📝 Titre: ${activityObj.activity_subject}`);
                console.log(`   ⏰ Heures: ${activityObj.start_time} - ${activityObj.end_time}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activities.length,
            total: total,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum
            },
            filters: { viewMode, activityType, startDate, endDate, startTime, endTime, search },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error('❌ ERREUR getFilteredActivities:', error);
        res.status(500).json({ 
            errors: [{ msg: 'Erreur serveur lors du filtrage des activités' }] 
        });
    }
};

// ✅ GET ACTIVITY BY ID - CORRIGÉ POUR ADMIN
const getActivityById = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à cette activité" }] });
        }

        // ✅ MARQUER L'ACTIVITÉ COMME VUE
        try {
            await ActivityViewService.markActivityAsViewed(activity._id, currentUserId);
            console.log(`👁️ Activité ${activity._id} marquée comme vue par ${currentUserId}`);
        } catch (viewError) {
            console.error('⚠️ Erreur marquage activité vue:', viewError);
        }

        const activityObj = activity.toObject();
        
        activityObj.userHasLiked = activity.likes.some(like => 
            like._id?.toString() === currentUserId || like.toString() === currentUserId
        );
        
        activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === currentUserId
        );

        res.status(200).json({
            success: true,
            activity: activityObj,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get activity by ID error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération de l'activité" }] });
    }
};

// ✅ MARQUER TOUTES LES ACTIVITÉS COMME CONSULTÉES
const markAllActivitiesAsViewed = async (req, res) => {
    try {
        const userId = req.user.id;
        
        const updatedCount = await ActivityViewService.markAllActivitiesAsViewed(userId);

        res.status(200).json({
            success: true,
            message: `${updatedCount} activités marquées comme consultées`,
            updatedCount
        });

    } catch (error) {
        console.error("❌ Mark all activities as viewed error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du marquage des activités" }] });
    }
};

// ✅ UPDATE ACTIVITY - CORRIGÉ
const updateActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activityToUpdate.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // Mettre à jour les utilisateurs identifiés si fournis
        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            if (identified_users_ids && identified_users_ids.length > 0) {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                identifiedUsersData = users.map(user => ({
                    user: user._id,
                    name: user.name,
                    email: user.email_address,
                    current: user.current_career_plan,
                    profile_picture: user.profile_picture || null,
                    current_career_plan: user.current_career_plan,
                    grade: user.grade
                }));
            }
            updateData.identified_users = identifiedUsersData;
        }

        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            });

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: updatedActivity
        });

    } catch (error) {
        console.error("❌ Update activity error:", error);
        res.status(400).json({ 
            errors: [{ msg: "Echec impossible de mettre à jour cette activité" }]
        });
    }
};

// ✅ DELETE ACTIVITY
const deleteActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette activité" }] });
        }

        await Activity.findByIdAndDelete(activityId);

        res.status(200).json({
            success: [{ msg: "Activité supprimée avec succès" }]
        });

    } catch (error) {
        console.error("❌ Delete activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de l'activité" }] });
    }
};

// ✅ LIKE/UNLIKE ACTIVITY - AVEC NOTIFICATIONS
const likeActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const userHasLiked = activity.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            // Unlike - pas de notification
            activity.likes = activity.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
            activity.engagement_metrics.likes_count = Math.max(0, activity.engagement_metrics.likes_count - 1);
        } else {
            // Like - envoyer notification
            activity.likes.push(req.user.id);
            activity.engagement_metrics.likes_count += 1;

            // ✅ NOTIFICATION POUR LIKE
            try {
                const likerUser = await User.findById(req.user.id);
                await NotificationActivityService.notifyActivityLike(activity, likerUser, activity.user);
                console.log('❤️ Notification like envoyée');
            } catch (notificationError) {
                console.error('⚠️ Erreur notification like:', notificationError);
            }
        }

        await activity.save();
        await activity.populate('likes', 'name profile_picture current_career_plan grade _id');

        const finalUserHasLiked = activity.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Activité likée" }],
            activity: {
                _id: activity._id,
                likes: activity.likes,
                engagement_metrics: activity.engagement_metrics,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like" }] });
    }
};

// ✅ ADD COMMENT - AVEC NOTIFICATIONS
const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        // ✅ CORRECTION : L'admin peut commenter TOUTES les activités
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de commenter cette activité" }] });
        }

        activity.comments.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        // ✅ NOTIFICATION POUR NOUVEAU COMMENTAIRE
        try {
            const commenter = await User.findById(req.user.id);
            await NotificationActivityService.notifyNewComment(activity, commenter, activity.user, content);
            console.log('💬 Notification commentaire envoyée');
        } catch (notificationError) {
            console.error('⚠️ Erreur notification commentaire:', notificationError);
        }

        await activity.populate('comments.user', 'name profile_picture current_career_plan grade');
        const newComment = activity.comments[activity.comments.length - 1];

        res.status(201).json({
            success: [{ msg: "Commentaire ajouté avec succès" }],
            comment: newComment
        });
    } catch (error) {
        console.error("❌ Add comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout du commentaire" }] });
    }
};

// ✅ GET USER ACTIVITIES
const getUserActivities = async (req, res) => {
    try {
        const { userId } = req.params;
        const isAdminUser = req.user.role === 'admin';

        let visibilityQuery = {
            user: userId,
            is_published: true
        };

        // ✅ CORRECTION : L'admin peut voir TOUTES les activités d'un utilisateur
        if (!isAdminUser) {
            visibilityQuery.$or = [
                { visibility: 'عام' },
                { user: req.user.id },
                { "identified_users.user": req.user.id }
            ];
        }

        const activities = await Activity.find(visibilityQuery)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get user activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités utilisateur" }] });
    }
};

// ✅ GET USERS FOR MENTION - CORRIGÉ
const getUsersForMention = async (req, res) => {
    try {
        console.log('🟢 getUsersForMention called by user:', req.user.id);

        const users = await User.find(
            { _id: { $ne: req.user.id } },
            'name profile_picture current_career_plan email_address grade'
        )
            .sort({ name: 1 })
            .limit(50);

        console.log(`📊 Found ${users.length} users for mention`);
        
        const formattedUsers = users.map(user => ({
            _id: user._id,
            name: user.name,
            email: user.email_address,
            current: user.current_career_plan,
            profile_picture: user.profile_picture,
            current_career_plan: user.current_career_plan,
            grade: user.grade
        }));

        console.log('👥 Sample user data:', formattedUsers.slice(0, 3));

        res.status(200).json({
            success: true,
            users: formattedUsers,
            count: users.length
        });

    } catch (error) {
        console.error("❌ Get users for mention error:", error);
        res.status(500).json({
            success: false,
            errors: [{ msg: "Erreur lors de la récupération des utilisateurs" }]
        });
    }
};

// ✅ REPLY TO COMMENT - AVEC NOTIFICATIONS
const replyToComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;
        const { content } = req.body;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const parentComment = activity.comments.id(commentId);
        if (!parentComment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        // ✅ CORRECTION : L'admin peut répondre à TOUS les commentaires
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de répondre à ce commentaire" }] });
        }

        parentComment.replies.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        // ✅ NOTIFICATION POUR RÉPONSE
        try {
            const replier = await User.findById(req.user.id);
            const commentOwner = await User.findById(parentComment.user);
            
            if (commentOwner) {
                await NotificationActivityService.notifyCommentReply(
                    activity, 
                    replier, 
                    commentOwner, 
                    content, 
                    parentComment.content
                );
                console.log('↩️ Notification réponse envoyée');
            }
        } catch (notificationError) {
            console.error('⚠️ Erreur notification réponse:', notificationError);
        }

        await activity.populate('comments.replies.user', 'name profile_picture current_career_plan grade');
        const updatedComment = activity.comments.id(commentId);
        const newReply = updatedComment.replies[updatedComment.replies.length - 1];

        res.status(201).json({
            success: [{ msg: "Réponse ajoutée avec succès" }],
            reply: newReply
        });
    } catch (error) {
        console.error("❌ Reply to comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de la réponse" }] });
    }
};

// ✅ LIKE COMMENT
const likeComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        if (!comment.likes) {
            comment.likes = [];
        }

        const userHasLiked = comment.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            comment.likes = comment.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
        } else {
            comment.likes.push(req.user.id);
        }

        await activity.save();
        await activity.populate('comments.likes', 'name profile_picture current_career_plan grade _id');
        const updatedComment = activity.comments.id(commentId);

        const finalUserHasLiked = updatedComment.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Commentaire liké" }],
            comment: {
                _id: updatedComment._id,
                likes: updatedComment.likes,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like du commentaire" }] });
    }
};

// ✅ LIKE REPLY
const likeReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        if (!reply.likes) {
            reply.likes = [];
        }

        const userIndex = reply.likes.findIndex(
            userId => userId.toString() === req.user.id.toString()
        );

        if (userIndex > -1) {
            reply.likes.splice(userIndex, 1);
        } else {
            reply.likes.push(req.user.id);
        }

        await activity.save();

        await activity.populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');
        const updatedReply = comment.replies.id(replyId);

        res.status(200).json({
            success: [{ msg: "Like sur réponse mis à jour" }],
            reply: {
                _id: updatedReply._id,
                likes: updatedReply.likes
            }
        });
    } catch (error) {
        console.error("❌ Like reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like de la réponse" }] });
    }
};

// ✅ DELETE COMMENT
const deleteComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const isOwner = comment.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer ce commentaire" }] });
        }

        comment.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Commentaire supprimé avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du commentaire" }] });
    }
};

// ✅ DELETE REPLY
const deleteReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        const isOwner = reply.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();
        const isCommentOwner = comment.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner && !isCommentOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette réponse" }] });
        }

        reply.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Réponse supprimée avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de la réponse" }] });
    }
};

// ✅ GET IDENTIFIED ACTIVITIES
const getIdentifiedActivities = async (req, res) => {
    try {
        const query = {
            "identified_users.user": req.user.id,
            is_published: true
        };

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length
        });
    } catch (error) {
        console.error("❌ Get identified activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités identifiées" }] });
    }
};

// ✅ CORRECTION : Fonction searchActivities optimisée
const searchActivities = async (req, res) => {
    try {
        const { 
            search,
            general_activity,  // ✅ Même nom que le frontend
            activity_type,     // ✅ Même nom que le frontend
            startDate, 
            endDate, 
            startTime,
            endTime,
            viewMode = 'all',
            page = 1,
            limit = 20
        } = req.query;

        console.log('🔍 SEARCH ACTIVITIES - Paramètres reçus:', {
            search,
            general_activity,  // ✅ Doit correspondre
            activity_type,     // ✅ Doit correspondre  
            startDate,
            endDate,
            startTime,
            endTime,
            viewMode,
            page,
            limit
        });

        let query = { is_published: true };
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        const currentPage = parseInt(page);
        const itemsPerPage = parseInt(limit);
        const skip = (currentPage - 1) * itemsPerPage;

        console.log('👤 Utilisateur:', currentUserId);
        console.log('👑 Admin:', isAdminUser);

        // ✅ ÉTAPE 1: GESTION VIEW MODE (identique aux autres)
        let baseQuery = { is_published: true };

        if (viewMode === 'identified' && currentUserId) {
            baseQuery["identified_users.user"] = currentUserId;
        }
        else if (viewMode === 'my' && currentUserId) {
            baseQuery.user = currentUserId;
        }
        else if (viewMode === 'public') {
            baseQuery.visibility = 'عام';
        }
        else {
            if (!isAdminUser) {
                baseQuery.$or = [
                    { visibility: 'عام' },
                    { user: currentUserId },
                    { "identified_users.user": currentUserId }
                ];
            }
        }

        // ✅ ÉTAPE 2: FILTRES ACTIVITÉ (CORRECTION CIBLÉE)
        if (general_activity) {
            console.log('🎯 FILTRE ACTIVITÉ GÉNÉRALE APPLIQUÉ:', general_activity);
            baseQuery.general_activity = general_activity;
        }

        if (activity_type) {
            console.log('🎯 FILTRE TYPE ACTIVITÉ APPLIQUÉ:', activity_type);
            baseQuery.activity_type = activity_type;
        }

        // ✅ ÉTAPE 3: AUTRES FILTRES (inchangés)
        if (startDate || endDate) {
            baseQuery.start_date = {};
            if (startDate) baseQuery.start_date.$gte = new Date(startDate);
            if (endDate) baseQuery.start_date.$lte = new Date(endDate);
        }

        // ✅ ÉTAPE 4: RECHERCHE TEXTE (inchangée)
        let searchConditions = [];
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            searchConditions = [
                { activity_subject: searchRegex },
                { description: searchRegex },
                { general_activity: searchRegex },
                { activity_type: searchRegex },
                { notes: searchRegex }
            ];
        }

        // ✅ ÉTAPE 5: COMBINAISON DES FILTRES
        if (searchConditions.length > 0) {
            query = {
                $and: [
                    baseQuery,
                    { $or: searchConditions }
                ]
            };
        } else {
            query = baseQuery;
        }

        console.log('🔍 REQUÊTE FINALE:', JSON.stringify(query, null, 2));

        // ✅ ÉTAPE 6: EXÉCUTION
        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade email_address')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(itemsPerPage);

        const totalActivities = await Activity.countDocuments(query);
        const totalPages = Math.ceil(totalActivities / itemsPerPage);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);
        console.log('🎯 FILTRES APPLIQUÉS:', {
            general_activity: general_activity || 'Aucun',
            activity_type: activity_type || 'Aucun'
        });

        // ✅ ÉTAPE 7: RÉPONSE
        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activitiesWithStatus.length,
            total: totalActivities,
            pagination: {
                current: currentPage,
                pages: totalPages,
                limit: itemsPerPage,
                total: totalActivities
            },
            search: {
                query: search,
                general_activity,  // ✅ Inclure dans la réponse
                activity_type,     // ✅ Inclure dans la réponse
                startDate,
                endDate,
                startTime,
                endTime,
                viewMode
            },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error("❌ ERREUR searchActivities:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la recherche des activités" }] 
        });
    }
};



// ✅ ADD IDENTIFIED USER
const addIdentifiedUser = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { userId } = req.body;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const userToAdd = await User.findById(userId);
        if (!userToAdd) {
            return res.status(404).json({ errors: [{ msg: 'Utilisateur non trouvé' }] });
        }

        const alreadyIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user.toString() === userId
        );

        if (!alreadyIdentified) {
            activity.identified_users.push({
                user: userToAdd._id,
                name: userToAdd.name,
                email: userToAdd.email_address,
                current: userToAdd.current_career_plan,
                profile_picture: userToAdd.profile_picture || null,
                current_career_plan: userToAdd.current_career_plan,
                grade: userToAdd.grade
            });
            await activity.save();
        }

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié ajouté avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Add identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de l'utilisateur identifié" }] });
    }
};

// ✅ REMOVE IDENTIFIED USER
const removeIdentifiedUser = async (req, res) => {
    try {
        const { activityId, userId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        activity.identified_users = activity.identified_users.filter(identifiedUser =>
            identifiedUser.user.toString() !== userId
        );

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié retiré avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Remove identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du retrait de l'utilisateur identifié" }] });
    }
};

// ✅ GET ADMIN STATS
const getAdminStats = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ errors: [{ msg: "Accès réservé aux administrateurs" }] });
        }

        const { startDate, endDate, userId, timeRange = 'all' } = req.query;

        let matchStage = { is_published: true };

        const now = new Date();
        let dateFilter = {};

        switch (timeRange) {
            case 'week':
                dateFilter.$gte = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateFilter.$gte = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            case 'year':
                dateFilter.$gte = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            default:
                break;
        }

        if (Object.keys(dateFilter).length > 0) {
            matchStage.createdAt = dateFilter;
        }

        if (startDate || endDate) {
            matchStage.start_date = {};
            if (startDate) matchStage.start_date.$gte = new Date(startDate);
            if (endDate) matchStage.start_date.$lte = new Date(endDate);
        }

        if (userId) {
            matchStage.user = userId;
        }

        const stats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalActivities: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    totalActivities: 1,
                    totalUsers: { $size: "$totalUsers" },
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const activitiesByType = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$general_activity",
                    count: { $sum: 1 },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    type: "$_id",
                    count: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const userStats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$user",
                    activityCount: { $sum: 1 },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            { $sort: { activityCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    user: { $arrayElemAt: ["$userInfo", 0] },
                    activityCount: 1,
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const result = {
            generalStats: stats[0] || {
                totalActivities: 0,
                totalUsers: 0,
                totalLikes: 0,
                totalComments: 0,
                totalDuration: 0
            },
            activitiesByType: activitiesByType,
            topUsers: userStats,
            timeRange: timeRange
        };

        res.status(200).json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error("❌ Get admin stats error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des statistiques" }] });
    }
};

// ✅ EXPORTS COMPLETS
module.exports = {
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
    markAllActivitiesAsViewed
}; 
*/


/******************2************************* */

// controllers/activity.controller.js - VERSION COMPLÈTE AVEC SYSTÈME FICHIERS AMÉLIORÉ
/*
const Activity = require("../models/Activity");
const User = require("../models/User");
const NotificationActivityService = require("../services/notificationActivityService");
const ActivityViewService = require("../services/activityViewService");
const path = require('path');
const fs = require('fs');

// ✅ Vérification que les modèles sont bien chargés
console.log('🟢 Loading Activity Controller...');
console.log('📦 Activity Model:', typeof Activity);
console.log('📦 User Model:', typeof User);
console.log('📦 NotificationActivityService:', typeof NotificationActivityService);
console.log('📦 ActivityViewService:', typeof ActivityViewService);

// ✅ FONCTION UTILITAIRE POUR LES TYPES DE FICHIERS
const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    if (mimeType.includes('text/')) return 'document';
    return 'autre';
};

// ✅ FONCTION POUR GÉRER LES UPLOADS DE FICHIERS
const handleFileUpload = async (files, activityId) => {
    const uploads = [];
    
    if (files && files.length > 0) {
        for (const file of files) {
            const fileData = {
                filename: file.filename,
                originalName: file.originalname,
                file_url: `/api/activity/files/${file.filename}`,
                file_type: getFileType(file.mimetype),
                file_size: file.size,
                upload_date: new Date()
            };
            uploads.push(fileData);
            
            console.log('✅ Fichier activité traité:', {
                filename: fileData.filename,
                originalName: fileData.originalName,
                type: fileData.file_type,
                size: fileData.file_size,
                url: fileData.file_url
            });
        }
    }
    
    return uploads;
};

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES MIME
function getMimeType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.txt': 'text/plain',
        '.zip': 'application/zip',
        '.rar': 'application/x-rar-compressed',
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg'
    };
    return mimeTypes[ext] || 'application/octet-stream';
}

// ✅ FONCTION POUR ACCÈS DIRECT (comme gallery)
const getActivityFileDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('📁 ACTIVITÉ DIRECT - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // Chercher dans tous les sous-dossiers d'activités
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities', filename) // Dossier racine
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ DIRECT - Fichier non trouvé:', filename);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ DIRECT - Fichier trouvé:', {
            filename,
            path: filePath,
            size: stats.size,
            mimeType
        });

        // Configurer les headers avec cache
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        
        // Déterminer si c'est un téléchargement ou une consultation
        const isDownload = req.query.download === 'true';
        res.setHeader('Content-Disposition', 
            isDownload 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );
        
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache 24h

        // Stream le fichier
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DIRECT - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DIRECT - Erreur serveur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur serveur' }]
            });
        }
    }
};

// ✅ FONCTION POUR CONSULTATION (avec vérification permissions)
const viewActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('👁️ ACTIVITÉ VIEW - Activity:', activityId, 'File:', fileId, 'User:', req.user?._id);

        // Vérifier que l'activité existe
        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        // Vérifier les permissions
        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        // Trouver le fichier dans l'activité
        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        const filePath = path.join(__dirname, '../uploads/activities', file.filename);
        
        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ VIEW - Fichier physique non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non disponible sur le serveur" }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(file.filename);

        console.log('✅ ACTIVITÉ VIEW - Fichier accessible:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            mimeType
        });

        // Stream avec headers optimisés
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache 1h

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ VIEW - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors de la consultation" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ VIEW - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors de la consultation" }]
            });
        }
    }
};

// ✅ FONCTION POUR TÉLÉCHARGEMENT (comme gallery)
const downloadActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('⬇️ ACTIVITÉ DOWNLOAD - Activity:', activityId, 'File:', fileId);

        // Vérifier que l'activité existe
        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        // Vérifier les permissions (identique à view)
        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canDownload = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canDownload) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        // Trouver le fichier dans l'activité
        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        const filePath = path.join(__dirname, '../uploads/activities', file.filename);
        
        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ DOWNLOAD - Fichier physique non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non disponible sur le serveur" }]
            });
        }

        const stats = fs.statSync(filePath);

        console.log('✅ ACTIVITÉ DOWNLOAD - Fichier prêt:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size
        });

        // Forcer le téléchargement
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DOWNLOAD - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors du téléchargement" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DOWNLOAD - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors du téléchargement" }]
            });
        }
    }
};

// ✅ FONCTION POUR TESTER L'ACCÈS AUX FICHIERS
const testActivityFiles = async (req, res) => {
    try {
        const activitiesDir = path.join(__dirname, '../uploads/activities');
        
        // Vérifier si le dossier existe
        if (!fs.existsSync(activitiesDir)) {
            return res.status(404).json({
                success: false,
                error: 'Dossier activités non trouvé',
                path: activitiesDir
            });
        }

        // Lister les fichiers
        const files = fs.readdirSync(activitiesDir);
        
        // Obtenir les infos des premiers fichiers
        const fileDetails = files.slice(0, 10).map(filename => {
            const filePath = path.join(activitiesDir, filename);
            try {
                const stats = fs.statSync(filePath);
                return {
                    filename,
                    size: stats.size,
                    modified: stats.mtime,
                    path: filePath,
                    accessible: true
                };
            } catch (error) {
                return {
                    filename,
                    error: error.message,
                    accessible: false
                };
            }
        });

        res.json({
            success: true,
            message: 'Dossier activités accessible',
            directory: activitiesDir,
            totalFiles: files.length,
            files: fileDetails
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Erreur accès dossier activités',
            details: error.message,
            path: path.join(__dirname, '../uploads/activities')
        });
    }
};

// ✅ CREATE ACTIVITY - CORRIGÉ AVEC NOTIFICATIONS ET FICHIERS SIMPLIFIÉS
const createActivity = async (req, res) => {
    try {
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Données reçues:', req.body);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Fichiers reçus:', req.files);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Utilisateur:', req.user.id);

        const {
            general_activity,
            activity_type,
            start_date,
            start_time,
            end_date,
            end_time,
            activity_subject,
            description,
            notes,
            visibility,
            identified_users_ids
        } = req.body;

        // Validation des champs requis
        if (!general_activity || !activity_type || !activity_subject || !start_date || !end_date) {
            return res.status(400).json({
                errors: [{ msg: 'Tous les champs obligatoires doivent être remplis' }]
            });
        }

        // ✅ CORRECTION : Préparer les utilisateurs identifiés
        let identifiedUsersData = [];
        if (identified_users_ids && identified_users_ids.length > 0) {
            console.log('🔍 RECHERCHE UTILISATEURS:', identified_users_ids);
            
            try {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                console.log('👥 UTILISATEURS TROUVÉS:', users.length);

                identifiedUsersData = users.map(user => {
                    const userData = {
                        user: user._id,
                        name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                        email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                        current: user.current_career_plan || 'Poste non spécifié',
                        profile_picture: user.profile_picture || null,
                        current_career_plan: user.current_career_plan || '',
                        grade: user.grade || ''
                    };
                    return userData;
                });

            } catch (userError) {
                console.error('❌ ERREUR RECHERCHE UTILISATEURS:', userError);
                return res.status(400).json({
                    errors: [{ msg: 'Erreur lors de la recherche des utilisateurs identifiés' }]
                });
            }
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS
        const uploads = await handleFileUpload(req.files, null);

        // Création de l'activité
        const activityData = {
            general_activity,
            activity_type,
            start_date,
            start_time: start_time || '00:00',
            end_date,
            end_time: end_time || '23:59',
            activity_subject: activity_subject || 'Sans titre',
            description: description || '',
            notes: notes || '',
            visibility: visibility || 'خاص',
            identified_users: identifiedUsersData,
            uploads: uploads,
            user: req.user.id,
            created_by: req.user.id,
            is_published: true
        };

        console.log('📦 DONNÉES ACTIVITÉ PRÊTES:', activityData);

        const newActivity = new Activity(activityData);

        // Validation avant sauvegarde
        try {
            await newActivity.validate();
        } catch (validationError) {
            console.error('❌ ERREUR VALIDATION:', validationError);
            return res.status(400).json({
                errors: [{ msg: 'Erreur de validation des données' }]
            });
        }

        // Sauvegarde
        const savedActivity = await newActivity.save();
        console.log('✅ ACTIVITÉ SAUVEGARDÉE:', savedActivity._id);

        // ✅ NOTIFICATIONS APRÈS CRÉATION
        try {
            const creator = await User.findById(req.user.id);
            
            if (savedActivity.visibility === 'عام') {
                // Notification pour tous les utilisateurs
                await NotificationActivityService.notifyPublicActivity(savedActivity, creator);
                console.log('📢 Notifications publiques envoyées');
            } 
            else if (savedActivity.visibility === 'مستخدمين محددين' && identifiedUsersData.length > 0) {
                // Notification seulement pour les utilisateurs identifiés
                await NotificationActivityService.notifyIdentifiedUsers(savedActivity, creator, identifiedUsersData);
                console.log('🎯 Notifications utilisateurs identifiés envoyées');
            }
            // Pas de notification pour 'خاص'
            
        } catch (notificationError) {
            console.error('⚠️ Erreur envoi notifications:', notificationError);
            // Ne pas bloquer la réponse si les notifications échouent
        }

        // Populer les données
        await savedActivity.populate('user', 'name profile_picture current_career_plan grade');
        await savedActivity.populate('identified_users.user', 'name profile_picture current_career_plan grade');

        res.status(201).json({
            success: [{ msg: 'Activité créée avec succès' }],
            activity: savedActivity
        });

    } catch (error) {
        console.error('❌ ERREUR CREATE ACTIVITY:', error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }

        res.status(500).json({
            errors: [{ msg: 'Erreur serveur lors de la création de l\'activité' }]
        });
    }
};

// ✅ UPDATE ACTIVITY - CORRIGÉ AVEC FICHIERS SIMPLIFIÉS
const updateActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        console.log('🔄 UPDATE ACTIVITY - ID:', id);
        console.log('📤 UPDATE ACTIVITY - Données reçues:', updateData);
        console.log('📁 UPDATE ACTIVITY - Fichiers reçus:', req.files);

        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activityToUpdate.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS
        if (req.files && req.files.length > 0) {
            const newUploads = await handleFileUpload(req.files, id);
            updateData.uploads = [...(activityToUpdate.uploads || []), ...newUploads];
            console.log('✅ Fichiers ajoutés à l\'activité:', newUploads.length);
        }

        // Mettre à jour les utilisateurs identifiés si fournis
        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            if (identified_users_ids && identified_users_ids.length > 0) {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                identifiedUsersData = users.map(user => ({
                    user: user._id,
                    name: user.name,
                    email: user.email_address,
                    current: user.current_career_plan,
                    profile_picture: user.profile_picture || null,
                    current_career_plan: user.current_career_plan,
                    grade: user.grade
                }));
            }
            updateData.identified_users = identifiedUsersData;
        }

        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            });

        console.log('✅ ACTIVITÉ MISE À JOUR:', updatedActivity._id);

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: updatedActivity
        });

    } catch (error) {
        console.error("❌ Update activity error:", error);
        res.status(400).json({ 
            errors: [{ msg: "Echec impossible de mettre à jour cette activité" }]
        });
    }
};

// ✅ GET ALL ACTIVITIES - CORRIGÉ POUR ADMIN
const getAllActivities = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('📥 GET ALL ACTIVITIES - User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        // ✅ CORRECTION CRITIQUE : Si c'est un admin, voir TOUTES les activités SANS restriction
        if (!isAdminUser) {
            // Logique normale pour les utilisateurs non-admin
            query.$or = [
                { visibility: 'عام' }, // Public
                { visibility: 'خاص', user: currentUserId }, // Privé - seulement propriétaire
                { visibility: 'مستخدمين محددين', "identified_users.user": currentUserId }, // Utilisateurs spécifiques
                { user: currentUserId } // Propriétaire de l'activité
            ];
            console.log('🔍 GET ALL ACTIVITIES - Mode utilisateur normal');
        } else {
            console.log('👑 GET ALL ACTIVITIES - Mode admin: accès à TOUTES les activités SANS restriction');
            // Pas de restriction de visibilité pour l'admin - query reste { is_published: true }
        }

        console.log('🔍 GET ALL ACTIVITIES - Query:', JSON.stringify(query));

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        // Ajouter les statuts like/identification
        const activitiesWithLikeStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes.some(like => {
                if (!like) return false;
                return like._id?.toString() === currentUserIdStr || like.toString() === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            // ✅ LOG ADMIN POUR CONFIRMER L'ACCÈS COMPLET
            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}: ${activityObj.activity_subject}`);
                console.log(`   👤 Créateur: ${activityObj.user?.name} (${activityObj.user?._id})`);
                console.log(`   🔒 Visibilité: ${activityObj.visibility}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithLikeStatus,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get all activities error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la récupération des activités" }]
        });
    }
};

// ✅ GET FILTERED ACTIVITIES - CORRIGÉ POUR ADMIN AVEC HEURES
const getFilteredActivities = async (req, res) => {
    try {
        const {
            viewMode = 'all',
            activityType,
            startDate,
            endDate,
            startTime,
            endTime,
            search,
            page = 1,
            limit = 20
        } = req.query;

        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('🎯 GET FILTERED ACTIVITIES - ViewMode:', viewMode, 'User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);
        console.log('⏰ FILTRES HEURES - startTime:', startTime, 'endTime:', endTime);

        let query = { is_published: true };

        // ✅ CORRECTION CRITIQUE : Gestion des viewModes avec logique admin COMPLÈTE
        if (viewMode === 'identified' && currentUserId) {
            query["identified_users.user"] = currentUserId;
            console.log('🎯 MODE IDENTIFIÉ - Filtrage par utilisateur identifié');
        }
        else if (viewMode === 'my' && currentUserId) {
            query.user = currentUserId;
            console.log('👤 MODE MES ACTIVITÉS - Filtrage par créateur');
        }
        else if (viewMode === 'public') {
            query.visibility = 'عام';
            console.log('🌍 MODE PUBLIC - Filtrage par visibilité publique');
        }
        else {
            // Mode 'all' - voir toutes les activités selon les permissions
            if (!isAdminUser) {
                query.$or = [
                    { visibility: 'عام' }, // Public
                    { user: currentUserId }, // Mes activités
                    { "identified_users.user": currentUserId } // Activités où je suis identifié
                ];
                console.log('📁 MODE TOUT - Filtrage par permissions utilisateur normal');
            } else {
                console.log('👑 MODE ADMIN - Accès à TOUTES les activités SANS restriction');
                // Pas de restriction pour l'admin - il voit tout
            }
        }

        // Autres filtres
        if (activityType) {
            query.general_activity = activityType;
            console.log('🔧 Filtre type activité:', activityType);
        }

        // ✅ CORRECTION : FILTRAGE PAR DATE AVEC HEURES
        if (startDate || endDate) {
            query.start_date = {};
            if (startDate) {
                query.start_date.$gte = new Date(startDate);
                console.log('📅 Filtre date début:', startDate);
            }
            if (endDate) {
                query.start_date.$lte = new Date(endDate);
                console.log('📅 Filtre date fin:', endDate);
            }
        }

        // ✅ NOUVEAU : FILTRAGE PAR HEURES
        if (startTime || endTime) {
            console.log('⏰ Application filtrage heures:', { startTime, endTime });
            
            query.$and = query.$and || [];
            
            if (startTime) {
                query.$and.push({
                    $or: [
                        { start_time: { $gte: startTime } },
                        { 
                            $and: [
                                { start_time: { $lte: startTime } },
                                { end_time: { $gte: startTime } }
                            ]
                        }
                    ]
                });
                console.log('🕐 Filtre heure début:', startTime);
            }
            
            if (endTime) {
                query.$and.push({
                    $or: [
                        { end_time: { $lte: endTime } },
                        { 
                            $and: [
                                { start_time: { $lte: endTime } },
                                { end_time: { $gte: endTime } }
                            ]
                        }
                    ]
                });
                console.log('🕔 Filtre heure fin:', endTime);
            }
        }

        // Recherche texte
        if (search) {
            const searchConditions = [
                { activity_subject: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { general_activity: { $regex: search, $options: 'i' } },
                { activity_type: { $regex: search, $options: 'i' } }
            ];

            // ✅ CORRECTION : Si on a déjà des conditions, on les combine
            if (query.$or || query.$and) {
                query = {
                    $and: [
                        query,
                        { $or: searchConditions }
                    ]
                };
            } else {
                query.$or = searchConditions;
            }
            console.log('🔍 Recherche texte:', search);
        }

        console.log('🔍 QUERY FINAL:', JSON.stringify(query, null, 2));

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        let activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        // ✅ CORRECTION : FILTRAGE HEURES AVANCÉ POUR LES CAS COMPLEXES
        if ((startTime || endTime) && activities.length > 0) {
            console.log('🔍 Application filtrage heures avancé après requête');
            activities = activities.filter(activity => {
                const activityStartTime = activity.start_time || '00:00';
                const activityEndTime = activity.end_time || '23:59';
                
                let matchesStartTime = true;
                let matchesEndTime = true;
                
                // Vérifier si l'activité chevauche la plage horaire demandée
                if (startTime) {
                    matchesStartTime = activityStartTime >= startTime || 
                                      (activityStartTime <= startTime && activityEndTime >= startTime);
                }
                
                if (endTime) {
                    matchesEndTime = activityEndTime <= endTime || 
                                    (activityStartTime <= endTime && activityEndTime >= endTime);
                }
                
                return matchesStartTime && matchesEndTime;
            });
            console.log(`⏰ Activités après filtrage heures: ${activities.length}`);
        }

        const total = await Activity.countDocuments(query);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            // ✅ DEBUG pour l'admin
            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}:`);
                console.log(`   👤 Créateur: ${activityObj.user?._id} (${activityObj.user?.name})`);
                console.log(`   🔒 Visibilité: ${activityObj.visibility}`);
                console.log(`   📝 Titre: ${activityObj.activity_subject}`);
                console.log(`   ⏰ Heures: ${activityObj.start_time} - ${activityObj.end_time}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activities.length,
            total: total,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum
            },
            filters: { viewMode, activityType, startDate, endDate, startTime, endTime, search },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error('❌ ERREUR getFilteredActivities:', error);
        res.status(500).json({ 
            errors: [{ msg: 'Erreur serveur lors du filtrage des activités' }] 
        });
    }
};

// ✅ GET ACTIVITY BY ID - CORRIGÉ POUR ADMIN
const getActivityById = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à cette activité" }] });
        }

        // ✅ MARQUER L'ACTIVITÉ COMME VUE
        try {
            await ActivityViewService.markActivityAsViewed(activity._id, currentUserId);
            console.log(`👁️ Activité ${activity._id} marquée comme vue par ${currentUserId}`);
        } catch (viewError) {
            console.error('⚠️ Erreur marquage activité vue:', viewError);
        }

        const activityObj = activity.toObject();
        
        activityObj.userHasLiked = activity.likes.some(like => 
            like._id?.toString() === currentUserId || like.toString() === currentUserId
        );
        
        activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === currentUserId
        );

        res.status(200).json({
            success: true,
            activity: activityObj,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get activity by ID error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY - AVEC SUPPRESSION DES FICHIERS
const deleteActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette activité" }] });
        }

        // ✅ SUPPRESSION DES FICHIERS ASSOCIÉS
        if (activity.uploads && activity.uploads.length > 0) {
            console.log(`🗑️ Suppression des fichiers de l'activité ${activityId}`);
            
            for (const file of activity.uploads) {
                try {
                    const filePath = path.join(__dirname, '../uploads/activities', file.filename);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log(`✅ Fichier supprimé: ${file.filename}`);
                    }
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${file.filename}:`, fileError);
                    // Continuer même si la suppression échoue
                }
            }
        }

        await Activity.findByIdAndDelete(activityId);

        res.status(200).json({
            success: [{ msg: "Activité supprimée avec succès" }]
        });

    } catch (error) {
        console.error("❌ Delete activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY FILE - NOUVELLE FONCTION
const deleteActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const fileToDelete = activity.uploads.id(fileId);
        if (!fileToDelete) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        // ✅ SUPPRESSION DU FICHIER PHYSIQUE
        try {
            const filePath = path.join(__dirname, '../uploads/activities', fileToDelete.filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log(`✅ Fichier physique supprimé: ${fileToDelete.filename}`);
            }
        } catch (fileError) {
            console.error(`❌ Erreur suppression fichier physique:`, fileError);
            // Continuer même si la suppression physique échoue
        }

        // Supprimer le fichier de la base de données
        fileToDelete.remove();
        await activity.save();

        res.status(200).json({
            success: [{ msg: "Fichier supprimé avec succès" }],
            activity: activity
        });

    } catch (error) {
        console.error("❌ Delete activity file error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du fichier" }] });
    }
};

// ✅ GET ACTIVITY FILE - NOUVELLE FONCTION POUR LES FICHIERS
const getActivityFile = async (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(__dirname, '../uploads/activities', filename);
        
        console.log('📁 ACTIVITÉ - Tentative accès fichier:', filename);
        console.log('📍 ACTIVITÉ - Chemin complet:', filePath);

        // Vérifier si le fichier existe
        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ - Fichier non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                error: 'Fichier non trouvé'
            });
        }

        // Obtenir les stats du fichier
        const stats = fs.statSync(filePath);
        console.log('✅ ACTIVITÉ - Fichier trouvé - Taille:', stats.size, 'bytes');

        // Déterminer le type MIME
        const mimeType = getMimeType(filename);
        
        // Configurer les headers
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 
            req.query.download === 'true' 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );

        // Stream le fichier
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ - Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur lors de la lecture du fichier'
            });
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ - Erreur serveur fichier:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
};

// ✅ MARQUER TOUTES LES ACTIVITÉS COMME CONSULTÉES
const markAllActivitiesAsViewed = async (req, res) => {
    try {
        const userId = req.user.id;
        
        const updatedCount = await ActivityViewService.markAllActivitiesAsViewed(userId);

        res.status(200).json({
            success: true,
            message: `${updatedCount} activités marquées comme consultées`,
            updatedCount
        });

    } catch (error) {
        console.error("❌ Mark all activities as viewed error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du marquage des activités" }] });
    }
};

// ✅ LIKE/UNLIKE ACTIVITY - AVEC NOTIFICATIONS
const likeActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const userHasLiked = activity.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            // Unlike - pas de notification
            activity.likes = activity.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
            activity.engagement_metrics.likes_count = Math.max(0, activity.engagement_metrics.likes_count - 1);
        } else {
            // Like - envoyer notification
            activity.likes.push(req.user.id);
            activity.engagement_metrics.likes_count += 1;

            // ✅ NOTIFICATION POUR LIKE
            try {
                const likerUser = await User.findById(req.user.id);
                await NotificationActivityService.notifyActivityLike(activity, likerUser, activity.user);
                console.log('❤️ Notification like envoyée');
            } catch (notificationError) {
                console.error('⚠️ Erreur notification like:', notificationError);
            }
        }

        await activity.save();
        await activity.populate('likes', 'name profile_picture current_career_plan grade _id');

        const finalUserHasLiked = activity.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Activité likée" }],
            activity: {
                _id: activity._id,
                likes: activity.likes,
                engagement_metrics: activity.engagement_metrics,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like" }] });
    }
};

// ✅ ADD COMMENT - AVEC NOTIFICATIONS
const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        // ✅ CORRECTION : L'admin peut commenter TOUTES les activités
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de commenter cette activité" }] });
        }

        activity.comments.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        // ✅ NOTIFICATION POUR NOUVEAU COMMENTAIRE
        try {
            const commenter = await User.findById(req.user.id);
            await NotificationActivityService.notifyNewComment(activity, commenter, activity.user, content);
            console.log('💬 Notification commentaire envoyée');
        } catch (notificationError) {
            console.error('⚠️ Erreur notification commentaire:', notificationError);
        }

        await activity.populate('comments.user', 'name profile_picture current_career_plan grade');
        const newComment = activity.comments[activity.comments.length - 1];

        res.status(201).json({
            success: [{ msg: "Commentaire ajouté avec succès" }],
            comment: newComment
        });
    } catch (error) {
        console.error("❌ Add comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout du commentaire" }] });
    }
};

// ✅ GET USER ACTIVITIES
const getUserActivities = async (req, res) => {
    try {
        const { userId } = req.params;
        const isAdminUser = req.user.role === 'admin';

        let visibilityQuery = {
            user: userId,
            is_published: true
        };

        // ✅ CORRECTION : L'admin peut voir TOUTES les activités d'un utilisateur
        if (!isAdminUser) {
            visibilityQuery.$or = [
                { visibility: 'عام' },
                { user: req.user.id },
                { "identified_users.user": req.user.id }
            ];
        }

        const activities = await Activity.find(visibilityQuery)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get user activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités utilisateur" }] });
    }
};

// ✅ GET USERS FOR MENTION - CORRIGÉ
const getUsersForMention = async (req, res) => {
    try {
        console.log('🟢 getUsersForMention called by user:', req.user.id);

        const users = await User.find(
            { _id: { $ne: req.user.id } },
            'name profile_picture current_career_plan email_address grade'
        )
            .sort({ name: 1 })
            .limit(50);

        console.log(`📊 Found ${users.length} users for mention`);
        
        const formattedUsers = users.map(user => ({
            _id: user._id,
            name: user.name,
            email: user.email_address,
            current: user.current_career_plan,
            profile_picture: user.profile_picture,
            current_career_plan: user.current_career_plan,
            grade: user.grade
        }));

        console.log('👥 Sample user data:', formattedUsers.slice(0, 3));

        res.status(200).json({
            success: true,
            users: formattedUsers,
            count: users.length
        });

    } catch (error) {
        console.error("❌ Get users for mention error:", error);
        res.status(500).json({
            success: false,
            errors: [{ msg: "Erreur lors de la récupération des utilisateurs" }]
        });
    }
};

// ✅ REPLY TO COMMENT - AVEC NOTIFICATIONS
const replyToComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;
        const { content } = req.body;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const parentComment = activity.comments.id(commentId);
        if (!parentComment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        // ✅ CORRECTION : L'admin peut répondre à TOUS les commentaires
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de répondre à ce commentaire" }] });
        }

        parentComment.replies.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        // ✅ NOTIFICATION POUR RÉPONSE
        try {
            const replier = await User.findById(req.user.id);
            const commentOwner = await User.findById(parentComment.user);
            
            if (commentOwner) {
                await NotificationActivityService.notifyCommentReply(
                    activity, 
                    replier, 
                    commentOwner, 
                    content, 
                    parentComment.content
                );
                console.log('↩️ Notification réponse envoyée');
            }
        } catch (notificationError) {
            console.error('⚠️ Erreur notification réponse:', notificationError);
        }

        await activity.populate('comments.replies.user', 'name profile_picture current_career_plan grade');
        const updatedComment = activity.comments.id(commentId);
        const newReply = updatedComment.replies[updatedComment.replies.length - 1];

        res.status(201).json({
            success: [{ msg: "Réponse ajoutée avec succès" }],
            reply: newReply
        });
    } catch (error) {
        console.error("❌ Reply to comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de la réponse" }] });
    }
};

// ✅ LIKE COMMENT
const likeComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        if (!comment.likes) {
            comment.likes = [];
        }

        const userHasLiked = comment.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            comment.likes = comment.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
        } else {
            comment.likes.push(req.user.id);
        }

        await activity.save();
        await activity.populate('comments.likes', 'name profile_picture current_career_plan grade _id');
        const updatedComment = activity.comments.id(commentId);

        const finalUserHasLiked = updatedComment.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Commentaire liké" }],
            comment: {
                _id: updatedComment._id,
                likes: updatedComment.likes,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like du commentaire" }] });
    }
};

// ✅ LIKE REPLY
const likeReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        if (!reply.likes) {
            reply.likes = [];
        }

        const userIndex = reply.likes.findIndex(
            userId => userId.toString() === req.user.id.toString()
        );

        if (userIndex > -1) {
            reply.likes.splice(userIndex, 1);
        } else {
            reply.likes.push(req.user.id);
        }

        await activity.save();

        await activity.populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');
        const updatedReply = comment.replies.id(replyId);

        res.status(200).json({
            success: [{ msg: "Like sur réponse mis à jour" }],
            reply: {
                _id: updatedReply._id,
                likes: updatedReply.likes
            }
        });
    } catch (error) {
        console.error("❌ Like reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like de la réponse" }] });
    }
};

// ✅ DELETE COMMENT
const deleteComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const isOwner = comment.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer ce commentaire" }] });
        }

        comment.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Commentaire supprimé avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du commentaire" }] });
    }
};

// ✅ DELETE REPLY
const deleteReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        const isOwner = reply.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();
        const isCommentOwner = comment.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner && !isCommentOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette réponse" }] });
        }

        reply.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Réponse supprimée avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de la réponse" }] });
    }
};

// ✅ GET IDENTIFIED ACTIVITIES
const getIdentifiedActivities = async (req, res) => {
    try {
        const query = {
            "identified_users.user": req.user.id,
            is_published: true
        };

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length
        });
    } catch (error) {
        console.error("❌ Get identified activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités identifiées" }] });
    }
};

// ✅ CORRECTION : Fonction searchActivities optimisée
const searchActivities = async (req, res) => {
    try {
        const { 
            search,
            general_activity,
            activity_type,
            startDate, 
            endDate, 
            startTime,
            endTime,
            viewMode = 'all',
            page = 1,
            limit = 20
        } = req.query;

        console.log('🔍 SEARCH ACTIVITIES - Paramètres reçus:', {
            search,
            general_activity,
            activity_type,  
            startDate,
            endDate,
            startTime,
            endTime,
            viewMode,
            page,
            limit
        });

        let query = { is_published: true };
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        const currentPage = parseInt(page);
        const itemsPerPage = parseInt(limit);
        const skip = (currentPage - 1) * itemsPerPage;

        console.log('👤 Utilisateur:', currentUserId);
        console.log('👑 Admin:', isAdminUser);

        // ✅ ÉTAPE 1: GESTION VIEW MODE (identique aux autres)
        let baseQuery = { is_published: true };

        if (viewMode === 'identified' && currentUserId) {
            baseQuery["identified_users.user"] = currentUserId;
        }
        else if (viewMode === 'my' && currentUserId) {
            baseQuery.user = currentUserId;
        }
        else if (viewMode === 'public') {
            baseQuery.visibility = 'عام';
        }
        else {
            if (!isAdminUser) {
                baseQuery.$or = [
                    { visibility: 'عام' },
                    { user: currentUserId },
                    { "identified_users.user": currentUserId }
                ];
            }
        }

        // ✅ ÉTAPE 2: FILTRES ACTIVITÉ (CORRECTION CIBLÉE)
        if (general_activity) {
            console.log('🎯 FILTRE ACTIVITÉ GÉNÉRALE APPLIQUÉ:', general_activity);
            baseQuery.general_activity = general_activity;
        }

        if (activity_type) {
            console.log('🎯 FILTRE TYPE ACTIVITÉ APPLIQUÉ:', activity_type);
            baseQuery.activity_type = activity_type;
        }

        // ✅ ÉTAPE 3: AUTRES FILTRES (inchangés)
        if (startDate || endDate) {
            baseQuery.start_date = {};
            if (startDate) baseQuery.start_date.$gte = new Date(startDate);
            if (endDate) baseQuery.start_date.$lte = new Date(endDate);
        }

        // ✅ ÉTAPE 4: RECHERCHE TEXTE (inchangée)
        let searchConditions = [];
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            searchConditions = [
                { activity_subject: searchRegex },
                { description: searchRegex },
                { general_activity: searchRegex },
                { activity_type: searchRegex },
                { notes: searchRegex }
            ];
        }

        // ✅ ÉTAPE 5: COMBINAISON DES FILTRES
        if (searchConditions.length > 0) {
            query = {
                $and: [
                    baseQuery,
                    { $or: searchConditions }
                ]
            };
        } else {
            query = baseQuery;
        }

        console.log('🔍 REQUÊTE FINALE:', JSON.stringify(query, null, 2));

        // ✅ ÉTAPE 6: EXÉCUTION
        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade email_address')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(itemsPerPage);

        const totalActivities = await Activity.countDocuments(query);
        const totalPages = Math.ceil(totalActivities / itemsPerPage);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);
        console.log('🎯 FILTRES APPLIQUÉS:', {
            general_activity: general_activity || 'Aucun',
            activity_type: activity_type || 'Aucun'
        });

        // ✅ ÉTAPE 7: RÉPONSE
        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activitiesWithStatus.length,
            total: totalActivities,
            pagination: {
                current: currentPage,
                pages: totalPages,
                limit: itemsPerPage,
                total: totalActivities
            },
            search: {
                query: search,
                general_activity,
                activity_type,
                startDate,
                endDate,
                startTime,
                endTime,
                viewMode
            },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error("❌ ERREUR searchActivities:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la recherche des activités" }] 
        });
    }
};

// ✅ ADD IDENTIFIED USER
const addIdentifiedUser = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { userId } = req.body;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const userToAdd = await User.findById(userId);
        if (!userToAdd) {
            return res.status(404).json({ errors: [{ msg: 'Utilisateur non trouvé' }] });
        }

        const alreadyIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user.toString() === userId
        );

        if (!alreadyIdentified) {
            activity.identified_users.push({
                user: userToAdd._id,
                name: userToAdd.name,
                email: userToAdd.email_address,
                current: userToAdd.current_career_plan,
                profile_picture: userToAdd.profile_picture || null,
                current_career_plan: userToAdd.current_career_plan,
                grade: userToAdd.grade
            });
            await activity.save();
        }

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié ajouté avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Add identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de l'utilisateur identifié" }] });
    }
};

// ✅ REMOVE IDENTIFIED USER
const removeIdentifiedUser = async (req, res) => {
    try {
        const { activityId, userId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        activity.identified_users = activity.identified_users.filter(identifiedUser =>
            identifiedUser.user.toString() !== userId
        );

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié retiré avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Remove identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du retrait de l'utilisateur identifié" }] });
    }
};

// ✅ GET ADMIN STATS
const getAdminStats = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ errors: [{ msg: "Accès réservé aux administrateurs" }] });
        }

        const { startDate, endDate, userId, timeRange = 'all' } = req.query;

        let matchStage = { is_published: true };

        const now = new Date();
        let dateFilter = {};

        switch (timeRange) {
            case 'week':
                dateFilter.$gte = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateFilter.$gte = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            case 'year':
                dateFilter.$gte = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            default:
                break;
        }

        if (Object.keys(dateFilter).length > 0) {
            matchStage.createdAt = dateFilter;
        }

        if (startDate || endDate) {
            matchStage.start_date = {};
            if (startDate) matchStage.start_date.$gte = new Date(startDate);
            if (endDate) matchStage.start_date.$lte = new Date(endDate);
        }

        if (userId) {
            matchStage.user = userId;
        }

        const stats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalActivities: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    totalActivities: 1,
                    totalUsers: { $size: "$totalUsers" },
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const activitiesByType = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$general_activity",
                    count: { $sum: 1 },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    type: "$_id",
                    count: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const userStats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$user",
                    activityCount: { $sum: 1 },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            { $sort: { activityCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    user: { $arrayElemAt: ["$userInfo", 0] },
                    activityCount: 1,
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const result = {
            generalStats: stats[0] || {
                totalActivities: 0,
                totalUsers: 0,
                totalLikes: 0,
                totalComments: 0,
                totalDuration: 0
            },
            activitiesByType: activitiesByType,
            topUsers: userStats,
            timeRange: timeRange
        };

        res.status(200).json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error("❌ Get admin stats error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des statistiques" }] });
    }
};

// ✅ FONCTION MANQUANTE POUR LES INFORMATIONS DES FICHIERS
const getActivityFileInfo = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const file = activity.uploads.id(fileId);
        if (!file) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        // Vérifier les permissions
        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à ce fichier" }] });
        }

        // Vérifier si le fichier existe physiquement
        const filePath = path.join(__dirname, '../uploads/activities', file.filename);
        const fileExists = fs.existsSync(filePath);

        res.status(200).json({
            success: true,
            file: {
                ...file.toObject(),
                fileExists,
                accessibleUrl: `/api/activity/files/${file.filename}`,
                downloadUrl: `/api/activity/files/${file.filename}?download=true`,
                physicalPath: fileExists ? filePath : null
            }
        });

    } catch (error) {
        console.error("❌ Get activity file info error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des informations du fichier" }] });
    }
};

// ✅ EXPORTS COMPLETS
module.exports = {
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    deleteActivityFile,
    getActivityFileInfo,
    getActivityFile,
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
    
    // ✅ NOUVELLES FONCTIONS POUR LES FICHIERS
    getActivityFileDirect,   
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles
}; */

/*******2 ok****************************** */

// controllers/activity.controller.js - VERSION AMÉLIORÉE ET COMPLÈTE
/*
const Activity = require("../models/Activity");
const User = require("../models/User");
const NotificationActivityService = require("../services/notificationActivityService");
const ActivityViewService = require("../services/activityViewService");
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

// ✅ Vérification que les modèles sont bien chargés
console.log('🟢 Loading Enhanced Activity Controller...');
console.log('📦 Activity Model:', typeof Activity);
console.log('📦 User Model:', typeof User);

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES DE FICHIERS
const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    if (mimeType.includes('text/')) return 'document';
    return 'autre';
};

// ✅ FONCTION AMÉLIORÉE POUR GÉRER LES UPLOADS (comme gallery)
const handleFileUpload = async (files, activityId) => {
    const uploads = [];
    
    if (files && files.length > 0) {
        for (const file of files) {
            // ✅ DÉTERMINER LE TYPE DE FICHIER POUR LE CHEMIN
            let folder = 'other';
            if (file.mimetype.startsWith('image/')) folder = 'images';
            else if (file.mimetype.startsWith('video/')) folder = 'videos';
            else if (file.mimetype.includes('pdf') || file.mimetype.includes('document') || file.mimetype.includes('text')) folder = 'documents';
            else if (file.mimetype.includes('presentation') || file.mimetype.includes('powerpoint')) folder = 'presentations';
            
            // ✅ CRÉER LE CHEMIN RELATIF COMME GALLERY
            const relativePath = `uploads/activities/${folder}/${file.filename}`;
            const absolutePath = path.join(__dirname, '..', relativePath);
            
            const fileData = {
                filename: file.filename,
                originalName: file.originalname,
                filePath: relativePath, // ✅ CHEMIN RELATIF COMME GALLERY
                absolutePath: absolutePath, // ✅ CHEMIN ABSOLU POUR ACCÈS
                file_url: `/api/activity/files/direct/${file.filename}`, // ✅ URL DIRECTE COMME GALLERY
                file_type: getFileType(file.mimetype),
                file_size: file.size,
                mimeType: file.mimetype,
                upload_date: new Date(),
                folder: folder // ✅ STOCKER LE DOSSIER POUR FACILITER LA GESTION
            };
            uploads.push(fileData);
            
            console.log('✅ Fichier activité traité:', {
                filename: fileData.filename,
                originalName: fileData.originalName,
                type: fileData.file_type,
                size: fileData.file_size,
                path: fileData.filePath,
                url: fileData.file_url,
                folder: fileData.folder
            });
        }
    }
    
    return uploads;
};

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES MIME
function getMimeType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.txt': 'text/plain',
        '.zip': 'application/zip',
        '.rar': 'application/x-rar-compressed',
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.mpg': 'video/mpeg',
        '.mpeg': 'video/mpeg'
    };
    return mimeTypes[ext] || 'application/octet-stream';
}

// ✅ FONCTION DIRECTE AMÉLIORÉE (comme gallery)
const getActivityFileDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('📁 ACTIVITÉ DIRECT - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS COMME GALLERY
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename),
            path.join(__dirname, '../uploads/activities', filename) // Dossier racine de secours
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ DIRECT - Fichier non trouvé:', filename);
            console.log('🔍 Chemins vérifiés:', possiblePaths);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ DIRECT - Fichier trouvé:', {
            filename,
            path: filePath,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS COMME GALLERY
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        
        // Déterminer si c'est un téléchargement ou une consultation
        const isDownload = req.query.download === 'true';
        res.setHeader('Content-Disposition', 
            isDownload 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );
        
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache 24h
        res.setHeader('X-File-Name', encodeURIComponent(filename));
        res.setHeader('X-File-Size', stats.size);
        res.setHeader('X-File-Type', mimeType);

        // Stream le fichier avec gestion d'erreur améliorée
        const fileStream = fs.createReadStream(filePath);
        
        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DIRECT - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

        fileStream.pipe(res);

    } catch (error) {
        console.error('❌ ACTIVITÉ DIRECT - Erreur serveur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur serveur lors de l\'accès au fichier' }]
            });
        }
    }
};

// ✅ FONCTION POUR CONSULTATION AMÉLIORÉE
const viewActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('👁️ ACTIVITÉ VIEW - Activity:', activityId, 'File:', fileId, 'User:', req.user?._id);

        // Vérifier que l'activité existe
        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        // Vérifier les permissions
        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        // Trouver le fichier dans l'activité
        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU COMME GALLERY
        const filePath = file.absolutePath || path.join(__dirname, '../uploads/activities', file.filename);
        
        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ VIEW - Fichier physique non trouvé:', filePath);
            
            // ✅ TENTATIVE DE RÉCUPÉRATION DANS LES SOUS-DOSSIERS
            const possiblePaths = [
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ VIEW - Fichier récupéré dans sous-dossier:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);
        const mimeType = file.mimeType || getMimeType(file.filename);

        console.log('✅ ACTIVITÉ VIEW - Fichier accessible:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            mimeType,
            path: filePath
        });

        // Stream avec headers optimisés
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache 1h
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ VIEW - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors de la consultation" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ VIEW - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors de la consultation" }]
            });
        }
    }
};

// ✅ FONCTION POUR TÉLÉCHARGEMENT AMÉLIORÉE (comme gallery)
const downloadActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('⬇️ ACTIVITÉ DOWNLOAD - Activity:', activityId, 'File:', fileId);

        // Vérifier que l'activité existe
        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        // Vérifier les permissions (identique à view)
        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canDownload = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canDownload) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        // Trouver le fichier dans l'activité
        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU COMME GALLERY
        let filePath = file.absolutePath || path.join(__dirname, '../uploads/activities', file.filename);
        
        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ DOWNLOAD - Fichier physique non trouvé:', filePath);
            
            // ✅ TENTATIVE DE RÉCUPÉRATION
            const possiblePaths = [
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ DOWNLOAD - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);

        console.log('✅ ACTIVITÉ DOWNLOAD - Fichier prêt:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            path: filePath
        });

        // Forcer le téléchargement avec headers améliorés
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);
        res.setHeader('X-File-Type', file.mimeType || getMimeType(file.filename));

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DOWNLOAD - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors du téléchargement" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DOWNLOAD - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors du téléchargement" }]
            });
        }
    }
};

// ✅ CREATE ACTIVITY - VERSION AMÉLIORÉE AVEC NOUVEAU SYSTÈME FICHIERS
const createActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Données reçues:', req.body);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Fichiers reçus:', req.files);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Utilisateur:', req.user.id);

        const {
            general_activity,
            activity_type,
            start_date,
            start_time,
            end_date,
            end_time,
            activity_subject,
            description,
            notes,
            visibility,
            identified_users_ids
        } = req.body;

        // Validation des champs requis
        if (!general_activity || !activity_type || !activity_subject || !start_date || !end_date) {
            // ✅ NETTOYER LES FICHIERS UPLOADÉS SI VALIDATION ÉCHOUE
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(400).json({
                errors: [{ msg: 'Tous les champs obligatoires doivent être remplis' }]
            });
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS AVEC NOUVEAU SYSTÈME
        const uploads = await handleFileUpload(req.files, null);
        uploadedFiles = req.files || []; // Sauvegarder pour nettoyage en cas d'erreur

        // ✅ CORRECTION : Préparer les utilisateurs identifiés
        let identifiedUsersData = [];
        if (identified_users_ids && identified_users_ids.length > 0) {
            console.log('🔍 RECHERCHE UTILISATEURS:', identified_users_ids);
            
            try {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                console.log('👥 UTILISATEURS TROUVÉS:', users.length);

                identifiedUsersData = users.map(user => {
                    const userData = {
                        user: user._id,
                        name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                        email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                        current: user.current_career_plan || 'Poste non spécifié',
                        profile_picture: user.profile_picture || null,
                        current_career_plan: user.current_career_plan || '',
                        grade: user.grade || ''
                    };
                    return userData;
                });

            } catch (userError) {
                console.error('❌ ERREUR RECHERCHE UTILISATEURS:', userError);
                // Nettoyer les fichiers uploadés
                await cleanupUploadedFiles(req.files);
                return res.status(400).json({
                    errors: [{ msg: 'Erreur lors de la recherche des utilisateurs identifiés' }]
                });
            }
        }

        // Création de l'activité
        const activityData = {
            general_activity,
            activity_type,
            start_date,
            start_time: start_time || '00:00',
            end_date,
            end_time: end_time || '23:59',
            activity_subject: activity_subject || 'Sans titre',
            description: description || '',
            notes: notes || '',
            visibility: visibility || 'خاص',
            identified_users: identifiedUsersData,
            uploads: uploads,
            user: req.user.id,
            created_by: req.user.id,
            is_published: true
        };

        console.log('📦 DONNÉES ACTIVITÉ PRÊTES:', {
            ...activityData,
            uploads: uploads.map(u => ({ filename: u.filename, type: u.file_type, size: u.file_size }))
        });

        const newActivity = new Activity(activityData);

        // Validation avant sauvegarde
        try {
            await newActivity.validate();
        } catch (validationError) {
            console.error('❌ ERREUR VALIDATION:', validationError);
            await cleanupUploadedFiles(req.files);
            return res.status(400).json({
                errors: [{ msg: 'Erreur de validation des données' }]
            });
        }

        // Sauvegarde
        const savedActivity = await newActivity.save();
        console.log('✅ ACTIVITÉ SAUVEGARDÉE:', savedActivity._id);

        // ✅ NOTIFICATIONS APRÈS CRÉATION
        try {
            const creator = await User.findById(req.user.id);
            
            if (savedActivity.visibility === 'عام') {
                // Notification pour tous les utilisateurs
                await NotificationActivityService.notifyPublicActivity(savedActivity, creator);
                console.log('📢 Notifications publiques envoyées');
            } 
            else if (savedActivity.visibility === 'مستخدمين محددين' && identifiedUsersData.length > 0) {
                // Notification seulement pour les utilisateurs identifiés
                await NotificationActivityService.notifyIdentifiedUsers(savedActivity, creator, identifiedUsersData);
                console.log('🎯 Notifications utilisateurs identifiés envoyées');
            }
            // Pas de notification pour 'خاص'
            
        } catch (notificationError) {
            console.error('⚠️ Erreur envoi notifications:', notificationError);
            // Ne pas bloquer la réponse si les notifications échouent
        }

        // Populer les données
        await savedActivity.populate('user', 'name profile_picture current_career_plan grade');
        await savedActivity.populate('identified_users.user', 'name profile_picture current_career_plan grade');

        // ✅ FORMATAGE DE LA RÉPONSE AVEC LES NOUVELLES URLs
        const activityResponse = savedActivity.toObject();
        activityResponse.uploads = savedActivity.uploads.map(file => ({
            ...file.toObject(),
            viewUrl: `/api/activity/files/${savedActivity._id}/view/${file._id}`,
            downloadUrl: `/api/activity/files/${savedActivity._id}/download/${file._id}`,
            directUrl: `/api/activity/files/direct/${file.filename}`,
            infoUrl: `/api/activity/files/${savedActivity._id}/info/${file._id}`
        }));

        res.status(201).json({
            success: [{ msg: 'Activité créée avec succès' }],
            activity: activityResponse
        });

    } catch (error) {
        console.error('❌ ERREUR CREATE ACTIVITY:', error);
        
        // ✅ NETTOYER LES FICHIERS UPLOADÉS EN CAS D'ERREUR
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }

        res.status(500).json({
            errors: [{ msg: 'Erreur serveur lors de la création de l\'activité' }]
        });
    }
};

// ✅ FONCTION UTILITAIRE POUR NETTOYER LES FICHIERS UPLOADÉS
const cleanupUploadedFiles = async (files) => {
    if (!files || files.length === 0) return;
    
    console.log('🧹 Nettoyage des fichiers uploadés...');
    
    for (const file of files) {
        try {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
                console.log(`✅ Fichier nettoyé: ${file.filename}`);
            }
        } catch (cleanupError) {
            console.error(`❌ Erreur nettoyage fichier ${file.filename}:`, cleanupError);
        }
    }
};

// ✅ FONCTION POUR TESTER L'ACCÈS AUX FICHIERS AMÉLIORÉE
const testActivityFiles = async (req, res) => {
    try {
        const baseDir = path.join(__dirname, '../uploads/activities');
        
        // Vérifier si le dossier racine existe
        if (!fs.existsSync(baseDir)) {
            return res.status(404).json({
                success: false,
                error: 'Dossier activités non trouvé',
                path: baseDir
            });
        }

        // Lister tous les sous-dossiers et fichiers
        const subfolders = ['documents', 'images', 'videos', 'presentations', 'other'];
        const structure = {};
        let totalFiles = 0;

        for (const folder of subfolders) {
            const folderPath = path.join(baseDir, folder);
            try {
                if (fs.existsSync(folderPath)) {
                    const files = fs.readdirSync(folderPath);
                    structure[folder] = {
                        path: folderPath,
                        fileCount: files.length,
                        files: files.slice(0, 5).map(filename => { // Premier 5 fichiers seulement
                            const filePath = path.join(folderPath, filename);
                            try {
                                const stats = fs.statSync(filePath);
                                return {
                                    filename,
                                    size: stats.size,
                                    modified: stats.mtime,
                                    accessible: true
                                };
                            } catch (error) {
                                return {
                                    filename,
                                    error: error.message,
                                    accessible: false
                                };
                            }
                        })
                    };
                    totalFiles += files.length;
                } else {
                    structure[folder] = {
                        path: folderPath,
                        fileCount: 0,
                        error: 'Dossier non existant'
                    };
                }
            } catch (error) {
                structure[folder] = {
                    path: folderPath,
                    error: error.message
                };
            }
        }

        // Vérifier aussi le dossier racine des activités
        try {
            const rootFiles = fs.readdirSync(baseDir);
            structure['root'] = {
                path: baseDir,
                fileCount: rootFiles.length,
                files: rootFiles.slice(0, 5).map(filename => {
                    const filePath = path.join(baseDir, filename);
                    try {
                        const stats = fs.statSync(filePath);
                        return {
                            filename,
                            size: stats.size,
                            modified: stats.mtime,
                            accessible: true
                        };
                    } catch (error) {
                        return {
                            filename,
                            error: error.message,
                            accessible: false
                        };
                    }
                })
            };
            totalFiles += rootFiles.length;
        } catch (error) {
            structure['root'] = {
                path: baseDir,
                error: error.message
            };
        }

        res.json({
            success: true,
            message: 'Structure des fichiers activités analysée',
            baseDirectory: baseDir,
            totalFiles,
            structure
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Erreur accès dossier activités',
            details: error.message,
            path: path.join(__dirname, '../uploads/activities')
        });
    }
};

// ✅ UPDATE ACTIVITY - VERSION AMÉLIORÉE AVEC FICHIERS
const updateActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        console.log('🔄 UPDATE ACTIVITY - ID:', id);
        console.log('📤 UPDATE ACTIVITY - Données reçues:', updateData);
        console.log('📁 UPDATE ACTIVITY - Fichiers reçus:', req.files);

        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            // Nettoyer les fichiers uploadés si l'activité n'existe pas
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activityToUpdate.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            // Nettoyer les fichiers uploadés si pas les permissions
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS AVEC NOUVEAU SYSTÈME
        if (req.files && req.files.length > 0) {
            const newUploads = await handleFileUpload(req.files, id);
            updateData.uploads = [...(activityToUpdate.uploads || []), ...newUploads];
            uploadedFiles = req.files;
            console.log('✅ Fichiers ajoutés à l\'activité:', newUploads.length);
        }

        // Mettre à jour les utilisateurs identifiés si fournis
        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            if (identified_users_ids && identified_users_ids.length > 0) {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                identifiedUsersData = users.map(user => ({
                    user: user._id,
                    name: user.name,
                    email: user.email_address,
                    current: user.current_career_plan,
                    profile_picture: user.profile_picture || null,
                    current_career_plan: user.current_career_plan,
                    grade: user.grade
                }));
            }
            updateData.identified_users = identifiedUsersData;
        }

        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            });

        console.log('✅ ACTIVITÉ MISE À JOUR:', updatedActivity._id);

        // ✅ FORMATAGE DE LA RÉPONSE AVEC LES NOUVELLES URLs
        const activityResponse = updatedActivity.toObject();
        activityResponse.uploads = updatedActivity.uploads.map(file => ({
            ...file.toObject(),
            viewUrl: `/api/activity/files/${updatedActivity._id}/view/${file._id}`,
            downloadUrl: `/api/activity/files/${updatedActivity._id}/download/${file._id}`,
            directUrl: `/api/activity/files/direct/${file.filename}`,
            infoUrl: `/api/activity/files/${updatedActivity._id}/info/${file._id}`
        }));

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: activityResponse
        });

    } catch (error) {
        console.error("❌ Update activity error:", error);
        
        // ✅ NETTOYER LES FICHIERS UPLOADÉS EN CAS D'ERREUR
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        res.status(400).json({ 
            errors: [{ msg: "Echec impossible de mettre à jour cette activité" }]
        });
    }
};

// ✅ DELETE ACTIVITY FILE - VERSION AMÉLIORÉE
const deleteActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const fileToDelete = activity.uploads.id(fileId);
        if (!fileToDelete) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        // ✅ SUPPRESSION DU FICHIER PHYSIQUE AVEC RÉCUPÉRATION MULTI-CHEMIN
        let fileDeleted = false;
        const possiblePaths = [
            fileToDelete.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/images', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/videos', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/presentations', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/other', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities', fileToDelete.filename)
        ];

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    console.log(`✅ Fichier physique supprimé: ${filePath}`);
                    fileDeleted = true;
                    break;
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${filePath}:`, fileError);
                }
            }
        }

        if (!fileDeleted) {
            console.warn('⚠️ Aucun fichier physique trouvé pour suppression:', fileToDelete.filename);
        }

        // Supprimer le fichier de la base de données
        fileToDelete.remove();
        await activity.save();

        res.status(200).json({
            success: [{ msg: "Fichier supprimé avec succès" }],
            activity: activity
        });

    } catch (error) {
        console.error("❌ Delete activity file error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du fichier" }] });
    }
};

// ✅ FONCTION POUR LES INFORMATIONS DES FICHIERS AMÉLIORÉE
const getActivityFileInfo = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const file = activity.uploads.id(fileId);
        if (!file) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        // Vérifier les permissions
        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à ce fichier" }] });
        }

        // ✅ VÉRIFICATION MULTI-CHEMIN POUR L'EXISTENCE DU FICHIER
        const possiblePaths = [
            file.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', file.filename),
            path.join(__dirname, '../uploads/activities/images', file.filename),
            path.join(__dirname, '../uploads/activities/videos', file.filename),
            path.join(__dirname, '../uploads/activities/presentations', file.filename),
            path.join(__dirname, '../uploads/activities/other', file.filename),
            path.join(__dirname, '../uploads/activities', file.filename)
        ];

        let fileExists = false;
        let physicalPath = null;
        let fileStats = null;

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                fileExists = true;
                physicalPath = filePath;
                fileStats = fs.statSync(filePath);
                break;
            }
        }

        const fileInfo = {
            ...file.toObject(),
            fileExists,
            accessibleUrl: `/api/activity/files/direct/${file.filename}`,
            viewUrl: `/api/activity/files/${activityId}/view/${fileId}`,
            downloadUrl: `/api/activity/files/${activityId}/download/${fileId}`,
            directUrl: `/api/activity/files/direct/${file.filename}`,
            physicalPath: fileExists ? physicalPath : null,
            fileSize: fileExists ? fileStats.size : null,
            lastModified: fileExists ? fileStats.mtime : null
        };

        res.status(200).json({
            success: true,
            file: fileInfo
        });

    } catch (error) {
        console.error("❌ Get activity file info error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des informations du fichier" }] });
    }
};

// ✅ FONCTION POUR RÉORGANISER LES FICHIERS EXISTANTS
const reorganizeActivityFiles = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ errors: [{ msg: "Accès réservé aux administrateurs" }] });
        }

        console.log('🔄 Réorganisation des fichiers activités...');
        
        const baseDir = path.join(__dirname, '../uploads/activities');
        const activities = await Activity.find({ 'uploads.0': { $exists: true } });
        
        let movedFiles = 0;
        let errors = [];

        for (const activity of activities) {
            for (const file of activity.uploads) {
                try {
                    // Déterminer le dossier cible basé sur le type de fichier
                    let targetFolder = 'other';
                    if (file.mimeType) {
                        if (file.mimeType.startsWith('image/')) targetFolder = 'images';
                        else if (file.mimeType.startsWith('video/')) targetFolder = 'videos';
                        else if (file.mimeType.includes('pdf') || file.mimeType.includes('document') || file.mimeType.includes('text')) targetFolder = 'documents';
                        else if (file.mimeType.includes('presentation') || file.mimeType.includes('powerpoint')) targetFolder = 'presentations';
                    }

                    const targetDir = path.join(baseDir, targetFolder);
                    const targetPath = path.join(targetDir, file.filename);
                    const sourcePath = path.join(baseDir, file.filename);

                    // Créer le dossier cible s'il n'existe pas
                    if (!fs.existsSync(targetDir)) {
                        fs.mkdirSync(targetDir, { recursive: true });
                    }

                    // Déplacer le fichier s'il existe à la racine
                    if (fs.existsSync(sourcePath)) {
                        fs.renameSync(sourcePath, targetPath);
                        
                        // Mettre à jour les chemins dans la base de données
                        file.filePath = `uploads/activities/${targetFolder}/${file.filename}`;
                        file.absolutePath = targetPath;
                        file.folder = targetFolder;
                        
                        movedFiles++;
                        console.log(`✅ Fichier déplacé: ${file.filename} -> ${targetFolder}`);
                    }
                } catch (fileError) {
                    errors.push({
                        file: file.filename,
                        error: fileError.message
                    });
                    console.error(`❌ Erreur déplacement ${file.filename}:`, fileError);
                }
            }
            
            // Sauvegarder les modifications de l'activité
            await activity.save();
        }

        res.status(200).json({
            success: true,
            message: `Réorganisation terminée: ${movedFiles} fichiers déplacés`,
            movedFiles,
            errors,
            totalActivities: activities.length
        });

    } catch (error) {
        console.error('❌ Erreur réorganisation fichiers:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur lors de la réorganisation des fichiers'
        });
    }
};

// Les autres fonctions (getAllActivities, getFilteredActivities, etc.) restent identiques
// mais vous pouvez maintenant utiliser le nouveau système de fichiers

// ✅ EXPORTS COMPLETS AVEC NOUVELLES FONCTIONS
module.exports = {
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    deleteActivityFile,
    getActivityFileInfo,
    getActivityFile,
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
    
    // ✅ FONCTIONS AMÉLIORÉES POUR LES FICHIERS
    getActivityFileDirect,   
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles,
    reorganizeActivityFiles,
    cleanupUploadedFiles
}; */

/*************okkkkkkkkkk********************** */


// controllers/activity.controller.js - VERSION COMPLÈTE CORRIGÉE
/*
const Activity = require("../models/Activity");
const User = require("../models/User");
const NotificationActivityService = require("../services/notificationActivityService");
const ActivityViewService = require("../services/activityViewService");
const path = require('path');
const fs = require('fs');

// ✅ Vérification que les modèles sont bien chargés
console.log('🟢 Loading Enhanced Activity Controller...');
console.log('📦 Activity Model:', typeof Activity);
console.log('📦 User Model:', typeof User);

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES DE FICHIERS
const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    if (mimeType.includes('text/')) return 'document';
    return 'autre';
};

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES MIME
function getMimeType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.txt': 'text/plain',
        '.zip': 'application/zip',
        '.rar': 'application/x-rar-compressed',
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.mpg': 'video/mpeg',
        '.mpeg': 'video/mpeg'
    };
    return mimeTypes[ext] || 'application/octet-stream';
}


// ✅ FONCTION AMÉLIORÉE POUR CRÉER DES BLOB URLs (comme Library)
const getActivityFileBlob = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('🔗 ACTIVITÉ BLOB - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ BLOB - Fichier non trouvé:', filename);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ BLOB - Fichier trouvé:', {
            filename,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS POUR BLOB
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Type, Content-Length, Content-Disposition');

        // ✅ STREAMER LE FICHIER (meilleur pour la mémoire)
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ BLOB - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ BLOB - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur lors de la récupération du fichier' }]
            });
        }
    }
};

// ✅ FONCTION AMÉLIORÉE POUR GÉRER LES UPLOADS (comme library - sans URLs)
const handleFileUpload = async (files, activityId) => {
    const uploads = [];
    
    if (files && files.length > 0) {
        for (const file of files) {
            // ✅ DÉTERMINER LE TYPE DE FICHIER
            let folder = 'other';
            if (file.mimetype.startsWith('image/')) folder = 'images';
            else if (file.mimetype.startsWith('video/')) folder = 'videos';
            else if (file.mimetype.includes('pdf') || file.mimetype.includes('document') || file.mimetype.includes('text')) folder = 'documents';
            else if (file.mimetype.includes('presentation') || file.mimetype.includes('powerpoint')) folder = 'presentations';
            
            // ✅ CRÉER LE CHEMIN RELATIF
            const relativePath = `uploads/activities/${folder}/${file.filename}`;
            const absolutePath = path.join(__dirname, '..', relativePath);
            
            // ✅ COMME LIBRARY - Stocker seulement les données essentielles
            const fileData = {
                filename: file.filename,
                originalName: file.originalname,
                filePath: relativePath,
                absolutePath: absolutePath,
                // ✅ SUPPRIMER file_url - le frontend générera l'URL blob
                file_type: getFileType(file.mimetype),
                file_size: file.size,
                mimeType: file.mimetype,
                upload_date: new Date(),
                folder: folder
            };
            uploads.push(fileData);
            
            console.log('✅ Fichier activité traité:', {
                filename: fileData.filename,
                originalName: fileData.originalName,
                type: fileData.file_type,
                size: fileData.file_size,
                path: fileData.filePath
                // ✅ PLUS de URL ici
            });
        }
    }
    
    return uploads;
};

// ✅ FONCTION POUR GÉNÉRER L'URL BLOB (pour usage futur si nécessaire)
const generateBlobUrl = async (filename) => {
    try {
        // Chercher le fichier dans tous les sous-dossiers possibles
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];
        
        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ Fichier non trouvé pour blob:', filename);
            return null;
        }

        // En environnement Node, on retourne le chemin d'accès direct
        // Le frontend utilisera les endpoints d'API pour récupérer les fichiers
        const directUrl = `/api/activity/files/direct/${filename}`;
        
        console.log('✅ URL directe générée:', directUrl);
        return directUrl;
        
    } catch (error) {
        console.error('❌ Erreur génération URL:', error);
        return null;
    }
};

// ✅ FONCTION UTILITAIRE POUR NETTOYER LES FICHIERS UPLOADÉS
const cleanupUploadedFiles = async (files) => {
    if (!files || files.length === 0) return;
    
    console.log('🧹 Nettoyage des fichiers uploadés...');
    
    for (const file of files) {
        try {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
                console.log(`✅ Fichier nettoyé: ${file.filename}`);
            }
        } catch (cleanupError) {
            console.error(`❌ Erreur nettoyage fichier ${file.filename}:`, cleanupError);
        }
    }
};

// ✅ FONCTION DIRECTE AMÉLIORÉE (comme library)
const getActivityFileDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('📁 ACTIVITÉ DIRECT - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ DIRECT - Fichier non trouvé:', filename);
            console.log('📍 Chemins vérifiés:', possiblePaths);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ DIRECT - Fichier trouvé:', {
            filename,
            path: filePath,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        
        // Déterminer si c'est un téléchargement ou une consultation
        const isDownload = req.query.download === 'true';
        res.setHeader('Content-Disposition', 
            isDownload 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );
        
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache 24h

        // Stream le fichier
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DIRECT - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DIRECT - Erreur serveur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur serveur' }]
            });
        }
    }
};

// ✅ FONCTION POUR CONSULTATION AMÉLIORÉE
const viewActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('👁️ ACTIVITÉ VIEW - Activity:', activityId, 'File:', fileId, 'User:', req.user?._id);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ VIEW - Recherche alternative du fichier...');
            
            // ✅ TENTATIVE DE RÉCUPÉRATION DANS LES SOUS-DOSSIERS
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ VIEW - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ VIEW - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);
        const mimeType = file.mimeType || getMimeType(file.filename);

        console.log('✅ ACTIVITÉ VIEW - Fichier accessible:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            mimeType,
            path: filePath
        });

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ VIEW - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors de la consultation" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ VIEW - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors de la consultation" }]
            });
        }
    }
};

// ✅ FONCTION POUR TÉLÉCHARGEMENT AMÉLIORÉE
const downloadActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('⬇️ ACTIVITÉ DOWNLOAD - Activity:', activityId, 'File:', fileId);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canDownload = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canDownload) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ DOWNLOAD - Recherche alternative du fichier...');
            
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ DOWNLOAD - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ DOWNLOAD - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);

        console.log('✅ ACTIVITÉ DOWNLOAD - Fichier prêt:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            path: filePath
        });

        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);
        res.setHeader('X-File-Type', file.mimeType || getMimeType(file.filename));

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DOWNLOAD - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors du téléchargement" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DOWNLOAD - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors du téléchargement" }]
            });
        }
    }
};

// ✅ CREATE ACTIVITY - VERSION AMÉLIORÉE (sans URLs dans la réponse)
const createActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Données reçues:', req.body);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Fichiers reçus:', req.files);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Utilisateur:', req.user.id);

        const {
            general_activity,
            activity_type,
            start_date,
            start_time,
            end_date,
            end_time,
            activity_subject,
            description,
            notes,
            visibility,
            identified_users_ids
        } = req.body;

        // Validation des champs requis
        if (!general_activity || !activity_type || !activity_subject || !start_date || !end_date) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(400).json({
                errors: [{ msg: 'Tous les champs obligatoires doivent être remplis' }]
            });
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS (sans URLs)
        const uploads = await handleFileUpload(req.files, null);
        uploadedFiles = req.files || [];

        let identifiedUsersData = [];
        if (identified_users_ids && identified_users_ids.length > 0) {
            console.log('🔍 RECHERCHE UTILISATEURS:', identified_users_ids);
            
            try {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                console.log('👥 UTILISATEURS TROUVÉS:', users.length);

                identifiedUsersData = users.map(user => {
                    const userData = {
                        user: user._id,
                        name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                        email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                        current: user.current_career_plan || 'Poste non spécifié',
                        profile_picture: user.profile_picture || null,
                        current_career_plan: user.current_career_plan || '',
                        grade: user.grade || ''
                    };
                    return userData;
                });

            } catch (userError) {
                console.error('❌ ERREUR RECHERCHE UTILISATEURS:', userError);
                await cleanupUploadedFiles(req.files);
                return res.status(400).json({
                    errors: [{ msg: 'Erreur lors de la recherche des utilisateurs identifiés' }]
                });
            }
        }

        const activityData = {
            general_activity,
            activity_type,
            start_date,
            start_time: start_time || '00:00',
            end_date,
            end_time: end_time || '23:59',
            activity_subject: activity_subject || 'Sans titre',
            description: description || '',
            notes: notes || '',
            visibility: visibility || 'خاص',
            identified_users: identifiedUsersData,
            uploads: uploads,
            user: req.user.id,
            created_by: req.user.id,
            is_published: true
        };

        console.log('📦 DONNÉES ACTIVITÉ PRÊTES:', {
            ...activityData,
            uploads: uploads.map(u => ({ filename: u.filename, type: u.file_type, size: u.file_size }))
        });

        const newActivity = new Activity(activityData);

        try {
            await newActivity.validate();
        } catch (validationError) {
            console.error('❌ ERREUR VALIDATION:', validationError);
            await cleanupUploadedFiles(req.files);
            return res.status(400).json({
                errors: [{ msg: 'Erreur de validation des données' }]
            });
        }

        const savedActivity = await newActivity.save();
        console.log('✅ ACTIVITÉ SAUVEGARDÉE:', savedActivity._id);

        try {
            const creator = await User.findById(req.user.id);
            
            if (savedActivity.visibility === 'عام') {
                await NotificationActivityService.notifyPublicActivity(savedActivity, creator);
                console.log('📢 Notifications publiques envoyées');
            } 
            else if (savedActivity.visibility === 'مستخدمين محددين' && identifiedUsersData.length > 0) {
                await NotificationActivityService.notifyIdentifiedUsers(savedActivity, creator, identifiedUsersData);
                console.log('🎯 Notifications utilisateurs identifiés envoyées');
            }
            
        } catch (notificationError) {
            console.error('⚠️ Erreur envoi notifications:', notificationError);
        }

        await savedActivity.populate('user', 'name profile_picture current_career_plan grade');
        await savedActivity.populate('identified_users.user', 'name profile_picture current_career_plan grade');

        // ✅ RÉPONSE SANS URL - le frontend utilisera les endpoints d'API
        const responseActivity = {
            ...savedActivity.toObject(),
            uploads: savedActivity.uploads.map(file => ({
                ...file.toObject(),
                // ✅ PAS d'URL ici - le frontend utilisera les endpoints d'API
            }))
        };

        res.status(201).json({
            success: [{ msg: 'Activité créée avec succès' }],
            activity: responseActivity
        });

    } catch (error) {
        console.error('❌ ERREUR CREATE ACTIVITY:', error);
        
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }

        res.status(500).json({
            errors: [{ msg: 'Erreur serveur lors de la création de l\'activité' }]
        });
    }
};

// ✅ UPDATE ACTIVITY - VERSION AMÉLIORÉE (sans URLs dans la réponse)
const updateActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        console.log('🔄 UPDATE ACTIVITY - ID:', id);
        console.log('📤 UPDATE ACTIVITY - Données reçues:', updateData);
        console.log('📁 UPDATE ACTIVITY - Fichiers reçus:', req.files);

        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activityToUpdate.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS AVEC NOUVEAU SYSTÈME
        if (req.files && req.files.length > 0) {
            const newUploads = await handleFileUpload(req.files, id);
            updateData.uploads = [...(activityToUpdate.uploads || []), ...newUploads];
            uploadedFiles = req.files;
            console.log('✅ Fichiers ajoutés à l\'activité:', newUploads.length);
        }

        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            if (identified_users_ids && identified_users_ids.length > 0) {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                identifiedUsersData = users.map(user => ({
                    user: user._id,
                    name: user.name,
                    email: user.email_address,
                    current: user.current_career_plan,
                    profile_picture: user.profile_picture || null,
                    current_career_plan: user.current_career_plan,
                    grade: user.grade
                }));
            }
            updateData.identified_users = identifiedUsersData;
        }

        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            });

        console.log('✅ ACTIVITÉ MISE À JOUR:', updatedActivity._id);

        // ✅ RÉPONSE SANS URL
        const responseActivity = {
            ...updatedActivity.toObject(),
            uploads: updatedActivity.uploads.map(file => ({
                ...file.toObject(),
                // ✅ PAS d'URL ici
            }))
        };

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: responseActivity
        });

    } catch (error) {
        console.error("❌ Update activity error:", error);
        
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        res.status(400).json({ 
            errors: [{ msg: "Echec impossible de mettre à jour cette activité" }]
        });
    }
};

// ✅ GET ALL ACTIVITIES - VERSION AMÉLIORÉE
const getAllActivities = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('📥 GET ALL ACTIVITIES - User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        if (!isAdminUser) {
            query.$or = [
                { visibility: 'عام' },
                { visibility: 'خاص', user: currentUserId },
                { visibility: 'مستخدمين محددين', "identified_users.user": currentUserId },
                { user: currentUserId }
            ];
            console.log('🔍 GET ALL ACTIVITIES - Mode utilisateur normal');
        } else {
            console.log('👑 GET ALL ACTIVITIES - Mode admin: accès à TOUTES les activités');
        }

        console.log('🔍 GET ALL ACTIVITIES - Query:', JSON.stringify(query));

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithLikeStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes.some(like => {
                if (!like) return false;
                return like._id?.toString() === currentUserIdStr || like.toString() === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}: ${activityObj.activity_subject}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithLikeStatus,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get all activities error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la récupération des activités" }]
        });
    }
};

// ✅ GET FILTERED ACTIVITIES - FONCTION AMÉLIORÉE
const getFilteredActivities = async (req, res) => {
    try {
        const {
            viewMode = 'all',
            activityType,
            startDate,
            endDate,
            startTime,
            endTime,
            search,
            page = 1,
            limit = 20
        } = req.query;

        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('🎯 GET FILTERED ACTIVITIES - ViewMode:', viewMode, 'User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        // Gestion des viewModes
        if (viewMode === 'identified' && currentUserId) {
            query["identified_users.user"] = currentUserId;
            console.log('🎯 MODE IDENTIFIÉ - Filtrage par utilisateur identifié');
        }
        else if (viewMode === 'my' && currentUserId) {
            query.user = currentUserId;
            console.log('👤 MODE MES ACTIVITÉS - Filtrage par créateur');
        }
        else if (viewMode === 'public') {
            query.visibility = 'عام';
            console.log('🌍 MODE PUBLIC - Filtrage par visibilité publique');
        }
        else {
            // Mode 'all' - voir toutes les activités selon les permissions
            if (!isAdminUser) {
                query.$or = [
                    { visibility: 'عام' }, // Public
                    { user: currentUserId }, // Mes activités
                    { "identified_users.user": currentUserId } // Activités où je suis identifié
                ];
                console.log('📁 MODE TOUT - Filtrage par permissions utilisateur normal');
            } else {
                console.log('👑 MODE ADMIN - Accès à TOUTES les activités SANS restriction');
                // Pas de restriction pour l'admin - il voit tout
            }
        }

        // Autres filtres
        if (activityType) {
            query.general_activity = activityType;
            console.log('🔧 Filtre type activité:', activityType);
        }

        // Filtrage par date
        if (startDate || endDate) {
            query.start_date = {};
            if (startDate) {
                query.start_date.$gte = new Date(startDate);
                console.log('📅 Filtre date début:', startDate);
            }
            if (endDate) {
                query.start_date.$lte = new Date(endDate);
                console.log('📅 Filtre date fin:', endDate);
            }
        }

        // Recherche texte
        if (search) {
            const searchConditions = [
                { activity_subject: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { general_activity: { $regex: search, $options: 'i' } },
                { activity_type: { $regex: search, $options: 'i' } }
            ];

            // Combinaison des conditions
            if (query.$or || query.$and) {
                query = {
                    $and: [
                        query,
                        { $or: searchConditions }
                    ]
                };
            } else {
                query.$or = searchConditions;
            }
            console.log('🔍 Recherche texte:', search);
        }

        console.log('🔍 QUERY FINAL:', JSON.stringify(query, null, 2));

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await Activity.countDocuments(query);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activities.length,
            total: total,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum
            },
            filters: { viewMode, activityType, startDate, endDate, startTime, endTime, search },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error('❌ ERREUR getFilteredActivities:', error);
        res.status(500).json({ 
            errors: [{ msg: 'Erreur serveur lors du filtrage des activités' }] 
        });
    }
};

// ✅ GET ACTIVITY BY ID - VERSION AMÉLIORÉE
const getActivityById = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à cette activité" }] });
        }

        try {
            await ActivityViewService.markActivityAsViewed(activity._id, currentUserId);
            console.log(`👁️ Activité ${activity._id} marquée comme vue par ${currentUserId}`);
        } catch (viewError) {
            console.error('⚠️ Erreur marquage activité vue:', viewError);
        }

        const activityObj = activity.toObject();
        
        activityObj.userHasLiked = activity.likes.some(like => 
            like._id?.toString() === currentUserId || like.toString() === currentUserId
        );
        
        activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === currentUserId
        );

        res.status(200).json({
            success: true,
            activity: activityObj,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get activity by ID error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY - VERSION AMÉLIORÉE
const deleteActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette activité" }] });
        }

        if (activity.uploads && activity.uploads.length > 0) {
            console.log(`🗑️ Suppression des fichiers de l'activité ${activityId}`);
            
            for (const file of activity.uploads) {
                try {
                    const filePath = file.absolutePath || path.join(__dirname, '../uploads/activities', file.filename);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log(`✅ Fichier supprimé: ${file.filename}`);
                    }
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${file.filename}:`, fileError);
                }
            }
        }

        await Activity.findByIdAndDelete(activityId);

        res.status(200).json({
            success: [{ msg: "Activité supprimée avec succès" }]
        });

    } catch (error) {
        console.error("❌ Delete activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY FILE - VERSION AMÉLIORÉE
const deleteActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const fileToDelete = activity.uploads.id(fileId);
        if (!fileToDelete) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        let fileDeleted = false;
        const possiblePaths = [
            fileToDelete.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/images', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/videos', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/presentations', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/other', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities', fileToDelete.filename)
        ];

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    console.log(`✅ Fichier physique supprimé: ${filePath}`);
                    fileDeleted = true;
                    break;
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${filePath}:`, fileError);
                }
            }
        }

        if (!fileDeleted) {
            console.warn('⚠️ Aucun fichier physique trouvé pour suppression:', fileToDelete.filename);
        }

        fileToDelete.remove();
        await activity.save();

        res.status(200).json({
            success: [{ msg: "Fichier supprimé avec succès" }],
            activity: activity
        });

    } catch (error) {
        console.error("❌ Delete activity file error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du fichier" }] });
    }
};

// ✅ GET ACTIVITY FILE INFO - VERSION AMÉLIORÉE
const getActivityFileInfo = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const file = activity.uploads.id(fileId);
        if (!file) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à ce fichier" }] });
        }

        const possiblePaths = [
            file.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', file.filename),
            path.join(__dirname, '../uploads/activities/images', file.filename),
            path.join(__dirname, '../uploads/activities/videos', file.filename),
            path.join(__dirname, '../uploads/activities/presentations', file.filename),
            path.join(__dirname, '../uploads/activities/other', file.filename),
            path.join(__dirname, '../uploads/activities', file.filename)
        ];

        let fileExists = false;
        let physicalPath = null;
        let fileStats = null;

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                fileExists = true;
                physicalPath = filePath;
                fileStats = fs.statSync(filePath);
                break;
            }
        }

        const fileInfo = {
            ...file.toObject(),
            fileExists,
            accessibleUrl: `/api/activity/files/direct/${file.filename}`,
            viewUrl: `/api/activity/files/${activityId}/view/${fileId}`,
            downloadUrl: `/api/activity/files/${activityId}/download/${fileId}`,
            directUrl: `/api/activity/files/direct/${file.filename}`,
            physicalPath: fileExists ? physicalPath : null,
            fileSize: fileExists ? fileStats.size : null,
            lastModified: fileExists ? fileStats.mtime : null
        };

        res.status(200).json({
            success: true,
            file: fileInfo
        });

    } catch (error) {
        console.error("❌ Get activity file info error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des informations du fichier" }] });
    }
};

// ✅ FONCTION POUR TESTER L'ACCÈS AUX FICHIERS
const testActivityFiles = async (req, res) => {
    try {
        const baseDir = path.join(__dirname, '../uploads/activities');
        
        if (!fs.existsSync(baseDir)) {
            return res.status(404).json({
                success: false,
                error: 'Dossier activités non trouvé',
                path: baseDir
            });
        }

        const subfolders = ['documents', 'images', 'videos', 'presentations', 'other'];
        const structure = {};
        let totalFiles = 0;

        for (const folder of subfolders) {
            const folderPath = path.join(baseDir, folder);
            try {
                if (fs.existsSync(folderPath)) {
                    const files = fs.readdirSync(folderPath);
                    structure[folder] = {
                        path: folderPath,
                        fileCount: files.length,
                        files: files.slice(0, 5).map(filename => {
                            const filePath = path.join(folderPath, filename);
                            try {
                                const stats = fs.statSync(filePath);
                                return {
                                    filename,
                                    size: stats.size,
                                    modified: stats.mtime,
                                    accessible: true
                                };
                            } catch (error) {
                                return {
                                    filename,
                                    error: error.message,
                                    accessible: false
                                };
                            }
                        })
                    };
                    totalFiles += files.length;
                } else {
                    structure[folder] = {
                        path: folderPath,
                        fileCount: 0,
                        error: 'Dossier non existant'
                    };
                }
            } catch (error) {
                structure[folder] = {
                    path: folderPath,
                    error: error.message
                };
            }
        }

        res.json({
            success: true,
            message: 'Structure des fichiers activités analysée',
            baseDirectory: baseDir,
            totalFiles,
            structure
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Erreur accès dossier activités',
            details: error.message
        });
    }
};

// ✅ LES AUTRES FONCTIONS EXISTANTES (conservées pour compatibilité)
const likeActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const userHasLiked = activity.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            activity.likes = activity.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
            activity.engagement_metrics.likes_count = Math.max(0, activity.engagement_metrics.likes_count - 1);
        } else {
            activity.likes.push(req.user.id);
            activity.engagement_metrics.likes_count += 1;

            try {
                const likerUser = await User.findById(req.user.id);
                await NotificationActivityService.notifyActivityLike(activity, likerUser, activity.user);
                console.log('❤️ Notification like envoyée');
            } catch (notificationError) {
                console.error('⚠️ Erreur notification like:', notificationError);
            }
        }

        await activity.save();
        await activity.populate('likes', 'name profile_picture current_career_plan grade _id');

        const finalUserHasLiked = activity.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Activité likée" }],
            activity: {
                _id: activity._id,
                likes: activity.likes,
                engagement_metrics: activity.engagement_metrics,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like" }] });
    }
};

const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de commenter cette activité" }] });
        }

        activity.comments.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const commenter = await User.findById(req.user.id);
            await NotificationActivityService.notifyNewComment(activity, commenter, activity.user, content);
            console.log('💬 Notification commentaire envoyée');
        } catch (notificationError) {
            console.error('⚠️ Erreur notification commentaire:', notificationError);
        }

        await activity.populate('comments.user', 'name profile_picture current_career_plan grade');
        const newComment = activity.comments[activity.comments.length - 1];

        res.status(201).json({
            success: [{ msg: "Commentaire ajouté avec succès" }],
            comment: newComment
        });
    } catch (error) {
        console.error("❌ Add comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout du commentaire" }] });
    }
};

const getUserActivities = async (req, res) => {
    try {
        const { userId } = req.params;
        const isAdminUser = req.user.role === 'admin';

        let visibilityQuery = {
            user: userId,
            is_published: true
        };

        if (!isAdminUser) {
            visibilityQuery.$or = [
                { visibility: 'عام' },
                { user: req.user.id },
                { "identified_users.user": req.user.id }
            ];
        }

        const activities = await Activity.find(visibilityQuery)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get user activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités utilisateur" }] });
    }
};

const getUsersForMention = async (req, res) => {
    try {
        const users = await User.find(
            { _id: { $ne: req.user.id } },
            'name profile_picture current_career_plan email_address grade'
        )
            .sort({ name: 1 })
            .limit(50);

        const formattedUsers = users.map(user => ({
            _id: user._id,
            name: user.name,
            email: user.email_address,
            current: user.current_career_plan,
            profile_picture: user.profile_picture,
            current_career_plan: user.current_career_plan,
            grade: user.grade
        }));

        res.status(200).json({
            success: true,
            users: formattedUsers,
            count: users.length
        });

    } catch (error) {
        console.error("❌ Get users for mention error:", error);
        res.status(500).json({
            success: false,
            errors: [{ msg: "Erreur lors de la récupération des utilisateurs" }]
        });
    }
};

const replyToComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;
        const { content } = req.body;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const parentComment = activity.comments.id(commentId);
        if (!parentComment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de répondre à ce commentaire" }] });
        }

        parentComment.replies.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const replier = await User.findById(req.user.id);
            const commentOwner = await User.findById(parentComment.user);
            
            if (commentOwner) {
                await NotificationActivityService.notifyCommentReply(
                    activity, 
                    replier, 
                    commentOwner, 
                    content, 
                    parentComment.content
                );
            }
        } catch (notificationError) {
            console.error('⚠️ Erreur notification réponse:', notificationError);
        }

        await activity.populate('comments.replies.user', 'name profile_picture current_career_plan grade');
        const updatedComment = activity.comments.id(commentId);
        const newReply = updatedComment.replies[updatedComment.replies.length - 1];

        res.status(201).json({
            success: [{ msg: "Réponse ajoutée avec succès" }],
            reply: newReply
        });
    } catch (error) {
        console.error("❌ Reply to comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de la réponse" }] });
    }
};

const likeComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        if (!comment.likes) {
            comment.likes = [];
        }

        const userHasLiked = comment.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            comment.likes = comment.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
        } else {
            comment.likes.push(req.user.id);
        }

        await activity.save();
        await activity.populate('comments.likes', 'name profile_picture current_career_plan grade _id');
        const updatedComment = activity.comments.id(commentId);

        const finalUserHasLiked = updatedComment.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Commentaire liké" }],
            comment: {
                _id: updatedComment._id,
                likes: updatedComment.likes,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like du commentaire" }] });
    }
};

const likeReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        if (!reply.likes) {
            reply.likes = [];
        }

        const userIndex = reply.likes.findIndex(
            userId => userId.toString() === req.user.id.toString()
        );

        if (userIndex > -1) {
            reply.likes.splice(userIndex, 1);
        } else {
            reply.likes.push(req.user.id);
        }

        await activity.save();

        await activity.populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');
        const updatedReply = comment.replies.id(replyId);

        res.status(200).json({
            success: [{ msg: "Like sur réponse mis à jour" }],
            reply: {
                _id: updatedReply._id,
                likes: updatedReply.likes
            }
        });
    } catch (error) {
        console.error("❌ Like reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like de la réponse" }] });
    }
};

const deleteComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const isOwner = comment.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer ce commentaire" }] });
        }

        comment.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Commentaire supprimé avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du commentaire" }] });
    }
};

const deleteReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        const isOwner = reply.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();
        const isCommentOwner = comment.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner && !isCommentOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette réponse" }] });
        }

        reply.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Réponse supprimée avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de la réponse" }] });
    }
};

const getIdentifiedActivities = async (req, res) => {
    try {
        const query = {
            "identified_users.user": req.user.id,
            is_published: true
        };

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length
        });
    } catch (error) {
        console.error("❌ Get identified activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités identifiées" }] });
    }
};

const searchActivities = async (req, res) => {
    try {
        const { 
            search,
            general_activity,
            activity_type,
            startDate, 
            endDate, 
            startTime,
            endTime,
            viewMode = 'all',
            page = 1,
            limit = 20
        } = req.query;

        console.log('🔍 SEARCH ACTIVITIES - Paramètres reçus:', {
            search,
            general_activity,
            activity_type,  
            startDate,
            endDate,
            startTime,
            endTime,
            viewMode,
            page,
            limit
        });

        let query = { is_published: true };
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        const currentPage = parseInt(page);
        const itemsPerPage = parseInt(limit);
        const skip = (currentPage - 1) * itemsPerPage;

        let baseQuery = { is_published: true };

        if (viewMode === 'identified' && currentUserId) {
            baseQuery["identified_users.user"] = currentUserId;
        }
        else if (viewMode === 'my' && currentUserId) {
            baseQuery.user = currentUserId;
        }
        else if (viewMode === 'public') {
            baseQuery.visibility = 'عام';
        }
        else {
            if (!isAdminUser) {
                baseQuery.$or = [
                    { visibility: 'عام' },
                    { user: currentUserId },
                    { "identified_users.user": currentUserId }
                ];
            }
        }

        if (general_activity) {
            baseQuery.general_activity = general_activity;
        }

        if (activity_type) {
            baseQuery.activity_type = activity_type;
        }

        if (startDate || endDate) {
            baseQuery.start_date = {};
            if (startDate) baseQuery.start_date.$gte = new Date(startDate);
            if (endDate) baseQuery.start_date.$lte = new Date(endDate);
        }

        let searchConditions = [];
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            searchConditions = [
                { activity_subject: searchRegex },
                { description: searchRegex },
                { general_activity: searchRegex },
                { activity_type: searchRegex },
                { notes: searchRegex }
            ];
        }

        if (searchConditions.length > 0) {
            query = {
                $and: [
                    baseQuery,
                    { $or: searchConditions }
                ]
            };
        } else {
            query = baseQuery;
        }

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade email_address')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(itemsPerPage);

        const totalActivities = await Activity.countDocuments(query);
        const totalPages = Math.ceil(totalActivities / itemsPerPage);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activitiesWithStatus.length,
            total: totalActivities,
            pagination: {
                current: currentPage,
                pages: totalPages,
                limit: itemsPerPage,
                total: totalActivities
            },
            search: {
                query: search,
                general_activity,
                activity_type,
                startDate,
                endDate,
                startTime,
                endTime,
                viewMode
            },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error("❌ ERREUR searchActivities:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la recherche des activités" }] 
        });
    }
};

const addIdentifiedUser = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { userId } = req.body;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const userToAdd = await User.findById(userId);
        if (!userToAdd) {
            return res.status(404).json({ errors: [{ msg: 'Utilisateur non trouvé' }] });
        }

        const alreadyIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user.toString() === userId
        );

        if (!alreadyIdentified) {
            activity.identified_users.push({
                user: userToAdd._id,
                name: userToAdd.name,
                email: userToAdd.email_address,
                current: userToAdd.current_career_plan,
                profile_picture: userToAdd.profile_picture || null,
                current_career_plan: userToAdd.current_career_plan,
                grade: userToAdd.grade
            });
            await activity.save();
        }

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié ajouté avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Add identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de l'utilisateur identifié" }] });
    }
};

const removeIdentifiedUser = async (req, res) => {
    try {
        const { activityId, userId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        activity.identified_users = activity.identified_users.filter(identifiedUser =>
            identifiedUser.user.toString() !== userId
        );

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié retiré avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Remove identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du retrait de l'utilisateur identifié" }] });
    }
};

const getAdminStats = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ errors: [{ msg: "Accès réservé aux administrateurs" }] });
        }

        const { startDate, endDate, userId, timeRange = 'all' } = req.query;

        let matchStage = { is_published: true };

        const now = new Date();
        let dateFilter = {};

        switch (timeRange) {
            case 'week':
                dateFilter.$gte = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateFilter.$gte = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            case 'year':
                dateFilter.$gte = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            default:
                break;
        }

        if (Object.keys(dateFilter).length > 0) {
            matchStage.createdAt = dateFilter;
        }

        if (startDate || endDate) {
            matchStage.start_date = {};
            if (startDate) matchStage.start_date.$gte = new Date(startDate);
            if (endDate) matchStage.start_date.$lte = new Date(endDate);
        }

        if (userId) {
            matchStage.user = userId;
        }

        const stats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalActivities: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    totalActivities: 1,
                    totalUsers: { $size: "$totalUsers" },
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const activitiesByType = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$general_activity",
                    count: { $sum: 1 },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    type: "$_id",
                    count: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const userStats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$user",
                    activityCount: { $sum: 1 },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            { $sort: { activityCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    user: { $arrayElemAt: ["$userInfo", 0] },
                    activityCount: 1,
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const result = {
            generalStats: stats[0] || {
                totalActivities: 0,
                totalUsers: 0,
                totalLikes: 0,
                totalComments: 0,
                totalDuration: 0
            },
            activitiesByType: activitiesByType,
            topUsers: userStats,
            timeRange: timeRange
        };

        res.status(200).json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error("❌ Get admin stats error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des statistiques" }] });
    }
};

const markAllActivitiesAsViewed = async (req, res) => {
    try {
        const userId = req.user.id;
        
        const updatedCount = await ActivityViewService.markAllActivitiesAsViewed(userId);

        res.status(200).json({
            success: true,
            message: `${updatedCount} activités marquées comme consultées`,
            updatedCount
        });

    } catch (error) {
        console.error("❌ Mark all activities as viewed error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du marquage des activités" }] });
    }
};

const getActivityFile = async (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(__dirname, '../uploads/activities', filename);
        
        console.log('📁 ACTIVITÉ - Tentative accès fichier:', filename);
        console.log('📍 ACTIVITÉ - Chemin complet:', filePath);

        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ - Fichier non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                error: 'Fichier non trouvé'
            });
        }

        const stats = fs.statSync(filePath);
        console.log('✅ ACTIVITÉ - Fichier trouvé - Taille:', stats.size, 'bytes');

        const mimeType = getMimeType(filename);
        
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 
            req.query.download === 'true' 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ - Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur lors de la lecture du fichier'
            });
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ - Erreur serveur fichier:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
};

// ✅ EXPORTS COMPLETS AVEC getActivityFileBlob
module.exports = {
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    deleteActivityFile,
    getActivityFileInfo,
    getActivityFile,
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
    
    // ✅ FONCTIONS AMÉLIORÉES POUR LES FICHIERS
    getActivityFileDirect,   
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles,
    cleanupUploadedFiles,
    generateBlobUrl,
    handleFileUpload,
    getFileType,
    getMimeType,
    
    // ✅ NOUVELLE FONCTION BLOB POUR ACTIVITÉS
    getActivityFileBlob
}; */

/***********************Derniere version OK********************************** */


// controllers/activity.controller.js - VERSION COMPLÈTE CORRIGÉE
/*
const Activity = require("../models/Activity");
const User = require("../models/User");
const NotificationActivityService = require("../services/notificationActivityService");
const ActivityViewService = require("../services/activityViewService");
const path = require('path');
const fs = require('fs');

// ✅ Vérification que les modèles sont bien chargés
console.log('🟢 Loading Enhanced Activity Controller...');
console.log('📦 Activity Model:', typeof Activity);
console.log('📦 User Model:', typeof User);

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES DE FICHIERS
const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    if (mimeType.includes('text/')) return 'document';
    return 'autre';
};

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES MIME
function getMimeType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.txt': 'text/plain',
        '.zip': 'application/zip',
        '.rar': 'application/x-rar-compressed',
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.mpg': 'video/mpeg',
        '.mpeg': 'video/mpeg'
    };
    return mimeTypes[ext] || 'application/octet-stream';
}


// ✅ FONCTION AMÉLIORÉE POUR CRÉER DES BLOB URLs (comme Library)
const getActivityFileBlob = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('🔗 ACTIVITÉ BLOB - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ BLOB - Fichier non trouvé:', filename);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ BLOB - Fichier trouvé:', {
            filename,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS POUR BLOB
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Type, Content-Length, Content-Disposition');

        // ✅ STREAMER LE FICHIER (meilleur pour la mémoire)
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ BLOB - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ BLOB - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur lors de la récupération du fichier' }]
            });
        }
    }
};

// ✅ FONCTION AMÉLIORÉE POUR GÉRER LES UPLOADS (comme library - sans URLs)
const handleFileUpload = async (files, activityId) => {
    const uploads = [];
    
    if (files && files.length > 0) {
        for (const file of files) {
            // ✅ DÉTERMINER LE TYPE DE FICHIER
            let folder = 'other';
            if (file.mimetype.startsWith('image/')) folder = 'images';
            else if (file.mimetype.startsWith('video/')) folder = 'videos';
            else if (file.mimetype.includes('pdf') || file.mimetype.includes('document') || file.mimetype.includes('text')) folder = 'documents';
            else if (file.mimetype.includes('presentation') || file.mimetype.includes('powerpoint')) folder = 'presentations';
            
            // ✅ CRÉER LE CHEMIN RELATIF
            const relativePath = `uploads/activities/${folder}/${file.filename}`;
            const absolutePath = path.join(__dirname, '..', relativePath);
            
            // ✅ COMME LIBRARY - Stocker seulement les données essentielles
            const fileData = {
                filename: file.filename,
                originalName: file.originalname,
                filePath: relativePath,
                absolutePath: absolutePath,
                // ✅ SUPPRIMER file_url - le frontend générera l'URL blob
                file_type: getFileType(file.mimetype),
                file_size: file.size,
                mimeType: file.mimetype,
                upload_date: new Date(),
                folder: folder
            };
            uploads.push(fileData);
            
            console.log('✅ Fichier activité traité:', {
                filename: fileData.filename,
                originalName: fileData.originalName,
                type: fileData.file_type,
                size: fileData.file_size,
                path: fileData.filePath
                // ✅ PLUS de URL ici
            });
        }
    }
    
    return uploads;
};

// ✅ FONCTION POUR GÉNÉRER L'URL BLOB (pour usage futur si nécessaire)
const generateBlobUrl = async (filename) => {
    try {
        // Chercher le fichier dans tous les sous-dossiers possibles
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];
        
        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ Fichier non trouvé pour blob:', filename);
            return null;
        }

        // En environnement Node, on retourne le chemin d'accès direct
        // Le frontend utilisera les endpoints d'API pour récupérer les fichiers
        const directUrl = `/api/activity/files/direct/${filename}`;
        
        console.log('✅ URL directe générée:', directUrl);
        return directUrl;
        
    } catch (error) {
        console.error('❌ Erreur génération URL:', error);
        return null;
    }
};

// ✅ FONCTION UTILITAIRE POUR NETTOYER LES FICHIERS UPLOADÉS
const cleanupUploadedFiles = async (files) => {
    if (!files || files.length === 0) return;
    
    console.log('🧹 Nettoyage des fichiers uploadés...');
    
    for (const file of files) {
        try {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
                console.log(`✅ Fichier nettoyé: ${file.filename}`);
            }
        } catch (cleanupError) {
            console.error(`❌ Erreur nettoyage fichier ${file.filename}:`, cleanupError);
        }
    }
};

// ✅ FONCTION DIRECTE AMÉLIORÉE (comme library)
const getActivityFileDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('📁 ACTIVITÉ DIRECT - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ DIRECT - Fichier non trouvé:', filename);
            console.log('📍 Chemins vérifiés:', possiblePaths);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ DIRECT - Fichier trouvé:', {
            filename,
            path: filePath,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        
        // Déterminer si c'est un téléchargement ou une consultation
        const isDownload = req.query.download === 'true';
        res.setHeader('Content-Disposition', 
            isDownload 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );
        
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache 24h

        // Stream le fichier
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DIRECT - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DIRECT - Erreur serveur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur serveur' }]
            });
        }
    }
};

// ✅ FONCTION POUR CONSULTATION AMÉLIORÉE
const viewActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('👁️ ACTIVITÉ VIEW - Activity:', activityId, 'File:', fileId, 'User:', req.user?._id);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ VIEW - Recherche alternative du fichier...');
            
            // ✅ TENTATIVE DE RÉCUPÉRATION DANS LES SOUS-DOSSIERS
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ VIEW - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ VIEW - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);
        const mimeType = file.mimeType || getMimeType(file.filename);

        console.log('✅ ACTIVITÉ VIEW - Fichier accessible:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            mimeType,
            path: filePath
        });

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ VIEW - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors de la consultation" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ VIEW - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors de la consultation" }]
            });
        }
    }
};

// ✅ FONCTION POUR TÉLÉCHARGEMENT AMÉLIORÉE
const downloadActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('⬇️ ACTIVITÉ DOWNLOAD - Activity:', activityId, 'File:', fileId);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canDownload = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canDownload) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ DOWNLOAD - Recherche alternative du fichier...');
            
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ DOWNLOAD - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ DOWNLOAD - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);

        console.log('✅ ACTIVITÉ DOWNLOAD - Fichier prêt:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            path: filePath
        });

        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);
        res.setHeader('X-File-Type', file.mimeType || getMimeType(file.filename));

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DOWNLOAD - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors du téléchargement" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DOWNLOAD - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors du téléchargement" }]
            });
        }
    }
};

// ✅ CREATE ACTIVITY - VERSION CORRIGÉE (seulement cette fonction)
const createActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Données reçues:', req.body);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Fichiers reçus:', req.files);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Utilisateur:', req.user.id);

        const {
            general_activity,
            activity_type,
            start_date,
            start_time,
            end_date,
            end_time,
            activity_subject,
            description,
            notes,
            visibility,
            identified_users_ids
        } = req.body;

        // Validation des champs requis
        if (!general_activity || !activity_type || !activity_subject || !start_date || !end_date) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(400).json({
                errors: [{ msg: 'Tous les champs obligatoires doivent être remplis' }]
            });
        }

        // ✅ CORRECTION CRITIQUE : Gestion de identified_users_ids
        let identifiedUsersData = [];
        
        if (identified_users_ids) {
            console.log('🔍 identified_users_ids reçu:', identified_users_ids, 'Type:', typeof identified_users_ids);
            
            try {
                // Si c'est une chaîne "[]", traiter comme tableau vide
                if (identified_users_ids === '[]' || identified_users_ids === '' || identified_users_ids === 'EMPTY_ARRAY') {
                    identifiedUsersData = [];
                    console.log('✅ Tableau vide détecté - Aucun utilisateur identifié');
                } 
                // Si c'est une chaîne JSON valide
                else if (typeof identified_users_ids === 'string' && identified_users_ids.startsWith('[')) {
                    try {
                        const parsedIds = JSON.parse(identified_users_ids);
                        if (Array.isArray(parsedIds) && parsedIds.length > 0) {
                            const users = await User.find({ 
                                _id: { $in: parsedIds } 
                            }).select('name email_address current_career_plan profile_picture grade');
                            
                            identifiedUsersData = users.map(user => ({
                                user: user._id,
                                name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                                email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                                current: user.current_career_plan || 'Poste non spécifié',
                                profile_picture: user.profile_picture || null,
                                current_career_plan: user.current_career_plan || '',
                                grade: user.grade || ''
                            }));
                            console.log('✅ Utilisateurs identifiés trouvés:', identifiedUsersData.length);
                        }
                    } catch (parseError) {
                        console.error('❌ Erreur parsing JSON:', parseError);
                        identifiedUsersData = [];
                    }
                }
                // Si c'est un tableau d'IDs directement
                else if (Array.isArray(identified_users_ids) && identified_users_ids.length > 0) {
                    const users = await User.find({ 
                        _id: { $in: identified_users_ids } 
                    }).select('name email_address current_career_plan profile_picture grade');
                    
                    identifiedUsersData = users.map(user => ({
                        user: user._id,
                        name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                        email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                        current: user.current_career_plan || 'Poste non spécifié',
                        profile_picture: user.profile_picture || null,
                        current_career_plan: user.current_career_plan || '',
                        grade: user.grade || ''
                    }));
                    console.log('✅ Utilisateurs identifiés trouvés (tableau direct):', identifiedUsersData.length);
                }
                // Si c'est un seul ID
                else if (typeof identified_users_ids === 'string' && identified_users_ids.length === 24) {
                    try {
                        const user = await User.findById(identified_users_ids)
                            .select('name email_address current_career_plan profile_picture grade');
                        
                        if (user) {
                            identifiedUsersData = [{
                                user: user._id,
                                name: user.name,
                                email: user.email_address,
                                current: user.current_career_plan,
                                profile_picture: user.profile_picture || null,
                                current_career_plan: user.current_career_plan,
                                grade: user.grade
                            }];
                            console.log('✅ Utilisateur identifié unique trouvé');
                        }
                    } catch (userError) {
                        console.error('❌ Erreur recherche utilisateur unique:', userError);
                    }
                }
            } catch (userError) {
                console.error('❌ ERREUR RECHERCHE UTILISATEURS:', userError);
                // Continuer sans les utilisateurs plutôt que d'échouer
                identifiedUsersData = [];
            }
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS
        const uploads = await handleFileUpload(req.files, null);
        uploadedFiles = req.files || [];

        const activityData = {
            general_activity,
            activity_type,
            start_date,
            start_time: start_time || '00:00',
            end_date,
            end_time: end_time || '23:59',
            activity_subject: activity_subject || 'Sans titre',
            description: description || '',
            notes: notes || '',
            visibility: visibility || 'خاص',
            identified_users: identifiedUsersData,
            uploads: uploads,
            user: req.user.id,
            created_by: req.user.id,
            is_published: true
        };

        console.log('📦 DONNÉES ACTIVITÉ PRÊTES:', {
            ...activityData,
            identified_users_count: identifiedUsersData.length,
            uploads_count: uploads.length
        });

        const newActivity = new Activity(activityData);
        const savedActivity = await newActivity.save();
        console.log('✅ ACTIVITÉ SAUVEGARDÉE:', savedActivity._id);

        // ✅ NOTIFICATIONS
        try {
            const creator = await User.findById(req.user.id);
            
            if (savedActivity.visibility === 'عام') {
                await NotificationActivityService.notifyPublicActivity(savedActivity, creator);
                console.log('📢 Notifications publiques envoyées');
            } 
            else if (savedActivity.visibility === 'مستخدمين محددين' && identifiedUsersData.length > 0) {
                await NotificationActivityService.notifyIdentifiedUsers(savedActivity, creator, identifiedUsersData);
                console.log('🎯 Notifications utilisateurs identifiés envoyées');
            }
            
        } catch (notificationError) {
            console.error('⚠️ Erreur envoi notifications:', notificationError);
        }

        await savedActivity.populate('user', 'name profile_picture current_career_plan grade');
        await savedActivity.populate('identified_users.user', 'name profile_picture current_career_plan grade');

        res.status(201).json({
            success: [{ msg: 'Activité créée avec succès' }],
            activity: savedActivity
        });

    } catch (error) {
        console.error('❌ ERREUR CREATE ACTIVITY:', error);
        
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }

        res.status(500).json({
            errors: [{ msg: 'Erreur serveur lors de la création de l\'activité' }]
        });
    }
};

// ✅ UPDATE ACTIVITY - VERSION AMÉLIORÉE (sans URLs dans la réponse)
/*const updateActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        console.log('🔄 UPDATE ACTIVITY - ID:', id);
        console.log('📤 UPDATE ACTIVITY - Données reçues:', updateData);
        console.log('📁 UPDATE ACTIVITY - Fichiers reçus:', req.files);

        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activityToUpdate.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS AVEC NOUVEAU SYSTÈME
        if (req.files && req.files.length > 0) {
            const newUploads = await handleFileUpload(req.files, id);
            updateData.uploads = [...(activityToUpdate.uploads || []), ...newUploads];
            uploadedFiles = req.files;
            console.log('✅ Fichiers ajoutés à l\'activité:', newUploads.length);
        }

        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            if (identified_users_ids && identified_users_ids.length > 0) {
                const users = await User.find({ 
                    _id: { $in: identified_users_ids } 
                }).select('name email_address current_career_plan profile_picture grade');
                
                identifiedUsersData = users.map(user => ({
                    user: user._id,
                    name: user.name,
                    email: user.email_address,
                    current: user.current_career_plan,
                    profile_picture: user.profile_picture || null,
                    current_career_plan: user.current_career_plan,
                    grade: user.grade
                }));
            }
            updateData.identified_users = identifiedUsersData;
        }

        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            });

        console.log('✅ ACTIVITÉ MISE À JOUR:', updatedActivity._id);

        // ✅ RÉPONSE SANS URL
        const responseActivity = {
            ...updatedActivity.toObject(),
            uploads: updatedActivity.uploads.map(file => ({
                ...file.toObject(),
                // ✅ PAS d'URL ici
            }))
        };

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: responseActivity
        });

    } catch (error) {
        console.error("❌ Update activity error:", error);
        
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        res.status(400).json({ 
            errors: [{ msg: "Echec impossible de mettre à jour cette activité" }]
        });
    }
};*/

// controllers/activity.controller.js - CORRECTION UPDATE

// ✅ UPDATE ACTIVITY - VERSION CORRIGÉE
/*const updateActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        console.log('🔄 UPDATE ACTIVITY - ID:', id);
        console.log('📤 UPDATE ACTIVITY - Données reçues:', updateData);
        console.log('📁 UPDATE ACTIVITY - Fichiers reçus:', req.files);
        console.log('👤 UPDATE ACTIVITY - Utilisateur:', req.user.id);

        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activityToUpdate.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // ✅ CORRECTION : Gestion de identified_users_ids
        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            
            if (identified_users_ids && identified_users_ids !== '[]' && identified_users_ids !== 'EMPTY_ARRAY') {
                console.log('🔍 identified_users_ids reçu:', identified_users_ids);
                
                let userIds = [];
                
                // Si c'est un tableau d'IDs
                if (Array.isArray(identified_users_ids)) {
                    userIds = identified_users_ids;
                }
                // Si c'est une chaîne JSON
                else if (typeof identified_users_ids === 'string' && identified_users_ids.startsWith('[')) {
                    try {
                        userIds = JSON.parse(identified_users_ids);
                    } catch (parseError) {
                        console.error('❌ Erreur parsing JSON:', parseError);
                        userIds = [identified_users_ids];
                    }
                }
                // Si c'est un seul ID
                else {
                    userIds = [identified_users_ids];
                }
                
                // Filtrer les IDs valides
                const validUserIds = userIds.filter(id => id && id !== '[]' && id !== 'EMPTY_ARRAY');
                
                if (validUserIds.length > 0) {
                    try {
                        const users = await User.find({ 
                            _id: { $in: validUserIds } 
                        }).select('name email_address current_career_plan profile_picture grade');
                        
                        identifiedUsersData = users.map(user => ({
                            user: user._id,
                            name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                            email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                            current: user.current_career_plan || 'Poste non spécifié',
                            profile_picture: user.profile_picture || null,
                            current_career_plan: user.current_career_plan || '',
                            grade: user.grade || ''
                        }));
                        console.log('✅ Utilisateurs identifiés trouvés:', identifiedUsersData.length);
                    } catch (userError) {
                        console.error('❌ Erreur recherche utilisateurs:', userError);
                        // Continuer sans les utilisateurs plutôt que d'échouer
                    }
                }
            }
            
            updateData.identified_users = identifiedUsersData;
            console.log('👥 Utilisateurs identifiés mis à jour:', identifiedUsersData.length);
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS
        if (req.files && req.files.length > 0) {
            const newUploads = await handleFileUpload(req.files, id);
            // Conserver les anciens fichiers + ajouter les nouveaux
            const existingUploads = activityToUpdate.uploads || [];
            updateData.uploads = [...existingUploads, ...newUploads];
            uploadedFiles = req.files;
            console.log('✅ Fichiers ajoutés à l\'activité:', newUploads.length);
        }

        console.log('📦 Données finales pour mise à jour:', {
            ...updateData,
            identified_users_count: updateData.identified_users?.length || 0,
            uploads_count: updateData.uploads?.length || 0
        });

        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        )
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            });

        console.log('✅ ACTIVITÉ MISE À JOUR:', updatedActivity._id);

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: updatedActivity
        });

    } catch (error) {
        console.error("❌ Update activity error:", error);
        
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }
        
        res.status(400).json({ 
            errors: [{ msg: "Echec impossible de mettre à jour cette activité: " + error.message }]
        });
    }
};


// ✅ GET ALL ACTIVITIES - VERSION AMÉLIORÉE
const getAllActivities = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('📥 GET ALL ACTIVITIES - User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        if (!isAdminUser) {
            query.$or = [
                { visibility: 'عام' },
                { visibility: 'خاص', user: currentUserId },
                { visibility: 'مستخدمين محددين', "identified_users.user": currentUserId },
                { user: currentUserId }
            ];
            console.log('🔍 GET ALL ACTIVITIES - Mode utilisateur normal');
        } else {
            console.log('👑 GET ALL ACTIVITIES - Mode admin: accès à TOUTES les activités');
        }

        console.log('🔍 GET ALL ACTIVITIES - Query:', JSON.stringify(query));

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithLikeStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes.some(like => {
                if (!like) return false;
                return like._id?.toString() === currentUserIdStr || like.toString() === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}: ${activityObj.activity_subject}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithLikeStatus,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get all activities error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la récupération des activités" }]
        });
    }
};

// ✅ GET FILTERED ACTIVITIES - FONCTION AMÉLIORÉE
const getFilteredActivities = async (req, res) => {
    try {
        const {
            viewMode = 'all',
            activityType,
            startDate,
            endDate,
            startTime,
            endTime,
            search,
            page = 1,
            limit = 20
        } = req.query;

        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('🎯 GET FILTERED ACTIVITIES - ViewMode:', viewMode, 'User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        // Gestion des viewModes
        if (viewMode === 'identified' && currentUserId) {
            query["identified_users.user"] = currentUserId;
            console.log('🎯 MODE IDENTIFIÉ - Filtrage par utilisateur identifié');
        }
        else if (viewMode === 'my' && currentUserId) {
            query.user = currentUserId;
            console.log('👤 MODE MES ACTIVITÉS - Filtrage par créateur');
        }
        else if (viewMode === 'public') {
            query.visibility = 'عام';
            console.log('🌍 MODE PUBLIC - Filtrage par visibilité publique');
        }
        else {
            // Mode 'all' - voir toutes les activités selon les permissions
            if (!isAdminUser) {
                query.$or = [
                    { visibility: 'عام' }, // Public
                    { user: currentUserId }, // Mes activités
                    { "identified_users.user": currentUserId } // Activités où je suis identifié
                ];
                console.log('📁 MODE TOUT - Filtrage par permissions utilisateur normal');
            } else {
                console.log('👑 MODE ADMIN - Accès à TOUTES les activités SANS restriction');
                // Pas de restriction pour l'admin - il voit tout
            }
        }

        // Autres filtres
        if (activityType) {
            query.general_activity = activityType;
            console.log('🔧 Filtre type activité:', activityType);
        }

        // Filtrage par date
        if (startDate || endDate) {
            query.start_date = {};
            if (startDate) {
                query.start_date.$gte = new Date(startDate);
                console.log('📅 Filtre date début:', startDate);
            }
            if (endDate) {
                query.start_date.$lte = new Date(endDate);
                console.log('📅 Filtre date fin:', endDate);
            }
        }

        // Recherche texte
        if (search) {
            const searchConditions = [
                { activity_subject: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { general_activity: { $regex: search, $options: 'i' } },
                { activity_type: { $regex: search, $options: 'i' } }
            ];

            // Combinaison des conditions
            if (query.$or || query.$and) {
                query = {
                    $and: [
                        query,
                        { $or: searchConditions }
                    ]
                };
            } else {
                query.$or = searchConditions;
            }
            console.log('🔍 Recherche texte:', search);
        }

        console.log('🔍 QUERY FINAL:', JSON.stringify(query, null, 2));

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await Activity.countDocuments(query);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activities.length,
            total: total,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum
            },
            filters: { viewMode, activityType, startDate, endDate, startTime, endTime, search },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error('❌ ERREUR getFilteredActivities:', error);
        res.status(500).json({ 
            errors: [{ msg: 'Erreur serveur lors du filtrage des activités' }] 
        });
    }
};

// ✅ GET ACTIVITY BY ID - VERSION AMÉLIORÉE
const getActivityById = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à cette activité" }] });
        }

        try {
            await ActivityViewService.markActivityAsViewed(activity._id, currentUserId);
            console.log(`👁️ Activité ${activity._id} marquée comme vue par ${currentUserId}`);
        } catch (viewError) {
            console.error('⚠️ Erreur marquage activité vue:', viewError);
        }

        const activityObj = activity.toObject();
        
        activityObj.userHasLiked = activity.likes.some(like => 
            like._id?.toString() === currentUserId || like.toString() === currentUserId
        );
        
        activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === currentUserId
        );

        res.status(200).json({
            success: true,
            activity: activityObj,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get activity by ID error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY - VERSION AMÉLIORÉE
const deleteActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette activité" }] });
        }

        if (activity.uploads && activity.uploads.length > 0) {
            console.log(`🗑️ Suppression des fichiers de l'activité ${activityId}`);
            
            for (const file of activity.uploads) {
                try {
                    const filePath = file.absolutePath || path.join(__dirname, '../uploads/activities', file.filename);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log(`✅ Fichier supprimé: ${file.filename}`);
                    }
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${file.filename}:`, fileError);
                }
            }
        }

        await Activity.findByIdAndDelete(activityId);

        res.status(200).json({
            success: [{ msg: "Activité supprimée avec succès" }]
        });

    } catch (error) {
        console.error("❌ Delete activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY FILE - VERSION AMÉLIORÉE
const deleteActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const fileToDelete = activity.uploads.id(fileId);
        if (!fileToDelete) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        let fileDeleted = false;
        const possiblePaths = [
            fileToDelete.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/images', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/videos', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/presentations', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/other', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities', fileToDelete.filename)
        ];

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    console.log(`✅ Fichier physique supprimé: ${filePath}`);
                    fileDeleted = true;
                    break;
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${filePath}:`, fileError);
                }
            }
        }

        if (!fileDeleted) {
            console.warn('⚠️ Aucun fichier physique trouvé pour suppression:', fileToDelete.filename);
        }

        fileToDelete.remove();
        await activity.save();

        res.status(200).json({
            success: [{ msg: "Fichier supprimé avec succès" }],
            activity: activity
        });

    } catch (error) {
        console.error("❌ Delete activity file error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du fichier" }] });
    }
};

// ✅ GET ACTIVITY FILE INFO - VERSION AMÉLIORÉE
const getActivityFileInfo = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const file = activity.uploads.id(fileId);
        if (!file) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à ce fichier" }] });
        }

        const possiblePaths = [
            file.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', file.filename),
            path.join(__dirname, '../uploads/activities/images', file.filename),
            path.join(__dirname, '../uploads/activities/videos', file.filename),
            path.join(__dirname, '../uploads/activities/presentations', file.filename),
            path.join(__dirname, '../uploads/activities/other', file.filename),
            path.join(__dirname, '../uploads/activities', file.filename)
        ];

        let fileExists = false;
        let physicalPath = null;
        let fileStats = null;

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                fileExists = true;
                physicalPath = filePath;
                fileStats = fs.statSync(filePath);
                break;
            }
        }

        const fileInfo = {
            ...file.toObject(),
            fileExists,
            accessibleUrl: `/api/activity/files/direct/${file.filename}`,
            viewUrl: `/api/activity/files/${activityId}/view/${fileId}`,
            downloadUrl: `/api/activity/files/${activityId}/download/${fileId}`,
            directUrl: `/api/activity/files/direct/${file.filename}`,
            physicalPath: fileExists ? physicalPath : null,
            fileSize: fileExists ? fileStats.size : null,
            lastModified: fileExists ? fileStats.mtime : null
        };

        res.status(200).json({
            success: true,
            file: fileInfo
        });

    } catch (error) {
        console.error("❌ Get activity file info error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des informations du fichier" }] });
    }
};

// ✅ FONCTION POUR TESTER L'ACCÈS AUX FICHIERS
const testActivityFiles = async (req, res) => {
    try {
        const baseDir = path.join(__dirname, '../uploads/activities');
        
        if (!fs.existsSync(baseDir)) {
            return res.status(404).json({
                success: false,
                error: 'Dossier activités non trouvé',
                path: baseDir
            });
        }

        const subfolders = ['documents', 'images', 'videos', 'presentations', 'other'];
        const structure = {};
        let totalFiles = 0;

        for (const folder of subfolders) {
            const folderPath = path.join(baseDir, folder);
            try {
                if (fs.existsSync(folderPath)) {
                    const files = fs.readdirSync(folderPath);
                    structure[folder] = {
                        path: folderPath,
                        fileCount: files.length,
                        files: files.slice(0, 5).map(filename => {
                            const filePath = path.join(folderPath, filename);
                            try {
                                const stats = fs.statSync(filePath);
                                return {
                                    filename,
                                    size: stats.size,
                                    modified: stats.mtime,
                                    accessible: true
                                };
                            } catch (error) {
                                return {
                                    filename,
                                    error: error.message,
                                    accessible: false
                                };
                            }
                        })
                    };
                    totalFiles += files.length;
                } else {
                    structure[folder] = {
                        path: folderPath,
                        fileCount: 0,
                        error: 'Dossier non existant'
                    };
                }
            } catch (error) {
                structure[folder] = {
                    path: folderPath,
                    error: error.message
                };
            }
        }

        res.json({
            success: true,
            message: 'Structure des fichiers activités analysée',
            baseDirectory: baseDir,
            totalFiles,
            structure
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Erreur accès dossier activités',
            details: error.message
        });
    }
};

// ✅ LES AUTRES FONCTIONS EXISTANTES (conservées pour compatibilité)
const likeActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const userHasLiked = activity.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            activity.likes = activity.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
            activity.engagement_metrics.likes_count = Math.max(0, activity.engagement_metrics.likes_count - 1);
        } else {
            activity.likes.push(req.user.id);
            activity.engagement_metrics.likes_count += 1;

            try {
                const likerUser = await User.findById(req.user.id);
                await NotificationActivityService.notifyActivityLike(activity, likerUser, activity.user);
                console.log('❤️ Notification like envoyée');
            } catch (notificationError) {
                console.error('⚠️ Erreur notification like:', notificationError);
            }
        }

        await activity.save();
        await activity.populate('likes', 'name profile_picture current_career_plan grade _id');

        const finalUserHasLiked = activity.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Activité likée" }],
            activity: {
                _id: activity._id,
                likes: activity.likes,
                engagement_metrics: activity.engagement_metrics,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like" }] });
    }
};

const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de commenter cette activité" }] });
        }

        activity.comments.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const commenter = await User.findById(req.user.id);
            await NotificationActivityService.notifyNewComment(activity, commenter, activity.user, content);
            console.log('💬 Notification commentaire envoyée');
        } catch (notificationError) {
            console.error('⚠️ Erreur notification commentaire:', notificationError);
        }

        await activity.populate('comments.user', 'name profile_picture current_career_plan grade');
        const newComment = activity.comments[activity.comments.length - 1];

        res.status(201).json({
            success: [{ msg: "Commentaire ajouté avec succès" }],
            comment: newComment
        });
    } catch (error) {
        console.error("❌ Add comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout du commentaire" }] });
    }
};

const getUserActivities = async (req, res) => {
    try {
        const { userId } = req.params;
        const isAdminUser = req.user.role === 'admin';

        let visibilityQuery = {
            user: userId,
            is_published: true
        };

        if (!isAdminUser) {
            visibilityQuery.$or = [
                { visibility: 'عام' },
                { user: req.user.id },
                { "identified_users.user": req.user.id }
            ];
        }

        const activities = await Activity.find(visibilityQuery)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get user activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités utilisateur" }] });
    }
};

const getUsersForMention = async (req, res) => {
    try {
        const users = await User.find(
            { _id: { $ne: req.user.id } },
            'name profile_picture current_career_plan email_address grade'
        )
            .sort({ name: 1 })
            .limit(50);

        const formattedUsers = users.map(user => ({
            _id: user._id,
            name: user.name,
            email: user.email_address,
            current: user.current_career_plan,
            profile_picture: user.profile_picture,
            current_career_plan: user.current_career_plan,
            grade: user.grade
        }));

        res.status(200).json({
            success: true,
            users: formattedUsers,
            count: users.length
        });

    } catch (error) {
        console.error("❌ Get users for mention error:", error);
        res.status(500).json({
            success: false,
            errors: [{ msg: "Erreur lors de la récupération des utilisateurs" }]
        });
    }
};

const replyToComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;
        const { content } = req.body;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const parentComment = activity.comments.id(commentId);
        if (!parentComment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de répondre à ce commentaire" }] });
        }

        parentComment.replies.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const replier = await User.findById(req.user.id);
            const commentOwner = await User.findById(parentComment.user);
            
            if (commentOwner) {
                await NotificationActivityService.notifyCommentReply(
                    activity, 
                    replier, 
                    commentOwner, 
                    content, 
                    parentComment.content
                );
            }
        } catch (notificationError) {
            console.error('⚠️ Erreur notification réponse:', notificationError);
        }

        await activity.populate('comments.replies.user', 'name profile_picture current_career_plan grade');
        const updatedComment = activity.comments.id(commentId);
        const newReply = updatedComment.replies[updatedComment.replies.length - 1];

        res.status(201).json({
            success: [{ msg: "Réponse ajoutée avec succès" }],
            reply: newReply
        });
    } catch (error) {
        console.error("❌ Reply to comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de la réponse" }] });
    }
};

const likeComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        if (!comment.likes) {
            comment.likes = [];
        }

        const userHasLiked = comment.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            comment.likes = comment.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
        } else {
            comment.likes.push(req.user.id);
        }

        await activity.save();
        await activity.populate('comments.likes', 'name profile_picture current_career_plan grade _id');
        const updatedComment = activity.comments.id(commentId);

        const finalUserHasLiked = updatedComment.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Commentaire liké" }],
            comment: {
                _id: updatedComment._id,
                likes: updatedComment.likes,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like du commentaire" }] });
    }
};

const likeReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        if (!reply.likes) {
            reply.likes = [];
        }

        const userIndex = reply.likes.findIndex(
            userId => userId.toString() === req.user.id.toString()
        );

        if (userIndex > -1) {
            reply.likes.splice(userIndex, 1);
        } else {
            reply.likes.push(req.user.id);
        }

        await activity.save();

        await activity.populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');
        const updatedReply = comment.replies.id(replyId);

        res.status(200).json({
            success: [{ msg: "Like sur réponse mis à jour" }],
            reply: {
                _id: updatedReply._id,
                likes: updatedReply.likes
            }
        });
    } catch (error) {
        console.error("❌ Like reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like de la réponse" }] });
    }
};

const deleteComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const isOwner = comment.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer ce commentaire" }] });
        }

        comment.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Commentaire supprimé avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du commentaire" }] });
    }
};

const deleteReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        const isOwner = reply.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();
        const isCommentOwner = comment.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner && !isCommentOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette réponse" }] });
        }

        reply.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Réponse supprimée avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de la réponse" }] });
    }
};

const getIdentifiedActivities = async (req, res) => {
    try {
        const query = {
            "identified_users.user": req.user.id,
            is_published: true
        };

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length
        });
    } catch (error) {
        console.error("❌ Get identified activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités identifiées" }] });
    }
};

const searchActivities = async (req, res) => {
    try {
        const { 
            search,
            general_activity,
            activity_type,
            startDate, 
            endDate, 
            startTime,
            endTime,
            viewMode = 'all',
            page = 1,
            limit = 20
        } = req.query;

        console.log('🔍 SEARCH ACTIVITIES - Paramètres reçus:', {
            search,
            general_activity,
            activity_type,  
            startDate,
            endDate,
            startTime,
            endTime,
            viewMode,
            page,
            limit
        });

        let query = { is_published: true };
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        const currentPage = parseInt(page);
        const itemsPerPage = parseInt(limit);
        const skip = (currentPage - 1) * itemsPerPage;

        let baseQuery = { is_published: true };

        if (viewMode === 'identified' && currentUserId) {
            baseQuery["identified_users.user"] = currentUserId;
        }
        else if (viewMode === 'my' && currentUserId) {
            baseQuery.user = currentUserId;
        }
        else if (viewMode === 'public') {
            baseQuery.visibility = 'عام';
        }
        else {
            if (!isAdminUser) {
                baseQuery.$or = [
                    { visibility: 'عام' },
                    { user: currentUserId },
                    { "identified_users.user": currentUserId }
                ];
            }
        }

        if (general_activity) {
            baseQuery.general_activity = general_activity;
        }

        if (activity_type) {
            baseQuery.activity_type = activity_type;
        }

        if (startDate || endDate) {
            baseQuery.start_date = {};
            if (startDate) baseQuery.start_date.$gte = new Date(startDate);
            if (endDate) baseQuery.start_date.$lte = new Date(endDate);
        }

        let searchConditions = [];
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            searchConditions = [
                { activity_subject: searchRegex },
                { description: searchRegex },
                { general_activity: searchRegex },
                { activity_type: searchRegex },
                { notes: searchRegex }
            ];
        }

        if (searchConditions.length > 0) {
            query = {
                $and: [
                    baseQuery,
                    { $or: searchConditions }
                ]
            };
        } else {
            query = baseQuery;
        }

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade email_address')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(itemsPerPage);

        const totalActivities = await Activity.countDocuments(query);
        const totalPages = Math.ceil(totalActivities / itemsPerPage);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activitiesWithStatus.length,
            total: totalActivities,
            pagination: {
                current: currentPage,
                pages: totalPages,
                limit: itemsPerPage,
                total: totalActivities
            },
            search: {
                query: search,
                general_activity,
                activity_type,
                startDate,
                endDate,
                startTime,
                endTime,
                viewMode
            },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error("❌ ERREUR searchActivities:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la recherche des activités" }] 
        });
    }
};

const addIdentifiedUser = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { userId } = req.body;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const userToAdd = await User.findById(userId);
        if (!userToAdd) {
            return res.status(404).json({ errors: [{ msg: 'Utilisateur non trouvé' }] });
        }

        const alreadyIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user.toString() === userId
        );

        if (!alreadyIdentified) {
            activity.identified_users.push({
                user: userToAdd._id,
                name: userToAdd.name,
                email: userToAdd.email_address,
                current: userToAdd.current_career_plan,
                profile_picture: userToAdd.profile_picture || null,
                current_career_plan: userToAdd.current_career_plan,
                grade: userToAdd.grade
            });
            await activity.save();
        }

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié ajouté avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Add identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de l'utilisateur identifié" }] });
    }
};

const removeIdentifiedUser = async (req, res) => {
    try {
        const { activityId, userId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        activity.identified_users = activity.identified_users.filter(identifiedUser =>
            identifiedUser.user.toString() !== userId
        );

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié retiré avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Remove identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du retrait de l'utilisateur identifié" }] });
    }
};

const getAdminStats = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ errors: [{ msg: "Accès réservé aux administrateurs" }] });
        }

        const { startDate, endDate, userId, timeRange = 'all' } = req.query;

        let matchStage = { is_published: true };

        const now = new Date();
        let dateFilter = {};

        switch (timeRange) {
            case 'week':
                dateFilter.$gte = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateFilter.$gte = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            case 'year':
                dateFilter.$gte = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            default:
                break;
        }

        if (Object.keys(dateFilter).length > 0) {
            matchStage.createdAt = dateFilter;
        }

        if (startDate || endDate) {
            matchStage.start_date = {};
            if (startDate) matchStage.start_date.$gte = new Date(startDate);
            if (endDate) matchStage.start_date.$lte = new Date(endDate);
        }

        if (userId) {
            matchStage.user = userId;
        }

        const stats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalActivities: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    totalActivities: 1,
                    totalUsers: { $size: "$totalUsers" },
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const activitiesByType = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$general_activity",
                    count: { $sum: 1 },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    type: "$_id",
                    count: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const userStats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$user",
                    activityCount: { $sum: 1 },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            { $sort: { activityCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    user: { $arrayElemAt: ["$userInfo", 0] },
                    activityCount: 1,
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const result = {
            generalStats: stats[0] || {
                totalActivities: 0,
                totalUsers: 0,
                totalLikes: 0,
                totalComments: 0,
                totalDuration: 0
            },
            activitiesByType: activitiesByType,
            topUsers: userStats,
            timeRange: timeRange
        };

        res.status(200).json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error("❌ Get admin stats error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des statistiques" }] });
    }
};

const markAllActivitiesAsViewed = async (req, res) => {
    try {
        const userId = req.user.id;
        
        const updatedCount = await ActivityViewService.markAllActivitiesAsViewed(userId);

        res.status(200).json({
            success: true,
            message: `${updatedCount} activités marquées comme consultées`,
            updatedCount
        });

    } catch (error) {
        console.error("❌ Mark all activities as viewed error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du marquage des activités" }] });
    }
};

const getActivityFile = async (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(__dirname, '../uploads/activities', filename);
        
        console.log('📁 ACTIVITÉ - Tentative accès fichier:', filename);
        console.log('📍 ACTIVITÉ - Chemin complet:', filePath);

        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ - Fichier non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                error: 'Fichier non trouvé'
            });
        }

        const stats = fs.statSync(filePath);
        console.log('✅ ACTIVITÉ - Fichier trouvé - Taille:', stats.size, 'bytes');

        const mimeType = getMimeType(filename);
        
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 
            req.query.download === 'true' 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ - Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur lors de la lecture du fichier'
            });
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ - Erreur serveur fichier:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
};

// ✅ EXPORTS COMPLETS AVEC getActivityFileBlob
module.exports = {
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    deleteActivityFile,
    getActivityFileInfo,
    getActivityFile,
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
    
    // ✅ FONCTIONS AMÉLIORÉES POUR LES FICHIERS
    getActivityFileDirect,   
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles,
    cleanupUploadedFiles,
    generateBlobUrl,
    handleFileUpload,
    getFileType,
    getMimeType,
    
    // ✅ NOUVELLE FONCTION BLOB POUR ACTIVITÉS
    getActivityFileBlob
};*/

/**********************Code Version Finale******************************** */


// controllers/activity.controller.js - VERSION COMPLÈTE CORRIGÉE
/*
const Activity = require("../models/Activity");
const User = require("../models/User");
const NotificationActivityService = require("../services/notificationActivityService");
const ActivityViewService = require("../services/activityViewService");
const path = require('path');
const fs = require('fs');

// ✅ Vérification que les modèles sont bien chargés
console.log('🟢 Loading Enhanced Activity Controller...');
console.log('📦 Activity Model:', typeof Activity);
console.log('📦 User Model:', typeof User);

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES DE FICHIERS
const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    if (mimeType.includes('text/')) return 'document';
    return 'autre';
};

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES MIME
function getMimeType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.txt': 'text/plain',
        '.zip': 'application/zip',
        '.rar': 'application/x-rar-compressed',
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.mpg': 'video/mpeg',
        '.mpeg': 'video/mpeg'
    };
    return mimeTypes[ext] || 'application/octet-stream';
}


// ✅ FONCTION AMÉLIORÉE POUR CRÉER DES BLOB URLs (comme Library)
const getActivityFileBlob = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('🔗 ACTIVITÉ BLOB - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ BLOB - Fichier non trouvé:', filename);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ BLOB - Fichier trouvé:', {
            filename,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS POUR BLOB
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Type, Content-Length, Content-Disposition');

        // ✅ STREAMER LE FICHIER (meilleur pour la mémoire)
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ BLOB - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ BLOB - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur lors de la récupération du fichier' }]
            });
        }
    }
};


// ✅ CORRECTION COMPLÈTE DE handleFileUpload
const handleFileUpload = async (files) => {
    const uploads = [];
    
    if (files && files.length > 0) {
        for (const file of files) {
            // ✅ DÉTERMINER LE TYPE DE FICHIER
            let folder = 'other';
            if (file.mimetype.startsWith('image/')) folder = 'images';
            else if (file.mimetype.startsWith('video/')) folder = 'videos';
            else if (file.mimetype.includes('pdf') || file.mimetype.includes('document') || file.mimetype.includes('text')) folder = 'documents';
            else if (file.mimetype.includes('presentation') || file.mimetype.includes('powerpoint')) folder = 'presentations';
            
            // ✅ CRÉER LE CHEMIN RELATIF
            const relativePath = `uploads/activities/${folder}/${file.filename}`;
            const absolutePath = path.join(__dirname, '..', relativePath);
            
            // ✅ STRUCTURE SIMPLIFIÉE SANS DÉPENDANCE À L'ACTIVITÉ
            const fileData = {
                filename: file.filename,
                originalName: file.originalname,
                filePath: relativePath,
                absolutePath: absolutePath,
                file_type: getFileType(file.mimetype),
                file_size: file.size,
                mimeType: file.mimetype,
                upload_date: new Date(),
                folder: folder
            };
            
            uploads.push(fileData);
            
            console.log('✅ Fichier traité pour activité:', {
                filename: fileData.filename,
                originalName: fileData.originalName,
                type: fileData.file_type,
                size: fileData.file_size
            });
        }
    }
    
    return uploads;
};


// ✅ FONCTION POUR GÉNÉRER L'URL BLOB (pour usage futur si nécessaire)
const generateBlobUrl = async (filename) => {
    try {
        // Chercher le fichier dans tous les sous-dossiers possibles
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];
        
        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ Fichier non trouvé pour blob:', filename);
            return null;
        }

        // En environnement Node, on retourne le chemin d'accès direct
        // Le frontend utilisera les endpoints d'API pour récupérer les fichiers
        const directUrl = `/api/activity/files/direct/${filename}`;
        
        console.log('✅ URL directe générée:', directUrl);
        return directUrl;
        
    } catch (error) {
        console.error('❌ Erreur génération URL:', error);
        return null;
    }
};


// ✅ FONCTION DE NETTOYAGE DES FICHIERS
const cleanupUploadedFiles = async (files) => {
    if (!files || files.length === 0) return;
    
    console.log('🧹 Nettoyage des fichiers uploadés...');
    
    for (const file of files) {
        try {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
                console.log(`✅ Fichier nettoyé: ${file.filename}`);
            }
        } catch (cleanupError) {
            console.error(`❌ Erreur nettoyage fichier ${file.filename}:`, cleanupError);
        }
    }
};


// ✅ FONCTION DIRECTE AMÉLIORÉE (comme library)
const getActivityFileDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('📁 ACTIVITÉ DIRECT - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ DIRECT - Fichier non trouvé:', filename);
            console.log('📍 Chemins vérifiés:', possiblePaths);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ DIRECT - Fichier trouvé:', {
            filename,
            path: filePath,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        
        // Déterminer si c'est un téléchargement ou une consultation
        const isDownload = req.query.download === 'true';
        res.setHeader('Content-Disposition', 
            isDownload 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );
        
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache 24h

        // Stream le fichier
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DIRECT - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DIRECT - Erreur serveur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur serveur' }]
            });
        }
    }
};

// ✅ FONCTION POUR CONSULTATION AMÉLIORÉE
const viewActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('👁️ ACTIVITÉ VIEW - Activity:', activityId, 'File:', fileId, 'User:', req.user?._id);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ VIEW - Recherche alternative du fichier...');
            
            // ✅ TENTATIVE DE RÉCUPÉRATION DANS LES SOUS-DOSSIERS
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ VIEW - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ VIEW - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);
        const mimeType = file.mimeType || getMimeType(file.filename);

        console.log('✅ ACTIVITÉ VIEW - Fichier accessible:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            mimeType,
            path: filePath
        });

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ VIEW - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors de la consultation" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ VIEW - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors de la consultation" }]
            });
        }
    }
};

// ✅ FONCTION POUR TÉLÉCHARGEMENT AMÉLIORÉE
const downloadActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('⬇️ ACTIVITÉ DOWNLOAD - Activity:', activityId, 'File:', fileId);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canDownload = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canDownload) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ DOWNLOAD - Recherche alternative du fichier...');
            
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ DOWNLOAD - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ DOWNLOAD - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);

        console.log('✅ ACTIVITÉ DOWNLOAD - Fichier prêt:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            path: filePath
        });

        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);
        res.setHeader('X-File-Type', file.mimeType || getMimeType(file.filename));

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DOWNLOAD - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors du téléchargement" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DOWNLOAD - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors du téléchargement" }]
            });
        }
    }
};

// ✅ CREATE ACTIVITY - VERSION CORRIGÉE (seulement cette fonction)
const createActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Données reçues:', req.body);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Fichiers reçus:', req.files);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Utilisateur:', req.user.id);

        const {
            general_activity,
            activity_type,
            start_date,
            start_time,
            end_date,
            end_time,
            activity_subject,
            description,
            notes,
            visibility,
            identified_users_ids
        } = req.body;

        // Validation des champs requis
        if (!general_activity || !activity_type || !activity_subject || !start_date || !end_date) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(400).json({
                errors: [{ msg: 'Tous les champs obligatoires doivent être remplis' }]
            });
        }

        // ✅ CORRECTION CRITIQUE : Gestion de identified_users_ids
        let identifiedUsersData = [];
        
        if (identified_users_ids) {
            console.log('🔍 identified_users_ids reçu:', identified_users_ids, 'Type:', typeof identified_users_ids);
            
            try {
                // Si c'est une chaîne "[]", traiter comme tableau vide
                if (identified_users_ids === '[]' || identified_users_ids === '' || identified_users_ids === 'EMPTY_ARRAY') {
                    identifiedUsersData = [];
                    console.log('✅ Tableau vide détecté - Aucun utilisateur identifié');
                } 
                // Si c'est une chaîne JSON valide
                else if (typeof identified_users_ids === 'string' && identified_users_ids.startsWith('[')) {
                    try {
                        const parsedIds = JSON.parse(identified_users_ids);
                        if (Array.isArray(parsedIds) && parsedIds.length > 0) {
                            const users = await User.find({ 
                                _id: { $in: parsedIds } 
                            }).select('name email_address current_career_plan profile_picture grade');
                            
                            identifiedUsersData = users.map(user => ({
                                user: user._id,
                                name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                                email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                                current: user.current_career_plan || 'Poste non spécifié',
                                profile_picture: user.profile_picture || null,
                                current_career_plan: user.current_career_plan || '',
                                grade: user.grade || ''
                            }));
                            console.log('✅ Utilisateurs identifiés trouvés:', identifiedUsersData.length);
                        }
                    } catch (parseError) {
                        console.error('❌ Erreur parsing JSON:', parseError);
                        identifiedUsersData = [];
                    }
                }
                // Si c'est un tableau d'IDs directement
                else if (Array.isArray(identified_users_ids) && identified_users_ids.length > 0) {
                    const users = await User.find({ 
                        _id: { $in: identified_users_ids } 
                    }).select('name email_address current_career_plan profile_picture grade');
                    
                    identifiedUsersData = users.map(user => ({
                        user: user._id,
                        name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                        email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                        current: user.current_career_plan || 'Poste non spécifié',
                        profile_picture: user.profile_picture || null,
                        current_career_plan: user.current_career_plan || '',
                        grade: user.grade || ''
                    }));
                    console.log('✅ Utilisateurs identifiés trouvés (tableau direct):', identifiedUsersData.length);
                }
                // Si c'est un seul ID
                else if (typeof identified_users_ids === 'string' && identified_users_ids.length === 24) {
                    try {
                        const user = await User.findById(identified_users_ids)
                            .select('name email_address current_career_plan profile_picture grade');
                        
                        if (user) {
                            identifiedUsersData = [{
                                user: user._id,
                                name: user.name,
                                email: user.email_address,
                                current: user.current_career_plan,
                                profile_picture: user.profile_picture || null,
                                current_career_plan: user.current_career_plan,
                                grade: user.grade
                            }];
                            console.log('✅ Utilisateur identifié unique trouvé');
                        }
                    } catch (userError) {
                        console.error('❌ Erreur recherche utilisateur unique:', userError);
                    }
                }
            } catch (userError) {
                console.error('❌ ERREUR RECHERCHE UTILISATEURS:', userError);
                // Continuer sans les utilisateurs plutôt que d'échouer
                identifiedUsersData = [];
            }
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS
        const uploads = await handleFileUpload(req.files, null);
        uploadedFiles = req.files || [];

        const activityData = {
            general_activity,
            activity_type,
            start_date,
            start_time: start_time || '00:00',
            end_date,
            end_time: end_time || '23:59',
            activity_subject: activity_subject || 'Sans titre',
            description: description || '',
            notes: notes || '',
            visibility: visibility || 'خاص',
            identified_users: identifiedUsersData,
            uploads: uploads,
            user: req.user.id,
            created_by: req.user.id,
            is_published: true
        };

        console.log('📦 DONNÉES ACTIVITÉ PRÊTES:', {
            ...activityData,
            identified_users_count: identifiedUsersData.length,
            uploads_count: uploads.length
        });

        const newActivity = new Activity(activityData);
        const savedActivity = await newActivity.save();
        console.log('✅ ACTIVITÉ SAUVEGARDÉE:', savedActivity._id);

        // ✅ NOTIFICATIONS
        try {
            const creator = await User.findById(req.user.id);
            
            if (savedActivity.visibility === 'عام') {
                await NotificationActivityService.notifyPublicActivity(savedActivity, creator);
                console.log('📢 Notifications publiques envoyées');
            } 
            else if (savedActivity.visibility === 'مستخدمين محددين' && identifiedUsersData.length > 0) {
                await NotificationActivityService.notifyIdentifiedUsers(savedActivity, creator, identifiedUsersData);
                console.log('🎯 Notifications utilisateurs identifiés envoyées');
            }
            
        } catch (notificationError) {
            console.error('⚠️ Erreur envoi notifications:', notificationError);
        }

        await savedActivity.populate('user', 'name profile_picture current_career_plan grade');
        await savedActivity.populate('identified_users.user', 'name profile_picture current_career_plan grade');

        res.status(201).json({
            success: [{ msg: 'Activité créée avec succès' }],
            activity: savedActivity
        });

    } catch (error) {
        console.error('❌ ERREUR CREATE ACTIVITY:', error);
        
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }

        res.status(500).json({
            errors: [{ msg: 'Erreur serveur lors de la création de l\'activité' }]
        });
    }
};


// ✅ UPDATE ACTIVITY - VERSION COMPLÈTEMENT CORRIGÉE
const updateActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        console.log('🔄 UPDATE ACTIVITY - ID:', id);
        console.log('📤 UPDATE ACTIVITY - Données reçues:', Object.keys(updateData));
        console.log('📁 UPDATE ACTIVITY - Fichiers reçus:', req.files ? req.files.length : 0);

        // ✅ VÉRIFICATION CRITIQUE DE L'UTILISATEUR
        if (!req.user || !req.user.id) {
            return res.status(401).json({ errors: [{ msg: "Utilisateur non authentifié" }] });
        }

        // ✅ CHARGER L'ACTIVITÉ AVEC POPULATION MINIMALE
        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            console.log('❌ Activité non trouvée:', id);
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        console.log('🔍 Activité trouvée - User ID:', activityToUpdate.user?.toString());

        // ✅ VÉRIFICATION AUTORISATION SÉCURISÉE
        const currentUserId = req.user.id.toString();
        const activityUserId = activityToUpdate.user?.toString();
        
        const isOwner = activityUserId === currentUserId;
        const isAdminUser = req.user.role === 'admin';

        console.log('🔐 Vérification autorisations:', {
            activityUserId,
            currentUserId,
            isOwner,
            isAdminUser
        });

        if (!isOwner && !isAdminUser) {
            console.log('❌ Accès refusé - Pas le droit de modifier');
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // ✅ GESTION DES UTILISATEURS IDENTIFIÉS
        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            
            if (identified_users_ids && identified_users_ids !== '[]' && identified_users_ids !== 'EMPTY_ARRAY') {
                console.log('🔍 identified_users_ids reçu:', identified_users_ids);
                
                try {
                    let userIds = [];
                    
                    // Traitement des différents formats
                    if (Array.isArray(identified_users_ids)) {
                        userIds = identified_users_ids;
                    } else if (typeof identified_users_ids === 'string' && identified_users_ids.startsWith('[')) {
                        userIds = JSON.parse(identified_users_ids);
                    } else {
                        userIds = [identified_users_ids];
                    }
                    
                    // Filtrer les IDs valides
                    const validUserIds = userIds.filter(id => id && id !== '[]' && id !== 'EMPTY_ARRAY');
                    
                    if (validUserIds.length > 0) {
                        const users = await User.find({ 
                            _id: { $in: validUserIds } 
                        }).select('name email_address current_career_plan profile_picture grade');
                        
                        identifiedUsersData = users.map(user => ({
                            user: user._id,
                            name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                            email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                            current: user.current_career_plan || 'Poste non spécifié',
                            profile_picture: user.profile_picture || null,
                            current_career_plan: user.current_career_plan || '',
                            grade: user.grade || ''
                        }));
                    }
                } catch (error) {
                    console.error('❌ Erreur traitement utilisateurs identifiés:', error);
                }
            }
            
            updateData.identified_users = identifiedUsersData;
            console.log('👥 Utilisateurs identifiés mis à jour:', identifiedUsersData.length);
        }

        // ✅ GESTION DES FICHIERS - VERSION SÉCURISÉE
        if (req.files && req.files.length > 0) {
            console.log(`📁 ${req.files.length} fichier(s) reçu(s) pour mise à jour`);
            
            try {
                // ✅ APPEL SÉCURISÉ - PAS DE DÉPENDANCE À L'ACTIVITÉ
                const newUploads = await handleFileUpload(req.files);
                
                const existingUploads = activityToUpdate.uploads || [];
                updateData.uploads = [...existingUploads, ...newUploads];
                
                uploadedFiles = req.files;
                
                console.log('✅ Fichiers traités avec succès:', {
                    anciensFichiers: existingUploads.length,
                    nouveauxFichiers: newUploads.length,
                    totalFichiers: updateData.uploads.length
                });
                
            } catch (fileError) {
                console.error('❌ Erreur traitement fichiers:', fileError);
                // Continuer sans les nouveaux fichiers plutôt que d'échouer
                updateData.uploads = activityToUpdate.uploads || [];
            }
        } else {
            // Si aucun nouveau fichier, conserver les fichiers existants
            updateData.uploads = activityToUpdate.uploads || [];
            console.log('📭 Aucun nouveau fichier - conservation des fichiers existants:', updateData.uploads.length);
        }

        console.log('📦 Données finales pour mise à jour:', {
            champs: Object.keys(updateData),
            identified_users_count: updateData.identified_users?.length || 0,
            uploads_count: updateData.uploads?.length || 0
        });

        // ✅ MISE À JOUR AVEC GESTION D'ERREUR
        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { 
                new: true, 
                runValidators: true,
                context: 'query' // ✅ Améliore la validation
            }
        )
        .populate('user', 'name profile_picture current_career_plan grade')
        .populate({
            path: 'identified_users.user',
            select: 'name profile_picture current_career_plan grade email_address'
        });

        if (!updatedActivity) {
            throw new Error('Échec de la mise à jour de l\'activité');
        }

        console.log('✅ ACTIVITÉ MISE À JOUR AVEC SUCCÈS:', {
            id: updatedActivity._id,
            fichiers: updatedActivity.uploads.length,
            utilisateursIdentifiés: updatedActivity.identified_users.length
        });

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: updatedActivity
        });

    } catch (error) {
        console.error("❌ ERREUR CRITIQUE Update activity:", error);
        
        // ✅ NETTOYAGE DES FICHIERS UPLOADÉS EN CAS D'ERREUR
        if (uploadedFiles.length > 0) {
            console.log('🧹 Nettoyage des fichiers uploadés suite à erreur...');
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        // ✅ GESTION DES ERREURS DE VALIDATION
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => ({
                msg: err.message,
                path: err.path
            }));
            console.error('❌ Erreurs de validation:', validationErrors);
            return res.status(400).json({ errors: validationErrors });
        }
        
        // ✅ ERREUR GÉNÉRIQUE
        res.status(400).json({ 
            errors: [{ msg: "Impossible de mettre à jour l'activité: " + error.message }]
        });
    }
};

// ✅ GET ALL ACTIVITIES - VERSION AMÉLIORÉE
const getAllActivities = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('📥 GET ALL ACTIVITIES - User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        if (!isAdminUser) {
            query.$or = [
                { visibility: 'عام' },
                { visibility: 'خاص', user: currentUserId },
                { visibility: 'مستخدمين محددين', "identified_users.user": currentUserId },
                { user: currentUserId }
            ];
            console.log('🔍 GET ALL ACTIVITIES - Mode utilisateur normal');
        } else {
            console.log('👑 GET ALL ACTIVITIES - Mode admin: accès à TOUTES les activités');
        }

        console.log('🔍 GET ALL ACTIVITIES - Query:', JSON.stringify(query));

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithLikeStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes.some(like => {
                if (!like) return false;
                return like._id?.toString() === currentUserIdStr || like.toString() === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}: ${activityObj.activity_subject}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithLikeStatus,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get all activities error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la récupération des activités" }]
        });
    }
};

// ✅ GET FILTERED ACTIVITIES - FONCTION AMÉLIORÉE
const getFilteredActivities = async (req, res) => {
    try {
        const {
            viewMode = 'all',
            activityType,
            startDate,
            endDate,
            startTime,
            endTime,
            search,
            page = 1,
            limit = 20
        } = req.query;

        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('🎯 GET FILTERED ACTIVITIES - ViewMode:', viewMode, 'User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        // Gestion des viewModes
        if (viewMode === 'identified' && currentUserId) {
            query["identified_users.user"] = currentUserId;
            console.log('🎯 MODE IDENTIFIÉ - Filtrage par utilisateur identifié');
        }
        else if (viewMode === 'my' && currentUserId) {
            query.user = currentUserId;
            console.log('👤 MODE MES ACTIVITÉS - Filtrage par créateur');
        }
        else if (viewMode === 'public') {
            query.visibility = 'عام';
            console.log('🌍 MODE PUBLIC - Filtrage par visibilité publique');
        }
        else {
            // Mode 'all' - voir toutes les activités selon les permissions
            if (!isAdminUser) {
                query.$or = [
                    { visibility: 'عام' }, // Public
                    { user: currentUserId }, // Mes activités
                    { "identified_users.user": currentUserId } // Activités où je suis identifié
                ];
                console.log('📁 MODE TOUT - Filtrage par permissions utilisateur normal');
            } else {
                console.log('👑 MODE ADMIN - Accès à TOUTES les activités SANS restriction');
                // Pas de restriction pour l'admin - il voit tout
            }
        }

        // Autres filtres
        if (activityType) {
            query.general_activity = activityType;
            console.log('🔧 Filtre type activité:', activityType);
        }

        // Filtrage par date
        if (startDate || endDate) {
            query.start_date = {};
            if (startDate) {
                query.start_date.$gte = new Date(startDate);
                console.log('📅 Filtre date début:', startDate);
            }
            if (endDate) {
                query.start_date.$lte = new Date(endDate);
                console.log('📅 Filtre date fin:', endDate);
            }
        }

        // Recherche texte
        if (search) {
            const searchConditions = [
                { activity_subject: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { general_activity: { $regex: search, $options: 'i' } },
                { activity_type: { $regex: search, $options: 'i' } }
            ];

            // Combinaison des conditions
            if (query.$or || query.$and) {
                query = {
                    $and: [
                        query,
                        { $or: searchConditions }
                    ]
                };
            } else {
                query.$or = searchConditions;
            }
            console.log('🔍 Recherche texte:', search);
        }

        console.log('🔍 QUERY FINAL:', JSON.stringify(query, null, 2));

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await Activity.countDocuments(query);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activities.length,
            total: total,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum
            },
            filters: { viewMode, activityType, startDate, endDate, startTime, endTime, search },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error('❌ ERREUR getFilteredActivities:', error);
        res.status(500).json({ 
            errors: [{ msg: 'Erreur serveur lors du filtrage des activités' }] 
        });
    }
};

// ✅ GET ACTIVITY BY ID - VERSION AMÉLIORÉE
const getActivityById = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à cette activité" }] });
        }

        try {
            await ActivityViewService.markActivityAsViewed(activity._id, currentUserId);
            console.log(`👁️ Activité ${activity._id} marquée comme vue par ${currentUserId}`);
        } catch (viewError) {
            console.error('⚠️ Erreur marquage activité vue:', viewError);
        }

        const activityObj = activity.toObject();
        
        activityObj.userHasLiked = activity.likes.some(like => 
            like._id?.toString() === currentUserId || like.toString() === currentUserId
        );
        
        activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === currentUserId
        );

        res.status(200).json({
            success: true,
            activity: activityObj,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get activity by ID error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY - VERSION AMÉLIORÉE
const deleteActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette activité" }] });
        }

        if (activity.uploads && activity.uploads.length > 0) {
            console.log(`🗑️ Suppression des fichiers de l'activité ${activityId}`);
            
            for (const file of activity.uploads) {
                try {
                    const filePath = file.absolutePath || path.join(__dirname, '../uploads/activities', file.filename);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log(`✅ Fichier supprimé: ${file.filename}`);
                    }
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${file.filename}:`, fileError);
                }
            }
        }

        await Activity.findByIdAndDelete(activityId);

        res.status(200).json({
            success: [{ msg: "Activité supprimée avec succès" }]
        });

    } catch (error) {
        console.error("❌ Delete activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY FILE - VERSION AMÉLIORÉE
const deleteActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const fileToDelete = activity.uploads.id(fileId);
        if (!fileToDelete) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        let fileDeleted = false;
        const possiblePaths = [
            fileToDelete.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/images', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/videos', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/presentations', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/other', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities', fileToDelete.filename)
        ];

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    console.log(`✅ Fichier physique supprimé: ${filePath}`);
                    fileDeleted = true;
                    break;
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${filePath}:`, fileError);
                }
            }
        }

        if (!fileDeleted) {
            console.warn('⚠️ Aucun fichier physique trouvé pour suppression:', fileToDelete.filename);
        }

        fileToDelete.remove();
        await activity.save();

        res.status(200).json({
            success: [{ msg: "Fichier supprimé avec succès" }],
            activity: activity
        });

    } catch (error) {
        console.error("❌ Delete activity file error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du fichier" }] });
    }
};

// ✅ GET ACTIVITY FILE INFO - VERSION AMÉLIORÉE
const getActivityFileInfo = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const file = activity.uploads.id(fileId);
        if (!file) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à ce fichier" }] });
        }

        const possiblePaths = [
            file.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', file.filename),
            path.join(__dirname, '../uploads/activities/images', file.filename),
            path.join(__dirname, '../uploads/activities/videos', file.filename),
            path.join(__dirname, '../uploads/activities/presentations', file.filename),
            path.join(__dirname, '../uploads/activities/other', file.filename),
            path.join(__dirname, '../uploads/activities', file.filename)
        ];

        let fileExists = false;
        let physicalPath = null;
        let fileStats = null;

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                fileExists = true;
                physicalPath = filePath;
                fileStats = fs.statSync(filePath);
                break;
            }
        }

        const fileInfo = {
            ...file.toObject(),
            fileExists,
            accessibleUrl: `/api/activity/files/direct/${file.filename}`,
            viewUrl: `/api/activity/files/${activityId}/view/${fileId}`,
            downloadUrl: `/api/activity/files/${activityId}/download/${fileId}`,
            directUrl: `/api/activity/files/direct/${file.filename}`,
            physicalPath: fileExists ? physicalPath : null,
            fileSize: fileExists ? fileStats.size : null,
            lastModified: fileExists ? fileStats.mtime : null
        };

        res.status(200).json({
            success: true,
            file: fileInfo
        });

    } catch (error) {
        console.error("❌ Get activity file info error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des informations du fichier" }] });
    }
};

// ✅ FONCTION POUR TESTER L'ACCÈS AUX FICHIERS
const testActivityFiles = async (req, res) => {
    try {
        const baseDir = path.join(__dirname, '../uploads/activities');
        
        if (!fs.existsSync(baseDir)) {
            return res.status(404).json({
                success: false,
                error: 'Dossier activités non trouvé',
                path: baseDir
            });
        }

        const subfolders = ['documents', 'images', 'videos', 'presentations', 'other'];
        const structure = {};
        let totalFiles = 0;

        for (const folder of subfolders) {
            const folderPath = path.join(baseDir, folder);
            try {
                if (fs.existsSync(folderPath)) {
                    const files = fs.readdirSync(folderPath);
                    structure[folder] = {
                        path: folderPath,
                        fileCount: files.length,
                        files: files.slice(0, 5).map(filename => {
                            const filePath = path.join(folderPath, filename);
                            try {
                                const stats = fs.statSync(filePath);
                                return {
                                    filename,
                                    size: stats.size,
                                    modified: stats.mtime,
                                    accessible: true
                                };
                            } catch (error) {
                                return {
                                    filename,
                                    error: error.message,
                                    accessible: false
                                };
                            }
                        })
                    };
                    totalFiles += files.length;
                } else {
                    structure[folder] = {
                        path: folderPath,
                        fileCount: 0,
                        error: 'Dossier non existant'
                    };
                }
            } catch (error) {
                structure[folder] = {
                    path: folderPath,
                    error: error.message
                };
            }
        }

        res.json({
            success: true,
            message: 'Structure des fichiers activités analysée',
            baseDirectory: baseDir,
            totalFiles,
            structure
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Erreur accès dossier activités',
            details: error.message
        });
    }
};

// ✅ LES AUTRES FONCTIONS EXISTANTES (conservées pour compatibilité)
const likeActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const userHasLiked = activity.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            activity.likes = activity.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
            activity.engagement_metrics.likes_count = Math.max(0, activity.engagement_metrics.likes_count - 1);
        } else {
            activity.likes.push(req.user.id);
            activity.engagement_metrics.likes_count += 1;

            try {
                const likerUser = await User.findById(req.user.id);
                await NotificationActivityService.notifyActivityLike(activity, likerUser, activity.user);
                console.log('❤️ Notification like envoyée');
            } catch (notificationError) {
                console.error('⚠️ Erreur notification like:', notificationError);
            }
        }

        await activity.save();
        await activity.populate('likes', 'name profile_picture current_career_plan grade _id');

        const finalUserHasLiked = activity.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Activité likée" }],
            activity: {
                _id: activity._id,
                likes: activity.likes,
                engagement_metrics: activity.engagement_metrics,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like" }] });
    }
};

const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de commenter cette activité" }] });
        }

        activity.comments.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const commenter = await User.findById(req.user.id);
            await NotificationActivityService.notifyNewComment(activity, commenter, activity.user, content);
            console.log('💬 Notification commentaire envoyée');
        } catch (notificationError) {
            console.error('⚠️ Erreur notification commentaire:', notificationError);
        }

        await activity.populate('comments.user', 'name profile_picture current_career_plan grade');
        const newComment = activity.comments[activity.comments.length - 1];

        res.status(201).json({
            success: [{ msg: "Commentaire ajouté avec succès" }],
            comment: newComment
        });
    } catch (error) {
        console.error("❌ Add comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout du commentaire" }] });
    }
};

const getUserActivities = async (req, res) => {
    try {
        const { userId } = req.params;
        const isAdminUser = req.user.role === 'admin';

        let visibilityQuery = {
            user: userId,
            is_published: true
        };

        if (!isAdminUser) {
            visibilityQuery.$or = [
                { visibility: 'عام' },
                { user: req.user.id },
                { "identified_users.user": req.user.id }
            ];
        }

        const activities = await Activity.find(visibilityQuery)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get user activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités utilisateur" }] });
    }
};

const getUsersForMention = async (req, res) => {
    try {
        const users = await User.find(
            { _id: { $ne: req.user.id } },
            'name profile_picture current_career_plan email_address grade'
        )
            .sort({ name: 1 })
            .limit(50);

        const formattedUsers = users.map(user => ({
            _id: user._id,
            name: user.name,
            email: user.email_address,
            current: user.current_career_plan,
            profile_picture: user.profile_picture,
            current_career_plan: user.current_career_plan,
            grade: user.grade
        }));

        res.status(200).json({
            success: true,
            users: formattedUsers,
            count: users.length
        });

    } catch (error) {
        console.error("❌ Get users for mention error:", error);
        res.status(500).json({
            success: false,
            errors: [{ msg: "Erreur lors de la récupération des utilisateurs" }]
        });
    }
};

const replyToComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;
        const { content } = req.body;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const parentComment = activity.comments.id(commentId);
        if (!parentComment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de répondre à ce commentaire" }] });
        }

        parentComment.replies.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const replier = await User.findById(req.user.id);
            const commentOwner = await User.findById(parentComment.user);
            
            if (commentOwner) {
                await NotificationActivityService.notifyCommentReply(
                    activity, 
                    replier, 
                    commentOwner, 
                    content, 
                    parentComment.content
                );
            }
        } catch (notificationError) {
            console.error('⚠️ Erreur notification réponse:', notificationError);
        }

        await activity.populate('comments.replies.user', 'name profile_picture current_career_plan grade');
        const updatedComment = activity.comments.id(commentId);
        const newReply = updatedComment.replies[updatedComment.replies.length - 1];

        res.status(201).json({
            success: [{ msg: "Réponse ajoutée avec succès" }],
            reply: newReply
        });
    } catch (error) {
        console.error("❌ Reply to comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de la réponse" }] });
    }
};

const likeComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        if (!comment.likes) {
            comment.likes = [];
        }

        const userHasLiked = comment.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            comment.likes = comment.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
        } else {
            comment.likes.push(req.user.id);
        }

        await activity.save();
        await activity.populate('comments.likes', 'name profile_picture current_career_plan grade _id');
        const updatedComment = activity.comments.id(commentId);

        const finalUserHasLiked = updatedComment.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Commentaire liké" }],
            comment: {
                _id: updatedComment._id,
                likes: updatedComment.likes,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like du commentaire" }] });
    }
};

const likeReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        if (!reply.likes) {
            reply.likes = [];
        }

        const userIndex = reply.likes.findIndex(
            userId => userId.toString() === req.user.id.toString()
        );

        if (userIndex > -1) {
            reply.likes.splice(userIndex, 1);
        } else {
            reply.likes.push(req.user.id);
        }

        await activity.save();

        await activity.populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');
        const updatedReply = comment.replies.id(replyId);

        res.status(200).json({
            success: [{ msg: "Like sur réponse mis à jour" }],
            reply: {
                _id: updatedReply._id,
                likes: updatedReply.likes
            }
        });
    } catch (error) {
        console.error("❌ Like reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like de la réponse" }] });
    }
};

const deleteComment = async (req, res) => {
    try {
        const { activityId, commentId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const isOwner = comment.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer ce commentaire" }] });
        }

        comment.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Commentaire supprimé avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du commentaire" }] });
    }
};

const deleteReply = async (req, res) => {
    try {
        const { activityId, commentId, replyId } = req.params;

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        const isOwner = reply.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();
        const isCommentOwner = comment.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner && !isCommentOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette réponse" }] });
        }

        reply.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Réponse supprimée avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de la réponse" }] });
    }
};

const getIdentifiedActivities = async (req, res) => {
    try {
        const query = {
            "identified_users.user": req.user.id,
            is_published: true
        };

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length
        });
    } catch (error) {
        console.error("❌ Get identified activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités identifiées" }] });
    }
};

const searchActivities = async (req, res) => {
    try {
        const { 
            search,
            general_activity,
            activity_type,
            startDate, 
            endDate, 
            startTime,
            endTime,
            viewMode = 'all',
            page = 1,
            limit = 20
        } = req.query;

        console.log('🔍 SEARCH ACTIVITIES - Paramètres reçus:', {
            search,
            general_activity,
            activity_type,  
            startDate,
            endDate,
            startTime,
            endTime,
            viewMode,
            page,
            limit
        });

        let query = { is_published: true };
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        const currentPage = parseInt(page);
        const itemsPerPage = parseInt(limit);
        const skip = (currentPage - 1) * itemsPerPage;

        let baseQuery = { is_published: true };

        if (viewMode === 'identified' && currentUserId) {
            baseQuery["identified_users.user"] = currentUserId;
        }
        else if (viewMode === 'my' && currentUserId) {
            baseQuery.user = currentUserId;
        }
        else if (viewMode === 'public') {
            baseQuery.visibility = 'عام';
        }
        else {
            if (!isAdminUser) {
                baseQuery.$or = [
                    { visibility: 'عام' },
                    { user: currentUserId },
                    { "identified_users.user": currentUserId }
                ];
            }
        }

        if (general_activity) {
            baseQuery.general_activity = general_activity;
        }

        if (activity_type) {
            baseQuery.activity_type = activity_type;
        }

        if (startDate || endDate) {
            baseQuery.start_date = {};
            if (startDate) baseQuery.start_date.$gte = new Date(startDate);
            if (endDate) baseQuery.start_date.$lte = new Date(endDate);
        }

        let searchConditions = [];
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            searchConditions = [
                { activity_subject: searchRegex },
                { description: searchRegex },
                { general_activity: searchRegex },
                { activity_type: searchRegex },
                { notes: searchRegex }
            ];
        }

        if (searchConditions.length > 0) {
            query = {
                $and: [
                    baseQuery,
                    { $or: searchConditions }
                ]
            };
        } else {
            query = baseQuery;
        }

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade email_address')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(itemsPerPage);

        const totalActivities = await Activity.countDocuments(query);
        const totalPages = Math.ceil(totalActivities / itemsPerPage);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activitiesWithStatus.length,
            total: totalActivities,
            pagination: {
                current: currentPage,
                pages: totalPages,
                limit: itemsPerPage,
                total: totalActivities
            },
            search: {
                query: search,
                general_activity,
                activity_type,
                startDate,
                endDate,
                startTime,
                endTime,
                viewMode
            },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error("❌ ERREUR searchActivities:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la recherche des activités" }] 
        });
    }
};

const addIdentifiedUser = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { userId } = req.body;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const userToAdd = await User.findById(userId);
        if (!userToAdd) {
            return res.status(404).json({ errors: [{ msg: 'Utilisateur non trouvé' }] });
        }

        const alreadyIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user.toString() === userId
        );

        if (!alreadyIdentified) {
            activity.identified_users.push({
                user: userToAdd._id,
                name: userToAdd.name,
                email: userToAdd.email_address,
                current: userToAdd.current_career_plan,
                profile_picture: userToAdd.profile_picture || null,
                current_career_plan: userToAdd.current_career_plan,
                grade: userToAdd.grade
            });
            await activity.save();
        }

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié ajouté avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Add identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de l'utilisateur identifié" }] });
    }
};

const removeIdentifiedUser = async (req, res) => {
    try {
        const { activityId, userId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        activity.identified_users = activity.identified_users.filter(identifiedUser =>
            identifiedUser.user.toString() !== userId
        );

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié retiré avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Remove identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du retrait de l'utilisateur identifié" }] });
    }
};

const getAdminStats = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ errors: [{ msg: "Accès réservé aux administrateurs" }] });
        }

        const { startDate, endDate, userId, timeRange = 'all' } = req.query;

        let matchStage = { is_published: true };

        const now = new Date();
        let dateFilter = {};

        switch (timeRange) {
            case 'week':
                dateFilter.$gte = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateFilter.$gte = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            case 'year':
                dateFilter.$gte = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            default:
                break;
        }

        if (Object.keys(dateFilter).length > 0) {
            matchStage.createdAt = dateFilter;
        }

        if (startDate || endDate) {
            matchStage.start_date = {};
            if (startDate) matchStage.start_date.$gte = new Date(startDate);
            if (endDate) matchStage.start_date.$lte = new Date(endDate);
        }

        if (userId) {
            matchStage.user = userId;
        }

        const stats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalActivities: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    totalActivities: 1,
                    totalUsers: { $size: "$totalUsers" },
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const activitiesByType = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$general_activity",
                    count: { $sum: 1 },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    type: "$_id",
                    count: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const userStats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$user",
                    activityCount: { $sum: 1 },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            { $sort: { activityCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    user: { $arrayElemAt: ["$userInfo", 0] },
                    activityCount: 1,
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const result = {
            generalStats: stats[0] || {
                totalActivities: 0,
                totalUsers: 0,
                totalLikes: 0,
                totalComments: 0,
                totalDuration: 0
            },
            activitiesByType: activitiesByType,
            topUsers: userStats,
            timeRange: timeRange
        };

        res.status(200).json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error("❌ Get admin stats error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des statistiques" }] });
    }
};

const markAllActivitiesAsViewed = async (req, res) => {
    try {
        const userId = req.user.id;
        
        const updatedCount = await ActivityViewService.markAllActivitiesAsViewed(userId);

        res.status(200).json({
            success: true,
            message: `${updatedCount} activités marquées comme consultées`,
            updatedCount
        });

    } catch (error) {
        console.error("❌ Mark all activities as viewed error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du marquage des activités" }] });
    }
};

const getActivityFile = async (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(__dirname, '../uploads/activities', filename);
        
        console.log('📁 ACTIVITÉ - Tentative accès fichier:', filename);
        console.log('📍 ACTIVITÉ - Chemin complet:', filePath);

        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ - Fichier non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                error: 'Fichier non trouvé'
            });
        }

        const stats = fs.statSync(filePath);
        console.log('✅ ACTIVITÉ - Fichier trouvé - Taille:', stats.size, 'bytes');

        const mimeType = getMimeType(filename);
        
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 
            req.query.download === 'true' 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ - Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur lors de la lecture du fichier'
            });
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ - Erreur serveur fichier:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
};

// ✅ EXPORTS COMPLETS AVEC getActivityFileBlob
module.exports = {
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    deleteActivityFile,
    getActivityFileInfo,
    getActivityFile,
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
    
    // ✅ FONCTIONS AMÉLIORÉES POUR LES FICHIERS
    getActivityFileDirect,   
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles,
    cleanupUploadedFiles,
    generateBlobUrl,
    handleFileUpload,
    getFileType,
    getMimeType,
    
    // ✅ NOUVELLE FONCTION BLOB POUR ACTIVITÉS
    getActivityFileBlob
};
*/

/*********************OK FINIS***************************************** */


// controllers/activity.controller.js - VERSION COMPLÈTE CORRIGÉE

const Activity = require("../models/Activity");
const User = require("../models/User");
const NotificationActivityService = require("../services/notificationActivityService");
const ActivityViewService = require("../services/activityViewService");
const path = require('path');
const fs = require('fs');

// ✅ Vérification que les modèles sont bien chargés
console.log('🟢 Loading Enhanced Activity Controller...');
console.log('📦 Activity Model:', typeof Activity);
console.log('📦 User Model:', typeof User);


// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES DE FICHIERS
const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    if (mimeType.includes('text/')) return 'document';
    return 'autre';
};

// ✅ FONCTION UTILITAIRE AMÉLIORÉE POUR LES TYPES MIME
function getMimeType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.txt': 'text/plain',
        '.zip': 'application/zip',
        '.rar': 'application/x-rar-compressed',
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.mpg': 'video/mpeg',
        '.mpeg': 'video/mpeg'
    };
    return mimeTypes[ext] || 'application/octet-stream';
}


// ✅ FONCTION AMÉLIORÉE POUR CRÉER DES BLOB URLs (comme Library)
const getActivityFileBlob = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('🔗 ACTIVITÉ BLOB - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ BLOB - Fichier non trouvé:', filename);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ BLOB - Fichier trouvé:', {
            filename,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS POUR BLOB
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Type, Content-Length, Content-Disposition');

        // ✅ STREAMER LE FICHIER (meilleur pour la mémoire)
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ BLOB - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ BLOB - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur lors de la récupération du fichier' }]
            });
        }
    }
};


// ✅ CORRECTION COMPLÈTE DE handleFileUpload
const handleFileUpload = async (files) => {
    const uploads = [];
    
    if (files && files.length > 0) {
        for (const file of files) {
            // ✅ DÉTERMINER LE TYPE DE FICHIER
            let folder = 'other';
            if (file.mimetype.startsWith('image/')) folder = 'images';
            else if (file.mimetype.startsWith('video/')) folder = 'videos';
            else if (file.mimetype.includes('pdf') || file.mimetype.includes('document') || file.mimetype.includes('text')) folder = 'documents';
            else if (file.mimetype.includes('presentation') || file.mimetype.includes('powerpoint')) folder = 'presentations';
            
            // ✅ CRÉER LE CHEMIN RELATIF
            const relativePath = `uploads/activities/${folder}/${file.filename}`;
            const absolutePath = path.join(__dirname, '..', relativePath);
            
            // ✅ STRUCTURE SIMPLIFIÉE SANS DÉPENDANCE À L'ACTIVITÉ
            const fileData = {
                filename: file.filename,
                originalName: file.originalname,
                filePath: relativePath,
                absolutePath: absolutePath,
                file_type: getFileType(file.mimetype),
                file_size: file.size,
                mimeType: file.mimetype,
                upload_date: new Date(),
                folder: folder
            };
            
            uploads.push(fileData);
            
            console.log('✅ Fichier traité pour activité:', {
                filename: fileData.filename,
                originalName: fileData.originalName,
                type: fileData.file_type,
                size: fileData.file_size
            });
        }
    }
    
    return uploads;
};


// ✅ FONCTION POUR GÉNÉRER L'URL BLOB (pour usage futur si nécessaire)
const generateBlobUrl = async (filename) => {
    try {
        // Chercher le fichier dans tous les sous-dossiers possibles
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];
        
        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ Fichier non trouvé pour blob:', filename);
            return null;
        }

        // En environnement Node, on retourne le chemin d'accès direct
        // Le frontend utilisera les endpoints d'API pour récupérer les fichiers
        const directUrl = `/api/activity/files/direct/${filename}`;
        
        console.log('✅ URL directe générée:', directUrl);
        return directUrl;
        
    } catch (error) {
        console.error('❌ Erreur génération URL:', error);
        return null;
    }
};


// ✅ FONCTION DE NETTOYAGE DES FICHIERS
const cleanupUploadedFiles = async (files) => {
    if (!files || files.length === 0) return;
    
    console.log('🧹 Nettoyage des fichiers uploadés...');
    
    for (const file of files) {
        try {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
                console.log(`✅ Fichier nettoyé: ${file.filename}`);
            }
        } catch (cleanupError) {
            console.error(`❌ Erreur nettoyage fichier ${file.filename}:`, cleanupError);
        }
    }
};


// ✅ FONCTION DIRECTE AMÉLIORÉE (comme library)
const getActivityFileDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        
        console.log('📁 ACTIVITÉ DIRECT - Fichier demandé:', filename);
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Nom de fichier invalide' }]
            });
        }

        // ✅ CHERCHER DANS TOUS LES SOUS-DOSSIERS
        const possiblePaths = [
            path.join(__dirname, '../uploads/activities/documents', filename),
            path.join(__dirname, '../uploads/activities/images', filename),
            path.join(__dirname, '../uploads/activities/videos', filename),
            path.join(__dirname, '../uploads/activities/presentations', filename),
            path.join(__dirname, '../uploads/activities/other', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            console.error('❌ ACTIVITÉ DIRECT - Fichier non trouvé:', filename);
            console.log('📍 Chemins vérifiés:', possiblePaths);
            return res.status(404).json({
                success: false,
                errors: [{ msg: 'Fichier non trouvé sur le serveur' }]
            });
        }

        const stats = fs.statSync(filePath);
        const mimeType = getMimeType(filename);

        console.log('✅ ACTIVITÉ DIRECT - Fichier trouvé:', {
            filename,
            path: filePath,
            size: stats.size,
            mimeType
        });

        // ✅ CONFIGURATION DES HEADERS
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        
        // Déterminer si c'est un téléchargement ou une consultation
        const isDownload = req.query.download === 'true';
        res.setHeader('Content-Disposition', 
            isDownload 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );
        
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache 24h

        // Stream le fichier
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DIRECT - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: 'Erreur lors de la lecture du fichier' }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DIRECT - Erreur serveur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: 'Erreur serveur' }]
            });
        }
    }
};

// ✅ FONCTION POUR CONSULTATION AMÉLIORÉE
const viewActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('👁️ ACTIVITÉ VIEW - Activity:', activityId, 'File:', fileId, 'User:', req.user?._id);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ VIEW - Recherche alternative du fichier...');
            
            // ✅ TENTATIVE DE RÉCUPÉRATION DANS LES SOUS-DOSSIERS
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ VIEW - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ VIEW - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);
        const mimeType = file.mimeType || getMimeType(file.filename);

        console.log('✅ ACTIVITÉ VIEW - Fichier accessible:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            mimeType,
            path: filePath
        });

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ VIEW - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors de la consultation" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ VIEW - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors de la consultation" }]
            });
        }
    }
};

// ✅ FONCTION POUR TÉLÉCHARGEMENT AMÉLIORÉE
const downloadActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;
        
        console.log('⬇️ ACTIVITÉ DOWNLOAD - Activity:', activityId, 'File:', fileId);

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Activité non trouvée" }]
            });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canDownload = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canDownload) {
            return res.status(403).json({
                success: false,
                errors: [{ msg: "Accès non autorisé à ce fichier" }]
            });
        }

        const file = activity.uploads.find(upload => 
            upload._id.toString() === fileId || upload.filename === fileId
        );
        
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{ msg: "Fichier non trouvé dans l'activité" }]
            });
        }

        // ✅ UTILISER LE CHEMIN ABSOLU
        let filePath = file.absolutePath;
        
        if (!filePath || !fs.existsSync(filePath)) {
            console.log('🔄 ACTIVITÉ DOWNLOAD - Recherche alternative du fichier...');
            
            const possiblePaths = [
                file.absolutePath,
                path.join(__dirname, '../uploads/activities/documents', file.filename),
                path.join(__dirname, '../uploads/activities/images', file.filename),
                path.join(__dirname, '../uploads/activities/videos', file.filename),
                path.join(__dirname, '../uploads/activities/presentations', file.filename),
                path.join(__dirname, '../uploads/activities/other', file.filename),
                path.join(__dirname, '../uploads/activities', file.filename)
            ];
            
            let recoveredPath = null;
            for (const possiblePath of possiblePaths) {
                if (possiblePath && fs.existsSync(possiblePath)) {
                    recoveredPath = possiblePath;
                    break;
                }
            }
            
            if (!recoveredPath) {
                console.error('❌ ACTIVITÉ DOWNLOAD - Fichier physique non trouvé:', file.filename);
                return res.status(404).json({
                    success: false,
                    errors: [{ msg: "Fichier non disponible sur le serveur" }]
                });
            }
            
            console.log('🔄 ACTIVITÉ DOWNLOAD - Fichier récupéré:', recoveredPath);
            filePath = recoveredPath;
        }

        const stats = fs.statSync(filePath);

        console.log('✅ ACTIVITÉ DOWNLOAD - Fichier prêt:', {
            filename: file.filename,
            originalName: file.originalName,
            size: stats.size,
            path: filePath
        });

        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-File-Name', encodeURIComponent(file.originalName));
        res.setHeader('X-File-Size', stats.size);
        res.setHeader('X-File-Type', file.mimeType || getMimeType(file.filename));

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ DOWNLOAD - Erreur streaming:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{ msg: "Erreur lors du téléchargement" }]
                });
            }
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ DOWNLOAD - Erreur:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{ msg: "Erreur lors du téléchargement" }]
            });
        }
    }
};

// ✅ CREATE ACTIVITY - VERSION CORRIGÉE (seulement cette fonction)
const createActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Données reçues:', req.body);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Fichiers reçus:', req.files);
        console.log('🟢 CONTROLLER CREATE ACTIVITY: Utilisateur:', req.user.id);

        const {
            general_activity,
            activity_type,
            start_date,
            start_time,
            end_date,
            end_time,
            activity_subject,
            description,
            notes,
            visibility,
            identified_users_ids
        } = req.body;

        // Validation des champs requis
        if (!general_activity || !activity_type || !activity_subject || !start_date || !end_date) {
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(400).json({
                errors: [{ msg: 'Tous les champs obligatoires doivent être remplis' }]
            });
        }

        // ✅ CORRECTION CRITIQUE : Gestion de identified_users_ids
        let identifiedUsersData = [];
        
        if (identified_users_ids) {
            console.log('🔍 identified_users_ids reçu:', identified_users_ids, 'Type:', typeof identified_users_ids);
            
            try {
                // Si c'est une chaîne "[]", traiter comme tableau vide
                if (identified_users_ids === '[]' || identified_users_ids === '' || identified_users_ids === 'EMPTY_ARRAY') {
                    identifiedUsersData = [];
                    console.log('✅ Tableau vide détecté - Aucun utilisateur identifié');
                } 
                // Si c'est une chaîne JSON valide
                else if (typeof identified_users_ids === 'string' && identified_users_ids.startsWith('[')) {
                    try {
                        const parsedIds = JSON.parse(identified_users_ids);
                        if (Array.isArray(parsedIds) && parsedIds.length > 0) {
                            const users = await User.find({ 
                                _id: { $in: parsedIds } 
                            }).select('name email_address current_career_plan profile_picture grade');
                            
                            identifiedUsersData = users.map(user => ({
                                user: user._id,
                                name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                                email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                                current: user.current_career_plan || 'Poste non spécifié',
                                profile_picture: user.profile_picture || null,
                                current_career_plan: user.current_career_plan || '',
                                grade: user.grade || ''
                            }));
                            console.log('✅ Utilisateurs identifiés trouvés:', identifiedUsersData.length);
                        }
                    } catch (parseError) {
                        console.error('❌ Erreur parsing JSON:', parseError);
                        identifiedUsersData = [];
                    }
                }
                // Si c'est un tableau d'IDs directement
                else if (Array.isArray(identified_users_ids) && identified_users_ids.length > 0) {
                    const users = await User.find({ 
                        _id: { $in: identified_users_ids } 
                    }).select('name email_address current_career_plan profile_picture grade');
                    
                    identifiedUsersData = users.map(user => ({
                        user: user._id,
                        name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                        email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                        current: user.current_career_plan || 'Poste non spécifié',
                        profile_picture: user.profile_picture || null,
                        current_career_plan: user.current_career_plan || '',
                        grade: user.grade || ''
                    }));
                    console.log('✅ Utilisateurs identifiés trouvés (tableau direct):', identifiedUsersData.length);
                }
                // Si c'est un seul ID
                else if (typeof identified_users_ids === 'string' && identified_users_ids.length === 24) {
                    try {
                        const user = await User.findById(identified_users_ids)
                            .select('name email_address current_career_plan profile_picture grade');
                        
                        if (user) {
                            identifiedUsersData = [{
                                user: user._id,
                                name: user.name,
                                email: user.email_address,
                                current: user.current_career_plan,
                                profile_picture: user.profile_picture || null,
                                current_career_plan: user.current_career_plan,
                                grade: user.grade
                            }];
                            console.log('✅ Utilisateur identifié unique trouvé');
                        }
                    } catch (userError) {
                        console.error('❌ Erreur recherche utilisateur unique:', userError);
                    }
                }
            } catch (userError) {
                console.error('❌ ERREUR RECHERCHE UTILISATEURS:', userError);
                // Continuer sans les utilisateurs plutôt que d'échouer
                identifiedUsersData = [];
            }
        }

        // ✅ GESTION DES FICHIERS UPLOADÉS
        const uploads = await handleFileUpload(req.files, null);
        uploadedFiles = req.files || [];

        const activityData = {
            general_activity,
            activity_type,
            start_date,
            start_time: start_time || '00:00',
            end_date,
            end_time: end_time || '23:59',
            activity_subject: activity_subject || 'Sans titre',
            description: description || '',
            notes: notes || '',
            visibility: visibility || 'خاص',
            identified_users: identifiedUsersData,
            uploads: uploads,
            user: req.user.id,
            created_by: req.user.id,
            is_published: true
        };

        console.log('📦 DONNÉES ACTIVITÉ PRÊTES:', {
            ...activityData,
            identified_users_count: identifiedUsersData.length,
            uploads_count: uploads.length
        });

        const newActivity = new Activity(activityData);
        const savedActivity = await newActivity.save();
        console.log('✅ ACTIVITÉ SAUVEGARDÉE:', savedActivity._id);

        // ✅ NOTIFICATIONS
        try {
            const creator = await User.findById(req.user.id);
            
            if (savedActivity.visibility === 'عام') {
                await NotificationActivityService.notifyPublicActivity(savedActivity, creator);
                console.log('📢 Notifications publiques envoyées');
            } 
            else if (savedActivity.visibility === 'مستخدمين محددين' && identifiedUsersData.length > 0) {
                await NotificationActivityService.notifyIdentifiedUsers(savedActivity, creator, identifiedUsersData);
                console.log('🎯 Notifications utilisateurs identifiés envoyées');
            }
            
        } catch (notificationError) {
            console.error('⚠️ Erreur envoi notifications:', notificationError);
        }

        await savedActivity.populate('user', 'name profile_picture current_career_plan grade');
        await savedActivity.populate('identified_users.user', 'name profile_picture current_career_plan grade');

        res.status(201).json({
            success: [{ msg: 'Activité créée avec succès' }],
            activity: savedActivity
        });

    } catch (error) {
        console.error('❌ ERREUR CREATE ACTIVITY:', error);
        
        if (uploadedFiles.length > 0) {
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                errors: Object.values(error.errors).map(err => ({
                    msg: err.message,
                    path: err.path
                }))
            });
        }

        res.status(500).json({
            errors: [{ msg: 'Erreur serveur lors de la création de l\'activité' }]
        });
    }
};


// ✅ UPDATE ACTIVITY - VERSION COMPLÈTEMENT CORRIGÉE
const updateActivity = async (req, res) => {
    let uploadedFiles = [];
    
    try {
        const { id } = req.params;
        const { identified_users_ids, ...updateData } = req.body;

        console.log('🔄 UPDATE ACTIVITY - ID:', id);
        console.log('📤 UPDATE ACTIVITY - Données reçues:', Object.keys(updateData));
        console.log('📁 UPDATE ACTIVITY - Fichiers reçus:', req.files ? req.files.length : 0);

        // ✅ VÉRIFICATION CRITIQUE DE L'UTILISATEUR
        if (!req.user || !req.user.id) {
            return res.status(401).json({ errors: [{ msg: "Utilisateur non authentifié" }] });
        }

        // ✅ CHARGER L'ACTIVITÉ AVEC POPULATION MINIMALE
        const activityToUpdate = await Activity.findById(id);
        if (!activityToUpdate) {
            console.log('❌ Activité non trouvée:', id);
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        console.log('🔍 Activité trouvée - User ID:', activityToUpdate.user?.toString());

        // ✅ VÉRIFICATION AUTORISATION SÉCURISÉE
        const currentUserId = req.user.id.toString();
        const activityUserId = activityToUpdate.user?.toString();
        
        const isOwner = activityUserId === currentUserId;
        const isAdminUser = req.user.role === 'admin';

        console.log('🔐 Vérification autorisations:', {
            activityUserId,
            currentUserId,
            isOwner,
            isAdminUser
        });

        if (!isOwner && !isAdminUser) {
            console.log('❌ Accès refusé - Pas le droit de modifier');
            if (req.files && req.files.length > 0) {
                await cleanupUploadedFiles(req.files);
            }
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        // ✅ GESTION DES UTILISATEURS IDENTIFIÉS
        if (identified_users_ids !== undefined) {
            let identifiedUsersData = [];
            
            if (identified_users_ids && identified_users_ids !== '[]' && identified_users_ids !== 'EMPTY_ARRAY') {
                console.log('🔍 identified_users_ids reçu:', identified_users_ids);
                
                try {
                    let userIds = [];
                    
                    // Traitement des différents formats
                    if (Array.isArray(identified_users_ids)) {
                        userIds = identified_users_ids;
                    } else if (typeof identified_users_ids === 'string' && identified_users_ids.startsWith('[')) {
                        userIds = JSON.parse(identified_users_ids);
                    } else {
                        userIds = [identified_users_ids];
                    }
                    
                    // Filtrer les IDs valides
                    const validUserIds = userIds.filter(id => id && id !== '[]' && id !== 'EMPTY_ARRAY');
                    
                    if (validUserIds.length > 0) {
                        const users = await User.find({ 
                            _id: { $in: validUserIds } 
                        }).select('name email_address current_career_plan profile_picture grade');
                        
                        identifiedUsersData = users.map(user => ({
                            user: user._id,
                            name: user.name || `Utilisateur ${user._id.toString().slice(-6)}`,
                            email: user.email_address || `${user.name?.replace(/\s+/g, '').toLowerCase() || 'user'}@example.com`,
                            current: user.current_career_plan || 'Poste non spécifié',
                            profile_picture: user.profile_picture || null,
                            current_career_plan: user.current_career_plan || '',
                            grade: user.grade || ''
                        }));
                    }
                } catch (error) {
                    console.error('❌ Erreur traitement utilisateurs identifiés:', error);
                }
            }
            
            updateData.identified_users = identifiedUsersData;
            console.log('👥 Utilisateurs identifiés mis à jour:', identifiedUsersData.length);
        }

        // ✅ GESTION DES FICHIERS - VERSION SÉCURISÉE
        if (req.files && req.files.length > 0) {
            console.log(`📁 ${req.files.length} fichier(s) reçu(s) pour mise à jour`);
            
            try {
                // ✅ APPEL SÉCURISÉ - PAS DE DÉPENDANCE À L'ACTIVITÉ
                const newUploads = await handleFileUpload(req.files);
                
                const existingUploads = activityToUpdate.uploads || [];
                updateData.uploads = [...existingUploads, ...newUploads];
                
                uploadedFiles = req.files;
                
                console.log('✅ Fichiers traités avec succès:', {
                    anciensFichiers: existingUploads.length,
                    nouveauxFichiers: newUploads.length,
                    totalFichiers: updateData.uploads.length
                });
                
            } catch (fileError) {
                console.error('❌ Erreur traitement fichiers:', fileError);
                // Continuer sans les nouveaux fichiers plutôt que d'échouer
                updateData.uploads = activityToUpdate.uploads || [];
            }
        } else {
            // Si aucun nouveau fichier, conserver les fichiers existants
            updateData.uploads = activityToUpdate.uploads || [];
            console.log('📭 Aucun nouveau fichier - conservation des fichiers existants:', updateData.uploads.length);
        }

        console.log('📦 Données finales pour mise à jour:', {
            champs: Object.keys(updateData),
            identified_users_count: updateData.identified_users?.length || 0,
            uploads_count: updateData.uploads?.length || 0
        });

        // ✅ MISE À JOUR AVEC GESTION D'ERREUR
        const updatedActivity = await Activity.findByIdAndUpdate(
            id,
            updateData,
            { 
                new: true, 
                runValidators: true,
                context: 'query' // ✅ Améliore la validation
            }
        )
        .populate('user', 'name profile_picture current_career_plan grade')
        .populate({
            path: 'identified_users.user',
            select: 'name profile_picture current_career_plan grade email_address'
        });

        if (!updatedActivity) {
            throw new Error('Échec de la mise à jour de l\'activité');
        }

        console.log('✅ ACTIVITÉ MISE À JOUR AVEC SUCCÈS:', {
            id: updatedActivity._id,
            fichiers: updatedActivity.uploads.length,
            utilisateursIdentifiés: updatedActivity.identified_users.length
        });

        res.status(200).json({
            success: [{ msg: "Activité mise à jour avec succès" }],
            activity: updatedActivity
        });

    } catch (error) {
        console.error("❌ ERREUR CRITIQUE Update activity:", error);
        
        // ✅ NETTOYAGE DES FICHIERS UPLOADÉS EN CAS D'ERREUR
        if (uploadedFiles.length > 0) {
            console.log('🧹 Nettoyage des fichiers uploadés suite à erreur...');
            await cleanupUploadedFiles(uploadedFiles);
        }
        
        // ✅ GESTION DES ERREURS DE VALIDATION
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => ({
                msg: err.message,
                path: err.path
            }));
            console.error('❌ Erreurs de validation:', validationErrors);
            return res.status(400).json({ errors: validationErrors });
        }
        
        // ✅ ERREUR GÉNÉRIQUE
        res.status(400).json({ 
            errors: [{ msg: "Impossible de mettre à jour l'activité: " + error.message }]
        });
    }
};

// ✅ GET ALL ACTIVITIES - VERSION AMÉLIORÉE
const getAllActivities = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('📥 GET ALL ACTIVITIES - User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        if (!isAdminUser) {
            query.$or = [
                { visibility: 'عام' },
                { visibility: 'خاص', user: currentUserId },
                { visibility: 'مستخدمين محددين', "identified_users.user": currentUserId },
                { user: currentUserId }
            ];
            console.log('🔍 GET ALL ACTIVITIES - Mode utilisateur normal');
        } else {
            console.log('👑 GET ALL ACTIVITIES - Mode admin: accès à TOUTES les activités');
        }

        console.log('🔍 GET ALL ACTIVITIES - Query:', JSON.stringify(query));

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithLikeStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes.some(like => {
                if (!like) return false;
                return like._id?.toString() === currentUserIdStr || like.toString() === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            if (isAdminUser) {
                console.log(`👑 ADMIN - Activité ${activityObj._id}: ${activityObj.activity_subject}`);
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithLikeStatus,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get all activities error:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la récupération des activités" }]
        });
    }
};

// ✅ GET FILTERED ACTIVITIES - FONCTION AMÉLIORÉE
const getFilteredActivities = async (req, res) => {
    try {
        const {
            viewMode = 'all',
            activityType,
            startDate,
            endDate,
            startTime,
            endTime,
            search,
            page = 1,
            limit = 20
        } = req.query;

        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        
        console.log('🎯 GET FILTERED ACTIVITIES - ViewMode:', viewMode, 'User ID:', currentUserId);
        console.log('👑 IS ADMIN:', isAdminUser);

        let query = { is_published: true };

        // Gestion des viewModes
        if (viewMode === 'identified' && currentUserId) {
            query["identified_users.user"] = currentUserId;
            console.log('🎯 MODE IDENTIFIÉ - Filtrage par utilisateur identifié');
        }
        else if (viewMode === 'my' && currentUserId) {
            query.user = currentUserId;
            console.log('👤 MODE MES ACTIVITÉS - Filtrage par créateur');
        }
        else if (viewMode === 'public') {
            query.visibility = 'عام';
            console.log('🌍 MODE PUBLIC - Filtrage par visibilité publique');
        }
        else {
            // Mode 'all' - voir toutes les activités selon les permissions
            if (!isAdminUser) {
                query.$or = [
                    { visibility: 'عام' }, // Public
                    { user: currentUserId }, // Mes activités
                    { "identified_users.user": currentUserId } // Activités où je suis identifié
                ];
                console.log('📁 MODE TOUT - Filtrage par permissions utilisateur normal');
            } else {
                console.log('👑 MODE ADMIN - Accès à TOUTES les activités SANS restriction');
                // Pas de restriction pour l'admin - il voit tout
            }
        }

        // Autres filtres
        if (activityType) {
            query.general_activity = activityType;
            console.log('🔧 Filtre type activité:', activityType);
        }

        // Filtrage par date
        if (startDate || endDate) {
            query.start_date = {};
            if (startDate) {
                query.start_date.$gte = new Date(startDate);
                console.log('📅 Filtre date début:', startDate);
            }
            if (endDate) {
                query.start_date.$lte = new Date(endDate);
                console.log('📅 Filtre date fin:', endDate);
            }
        }

        // Recherche texte
        if (search) {
            const searchConditions = [
                { activity_subject: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { general_activity: { $regex: search, $options: 'i' } },
                { activity_type: { $regex: search, $options: 'i' } }
            ];

            // Combinaison des conditions
            if (query.$or || query.$and) {
                query = {
                    $and: [
                        query,
                        { $or: searchConditions }
                    ]
                };
            } else {
                query.$or = searchConditions;
            }
            console.log('🔍 Recherche texte:', search);
        }

        console.log('🔍 QUERY FINAL:', JSON.stringify(query, null, 2));

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await Activity.countDocuments(query);

        console.log('📥 ACTIVITÉS TROUVÉES:', activities.length);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activities.length,
            total: total,
            pagination: {
                current: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum
            },
            filters: { viewMode, activityType, startDate, endDate, startTime, endTime, search },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error('❌ ERREUR getFilteredActivities:', error);
        res.status(500).json({ 
            errors: [{ msg: 'Erreur serveur lors du filtrage des activités' }] 
        });
    }
};

// ✅ GET ACTIVITY BY ID - VERSION AMÉLIORÉE
const getActivityById = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('comments.replies.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à cette activité" }] });
        }

        try {
            await ActivityViewService.markActivityAsViewed(activity._id, currentUserId);
            console.log(`👁️ Activité ${activity._id} marquée comme vue par ${currentUserId}`);
        } catch (viewError) {
            console.error('⚠️ Erreur marquage activité vue:', viewError);
        }

        const activityObj = activity.toObject();
        
        activityObj.userHasLiked = activity.likes.some(like => 
            like._id?.toString() === currentUserId || like.toString() === currentUserId
        );
        
        activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === currentUserId
        );

        res.status(200).json({
            success: true,
            activity: activityObj,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get activity by ID error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY - VERSION AMÉLIORÉE
const deleteActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette activité" }] });
        }

        if (activity.uploads && activity.uploads.length > 0) {
            console.log(`🗑️ Suppression des fichiers de l'activité ${activityId}`);
            
            for (const file of activity.uploads) {
                try {
                    const filePath = file.absolutePath || path.join(__dirname, '../uploads/activities', file.filename);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log(`✅ Fichier supprimé: ${file.filename}`);
                    }
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${file.filename}:`, fileError);
                }
            }
        }

        await Activity.findByIdAndDelete(activityId);

        res.status(200).json({
            success: [{ msg: "Activité supprimée avec succès" }]
        });

    } catch (error) {
        console.error("❌ Delete activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de l'activité" }] });
    }
};

// ✅ DELETE ACTIVITY FILE - VERSION AMÉLIORÉE
const deleteActivityFile = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';

        if (!isOwner && !isAdminUser) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const fileToDelete = activity.uploads.id(fileId);
        if (!fileToDelete) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        let fileDeleted = false;
        const possiblePaths = [
            fileToDelete.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/images', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/videos', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/presentations', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities/other', fileToDelete.filename),
            path.join(__dirname, '../uploads/activities', fileToDelete.filename)
        ];

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    console.log(`✅ Fichier physique supprimé: ${filePath}`);
                    fileDeleted = true;
                    break;
                } catch (fileError) {
                    console.error(`❌ Erreur suppression fichier ${filePath}:`, fileError);
                }
            }
        }

        if (!fileDeleted) {
            console.warn('⚠️ Aucun fichier physique trouvé pour suppression:', fileToDelete.filename);
        }

        fileToDelete.remove();
        await activity.save();

        res.status(200).json({
            success: [{ msg: "Fichier supprimé avec succès" }],
            activity: activity
        });

    } catch (error) {
        console.error("❌ Delete activity file error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du fichier" }] });
    }
};

// ✅ GET ACTIVITY FILE INFO - VERSION AMÉLIORÉE
const getActivityFileInfo = async (req, res) => {
    try {
        const { activityId, fileId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: "Activité non trouvée" }] });
        }

        const file = activity.uploads.id(fileId);
        if (!file) {
            return res.status(404).json({ errors: [{ msg: "Fichier non trouvé" }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canView = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canView) {
            return res.status(403).json({ errors: [{ msg: "Accès non autorisé à ce fichier" }] });
        }

        const possiblePaths = [
            file.absolutePath,
            path.join(__dirname, '../uploads/activities/documents', file.filename),
            path.join(__dirname, '../uploads/activities/images', file.filename),
            path.join(__dirname, '../uploads/activities/videos', file.filename),
            path.join(__dirname, '../uploads/activities/presentations', file.filename),
            path.join(__dirname, '../uploads/activities/other', file.filename),
            path.join(__dirname, '../uploads/activities', file.filename)
        ];

        let fileExists = false;
        let physicalPath = null;
        let fileStats = null;

        for (const filePath of possiblePaths) {
            if (filePath && fs.existsSync(filePath)) {
                fileExists = true;
                physicalPath = filePath;
                fileStats = fs.statSync(filePath);
                break;
            }
        }

        const fileInfo = {
            ...file.toObject(),
            fileExists,
            accessibleUrl: `/api/activity/files/direct/${file.filename}`,
            viewUrl: `/api/activity/files/${activityId}/view/${fileId}`,
            downloadUrl: `/api/activity/files/${activityId}/download/${fileId}`,
            directUrl: `/api/activity/files/direct/${file.filename}`,
            physicalPath: fileExists ? physicalPath : null,
            fileSize: fileExists ? fileStats.size : null,
            lastModified: fileExists ? fileStats.mtime : null
        };

        res.status(200).json({
            success: true,
            file: fileInfo
        });

    } catch (error) {
        console.error("❌ Get activity file info error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des informations du fichier" }] });
    }
};

// ✅ FONCTION POUR TESTER L'ACCÈS AUX FICHIERS
const testActivityFiles = async (req, res) => {
    try {
        const baseDir = path.join(__dirname, '../uploads/activities');
        
        if (!fs.existsSync(baseDir)) {
            return res.status(404).json({
                success: false,
                error: 'Dossier activités non trouvé',
                path: baseDir
            });
        }

        const subfolders = ['documents', 'images', 'videos', 'presentations', 'other'];
        const structure = {};
        let totalFiles = 0;

        for (const folder of subfolders) {
            const folderPath = path.join(baseDir, folder);
            try {
                if (fs.existsSync(folderPath)) {
                    const files = fs.readdirSync(folderPath);
                    structure[folder] = {
                        path: folderPath,
                        fileCount: files.length,
                        files: files.slice(0, 5).map(filename => {
                            const filePath = path.join(folderPath, filename);
                            try {
                                const stats = fs.statSync(filePath);
                                return {
                                    filename,
                                    size: stats.size,
                                    modified: stats.mtime,
                                    accessible: true
                                };
                            } catch (error) {
                                return {
                                    filename,
                                    error: error.message,
                                    accessible: false
                                };
                            }
                        })
                    };
                    totalFiles += files.length;
                } else {
                    structure[folder] = {
                        path: folderPath,
                        fileCount: 0,
                        error: 'Dossier non existant'
                    };
                }
            } catch (error) {
                structure[folder] = {
                    path: folderPath,
                    error: error.message
                };
            }
        }

        res.json({
            success: true,
            message: 'Structure des fichiers activités analysée',
            baseDirectory: baseDir,
            totalFiles,
            structure
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Erreur accès dossier activités',
            details: error.message
        });
    }
};

// ✅ LES AUTRES FONCTIONS EXISTANTES (conservées pour compatibilité)
const likeActivity = async (req, res) => {
    try {
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const userHasLiked = activity.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            activity.likes = activity.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
            activity.engagement_metrics.likes_count = Math.max(0, activity.engagement_metrics.likes_count - 1);
        } else {
            activity.likes.push(req.user.id);
            activity.engagement_metrics.likes_count += 1;

            try {
                const likerUser = await User.findById(req.user.id);
                await NotificationActivityService.notifyActivityLike(activity, likerUser, activity.user);
                console.log('❤️ Notification like envoyée');
            } catch (notificationError) {
                console.error('⚠️ Erreur notification like:', notificationError);
            }
        }

        await activity.save();
        await activity.populate('likes', 'name profile_picture current_career_plan grade _id');

        const finalUserHasLiked = activity.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Activité likée" }],
            activity: {
                _id: activity._id,
                likes: activity.likes,
                engagement_metrics: activity.engagement_metrics,
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like activity error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like" }] });
    }
};

const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const activityId = req.params.id;

        const activity = await Activity.findById(activityId)
            .populate('user', 'name profile_picture');

        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de commenter cette activité" }] });
        }

        activity.comments.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const commenter = await User.findById(req.user.id);
            await NotificationActivityService.notifyNewComment(activity, commenter, activity.user, content);
            console.log('💬 Notification commentaire envoyée');
        } catch (notificationError) {
            console.error('⚠️ Erreur notification commentaire:', notificationError);
        }

        await activity.populate('comments.user', 'name profile_picture current_career_plan grade');
        const newComment = activity.comments[activity.comments.length - 1];

        res.status(201).json({
            success: [{ msg: "Commentaire ajouté avec succès" }],
            comment: newComment
        });
    } catch (error) {
        console.error("❌ Add comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout du commentaire" }] });
    }
};

const getUserActivities = async (req, res) => {
    try {
        const { userId } = req.params;
        const isAdminUser = req.user.role === 'admin';

        let visibilityQuery = {
            user: userId,
            is_published: true
        };

        if (!isAdminUser) {
            visibilityQuery.$or = [
                { visibility: 'عام' },
                { user: req.user.id },
                { "identified_users.user": req.user.id }
            ];
        }

        const activities = await Activity.find(visibilityQuery)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length,
            isAdmin: isAdminUser
        });
    } catch (error) {
        console.error("❌ Get user activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités utilisateur" }] });
    }
};

const getUsersForMention = async (req, res) => {
    try {
        const users = await User.find(
            { _id: { $ne: req.user.id } },
            'name profile_picture current_career_plan email_address grade'
        )
            .sort({ name: 1 })
            .limit(50);

        const formattedUsers = users.map(user => ({
            _id: user._id,
            name: user.name,
            email: user.email_address,
            current: user.current_career_plan,
            profile_picture: user.profile_picture,
            current_career_plan: user.current_career_plan,
            grade: user.grade
        }));

        res.status(200).json({
            success: true,
            users: formattedUsers,
            count: users.length
        });

    } catch (error) {
        console.error("❌ Get users for mention error:", error);
        res.status(500).json({
            success: false,
            errors: [{ msg: "Erreur lors de la récupération des utilisateurs" }]
        });
    }
};

// controllers/activity.controller.js - CORRECTIONS DES PARAMÈTRES

// ✅ REPLY TO COMMENT - CORRECTION DES PARAMÈTRES
const replyToComment = async (req, res) => {
    try {
        const { id: activityId, commentId } = req.params; // ✅ Correction: 'id' au lieu de 'activityId'
        const { content } = req.body;

        console.log('🟢 REPLY TO COMMENT - Paramètres reçus:', {
            activityId,
            commentId,
            content,
            user: req.user?.id
        });

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const parentComment = activity.comments.id(commentId);
        if (!parentComment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const currentUserId = req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        
        const canComment = isAdminUser ||
            activity.visibility === 'عام' ||
            activity.user._id.toString() === currentUserId ||
            activity.identified_users.some(identifiedUser => 
                identifiedUser.user && identifiedUser.user.toString() === currentUserId
            );

        if (!canComment) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de répondre à ce commentaire" }] });
        }

        parentComment.replies.push({
            user: req.user.id,
            content
        });

        activity.engagement_metrics.comments_count += 1;
        await activity.save();

        try {
            const replier = await User.findById(req.user.id);
            const commentOwner = await User.findById(parentComment.user);
            
            if (commentOwner) {
                await NotificationActivityService.notifyCommentReply(
                    activity, 
                    replier, 
                    commentOwner, 
                    content, 
                    parentComment.content
                );
            }
        } catch (notificationError) {
            console.error('⚠️ Erreur notification réponse:', notificationError);
        }

        await activity.populate('comments.replies.user', 'name profile_picture current_career_plan grade');
        const updatedComment = activity.comments.id(commentId);
        const newReply = updatedComment.replies[updatedComment.replies.length - 1];

        res.status(201).json({
            success: [{ msg: "Réponse ajoutée avec succès" }],
            reply: newReply
        });
    } catch (error) {
        console.error("❌ Reply to comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de la réponse" }] });
    }
};

// ✅ LIKE COMMENT - CORRECTION DES PARAMÈTRES
const likeComment = async (req, res) => {
    try {
        const { id: activityId, commentId } = req.params; // ✅ Correction: 'id' au lieu de 'activityId'

        console.log('🟢 LIKE COMMENT - Paramètres reçus:', {
            activityId,
            commentId,
            user: req.user?.id
        });

        const activity = await Activity.findById(activityId);
        if (!activity) {
            console.log('❌ Activité non trouvée:', activityId);
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        if (!comment.likes) {
            comment.likes = [];
        }

        const userHasLiked = comment.likes.some(likeId =>
            likeId.toString() === req.user.id.toString()
        );

        if (userHasLiked) {
            comment.likes = comment.likes.filter(
                likeId => likeId.toString() !== req.user.id.toString()
            );
        } else {
            comment.likes.push(req.user.id);
        }

        await activity.save();
        
        // ✅ CORRECTION : Populer les likes et retourner le commentaire COMPLET
        await activity.populate('comments.likes', 'name profile_picture current_career_plan grade _id');
        const updatedComment = activity.comments.id(commentId);

        const finalUserHasLiked = updatedComment.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        // ✅ CORRECTION : Retourner le commentaire complet avec userHasLiked
        res.status(200).json({
            success: [{ msg: userHasLiked ? "Like retiré" : "Commentaire liké" }],
            comment: {
                ...updatedComment.toObject(),
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like du commentaire" }] });
    }
};

// ✅ LIKE REPLY - CORRECTION DES PARAMÈTRES
const likeReply = async (req, res) => {
    try {
        const { id: activityId, commentId, replyId } = req.params; // ✅ Correction: 'id' au lieu de 'activityId'

        console.log('🟢 LIKE REPLY - Paramètres reçus:', {
            activityId,
            commentId,
            replyId,
            user: req.user?.id
        });

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        if (!reply.likes) {
            reply.likes = [];
        }

        const userIndex = reply.likes.findIndex(
            userId => userId.toString() === req.user.id.toString()
        );

        if (userIndex > -1) {
            reply.likes.splice(userIndex, 1);
        } else {
            reply.likes.push(req.user.id);
        }

        await activity.save();

        // ✅ CORRECTION : Populer les likes et retourner la réponse COMPLÈTE
        await activity.populate('comments.replies.likes', 'name profile_picture current_career_plan grade _id');
        const updatedReply = comment.replies.id(replyId);

        const finalUserHasLiked = updatedReply.likes.some(like =>
            like._id.toString() === req.user.id.toString()
        );

        // ✅ CORRECTION : Retourner la réponse complète avec userHasLiked
        res.status(200).json({
            success: [{ msg: "Like sur réponse mis à jour" }],
            reply: {
                ...updatedReply.toObject(),
                userHasLiked: finalUserHasLiked
            }
        });
    } catch (error) {
        console.error("❌ Like reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du like de la réponse" }] });
    }
};

// ✅ DELETE COMMENT - CORRECTION DES PARAMÈTRES
const deleteComment = async (req, res) => {
    try {
        const { id: activityId, commentId } = req.params; // ✅ Correction: 'id' au lieu de 'activityId'

        console.log('🟢 DELETE COMMENT - Paramètres reçus:', {
            activityId,
            commentId,
            user: req.user?.id
        });

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const isOwner = comment.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer ce commentaire" }] });
        }

        comment.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Commentaire supprimé avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete comment error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression du commentaire" }] });
    }
};

// ✅ DELETE REPLY - CORRECTION DES PARAMÈTRES
const deleteReply = async (req, res) => {
    try {
        const { id: activityId, commentId, replyId } = req.params; // ✅ Correction: 'id' au lieu de 'activityId'

        console.log('🟢 DELETE REPLY - Paramètres reçus:', {
            activityId,
            commentId,
            replyId,
            user: req.user?.id
        });

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const comment = activity.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ errors: [{ msg: 'Commentaire non trouvé' }] });
        }

        const reply = comment.replies.id(replyId);
        if (!reply) {
            return res.status(404).json({ errors: [{ msg: 'Réponse non trouvée' }] });
        }

        const isOwner = reply.user.toString() === req.user.id.toString();
        const isAdminUser = req.user.role === 'admin';
        const isActivityOwner = activity.user.toString() === req.user.id.toString();
        const isCommentOwner = comment.user.toString() === req.user.id.toString();

        if (!isOwner && !isAdminUser && !isActivityOwner && !isCommentOwner) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de supprimer cette réponse" }] });
        }

        reply.remove();
        activity.engagement_metrics.comments_count = Math.max(0, activity.engagement_metrics.comments_count - 1);

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Réponse supprimée avec succès" }]
        });
    } catch (error) {
        console.error("❌ Delete reply error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la suppression de la réponse" }] });
    }
};


const getIdentifiedActivities = async (req, res) => {
    try {
        const query = {
            "identified_users.user": req.user.id,
            is_published: true
        };

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .populate('comments.likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            activities: activities,
            count: activities.length
        });
    } catch (error) {
        console.error("❌ Get identified activities error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des activités identifiées" }] });
    }
};

const searchActivities = async (req, res) => {
    try {
        const { 
            search,
            general_activity,
            activity_type,
            startDate, 
            endDate, 
            startTime,
            endTime,
            viewMode = 'all',
            page = 1,
            limit = 20
        } = req.query;

        console.log('🔍 SEARCH ACTIVITIES - Paramètres reçus:', {
            search,
            general_activity,
            activity_type,  
            startDate,
            endDate,
            startTime,
            endTime,
            viewMode,
            page,
            limit
        });

        let query = { is_published: true };
        const currentUserId = req.user.id;
        const isAdminUser = req.user.role === 'admin';
        const currentPage = parseInt(page);
        const itemsPerPage = parseInt(limit);
        const skip = (currentPage - 1) * itemsPerPage;

        let baseQuery = { is_published: true };

        if (viewMode === 'identified' && currentUserId) {
            baseQuery["identified_users.user"] = currentUserId;
        }
        else if (viewMode === 'my' && currentUserId) {
            baseQuery.user = currentUserId;
        }
        else if (viewMode === 'public') {
            baseQuery.visibility = 'عام';
        }
        else {
            if (!isAdminUser) {
                baseQuery.$or = [
                    { visibility: 'عام' },
                    { user: currentUserId },
                    { "identified_users.user": currentUserId }
                ];
            }
        }

        if (general_activity) {
            baseQuery.general_activity = general_activity;
        }

        if (activity_type) {
            baseQuery.activity_type = activity_type;
        }

        if (startDate || endDate) {
            baseQuery.start_date = {};
            if (startDate) baseQuery.start_date.$gte = new Date(startDate);
            if (endDate) baseQuery.start_date.$lte = new Date(endDate);
        }

        let searchConditions = [];
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            searchConditions = [
                { activity_subject: searchRegex },
                { description: searchRegex },
                { general_activity: searchRegex },
                { activity_type: searchRegex },
                { notes: searchRegex }
            ];
        }

        if (searchConditions.length > 0) {
            query = {
                $and: [
                    baseQuery,
                    { $or: searchConditions }
                ]
            };
        } else {
            query = baseQuery;
        }

        const activities = await Activity.find(query)
            .populate('user', 'name profile_picture current_career_plan grade email_address')
            .populate({
                path: 'identified_users.user',
                select: 'name profile_picture current_career_plan grade email_address'
            })
            .populate('comments.user', 'name profile_picture current_career_plan grade')
            .populate('likes', 'name profile_picture current_career_plan grade _id')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(itemsPerPage);

        const totalActivities = await Activity.countDocuments(query);
        const totalPages = Math.ceil(totalActivities / itemsPerPage);

        const activitiesWithStatus = activities.map(activity => {
            const activityObj = activity.toObject();
            const currentUserIdStr = currentUserId.toString();

            activityObj.userHasLiked = activity.likes && activity.likes.some(like => {
                if (!like) return false;
                const likeId = like._id ? like._id.toString() : like.toString();
                return likeId === currentUserIdStr;
            });

            activityObj.userIsIdentified = false;
            if (activity.identified_users && activity.identified_users.length > 0) {
                activityObj.userIsIdentified = activity.identified_users.some(identifiedUser => {
                    if (!identifiedUser.user) return false;
                    const identifiedUserId = identifiedUser.user._id ? 
                        identifiedUser.user._id.toString() : 
                        identifiedUser.user.toString();
                    return identifiedUserId === currentUserIdStr;
                });
            }

            return activityObj;
        });

        res.status(200).json({
            success: true,
            activities: activitiesWithStatus,
            count: activitiesWithStatus.length,
            total: totalActivities,
            pagination: {
                current: currentPage,
                pages: totalPages,
                limit: itemsPerPage,
                total: totalActivities
            },
            search: {
                query: search,
                general_activity,
                activity_type,
                startDate,
                endDate,
                startTime,
                endTime,
                viewMode
            },
            isAdmin: isAdminUser
        });

    } catch (error) {
        console.error("❌ ERREUR searchActivities:", error);
        res.status(500).json({ 
            errors: [{ msg: "Erreur lors de la recherche des activités" }] 
        });
    }
};

const addIdentifiedUser = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { userId } = req.body;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        const userToAdd = await User.findById(userId);
        if (!userToAdd) {
            return res.status(404).json({ errors: [{ msg: 'Utilisateur non trouvé' }] });
        }

        const alreadyIdentified = activity.identified_users.some(identifiedUser => 
            identifiedUser.user.toString() === userId
        );

        if (!alreadyIdentified) {
            activity.identified_users.push({
                user: userToAdd._id,
                name: userToAdd.name,
                email: userToAdd.email_address,
                current: userToAdd.current_career_plan,
                profile_picture: userToAdd.profile_picture || null,
                current_career_plan: userToAdd.current_career_plan,
                grade: userToAdd.grade
            });
            await activity.save();
        }

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié ajouté avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Add identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de l'ajout de l'utilisateur identifié" }] });
    }
};

const removeIdentifiedUser = async (req, res) => {
    try {
        const { activityId, userId } = req.params;

        const activity = await Activity.findById(activityId);
        if (!activity) {
            return res.status(404).json({ errors: [{ msg: 'Activité non trouvée' }] });
        }

        const isOwner = activity.user.toString() === req.user.id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ errors: [{ msg: "Pas le droit de modifier cette activité" }] });
        }

        activity.identified_users = activity.identified_users.filter(identifiedUser =>
            identifiedUser.user.toString() !== userId
        );

        await activity.save();

        res.status(200).json({
            success: [{ msg: "Utilisateur identifié retiré avec succès" }],
            activity: activity
        });
    } catch (error) {
        console.error("❌ Remove identified user error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du retrait de l'utilisateur identifié" }] });
    }
};

const getAdminStats = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ errors: [{ msg: "Accès réservé aux administrateurs" }] });
        }

        const { startDate, endDate, userId, timeRange = 'all' } = req.query;

        let matchStage = { is_published: true };

        const now = new Date();
        let dateFilter = {};

        switch (timeRange) {
            case 'week':
                dateFilter.$gte = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateFilter.$gte = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            case 'year':
                dateFilter.$gte = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            default:
                break;
        }

        if (Object.keys(dateFilter).length > 0) {
            matchStage.createdAt = dateFilter;
        }

        if (startDate || endDate) {
            matchStage.start_date = {};
            if (startDate) matchStage.start_date.$gte = new Date(startDate);
            if (endDate) matchStage.start_date.$lte = new Date(endDate);
        }

        if (userId) {
            matchStage.user = userId;
        }

        const stats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalActivities: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    totalActivities: 1,
                    totalUsers: { $size: "$totalUsers" },
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const activitiesByType = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$general_activity",
                    count: { $sum: 1 },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    type: "$_id",
                    count: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const userStats = await Activity.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$user",
                    activityCount: { $sum: 1 },
                    totalLikes: { $sum: "$engagement_metrics.likes_count" },
                    totalComments: { $sum: "$engagement_metrics.comments_count" },
                    totalDuration: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$end_date", "$start_date"] },
                                1000 * 60 * 60
                            ]
                        }
                    }
                }
            },
            { $sort: { activityCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    user: { $arrayElemAt: ["$userInfo", 0] },
                    activityCount: 1,
                    totalLikes: 1,
                    totalComments: 1,
                    totalDuration: { $round: ["$totalDuration", 2] }
                }
            }
        ]);

        const result = {
            generalStats: stats[0] || {
                totalActivities: 0,
                totalUsers: 0,
                totalLikes: 0,
                totalComments: 0,
                totalDuration: 0
            },
            activitiesByType: activitiesByType,
            topUsers: userStats,
            timeRange: timeRange
        };

        res.status(200).json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error("❌ Get admin stats error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors de la récupération des statistiques" }] });
    }
};

const markAllActivitiesAsViewed = async (req, res) => {
    try {
        const userId = req.user.id;
        
        const updatedCount = await ActivityViewService.markAllActivitiesAsViewed(userId);

        res.status(200).json({
            success: true,
            message: `${updatedCount} activités marquées comme consultées`,
            updatedCount
        });

    } catch (error) {
        console.error("❌ Mark all activities as viewed error:", error);
        res.status(500).json({ errors: [{ msg: "Erreur lors du marquage des activités" }] });
    }
};

const getActivityFile = async (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(__dirname, '../uploads/activities', filename);
        
        console.log('📁 ACTIVITÉ - Tentative accès fichier:', filename);
        console.log('📍 ACTIVITÉ - Chemin complet:', filePath);

        if (!fs.existsSync(filePath)) {
            console.error('❌ ACTIVITÉ - Fichier non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                error: 'Fichier non trouvé'
            });
        }

        const stats = fs.statSync(filePath);
        console.log('✅ ACTIVITÉ - Fichier trouvé - Taille:', stats.size, 'bytes');

        const mimeType = getMimeType(filename);
        
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', 
            req.query.download === 'true' 
                ? `attachment; filename="${encodeURIComponent(filename)}"`
                : `inline; filename="${encodeURIComponent(filename)}"`
        );

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ ACTIVITÉ - Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur lors de la lecture du fichier'
            });
        });

    } catch (error) {
        console.error('❌ ACTIVITÉ - Erreur serveur fichier:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
};

// ✅ EXPORTS COMPLETS AVEC getActivityFileBlob
module.exports = {
    createActivity,
    getAllActivities,
    getActivityById,
    updateActivity,
    deleteActivity,
    deleteActivityFile,
    getActivityFileInfo,
    getActivityFile,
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
    
    // ✅ FONCTIONS AMÉLIORÉES POUR LES FICHIERS
    getActivityFileDirect,   
    viewActivityFile,
    downloadActivityFile,
    testActivityFiles,
    cleanupUploadedFiles,
    generateBlobUrl,
    handleFileUpload,
    getFileType,
    getMimeType,
    
    // ✅ NOUVELLE FONCTION BLOB POUR ACTIVITÉS
    getActivityFileBlob
};



/************************************************************ */

