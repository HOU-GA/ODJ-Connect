

/*********************teste 30******************************** */
// reduces/LibraryReducer.js - CORRIGÉ
/*
import { 
    LOAD_Auth, 
    FAIL_AUTH,
    SUCCESS_Auth,
    EDIT_USER,
    LIBRARY_LIKE_LOADING,
    LIBRARY_LIKE_SUCCESS,
    LIBRARY_LIKE_ERROR,
    LIBRARY_COMMENT_LOADING,
    LIBRARY_DOWNLOAD_LOADING,
    INCREMENT_VIEW_COUNT
} from "../actionTypes/AuthActionType"

const initialState = {
    documents: [],
    document: null,
    loadLibrary: false,
    errors: [],
    success: [],
    pagination: {},
    count: 0,
    total: 0,
    stats: {},
    userDocuments: [],
    search: {},
    currentView: 'all',
    
    // États de chargement spécifiques
    likeLoading: {},
    commentLoading: {},
    downloadLoading: {}
}

const libraryReducer = (state = initialState, { type, payload }) => {
    switch (type) {
        case LOAD_Auth:
            if (payload?.source === 'library') {
                return { 
                    ...state, 
                    loadLibrary: true,
                    errors: [],
                    success: []
                }
            }
            return state;
        
        case SUCCESS_Auth:
            if (payload?.source === 'library') {
                // Gérer les différents types de succès
                if (payload.documents !== undefined) {
                    return { 
                        ...state, 
                        loadLibrary: false,
                        documents: payload.documents || [],
                        pagination: payload.pagination || state.pagination,
                        total: payload.total || state.total,
                        errors: [],
                        success: payload.successMessages || state.success
                    }
                }
                
                if (payload.document && !payload.documentId) {
                    return { 
                        ...state, 
                        loadLibrary: false,
                        documents: [payload.document, ...state.documents],
                        total: state.total + 1,
                        success: payload.successMessages || [{msg: "✅ Document uploadé avec succès!"}],
                        errors: []
                    }
                }
                
                if (payload.currentDocument) {
                    return {
                        ...state,
                        loadLibrary: false,
                        document: payload.currentDocument,
                        errors: []
                    }
                }
                
                if (payload.stats) {
                    return {
                        ...state,
                        loadLibrary: false,
                        stats: payload.stats,
                        errors: []
                    }
                }
                
                if (payload.userDocuments !== undefined) {
                    return {
                        ...state,
                        loadLibrary: false,
                        userDocuments: payload.userDocuments || [],
                        count: payload.count || 0,
                        errors: []
                    }
                }
                
                if (payload.documentId && payload.successMessages) {
                    const filteredDocuments = state.documents.filter(doc => doc._id !== payload.documentId);
                    return {
                        ...state,
                        loadLibrary: false,
                        documents: filteredDocuments,
                        document: state.document?._id === payload.documentId ? null : state.document,
                        total: Math.max(0, state.total - 1),
                        success: payload.successMessages,
                        errors: []
                    }
                }
                
                // Gestion générique du succès
                return {
                    ...state,
                    loadLibrary: false,
                    success: payload.successMessages || state.success,
                    errors: []
                };
            }
            return state;

        case EDIT_USER:
            if (payload?.source === 'library') {
                // Mise à jour des likes
                if (payload.documentId && payload.document) {
                    const updatedDocuments = state.documents.map(doc => 
                        doc._id === payload.documentId ? { 
                            ...doc, 
                            ...payload.document,
                            userHasLiked: payload.hasLiked
                        } : doc
                    );
                    
                    const updatedDocument = state.document?._id === payload.documentId ? {
                        ...state.document,
                        ...payload.document,
                        userHasLiked: payload.hasLiked
                    } : state.document;
                    
                    return { 
                        ...state, 
                        documents: updatedDocuments,
                        document: updatedDocument
                    }
                }
                
                // Ajout de commentaire
                if (payload.documentId && payload.comment) {
                    const documentsWithComment = state.documents.map(doc => 
                        doc._id === payload.documentId ? { 
                            ...doc, 
                            comments: [...(doc.comments || []), payload.comment],
                            engagement_metrics: {
                                ...doc.engagement_metrics,
                                comments_count: (doc.engagement_metrics?.comments_count || 0) + 1
                            }
                        } : doc
                    );
                    
                    const currentDocWithComment = state.document?._id === payload.documentId ? {
                        ...state.document,
                        comments: [...(state.document.comments || []), payload.comment],
                        engagement_metrics: {
                            ...state.document.engagement_metrics,
                            comments_count: (state.document.engagement_metrics?.comments_count || 0) + 1
                        }
                    } : state.document;
                    
                    return { 
                        ...state, 
                        documents: documentsWithComment,
                        document: currentDocWithComment
                    }
                }
                
                // Téléchargement
                if (payload.documentId && payload.downloadCompleted) {
                    const documentsWithDownload = state.documents.map(doc => 
                        doc._id === payload.documentId ? { 
                            ...doc, 
                            engagement_metrics: {
                                ...doc.engagement_metrics,
                                downloads_count: (doc.engagement_metrics?.downloads_count || 0) + 1
                            }
                        } : doc
                    );
                    
                    return {
                        ...state,
                        documents: documentsWithDownload,
                        document: state.document?._id === payload.documentId ? {
                            ...state.document,
                            engagement_metrics: {
                                ...state.document.engagement_metrics,
                                downloads_count: (state.document.engagement_metrics?.downloads_count || 0) + 1
                            }
                        } : state.document
                    }
                }
            }
            return state;

        case LIBRARY_LIKE_LOADING:
            return {
                ...state,
                likeLoading: {
                    ...state.likeLoading,
                    [payload.documentId]: true
                }
            };

        case LIBRARY_LIKE_SUCCESS:
            const updatedLikeLoading = { ...state.likeLoading };
            delete updatedLikeLoading[payload.documentId];
            
            const updatedLikeDocuments = state.documents.map(doc => 
                doc._id === payload.documentId ? { 
                    ...doc, 
                    ...payload.document,
                    userHasLiked: payload.hasLiked
                } : doc
            );
            
            const updatedLikeDocument = state.document?._id === payload.documentId ? {
                ...state.document,
                ...payload.document,
                userHasLiked: payload.hasLiked
            } : state.document;
            
            return {
                ...state,
                likeLoading: updatedLikeLoading,
                documents: updatedLikeDocuments,
                document: updatedLikeDocument,
                errors: []
            };

        case LIBRARY_LIKE_ERROR:
            const errorLikeLoading = { ...state.likeLoading };
            delete errorLikeLoading[payload.documentId];
            
            return {
                ...state,
                likeLoading: errorLikeLoading,
                errors: payload.error || [{ msg: 'خطأ في الإعجاب' }]
            };

        case LIBRARY_COMMENT_LOADING:
            return {
                ...state,
                commentLoading: {
                    ...state.commentLoading,
                    [payload.documentId]: true
                }
            };

        case LIBRARY_DOWNLOAD_LOADING:
            return {
                ...state,
                downloadLoading: {
                    ...state.downloadLoading,
                    [payload.documentId]: true
                }
            };

        case INCREMENT_VIEW_COUNT:
            const { documentId, metrics } = payload;
            
            const updatedViewDocuments = state.documents.map(doc => 
                doc._id === documentId ? {
                    ...doc,
                    engagement_metrics: {
                        ...doc.engagement_metrics,
                        ...metrics
                    }
                } : doc
            );
            
            const updatedViewDocument = state.document?._id === documentId ? {
                ...state.document,
                engagement_metrics: {
                    ...state.document.engagement_metrics,
                    ...metrics
                }
            } : state.document;
            
            return {
                ...state,
                documents: updatedViewDocuments,
                document: updatedViewDocument
            };

        case FAIL_AUTH:
            if (payload?.source === 'library') {
                return { 
                    ...state, 
                    loadLibrary: false,
                    errors: Array.isArray(payload) ? payload : [payload],
                    success: []
                };
            }
            return state;
        
        default:
            return state;
    }
}

export default libraryReducer;*/


