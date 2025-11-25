
/*****************************code finale**********************************/

// reduces/ActivityReducer.js - VERSION COMPATIBLE AVEC VOTRE STANDARD
/*import { 
    LOAD_Auth, 
    FAIL_AUTH,
    SUCCESS_Auth,
    EDIT_USER
} from "../actionTypes/AuthActionType"

const initialState = {
    activities: [],
    activity: null,
    loadActivity: false,
    errors: [],
    success: [],
    pagination: {},
    count: 0,
    filters: {},
    search: {},
    currentView: 'all'
}

// reducers/ActivityReducer.js - CORRECTION

const activityReducer = (state = initialState, { type, payload }) => {
    console.log('🟢 ACTIVITY REDUCER - Type:', type);
    
    switch (type) {
        // ✅ CHARGEMENT
        case LOAD_Auth:
            return { 
                ...state, 
                loadActivity: true,
                errors: [] 
            }
        
        // ✅ SUCCÈS - TOUS LES CAS
        case SUCCESS_Auth:
            console.log('🟢 SUCCESS_Auth - Activités reçues:', payload.activities?.length);
            
            // ✅ ÉVITER LES BOUCLES EN NE METTANT PAS À JOUR SI PAS DE CHANGEMENT
            const currentActivitiesIds = state.activities.map(a => a._id).join(',');
            const newActivitiesIds = (payload.activities || []).map(a => a._id).join(',');
            
            // Si les activités sont les mêmes, ne pas mettre à jour pour éviter les re-renders
            if (currentActivitiesIds === newActivitiesIds && state.loadActivity === false) {
                console.log('🟢 Mêmes activités - Pas de mise à jour nécessaire');
                return state;
            }
            
            // ✅ 1. ACTIVITÉS FILTRÉES/RECHERCHE
            if (payload.activities !== undefined) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: Array.isArray(payload.activities) ? payload.activities : [],
                    pagination: payload.pagination || state.pagination,
                    count: payload.count || state.count,
                    filters: payload.filters || state.filters,
                    search: payload.search || state.search,
                    currentView: payload.viewMode || state.currentView,
                    errors: [],
                    success: payload.success || state.success
                }
            }
                        
            // ✅ 2. NOUVELLE ACTIVITÉ CRÉÉE
            if (payload.activity && !payload.activityId) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: [payload.activity, ...state.activities],
                    success: payload.success || [{msg: "✅ Activité créée avec succès!"}],
                    errors: []
                }
            }
            
            // ✅ 3. ACTIVITÉ SPÉCIFIQUE (getActivityById)
            if (payload.activity && payload.activity._id) {
                return {
                    ...state,
                    loadActivity: false,
                    activity: payload.activity,
                    errors: []
                }
            }
            
            // ✅ 4. SUPPRESSION D'ACTIVITÉ
            if (payload.activityId && payload.success) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.filter(activity => activity._id !== payload.activityId),
                    activity: state.activity?._id === payload.activityId ? null : state.activity,
                    success: payload.success,
                    errors: []
                }
            }
            
            // ✅ 5. MESSAGE DE SUCCÈS GÉNÉRIQUE
            if (payload.success) {
                return { 
                    ...state, 
                    loadActivity: false,
                    success: Array.isArray(payload.success) ? payload.success : [payload.success],
                    errors: []
                }
            }
            
            // ✅ 6. RÉINITIALISATION DES SUCCÈS
            if (payload.clearSuccess) {
                return {
                    ...state,
                    success: []
                }
            }
            
            return { 
                ...state, 
                loadActivity: false 
            }

        // ✅ ÉDITION - TOUTES LES MODIFICATIONS
        case EDIT_USER:
            console.log('🟢 EDIT_USER - Payload:', payload);
            
            // ✅ 1. LIKE D'ACTIVITÉ
            if (payload.activityId && payload.activity && payload.activity.likes !== undefined) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId ? { 
                            ...activity, 
                            likes: payload.activity.likes,
                            engagement_metrics: payload.activity.engagement_metrics,
                            userHasLiked: payload.activity.userHasLiked
                        } : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        likes: payload.activity.likes,
                        engagement_metrics: payload.activity.engagement_metrics,
                        userHasLiked: payload.activity.userHasLiked
                    } : state.activity,
                    errors: []
                }
            }
            
            // ✅ 2. AJOUT DE COMMENTAIRE
            if (payload.activityId && payload.comment) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId ? { 
                            ...activity, 
                            comments: [...(activity.comments || []), payload.comment],
                            engagement_metrics: {
                                ...activity.engagement_metrics,
                                comments_count: (activity.engagement_metrics?.comments_count || 0) + 1
                            }
                        } : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: [...(state.activity.comments || []), payload.comment],
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: (state.activity.engagement_metrics?.comments_count || 0) + 1
                        }
                    } : state.activity,
                    errors: []
                }
            }
            
            // ✅ 3. RÉPONSE À UN COMMENTAIRE
            if (payload.activityId && payload.commentId && payload.reply) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? {
                                ...activity,
                                comments: activity.comments.map(comment =>
                                    comment._id === payload.commentId
                                        ? { 
                                            ...comment, 
                                            replies: [...(comment.replies || []), payload.reply] 
                                          }
                                        : comment
                                ),
                                engagement_metrics: {
                                    ...activity.engagement_metrics,
                                    comments_count: (activity.engagement_metrics?.comments_count || 0) + 1
                                }
                            }
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: state.activity.comments.map(comment =>
                            comment._id === payload.commentId
                                ? { 
                                    ...comment, 
                                    replies: [...(comment.replies || []), payload.reply] 
                                  }
                                : comment
                        ),
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: (state.activity.engagement_metrics?.comments_count || 0) + 1
                        }
                    } : state.activity,
                    errors: []
                }
            }
            
            /********************************************************* */
 
    // ✅ 4. LIKE DE COMMENTAIRE - CORRECTION CRITIQUE (AJOUTER)
  /*  if (payload.activityId && payload.commentId && payload.comment) {
        const updatedComment = payload.comment;
        return {
            ...state,
            loadActivity: false,
            activities: state.activities.map(activity => 
                activity._id === payload.activityId 
                    ? {
                        ...activity,
                        comments: activity.comments.map(comment =>
                            comment._id === payload.commentId
                                ? { 
                                    ...comment, 
                                    likes: updatedComment.likes,
                                    userHasLiked: updatedComment.userHasLiked
                                  }
                                : comment
                        )
                    }
                    : activity
            ),
            activity: state.activity?._id === payload.activityId ? {
                ...state.activity,
                comments: state.activity.comments.map(comment =>
                    comment._id === payload.commentId
                        ? { 
                            ...comment, 
                            likes: updatedComment.likes,
                            userHasLiked: updatedComment.userHasLiked
                          }
                        : comment
                )
            } : state.activity,
            errors: []
        }
    }
    
    // ✅ 5. LIKE DE RÉPONSE - CORRECTION CRITIQUE (AJOUTER)
    if (payload.activityId && payload.commentId && payload.replyId && payload.reply) {
        const updatedReply = payload.reply;
        return {
            ...state,
            loadActivity: false,
            activities: state.activities.map(activity => 
                activity._id === payload.activityId 
                    ? {
                        ...activity,
                        comments: activity.comments.map(comment =>
                            comment._id === payload.commentId
                                ? {
                                    ...comment,
                                    replies: comment.replies.map(reply =>
                                        reply._id === payload.replyId
                                            ? {
                                                ...reply,
                                                likes: updatedReply.likes,
                                                userHasLiked: updatedReply.userHasLiked
                                            }
                                            : reply
                                    )
                                }
                                : comment
                        )
                    }
                    : activity
            ),
            activity: state.activity?._id === payload.activityId ? {
                ...state.activity,
                comments: state.activity.comments.map(comment =>
                    comment._id === payload.commentId
                        ? {
                            ...comment,
                            replies: comment.replies.map(reply =>
                                reply._id === payload.replyId
                                    ? {
                                        ...reply,
                                        likes: updatedReply.likes,
                                        userHasLiked: updatedReply.userHasLiked
                                    }
                                    : reply
                            )
                        }
                        : comment
                )
            } : state.activity,
            errors: []
        }
    }
    
    
            /********************************************************* */
            
    /*        // ✅ 6. MODIFICATION D'ACTIVITÉ (UPDATE)
            if (payload.activity && payload.activity._id) {
                console.log('🔄 UPDATE ACTIVITY - ID:', payload.activity._id);
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activity._id ? payload.activity : activity
                    ),
                    activity: state.activity?._id === payload.activity._id ? payload.activity : state.activity,
                    success: payload.success || [{msg: "✅ Activité modifiée avec succès!"}],
                    errors: []
                }
            }
            
            // ✅ 7. SUPPRESSION DE COMMENTAIRE
            if (payload.activityId && payload.commentId && payload.success) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? {
                                ...activity,
                                comments: activity.comments.filter(comment => 
                                    comment._id !== payload.commentId
                                ),
                                engagement_metrics: {
                                    ...activity.engagement_metrics,
                                    comments_count: Math.max(0, (activity.engagement_metrics?.comments_count || 0) - 1)
                                }
                            }
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: state.activity.comments.filter(comment => 
                            comment._id !== payload.commentId
                        ),
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: Math.max(0, (state.activity.engagement_metrics?.comments_count || 0) - 1)
                        }
                    } : state.activity,
                    success: payload.success,
                    errors: []
                }
            }
            
            // ✅ 8. SUPPRESSION DE RÉPONSE
            if (payload.activityId && payload.commentId && payload.replyId && payload.success) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? {
                                ...activity,
                                comments: activity.comments.map(comment =>
                                    comment._id === payload.commentId
                                        ? {
                                            ...comment,
                                            replies: comment.replies.filter(reply => 
                                                reply._id !== payload.replyId
                                            )
                                        }
                                        : comment
                                ),
                                engagement_metrics: {
                                    ...activity.engagement_metrics,
                                    comments_count: Math.max(0, (activity.engagement_metrics?.comments_count || 0) - 1)
                                }
                            }
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: state.activity.comments.map(comment =>
                            comment._id === payload.commentId
                                ? {
                                    ...comment,
                                    replies: comment.replies.filter(reply => 
                                        reply._id !== payload.replyId
                                    )
                                }
                                : comment
                        ),
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: Math.max(0, (state.activity.engagement_metrics?.comments_count || 0) - 1)
                        }
                    } : state.activity,
                    success: payload.success,
                    errors: []
                }
            }
            
            // ✅ 9. AJOUT D'UTILISATEUR IDENTIFIÉ
            if (payload.activityId && payload.activity && payload.activity.identified_users !== undefined) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? payload.activity
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? payload.activity : state.activity,
                    errors: []
                }
            }
            
            // ✅ 10. RETRAIT D'UTILISATEUR IDENTIFIÉ
            if (payload.activityId && payload.activity && payload.activity.identified_users !== undefined) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? payload.activity
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? payload.activity : state.activity,
                    errors: []
                }
            }
            
            return state

        // ✅ ERREURS
        case FAIL_AUTH:
            console.log('❌ FAIL_Auth - Payload:', payload);
            
            // Formater les erreurs selon votre standard
            let formattedErrors = [];
            
            if (Array.isArray(payload)) {
                formattedErrors = payload;
            } else if (typeof payload === 'string') {
                formattedErrors = [{ msg: payload }];
            } else if (payload && payload.msg) {
                formattedErrors = [payload];
            } else if (payload && payload.message) {
                formattedErrors = [{ msg: payload.message }];
            } else if (payload && payload.errors) {
                formattedErrors = payload.errors;
            } else {
                formattedErrors = [{ msg: '❌ Une erreur est survenue' }];
            }
            
            return { 
                ...state, 
                loadActivity: false,
                errors: formattedErrors,
                success: []
            }
        
        default:
            return state
    }
}

export default activityReducer

*/


