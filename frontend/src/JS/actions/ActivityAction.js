/*
// JS/actions/ActivityAction.js - VERSION COMPLÈTEMENT CORRIGÉE

import { 
    LOAD_Auth, 
    FAIL_AUTH,
    SUCCESS_Auth,
    EDIT_USER
} from "../actionTypes/AuthActionType"
import axios from 'axios'

const getConfig = () => ({
    headers: {
        authorization: localStorage.getItem("token")
    }
})

// ✅ ACTION RÉINITIALISATION ÉTAT
export const resetActivityState = () => (dispatch) => {
    dispatch({
        type: SUCCESS_Auth,
        payload: {
            activities: [],
            activity: null,
            errors: [],
            success: [],
            pagination: {},
            count: 0,
            filters: {},
            search: {}
        }
    });
}


// ✅ ACTION RECHERCHE AVANCÉE AVEC DIAGNOSTIC COMPLET
export const searchActivities = (searchParams) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 SEARCH ACTIVITIES - Analyse complète des params:', searchParams);

        // ✅ CRÉATION MANUELLE POUR CONTRÔLE TOTAL
        const params = new URLSearchParams();
        
        // ✅ FILTRES CRITIQUES - Traitement spécial
        const activityFilters = ['general_activity', 'activity_type'];
        
        activityFilters.forEach(key => {
            const value = searchParams[key];
            console.log(`🔍 Analyse ${key}:`, { 
                value, 
                exists: !!value,
                trimmed: value?.trim(),
                length: value?.length 
            });
            
            if (value && value.trim() !== '') {
                const cleanValue = value.trim();
                params.append(key, cleanValue);
                console.log(`🎯 AJOUT ${key}: "${cleanValue}"`);
            }
        });

        // ✅ AUTRES FILTRES
        const otherFilters = ['search', 'startDate', 'endDate', 'startTime', 'endTime', 'viewMode', 'page', 'limit'];
        otherFilters.forEach(key => {
            const value = searchParams[key];
            if (value !== undefined && value !== null && value !== '') {
                const cleanValue = typeof value === 'string' ? value.trim() : value;
                params.append(key, cleanValue);
                console.log(`🔧 AJOUT ${key}: "${cleanValue}"`);
            }
        });

        const queryString = params.toString();
        const fullUrl = `/api/activity/search?${queryString}`;
        
        console.log('🔗 URL COMPLÈTE:', fullUrl);
        console.log('📊 RÉSUMÉ DES FILTRES:', {
            general_activity: params.get('general_activity'),
            activity_type: params.get('activity_type'),
            totalFilters: params.toString()
        });

        // ✅ APPEL API
        console.log('🚀 ENVOI DE LA REQUÊTE...');
        const result = await axios.get(fullUrl, getConfig());
        
        // ✅ ANALYSE DE LA RÉPONSE
        console.log('📥 RÉPONSE REÇUE:', {
            status: result.status,
            activitiesCount: result.data.activities?.length,
            total: result.data.total,
            hasActivities: !!result.data.activities,
            searchParamsUsed: result.data.search,
            message: result.data.message
        });

        if (result.data.activities && result.data.activities.length > 0) {
            console.log('✅ SUCCÈS - Activités trouvées:', result.data.activities.length);
            result.data.activities.forEach((activity, index) => {
                console.log(`   ${index + 1}. ${activity.general_activity} - ${activity.activity_type}`);
            });
        } else {
            console.log('⚠️  ATTENTION - Aucune activité trouvée avec ces filtres');
            console.log('💡 Suggestions:');
            console.log('   - Vérifier les valeurs dans la base de données');
            console.log('   - Tester avec viewMode="all"');
            console.log('   - Vérifier les permissions');
        }
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                search: result.data.search || {},
                appliedFilters: searchParams,
                success: result.data.success || [],
                isAdmin: result.data.isAdmin || false,
                // ✅ Informations de debug
                debug: {
                    requestParams: Object.fromEntries(params),
                    responseSummary: {
                        received: result.data.activities?.length,
                        total: result.data.total
                    }
                }
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR DÉTAILLÉE:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            url: error.config?.url,
            method: error.config?.method,
            headers: error.config?.headers
        });

        // ✅ GESTION SPÉCIFIQUE DES ERREURS
        let errorMessage;
        if (error.response?.status === 404) {
            errorMessage = [{ msg: 'Route de recherche non trouvée - Vérifiez le backend' }];
        } else if (error.response?.status === 500) {
            errorMessage = [{ msg: 'Erreur serveur - Contactez l\'administrateur' }];
        } else {
            errorMessage = error.response?.data?.errors || 
                          error.response?.data?.message || 
                          [{ msg: 'Erreur lors de la recherche' }];
        }
        
        dispatch({
            type: FAIL_AUTH, 
            payload: errorMessage
        });
        throw error;
    }
};

// ✅ ACTION ACTIVITÉS FILTRÉES
export const getFilteredActivities = (page = 1, limit = 20, filters = {}) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const queryParams = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString()
        });

        // Ajouter les filtres supplémentaires
        Object.keys(filters).forEach(key => {
            if (filters[key] !== undefined && filters[key] !== '' && filters[key] !== null) {
                queryParams.append(key, filters[key]);
            }
        });

        console.log('🟢 GET FILTERED ACTIVITIES - Filters:', filters);
        console.log('🔍 Query Params:', queryParams.toString());

        const result = await axios.get(
            `/api/activity/filtered?${queryParams}`, 
            getConfig()
        );
        
        console.log('✅ ACTIVITÉS FILTRÉES CHARGÉES:', result.data.activities?.length);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                filters: result.data.filters || {},
                viewMode: filters.viewMode,
                isAdmin: result.data.isAdmin || false
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR CHARGEMENT ACTIVITÉS FILTRÉES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités filtrées' }]
        });
        throw error;
    }
};

// ✅ ACTION CRÉATION ACTIVITÉ
export const createActivity = (activityData, navigate) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION CREATE ACTIVITY: Démarrage avec:', activityData);
        
        // ✅ FORMATAGE des données pour le backend
        const formattedData = {
            general_activity: activityData.general_activity,
            activity_type: activityData.activity_type,
            start_date: activityData.start_date,
            start_time: activityData.start_time,
            end_date: activityData.end_date,
            end_time: activityData.end_time,
            activity_subject: activityData.activity_subject,
            description: activityData.description,
            notes: activityData.notes,
            visibility: activityData.visibility,
            identified_users_ids: activityData.identified_users_ids || [],
            uploads: activityData.uploads || []
        };

        console.log('📤 DONNÉES FORMATÉES POUR ENVOI:', formattedData);

        const result = await axios.post("/api/activity/", formattedData, getConfig());
        console.log('✅ ACTION CREATE ACTIVITY: Réponse serveur:', result.data);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activity: result.data.activity,
                success: result.data.success || [{msg: "✅ Activité créée avec succès!"}]
            }
        });
        
        if (navigate) {
            navigate('/activities');
        }
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ACTION CREATE ACTIVITY: Erreur détaillée:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        
        const errorMessage = error.response?.data?.errors || 
                           error.response?.data?.message || 
                           [{ msg: 'Erreur de création d\'activité' }];
        
        dispatch({
            type: FAIL_AUTH, 
            payload: errorMessage
        });
        throw error;
    }
}

// ✅ ACTION MODIFICATION ACTIVITÉ
export const updateActivity = (activityId, activityData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🔄 ACTION UPDATE ACTIVITY: Démarrage avec:', { activityId, activityData });
        
        const result = await axios.put(
            `/api/activity/${activityId}`,
            activityData, 
            getConfig()
        );
        
        console.log('✅ ACTION UPDATE ACTIVITY: Réponse serveur:', result.data);
        
        dispatch({
            type: EDIT_USER, 
            payload: {
                activity: result.data.activity,
                success: result.data.success || [{msg: "✅ Activité modifiée avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ACTION UPDATE ACTIVITY: Erreur détaillée:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        
        const errorMessage = error.response?.data?.errors || 
                           error.response?.data?.message || 
                           [{ msg: 'Erreur de modification d\'activité' }];
        
        dispatch({
            type: FAIL_AUTH, 
            payload: errorMessage
        });
        throw error;
    }
}

// ✅ ACTION SUPPRESSION ACTIVITÉ
export const deleteActivity = (activityId) => async (dispatch) => {
    dispatch({ type: 'LOAD_Auth' });
    try {
        console.log('🗑️ DELETE ACTIVITY ACTION - ID:', activityId);

        const result = await axios.delete(`/api/activity/${activityId}`, getConfig());
        
        console.log('✅ ACTIVITÉ SUPPRIMÉE - Réponse serveur:', result.data);

        dispatch({
            type: 'SUCCESS_Auth',
            payload: {
                activityId: activityId,
                success: result.data.success || [{msg: "✅ Activité supprimée avec succès!"}],
                message: "Activité supprimée"
            }
        });

        return { 
            success: true, 
            data: result.data,
            message: result.data.success?.[0]?.msg || 'Activité supprimée avec succès'
        };
        
    } catch (error) {
        console.error('❌ ERREUR SUPPRESSION ACTIVITÉ:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        
        const errorMessage = error.response?.data?.errors?.[0]?.msg || 
                           error.response?.data?.message || 
                           'Erreur lors de la suppression';
        
        dispatch({
            type: 'FAIL_AUTH',
            payload: error.response?.data?.errors || [{ msg: errorMessage }]
        });
        
        throw new Error(errorMessage);
    }
};

// ✅ ACTION LIKE ACTIVITÉ
export const likeActivity = (activityId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/like`, 
            {}, 
            getConfig()
        );
        
        console.log('✅ LIKE ACTIVITÉ:', result.data);
        
        dispatch({
            type: EDIT_USER, 
            payload: {
                activityId: activityId,
                activity: result.data.activity,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR LIKE ACTIVITÉ:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de like' }]
        });
        throw error;
    }
}

// ✅ ACTION AJOUT COMMENTAIRE
export const addComment = (activityId, commentData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/comment`, 
            commentData, 
            getConfig()
        );
        
        console.log('✅ COMMENTAIRE AJOUTÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                comment: result.data.comment,
                success: result.data.success || []
            }
        });
        
        return result.data;
    } catch (error) {
        console.error('❌ ERREUR COMMENTAIRE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur d\'ajout de commentaire' }]
        });
        throw error;
    }
}

// ✅ ACTION RÉPONSE COMMENTAIRE
export const replyToComment = (activityId, commentId, replyData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION REPLY TO COMMENT:', { activityId, commentId, replyData });
        
        const result = await axios.post(
            `/api/activity/${activityId}/comments/${commentId}/reply`,
            replyData,
            getConfig()
        );
        
        console.log('✅ RÉPONSE AJOUTÉE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                reply: result.data.reply,
                success: result.data.success || []
            }
        });
        
        return result.data;
    } catch (error) {
        console.error('❌ ERREUR RÉPONSE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la réponse' }]
        });
        throw error;
    }
}

// ✅ ACTION LIKE COMMENTAIRE
export const likeComment = (activityId, commentId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION LIKE COMMENT:', { activityId, commentId });
        
        const result = await axios.post(
            `/api/activity/${activityId}/comments/${commentId}/like`,
            {},
            getConfig()
        );
        
        console.log('✅ LIKE COMMENTAIRE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                likes: result.data.comment?.likes,
                userHasLiked: result.data.comment?.userHasLiked,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR LIKE COMMENTAIRE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du like du commentaire' }]
        });
        throw error;
    }
}

// ✅ ACTION LIKE RÉPONSE
export const likeReply = (activityId, commentId, replyId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/comments/${commentId}/replies/${replyId}/like`,
            {},
            getConfig()
        );
        
        console.log('✅ LIKE RÉPONSE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                replyId: replyId,
                likes: result.data.reply?.likes,
                userHasLiked: result.data.reply?.userHasLiked,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR LIKE RÉPONSE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du like de la réponse' }]
        });
        throw error;
    }
}

// ✅ ACTION TOUTES LES ACTIVITÉS
export const getAllActivities = (page = 1, limit = 10) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/all?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        console.log('✅ ACTIVITÉS CHARGÉES:', result.data.activities?.length);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR CHARGEMENT ACTIVITÉS:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités' }]
        });
    }
}

// ✅ ACTION ACTIVITÉS UTILISATEUR
export const getUserActivities = (userId, page = 1, limit = 10) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/user/${userId}?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS UTILISATEUR:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités utilisateur' }]
        });
    }
}

// ✅ ACTION ACTIVITÉ PAR ID
export const getActivityById = (activityId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/${activityId}`,
            getConfig()
        );
        
        console.log('✅ ACTIVITÉ PAR ID:', result.data);
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                activity: result.data.activity,
                isAdmin: result.data.isAdmin || false
            }
        });
        
        return result.data.activity;
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉ PAR ID:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la récupération de l\'activité' }]
        });
        throw error;
    }
}

// ✅ ACTION UTILISATEURS POUR MENTION
export const getUsersForMention = () => async (dispatch) => {
    try {
        const result = await axios.get(
            "/api/activity/mention/users", 
            getConfig()
        );
        
        console.log('✅ UTILISATEURS POUR MENTION:', result.data.users?.length);
        
        return result.data.users;
        
    } catch (error) {
        console.error('❌ ACTION GET USERS MENTION: Erreur', error.response?.data);
        throw error;
    }
}

// ✅ ACTION SUPPRESSION COMMENTAIRE
export const deleteComment = (activityId, commentId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/activity/${activityId}/comments/${commentId}`,
            getConfig()
        );
        
        console.log('✅ COMMENTAIRE SUPPRIMÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                success: result.data.success || [{msg: "✅ Commentaire supprimé avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR SUPPRESSION COMMENTAIRE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la suppression du commentaire' }]
        });
        throw error;
    }
}

// ✅ ACTION SUPPRESSION RÉPONSE
export const deleteReply = (activityId, commentId, replyId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/activity/${activityId}/comments/${commentId}/replies/${replyId}`,
            getConfig()
        );
        
        console.log('✅ RÉPONSE SUPPRIMÉE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                replyId: replyId,
                success: result.data.success || [{msg: "✅ Réponse supprimée avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR SUPPRESSION RÉPONSE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la suppression de la réponse' }]
        });
        throw error;
    }
}

// ✅ ACTION AJOUT UTILISATEUR IDENTIFIÉ
export const addIdentifiedUser = (activityId, userId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/identified-users`,
            { userId },
            getConfig()
        );
        
        console.log('✅ UTILISATEUR IDENTIFIÉ AJOUTÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                activity: result.data.activity,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR AJOUT UTILISATEUR IDENTIFIÉ:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de l\'ajout de l\'utilisateur identifié' }]
        });
        throw error;
    }
};

// ✅ ACTION RETRAIT UTILISATEUR IDENTIFIÉ
export const removeIdentifiedUser = (activityId, userId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/activity/${activityId}/identified-users/${userId}`,
            getConfig()
        );
        
        console.log('✅ UTILISATEUR IDENTIFIÉ RETIRÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                activity: result.data.activity,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR RETRAIT UTILISATEUR IDENTIFIÉ:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du retrait de l\'utilisateur identifié' }]
        });
        throw error;
    }
};

// ✅ ACTION RÉINITIALISATION ERREURS
export const clearActivityErrors = () => (dispatch) => {
    dispatch({
        type: FAIL_AUTH,
        payload: []
    });
}

// ✅ ACTION RÉINITIALISATION SUCCÈS
export const clearActivitySuccess = () => (dispatch) => {
    dispatch({
        type: SUCCESS_Auth,
        payload: {
            success: []
        }
    });
}

// ✅ ACTION CHARGEMENT ACTIVITÉS IDENTIFIÉES
export const getIdentifiedActivities = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/identified?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'identified',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS IDENTIFIÉES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités identifiées' }]
        });
    }
}

// ✅ ACTION CHARGEMENT ACTIVITÉS PUBLIQUES
export const getPublicActivities = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/public?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'public',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS PUBLIQUES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités publiques' }]
        });
    }
}

// ✅ ACTION CHARGEMENT ACTIVITÉS PERSONNELLES
export const getMyActivities = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/filtered?viewMode=my&page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'my',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS PERSONNELLES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités personnelles' }]
        });
    }
}

// ✅ ACTION MARQUER TOUTES LES ACTIVITÉS COMME VUES
export const markAllActivitiesAsViewed = () => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            '/api/activity/mark-all-viewed',
            {},
            getConfig()
        );
        
        console.log('✅ ACTIVITÉS MARQUÉES COMME VUES:', result.data);
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                success: result.data.success || [{msg: "✅ Toutes les activités marquées comme vues!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR MARQUAGE ACTIVITÉS VUES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du marquage des activités comme vues' }]
        });
        throw error;
    }
}

// ✅ ACTION STATISTIQUES ADMIN
export const getAdminStats = (filters = {}) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const queryParams = new URLSearchParams();
        
        Object.keys(filters).forEach(key => {
            if (filters[key] !== undefined && filters[key] !== '' && filters[key] !== null) {
                queryParams.append(key, filters[key]);
            }
        });

        const result = await axios.get(
            `/api/activity/admin/stats?${queryParams}`,
            getConfig()
        );
        
        console.log('✅ STATISTIQUES ADMIN CHARGÉES');
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                stats: result.data.stats,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR STATISTIQUES ADMIN:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des statistiques admin' }]
        });
        throw error;
    }
}

// ✅ ACTION RECHERCHE AVANCÉE (alias pour compatibilité)
export const advancedSearch = (searchParams) => async (dispatch) => {
    return dispatch(searchActivities(searchParams));
}

// ✅ ACTION RECHERCHE RAPIDE
export const quickSearch = (query) => async (dispatch) => {
    return dispatch(searchActivities({ search: query }));
}

// ✅ ACTION FILTRER PAR DATE
export const filterByDate = (startDate, endDate) => async (dispatch) => {
    return dispatch(searchActivities({ startDate, endDate }));
}

// ✅ ACTION FILTRER PAR TYPE
export const filterByType = (general_activity, activity_type = '') => async (dispatch) => {
    const filters = { general_activity };
    if (activity_type) {
        filters.activity_type = activity_type;
    }
    return dispatch(searchActivities(filters));
}

// ✅ ACTION FILTRER PAR VUE
export const filterByView = (viewMode) => async (dispatch) => {
    return dispatch(searchActivities({ viewMode }));
} */


    /**********Version Finale Valider****************************************** */