/*************Teste 50************************************* */

// reduces/LibraryReducer.js - CORRIGÉ

// src/JS/reduces/LibraryReducer.js - MÊME STRUCTURE QUE ActivityReducer
import { 
    LOAD_Auth, 
    FAIL_AUTH,
    SUCCESS_Auth,
    EDIT_USER
} from "../actionTypes/AuthActionType"

const initialState = {
    libraries: [],
    library: null,
    loadLibrary: false,
    errors: [],
    success: [],
    pagination: {},
    count: 0,
    filters: {},
    search: {},
    currentView: 'all'
}

const libraryReducer = (state = initialState, { type, payload }) => {
    console.log('🟢 LIBRARY REDUCER - Type:', type, 'Payload:', payload);
    
    switch (type) {
        case LOAD_Auth:
            return { 
                ...state, 
                loadLibrary: true,
                errors: [] 
            }
        
        case SUCCESS_Auth:
            console.log('🟢 SUCCESS_Auth - Payload:', payload);
            
            if (payload.libraries !== undefined) {
                return { 
                    ...state, 
                    loadLibrary: false,
                    libraries: Array.isArray(payload.libraries) ? payload.libraries : [],
                    pagination: payload.pagination || state.pagination,
                    count: payload.count || state.count,
                    filters: payload.filters || state.filters,
                    search: payload.search || state.search,
                    currentView: payload.viewMode || state.currentView,
                    errors: [],
                    success: payload.success || state.success
                }
            }
            
            if (payload.library && !payload.libraryId) {
                return { 
                    ...state, 
                    loadLibrary: false,
                    libraries: [payload.library, ...state.libraries],
                    success: payload.success || [{msg: "✅ Document créé avec succès!"}],
                    errors: []
                }
            }
            
            if (payload.library && payload.library._id) {
                return {
                    ...state,
                    loadLibrary: false,
                    library: payload.library,
                    errors: []
                }
            }
            
            if (payload.libraryId && payload.success) {
                return {
                    ...state,
                    loadLibrary: false,
                    libraries: state.libraries.filter(library => library._id !== payload.libraryId),
                    library: state.library?._id === payload.libraryId ? null : state.library,
                    success: payload.success,
                    errors: []
                }
            }
            
            if (payload.success) {
                return { 
                    ...state, 
                    loadLibrary: false,
                    success: Array.isArray(payload.success) ? payload.success : [payload.success],
                    errors: []
                }
            }
            
            return { 
                ...state, 
                loadLibrary: false 
            }

        case EDIT_USER:
            console.log('🟢 EDIT_USER - Payload:', payload);
            
            if (payload.libraryId && payload.library && payload.library.likes !== undefined) {
                return { 
                    ...state, 
                    loadLibrary: false,
                    libraries: state.libraries.map(library => 
                        library._id === payload.libraryId ? { 
                            ...library, 
                            likes: payload.library.likes,
                            engagement_metrics: payload.library.engagement_metrics,
                            userHasLiked: payload.library.userHasLiked
                        } : library
                    ),
                    library: state.library?._id === payload.libraryId ? {
                        ...state.library,
                        likes: payload.library.likes,
                        engagement_metrics: payload.library.engagement_metrics,
                        userHasLiked: payload.library.userHasLiked
                    } : state.library,
                    errors: []
                }
            }
            
            if (payload.libraryId && payload.comment) {
                return { 
                    ...state, 
                    loadLibrary: false,
                    libraries: state.libraries.map(library => 
                        library._id === payload.libraryId ? { 
                            ...library, 
                            comments: [...(library.comments || []), payload.comment],
                            engagement_metrics: {
                                ...library.engagement_metrics,
                                comments_count: (library.engagement_metrics?.comments_count || 0) + 1
                            }
                        } : library
                    ),
                    library: state.library?._id === payload.libraryId ? {
                        ...state.library,
                        comments: [...(state.library.comments || []), payload.comment],
                        engagement_metrics: {
                            ...state.library.engagement_metrics,
                            comments_count: (state.library.engagement_metrics?.comments_count || 0) + 1
                        }
                    } : state.library,
                    errors: []
                }
            }
            
            if (payload.libraryId && payload.commentId && payload.reply) {
                return {
                    ...state,
                    loadLibrary: false,
                    libraries: state.libraries.map(library => 
                        library._id === payload.libraryId 
                            ? {
                                ...library,
                                comments: library.comments.map(comment =>
                                    comment._id === payload.commentId
                                        ? { 
                                            ...comment, 
                                            replies: [...(comment.replies || []), payload.reply] 
                                          }
                                        : comment
                                ),
                                engagement_metrics: {
                                    ...library.engagement_metrics,
                                    comments_count: (library.engagement_metrics?.comments_count || 0) + 1
                                }
                            }
                            : library
                    ),
                    library: state.library?._id === payload.libraryId ? {
                        ...state.library,
                        comments: state.library.comments.map(comment =>
                            comment._id === payload.commentId
                                ? { 
                                    ...comment, 
                                    replies: [...(comment.replies || []), payload.reply] 
                                  }
                                : comment
                        ),
                        engagement_metrics: {
                            ...state.library.engagement_metrics,
                            comments_count: (state.library.engagement_metrics?.comments_count || 0) + 1
                        }
                    } : state.library,
                    errors: []
                }
            }
            
            if (payload.library && payload.library._id) {
                console.log('🔄 UPDATE LIBRARY - ID:', payload.library._id);
                return { 
                    ...state, 
                    loadLibrary: false,
                    libraries: state.libraries.map(library => 
                        library._id === payload.library._id ? payload.library : library
                    ),
                    library: state.library?._id === payload.library._id ? payload.library : state.library,
                    success: payload.success || [{msg: "✅ Document modifié avec succès!"}],
                    errors: []
                }
            }
            
            return state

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
            
            return { 
                ...state, 
                loadLibrary: false,
                errors: formattedErrors,
                success: []
            }
        
        default:
            return state
    }
}

export default libraryReducer