/******************************Teste************************** */


// reduces/ActivityReducer.js - VERSION COMPATIBLE AVEC VOTRE STANDARD
import { 
    LOAD_Auth, 
    FAIL_AUTH,
    SUCCESS_Auth,
    EDIT_USER
} from "../actionTypes/AuthActionType"

const initialState = {
    activities: [],
    activity: null,
    loadActivity: false,
    errors: [],
    success: [],
    pagination: {},
    count: 0,
    filters: {},
    search: {},
    currentView: 'all'
}

// reducers/ActivityReducer.js - CORRECTION

const activityReducer = (state = initialState, { type, payload }) => {
    console.log('🟢 ACTIVITY REDUCER - Type:', type);
    
    switch (type) {
        // ✅ CHARGEMENT
        case LOAD_Auth:
            return { 
                ...state, 
                loadActivity: true,
                errors: [] 
            }
        
        // ✅ SUCCÈS - TOUS LES CAS
       /* case SUCCESS_Auth:
            console.log('🟢 SUCCESS_Auth - Activités reçues:', payload.activities?.length);
            
            // ✅ ÉVITER LES BOUCLES EN NE METTANT PAS À JOUR SI PAS DE CHANGEMENT
            const currentActivitiesIds = state.activities.map(a => a._id).join(',');
            const newActivitiesIds = (payload.activities || []).map(a => a._id).join(',');
            
            // Si les activités sont les mêmes, ne pas mettre à jour pour éviter les re-renders
            if (currentActivitiesIds === newActivitiesIds && state.loadActivity === false) {
                console.log('🟢 Mêmes activités - Pas de mise à jour nécessaire');
                return state;
            }
            
            // ✅ 1. ACTIVITÉS FILTRÉES/RECHERCHE
            if (payload.activities !== undefined) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: Array.isArray(payload.activities) ? payload.activities : [],
                    pagination: payload.pagination || state.pagination,
                    count: payload.count || state.count,
                    filters: payload.filters || state.filters,
                    search: payload.search || state.search,
                    currentView: payload.viewMode || state.currentView,
                    errors: [],
                    success: payload.success || state.success
                }
            }
                        
            // ✅ 2. NOUVELLE ACTIVITÉ CRÉÉE
            if (payload.activity && !payload.activityId) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: [payload.activity, ...state.activities],
                    success: payload.success || [{msg: "✅ Activité créée avec succès!"}],
                    errors: []
                }
            }
            
            // ✅ 3. ACTIVITÉ SPÉCIFIQUE (getActivityById)
            if (payload.activity && payload.activity._id) {
                return {
                    ...state,
                    loadActivity: false,
                    activity: payload.activity,
                    errors: []
                }
            }
            
            // ✅ 4. SUPPRESSION D'ACTIVITÉ
            if (payload.activityId && payload.success) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.filter(activity => activity._id !== payload.activityId),
                    activity: state.activity?._id === payload.activityId ? null : state.activity,
                    success: payload.success,
                    errors: []
                }
            }
            
            // ✅ 5. MESSAGE DE SUCCÈS GÉNÉRIQUE
            if (payload.success) {
                return { 
                    ...state, 
                    loadActivity: false,
                    success: Array.isArray(payload.success) ? payload.success : [payload.success],
                    errors: []
                }
            }
            
            // ✅ 6. RÉINITIALISATION DES SUCCÈS
            if (payload.clearSuccess) {
                return {
                    ...state,
                    success: []
                }
            }
            
            return { 
                ...state, 
                loadActivity: false 
            }

            */


            // ✅ SUCCÈS - TOUS LES CAS
case SUCCESS_Auth:
    console.log('🟢 SUCCESS_Auth - Activités reçues:', payload.activities?.length);
    
    // ✅ TOUJOURS METTRE loadActivity À FALSE EN PREMIER
    const baseState = { 
        ...state, 
        loadActivity: false, // ✅ CRITIQUE - TOUJOURS RÉINITIALISER
        errors: [] 
    };

    // ✅ 1. ACTIVITÉS FILTRÉES/RECHERCHE
    if (payload.activities !== undefined) {
        return { 
            ...baseState,
            activities: Array.isArray(payload.activities) ? payload.activities : [],
            pagination: payload.pagination || state.pagination,
            count: payload.count || state.count,
            filters: payload.filters || state.filters,
            search: payload.search || state.search,
            currentView: payload.viewMode || state.currentView,
            success: payload.success || state.success
        }
    }
    
    // ✅ 2. NOUVELLE ACTIVITÉ CRÉÉE
    if (payload.activity && !payload.activityId) {
        return { 
            ...baseState,
            activities: [payload.activity, ...state.activities],
            success: payload.success || [{msg: "✅ Activité créée avec succès!"}]
        }
    }
    
    // ✅ 3. ACTIVITÉ SPÉCIFIQUE (getActivityById)
    if (payload.activity && payload.activity._id) {
        return {
            ...baseState,
            activity: payload.activity
        }
    }
    
    // ✅ 4. SUPPRESSION D'ACTIVITÉ
    if (payload.activityId && payload.success) {
        return {
            ...baseState,
            activities: state.activities.filter(activity => activity._id !== payload.activityId),
            activity: state.activity?._id === payload.activityId ? null : state.activity,
            success: payload.success
        }
    }
    
    // ✅ 5. MESSAGE DE SUCCÈS GÉNÉRIQUE
    if (payload.success) {
        return { 
            ...baseState,
            success: Array.isArray(payload.success) ? payload.success : [payload.success]
        }
    }
    
    // ✅ 6. RÉINITIALISATION DES SUCCÈS
    if (payload.clearSuccess) {
        return {
            ...baseState,
            success: []
        }
    }
    
    // ✅ 7. CAS PAR DÉFAUT - RETOURNER L'ÉTAT DE BASE
    return baseState;



            
        // ✅ ÉDITION - TOUTES LES MODIFICATIONS
        case EDIT_USER:
            console.log('🟢 EDIT_USER - Payload:', payload);
            
            // ✅ 1. LIKE D'ACTIVITÉ
            if (payload.activityId && payload.activity && payload.activity.likes !== undefined) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId ? { 
                            ...activity, 
                            likes: payload.activity.likes,
                            engagement_metrics: payload.activity.engagement_metrics,
                            userHasLiked: payload.activity.userHasLiked
                        } : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        likes: payload.activity.likes,
                        engagement_metrics: payload.activity.engagement_metrics,
                        userHasLiked: payload.activity.userHasLiked
                    } : state.activity,
                    errors: []
                }
            }
            
            // ✅ 2. AJOUT DE COMMENTAIRE
            if (payload.activityId && payload.comment) {
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId ? { 
                            ...activity, 
                            comments: [...(activity.comments || []), payload.comment],
                            engagement_metrics: {
                                ...activity.engagement_metrics,
                                comments_count: (activity.engagement_metrics?.comments_count || 0) + 1
                            }
                        } : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: [...(state.activity.comments || []), payload.comment],
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: (state.activity.engagement_metrics?.comments_count || 0) + 1
                        }
                    } : state.activity,
                    errors: []
                }
            }
            
            // ✅ 3. RÉPONSE À UN COMMENTAIRE
            if (payload.activityId && payload.commentId && payload.reply) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? {
                                ...activity,
                                comments: activity.comments.map(comment =>
                                    comment._id === payload.commentId
                                        ? { 
                                            ...comment, 
                                            replies: [...(comment.replies || []), payload.reply] 
                                          }
                                        : comment
                                ),
                                engagement_metrics: {
                                    ...activity.engagement_metrics,
                                    comments_count: (activity.engagement_metrics?.comments_count || 0) + 1
                                }
                            }
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: state.activity.comments.map(comment =>
                            comment._id === payload.commentId
                                ? { 
                                    ...comment, 
                                    replies: [...(comment.replies || []), payload.reply] 
                                  }
                                : comment
                        ),
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: (state.activity.engagement_metrics?.comments_count || 0) + 1
                        }
                    } : state.activity,
                    errors: []
                }
            }
            
            /********************************************************* */
 
    // ✅ 4. LIKE DE COMMENTAIRE - CORRECTION CRITIQUE (AJOUTER)
   
    // ✅ 4. LIKE DE COMMENTAIRE - CORRECTION CRITIQUE (AJOUTER)