// JS/actions/ActivityAction.js - VERSION COMPLÈTEMENT CORRIGÉE

import { 
    LOAD_Auth, 
    FAIL_AUTH,
    SUCCESS_Auth,
    EDIT_USER
} from "../actionTypes/AuthActionType"
import axios from 'axios'

const getConfig = () => ({
    headers: {
        authorization: localStorage.getItem("token")
    }
})

// ✅ ACTION RÉINITIALISATION ÉTAT
export const resetActivityState = () => (dispatch) => {
    dispatch({
        type: SUCCESS_Auth,
        payload: {
            activities: [],
            activity: null,
            errors: [],
            success: [],
            pagination: {},
            count: 0,
            filters: {},
            search: {}
        }
    });
}


// ✅ ACTION RECHERCHE AVANCÉE AVEC DIAGNOSTIC COMPLET
export const searchActivities = (searchParams) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 SEARCH ACTIVITIES - Analyse complète des params:', searchParams);

        // ✅ CRÉATION MANUELLE POUR CONTRÔLE TOTAL
        const params = new URLSearchParams();
        
        // ✅ FILTRES CRITIQUES - Traitement spécial
        const activityFilters = ['general_activity', 'activity_type'];
        
        activityFilters.forEach(key => {
            const value = searchParams[key];
            console.log(`🔍 Analyse ${key}:`, { 
                value, 
                exists: !!value,
                trimmed: value?.trim(),
                length: value?.length 
            });
            
            if (value && value.trim() !== '') {
                const cleanValue = value.trim();
                params.append(key, cleanValue);
                console.log(`🎯 AJOUT ${key}: "${cleanValue}"`);
            }
        });

        // ✅ AUTRES FILTRES
        const otherFilters = ['search', 'startDate', 'endDate', 'startTime', 'endTime', 'viewMode', 'page', 'limit'];
        otherFilters.forEach(key => {
            const value = searchParams[key];
            if (value !== undefined && value !== null && value !== '') {
                const cleanValue = typeof value === 'string' ? value.trim() : value;
                params.append(key, cleanValue);
                console.log(`🔧 AJOUT ${key}: "${cleanValue}"`);
            }
        });

        const queryString = params.toString();
        const fullUrl = `/api/activity/search?${queryString}`;
        
        console.log('🔗 URL COMPLÈTE:', fullUrl);
        console.log('📊 RÉSUMÉ DES FILTRES:', {
            general_activity: params.get('general_activity'),
            activity_type: params.get('activity_type'),
            totalFilters: params.toString()
        });

        // ✅ APPEL API
        console.log('🚀 ENVOI DE LA REQUÊTE...');
        const result = await axios.get(fullUrl, getConfig());
        
        // ✅ ANALYSE DE LA RÉPONSE
        console.log('📥 RÉPONSE REÇUE:', {
            status: result.status,
            activitiesCount: result.data.activities?.length,
            total: result.data.total,
            hasActivities: !!result.data.activities,
            searchParamsUsed: result.data.search,
            message: result.data.message
        });

        if (result.data.activities && result.data.activities.length > 0) {
            console.log('✅ SUCCÈS - Activités trouvées:', result.data.activities.length);
            result.data.activities.forEach((activity, index) => {
                console.log(`   ${index + 1}. ${activity.general_activity} - ${activity.activity_type}`);
            });
        } else {
            console.log('⚠️  ATTENTION - Aucune activité trouvée avec ces filtres');
            console.log('💡 Suggestions:');
            console.log('   - Vérifier les valeurs dans la base de données');
            console.log('   - Tester avec viewMode="all"');
            console.log('   - Vérifier les permissions');
        }
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                search: result.data.search || {},
                appliedFilters: searchParams,
                success: result.data.success || [],
                isAdmin: result.data.isAdmin || false,
                // ✅ Informations de debug
                debug: {
                    requestParams: Object.fromEntries(params),
                    responseSummary: {
                        received: result.data.activities?.length,
                        total: result.data.total
                    }
                }
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR DÉTAILLÉE:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            url: error.config?.url,
            method: error.config?.method,
            headers: error.config?.headers
        });

        // ✅ GESTION SPÉCIFIQUE DES ERREURS
        let errorMessage;
        if (error.response?.status === 404) {
            errorMessage = [{ msg: 'Route de recherche non trouvée - Vérifiez le backend' }];
        } else if (error.response?.status === 500) {
            errorMessage = [{ msg: 'Erreur serveur - Contactez l\'administrateur' }];
        } else {
            errorMessage = error.response?.data?.errors || 
                          error.response?.data?.message || 
                          [{ msg: 'Erreur lors de la recherche' }];
        }
        
        dispatch({
            type: FAIL_AUTH, 
            payload: errorMessage
        });
        throw error;
    }
};

// ✅ ACTION ACTIVITÉS FILTRÉES
export const getFilteredActivities = (page = 1, limit = 20, filters = {}) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const queryParams = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString()
        });

        // Ajouter les filtres supplémentaires
        Object.keys(filters).forEach(key => {
            if (filters[key] !== undefined && filters[key] !== '' && filters[key] !== null) {
                queryParams.append(key, filters[key]);
            }
        });

        console.log('🟢 GET FILTERED ACTIVITIES - Filters:', filters);
        console.log('🔍 Query Params:', queryParams.toString());

        const result = await axios.get(
            `/api/activity/filtered?${queryParams}`, 
            getConfig()
        );
        
        console.log('✅ ACTIVITÉS FILTRÉES CHARGÉES:', result.data.activities?.length);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                filters: result.data.filters || {},
                viewMode: filters.viewMode,
                isAdmin: result.data.isAdmin || false
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR CHARGEMENT ACTIVITÉS FILTRÉES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités filtrées' }]
        });
        throw error;
    }
};

// ✅ ACTION CRÉATION AVEC FICHIERS
export const createActivity = (activityData, navigate) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION CREATE ACTIVITY: Données avec fichiers');

        const config = {
            headers: {
                'authorization': localStorage.getItem("token"),
                'Content-Type': 'multipart/form-data' // ✅ IMPORTANT
            }
        };

        const result = await axios.post("/api/activity/", activityData, config);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activity: result.data.activity,
                success: result.data.success || [{msg: "✅ Activité créée avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ACTION CREATE ACTIVITY: Erreur', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de création d\'activité' }]
        });
        throw error;
    }
}