if (payload.activityId && payload.commentId && payload.comment) {
    const updatedComment = payload.comment;
    return {
        ...state,
        loadActivity: false, // ✅ AJOUTER CETTE LIGNE
        activities: state.activities.map(activity => 
            activity._id === payload.activityId 
                ? {
                    ...activity,
                    comments: activity.comments.map(comment =>
                        comment._id === payload.commentId
                            ? { 
                                ...comment, 
                                likes: updatedComment.likes,
                                userHasLiked: updatedComment.userHasLiked
                              }
                            : comment
                    )
                }
                : activity
        ),
        activity: state.activity?._id === payload.activityId ? {
            ...state.activity,
            comments: state.activity.comments.map(comment =>
                comment._id === payload.commentId
                    ? { 
                        ...comment, 
                        likes: updatedComment.likes,
                        userHasLiked: updatedComment.userHasLiked
                      }
                    : comment
            )
        } : state.activity,
        errors: []
    }
}
    
    // ✅ 5. LIKE DE RÉPONSE - CORRECTION CRITIQUE (AJOUTER)
    
    // ✅ 5. LIKE DE RÉPONSE - CORRECTION CRITIQUE (AJOUTER)
if (payload.activityId && payload.commentId && payload.replyId && payload.reply) {
    const updatedReply = payload.reply;
    return {
        ...state,
        loadActivity: false, // ✅ AJOUTER CETTE LIGNE
        activities: state.activities.map(activity => 
            activity._id === payload.activityId 
                ? {
                    ...activity,
                    comments: activity.comments.map(comment =>
                        comment._id === payload.commentId
                            ? {
                                ...comment,
                                replies: comment.replies.map(reply =>
                                    reply._id === payload.replyId
                                        ? {
                                            ...reply,
                                            likes: updatedReply.likes,
                                            userHasLiked: updatedReply.userHasLiked
                                        }
                                        : reply
                                )
                            }
                            : comment
                    )
                }
                : activity
        ),
        activity: state.activity?._id === payload.activityId ? {
            ...state.activity,
            comments: state.activity.comments.map(comment =>
                comment._id === payload.commentId
                    ? {
                        ...comment,
                        replies: comment.replies.map(reply =>
                            reply._id === payload.replyId
                                ? {
                                    ...reply,
                                    likes: updatedReply.likes,
                                    userHasLiked: updatedReply.userHasLiked
                                }
                                : reply
                        )
                    }
                    : comment
            )
        } : state.activity,
        errors: []
    }
}
    
    
            /********************************************************* */
            
            // ✅ 6. MODIFICATION D'ACTIVITÉ (UPDATE)
            if (payload.activity && payload.activity._id) {
                console.log('🔄 UPDATE ACTIVITY - ID:', payload.activity._id);
                return { 
                    ...state, 
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activity._id ? payload.activity : activity
                    ),
                    activity: state.activity?._id === payload.activity._id ? payload.activity : state.activity,
                    success: payload.success || [{msg: "✅ Activité modifiée avec succès!"}],
                    errors: []
                }
            }
            
            // ✅ 7. SUPPRESSION DE COMMENTAIRE
            if (payload.activityId && payload.commentId && payload.success) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? {
                                ...activity,
                                comments: activity.comments.filter(comment => 
                                    comment._id !== payload.commentId
                                ),
                                engagement_metrics: {
                                    ...activity.engagement_metrics,
                                    comments_count: Math.max(0, (activity.engagement_metrics?.comments_count || 0) - 1)
                                }
                            }
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: state.activity.comments.filter(comment => 
                            comment._id !== payload.commentId
                        ),
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: Math.max(0, (state.activity.engagement_metrics?.comments_count || 0) - 1)
                        }
                    } : state.activity,
                    success: payload.success,
                    errors: []
                }
            }
            
            // ✅ 8. SUPPRESSION DE RÉPONSE
            if (payload.activityId && payload.commentId && payload.replyId && payload.success) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? {
                                ...activity,
                                comments: activity.comments.map(comment =>
                                    comment._id === payload.commentId
                                        ? {
                                            ...comment,
                                            replies: comment.replies.filter(reply => 
                                                reply._id !== payload.replyId
                                            )
                                        }
                                        : comment
                                ),
                                engagement_metrics: {
                                    ...activity.engagement_metrics,
                                    comments_count: Math.max(0, (activity.engagement_metrics?.comments_count || 0) - 1)
                                }
                            }
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? {
                        ...state.activity,
                        comments: state.activity.comments.map(comment =>
                            comment._id === payload.commentId
                                ? {
                                    ...comment,
                                    replies: comment.replies.filter(reply => 
                                        reply._id !== payload.replyId
                                    )
                                }
                                : comment
                        ),
                        engagement_metrics: {
                            ...state.activity.engagement_metrics,
                            comments_count: Math.max(0, (state.activity.engagement_metrics?.comments_count || 0) - 1)
                        }
                    } : state.activity,
                    success: payload.success,
                    errors: []
                }
            }
            
            // ✅ 9. AJOUT D'UTILISATEUR IDENTIFIÉ
            if (payload.activityId && payload.activity && payload.activity.identified_users !== undefined) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? payload.activity
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? payload.activity : state.activity,
                    errors: []
                }
            }
            
            // ✅ 10. RETRAIT D'UTILISATEUR IDENTIFIÉ
            if (payload.activityId && payload.activity && payload.activity.identified_users !== undefined) {
                return {
                    ...state,
                    loadActivity: false,
                    activities: state.activities.map(activity => 
                        activity._id === payload.activityId 
                            ? payload.activity
                            : activity
                    ),
                    activity: state.activity?._id === payload.activityId ? payload.activity : state.activity,
                    errors: []
                }
            }
            
            // ✅ 11. CAS PAR DÉFAUT - TOUJOURS RÉINITIALISER LE CHARGEMENT