// ✅ ACTION MODIFICATION ACTIVITÉ
export const updateActivity = (activityId, activityData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🔄 ACTION UPDATE ACTIVITY: Démarrage avec:', { activityId, activityData });
        
        const result = await axios.put(
            `/api/activity/${activityId}`,
            activityData, 
            getConfig()
        );
        
        console.log('✅ ACTION UPDATE ACTIVITY: Réponse serveur:', result.data);
        
        dispatch({
            type: EDIT_USER, 
            payload: {
                activity: result.data.activity,
                success: result.data.success || [{msg: "✅ Activité modifiée avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ACTION UPDATE ACTIVITY: Erreur détaillée:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        
        const errorMessage = error.response?.data?.errors || 
                           error.response?.data?.message || 
                           [{ msg: 'Erreur de modification d\'activité' }];
        
        dispatch({
            type: FAIL_AUTH, 
            payload: errorMessage
        });
        throw error;
    }
}

// ✅ ACTION SUPPRESSION ACTIVITÉ
export const deleteActivity = (activityId) => async (dispatch) => {
    dispatch({ type: 'LOAD_Auth' });
    try {
        console.log('🗑️ DELETE ACTIVITY ACTION - ID:', activityId);

        const result = await axios.delete(`/api/activity/${activityId}`, getConfig());
        
        console.log('✅ ACTIVITÉ SUPPRIMÉE - Réponse serveur:', result.data);

        dispatch({
            type: 'SUCCESS_Auth',
            payload: {
                activityId: activityId,
                success: result.data.success || [{msg: "✅ Activité supprimée avec succès!"}],
                message: "Activité supprimée"
            }
        });

        return { 
            success: true, 
            data: result.data,
            message: result.data.success?.[0]?.msg || 'Activité supprimée avec succès'
        };
        
    } catch (error) {
        console.error('❌ ERREUR SUPPRESSION ACTIVITÉ:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        
        const errorMessage = error.response?.data?.errors?.[0]?.msg || 
                           error.response?.data?.message || 
                           'Erreur lors de la suppression';
        
        dispatch({
            type: 'FAIL_AUTH',
            payload: error.response?.data?.errors || [{ msg: errorMessage }]
        });
        
        throw new Error(errorMessage);
    }
};

// ✅ ACTION LIKE ACTIVITÉ
export const likeActivity = (activityId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/like`, 
            {}, 
            getConfig()
        );
        
        console.log('✅ LIKE ACTIVITÉ:', result.data);
        
        dispatch({
            type: EDIT_USER, 
            payload: {
                activityId: activityId,
                activity: result.data.activity,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR LIKE ACTIVITÉ:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de like' }]
        });
        throw error;
    }
}

// ✅ ACTION AJOUT COMMENTAIRE
export const addComment = (activityId, commentData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/comment`, 
            commentData, 
            getConfig()
        );
        
        console.log('✅ COMMENTAIRE AJOUTÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                comment: result.data.comment,
                success: result.data.success || []
            }
        });
        
        return result.data;
    } catch (error) {
        console.error('❌ ERREUR COMMENTAIRE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur d\'ajout de commentaire' }]
        });
        throw error;
    }
}

// ✅ ACTION RÉPONSE COMMENTAIRE
export const replyToComment = (activityId, commentId, replyData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION REPLY TO COMMENT:', { activityId, commentId, replyData });
        
        const result = await axios.post(
            `/api/activity/${activityId}/comments/${commentId}/reply`,
            replyData,
            getConfig()
        );
        
        console.log('✅ RÉPONSE AJOUTÉE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                reply: result.data.reply,
                success: result.data.success || []
            }
        });
        
        return result.data;
    } catch (error) {
        console.error('❌ ERREUR RÉPONSE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la réponse' }]
        });
        throw error;
    }
}

// ✅ ACTION LIKE COMMENTAIRE
export const likeComment = (activityId, commentId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION LIKE COMMENT:', { activityId, commentId });
        
        const result = await axios.post(
            `/api/activity/${activityId}/comments/${commentId}/like`,
            {},
            getConfig()
        );
        
        console.log('✅ LIKE COMMENTAIRE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                likes: result.data.comment?.likes,
                userHasLiked: result.data.comment?.userHasLiked,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR LIKE COMMENTAIRE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du like du commentaire' }]
        });
        throw error;
    }
}

// ✅ ACTION LIKE RÉPONSE
export const likeReply = (activityId, commentId, replyId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/comments/${commentId}/replies/${replyId}/like`,
            {},
            getConfig()
        );
        
        console.log('✅ LIKE RÉPONSE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                replyId: replyId,
                likes: result.data.reply?.likes,
                userHasLiked: result.data.reply?.userHasLiked,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR LIKE RÉPONSE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du like de la réponse' }]
        });
        throw error;
    }
}

// ✅ ACTION TOUTES LES ACTIVITÉS
export const getAllActivities = (page = 1, limit = 10) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/all?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        console.log('✅ ACTIVITÉS CHARGÉES:', result.data.activities?.length);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR CHARGEMENT ACTIVITÉS:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités' }]
        });
    }
}

// ✅ ACTION ACTIVITÉS UTILISATEUR
export const getUserActivities = (userId, page = 1, limit = 10) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/user/${userId}?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS UTILISATEUR:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités utilisateur' }]
        });
    }
}

// ✅ ACTION ACTIVITÉ PAR ID
export const getActivityById = (activityId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/${activityId}`,
            getConfig()
        );
        
        console.log('✅ ACTIVITÉ PAR ID:', result.data);
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                activity: result.data.activity,
                isAdmin: result.data.isAdmin || false
            }
        });
        
        return result.data.activity;
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉ PAR ID:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la récupération de l\'activité' }]
        });
        throw error;
    }
}