return {
    ...state,
    loadActivity: false, // ✅ TOUJOURS RÉINITIALISER
    errors: []
}



        // ✅ ERREURS
      /*  case FAIL_AUTH:
            console.log('❌ FAIL_Auth - Payload:', payload);
            
            // Formater les erreurs selon votre standard
            let formattedErrors = [];
            
            if (Array.isArray(payload)) {
                formattedErrors = payload;
            } else if (typeof payload === 'string') {
                formattedErrors = [{ msg: payload }];
            } else if (payload && payload.msg) {
                formattedErrors = [payload];
            } else if (payload && payload.message) {
                formattedErrors = [{ msg: payload.message }];
            } else if (payload && payload.errors) {
                formattedErrors = payload.errors;
            } else {
                formattedErrors = [{ msg: '❌ Une erreur est survenue' }];
            }
            
            return { 
                ...state, 
                loadActivity: false,
                errors: formattedErrors,
                success: []
            }  */

                // ✅ ERREURS
case FAIL_AUTH:
    console.log('❌ FAIL_Auth - Payload:', payload);
    
    let formattedErrors = [];
    
    if (Array.isArray(payload)) {
        formattedErrors = payload;
    } else if (typeof payload === 'string') {
        formattedErrors = [{ msg: payload }];
    } else if (payload && payload.msg) {
        formattedErrors = [payload];
    } else if (payload && payload.message) {
        formattedErrors = [{ msg: payload.message }];
    } else if (payload && payload.errors) {
        formattedErrors = payload.errors;
    } else {
        formattedErrors = [{ msg: '❌ Une erreur est survenue' }];
    }
    
    // ✅ RETOUR DIRECT AVEC loadActivity: false
    return { 
        ...state, 
        loadActivity: false, // ✅ GARANTI FALSE
        errors: formattedErrors,
        success: []
    }
        
        default:
            return state
    }
}

export default activityReducer