// ✅ ACTION UTILISATEURS POUR MENTION
export const getUsersForMention = () => async (dispatch) => {
    try {
        const result = await axios.get(
            "/api/activity/mention/users", 
            getConfig()
        );
        
        console.log('✅ UTILISATEURS POUR MENTION:', result.data.users?.length);
        
        return result.data.users;
        
    } catch (error) {
        console.error('❌ ACTION GET USERS MENTION: Erreur', error.response?.data);
        throw error;
    }
}

// ✅ ACTION SUPPRESSION COMMENTAIRE
export const deleteComment = (activityId, commentId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/activity/${activityId}/comments/${commentId}`,
            getConfig()
        );
        
        console.log('✅ COMMENTAIRE SUPPRIMÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                success: result.data.success || [{msg: "✅ Commentaire supprimé avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR SUPPRESSION COMMENTAIRE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la suppression du commentaire' }]
        });
        throw error;
    }
}

// ✅ ACTION SUPPRESSION RÉPONSE
export const deleteReply = (activityId, commentId, replyId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/activity/${activityId}/comments/${commentId}/replies/${replyId}`,
            getConfig()
        );
        
        console.log('✅ RÉPONSE SUPPRIMÉE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                commentId: commentId,
                replyId: replyId,
                success: result.data.success || [{msg: "✅ Réponse supprimée avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR SUPPRESSION RÉPONSE:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la suppression de la réponse' }]
        });
        throw error;
    }
}

// ✅ ACTION AJOUT UTILISATEUR IDENTIFIÉ
export const addIdentifiedUser = (activityId, userId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/activity/${activityId}/identified-users`,
            { userId },
            getConfig()
        );
        
        console.log('✅ UTILISATEUR IDENTIFIÉ AJOUTÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                activity: result.data.activity,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR AJOUT UTILISATEUR IDENTIFIÉ:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de l\'ajout de l\'utilisateur identifié' }]
        });
        throw error;
    }
};

// ✅ ACTION RETRAIT UTILISATEUR IDENTIFIÉ
export const removeIdentifiedUser = (activityId, userId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/activity/${activityId}/identified-users/${userId}`,
            getConfig()
        );
        
        console.log('✅ UTILISATEUR IDENTIFIÉ RETIRÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                activityId: activityId,
                activity: result.data.activity,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR RETRAIT UTILISATEUR IDENTIFIÉ:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du retrait de l\'utilisateur identifié' }]
        });
        throw error;
    }
};

// ✅ ACTION RÉINITIALISATION ERREURS
export const clearActivityErrors = () => (dispatch) => {
    dispatch({
        type: FAIL_AUTH,
        payload: []
    });
}

// ✅ ACTION RÉINITIALISATION SUCCÈS
export const clearActivitySuccess = () => (dispatch) => {
    dispatch({
        type: SUCCESS_Auth,
        payload: {
            success: []
        }
    });
}

// ✅ ACTION CHARGEMENT ACTIVITÉS IDENTIFIÉES
export const getIdentifiedActivities = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/identified?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'identified',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS IDENTIFIÉES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités identifiées' }]
        });
    }
}

// ✅ ACTION CHARGEMENT ACTIVITÉS PUBLIQUES
export const getPublicActivities = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/public?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'public',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS PUBLIQUES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités publiques' }]
        });
    }
}

// ✅ ACTION CHARGEMENT ACTIVITÉS PERSONNELLES
export const getMyActivities = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/activity/filtered?viewMode=my&page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                activities: result.data.activities || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'my',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR ACTIVITÉS PERSONNELLES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des activités personnelles' }]
        });
    }
}

// ✅ ACTION MARQUER TOUTES LES ACTIVITÉS COMME VUES
export const markAllActivitiesAsViewed = () => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            '/api/activity/mark-all-viewed',
            {},
            getConfig()
        );
        
        console.log('✅ ACTIVITÉS MARQUÉES COMME VUES:', result.data);
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                success: result.data.success || [{msg: "✅ Toutes les activités marquées comme vues!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR MARQUAGE ACTIVITÉS VUES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du marquage des activités comme vues' }]
        });
        throw error;
    }
}

// ✅ ACTION STATISTIQUES ADMIN
export const getAdminStats = (filters = {}) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const queryParams = new URLSearchParams();
        
        Object.keys(filters).forEach(key => {
            if (filters[key] !== undefined && filters[key] !== '' && filters[key] !== null) {
                queryParams.append(key, filters[key]);
            }
        });

        const result = await axios.get(
            `/api/activity/admin/stats?${queryParams}`,
            getConfig()
        );
        
        console.log('✅ STATISTIQUES ADMIN CHARGÉES');
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                stats: result.data.stats,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR STATISTIQUES ADMIN:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des statistiques admin' }]
        });
        throw error;
    }
}

// ✅ ACTION RECHERCHE AVANCÉE (alias pour compatibilité)
export const advancedSearch = (searchParams) => async (dispatch) => {
    return dispatch(searchActivities(searchParams));
}

// ✅ ACTION RECHERCHE RAPIDE
export const quickSearch = (query) => async (dispatch) => {
    return dispatch(searchActivities({ search: query }));
}

// ✅ ACTION FILTRER PAR DATE
export const filterByDate = (startDate, endDate) => async (dispatch) => {
    return dispatch(searchActivities({ startDate, endDate }));
}

// ✅ ACTION FILTRER PAR TYPE
export const filterByType = (general_activity, activity_type = '') => async (dispatch) => {
    const filters = { general_activity };
    if (activity_type) {
        filters.activity_type = activity_type;
    }
    return dispatch(searchActivities(filters));
}

// ✅ ACTION FILTRER PAR VUE
export const filterByView = (viewMode) => async (dispatch) => {
    return dispatch(searchActivities({ viewMode }));
} 

    /***************************************************** */

