
            /****************************Teste 20 ok**************************************/ 

        // src/JS/actions/LibraryAction.js - VERSION COMPLÈTEMENT CORRIGÉE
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
        import axios from 'axios'
        
        // ✅ CONFIGURATION GLOBALE
        const getConfig = () => ({
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
                'Content-Type': 'application/json'
            }
        })
        
        // ✅ ACTION PRINCIPALE POUR OBTENIR LES DOCUMENTS
        export const getDocuments = (page = 1, limit = 20, filters = {}) => async (dispatch) => {
            dispatch({ type: LOAD_Auth, payload: { source: 'library' } });
            try {
                const queryParams = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                    ...filters
                });
        
                console.log('🔄 Chargement documents avec params:', { page, limit, filters });
        
                const result = await axios.get(
                    `/api/library/documents?${queryParams}`, 
                    getConfig()
                );
                
                console.log('✅ Réponse documents:', result.data);
                
                dispatch({
                    type: SUCCESS_Auth, 
                    payload: {
                        documents: result.data.documents || [],
                        pagination: result.data.pagination || {},
                        total: result.data.total || 0,
                        source: 'library'
                    }
                });
                
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur chargement documents:', error);
                const errorMsg = error.response?.data?.errors?.[0]?.msg || 'خطأ في تحميل الوثائق';
                dispatch({
                    type: FAIL_AUTH, 
                    payload: [{ msg: errorMsg }]
                });
                throw error;
            }
        }
        
        // ✅ ACTION LIKE STABLE
        export const likeDocument = (documentId) => async (dispatch) => {
            dispatch({
                type: LIBRARY_LIKE_LOADING,
                payload: { documentId }
            });
            
            try {
                console.log(`❤️ Like document: ${documentId}`);
                
                const result = await axios.post(
                    `/api/library/${documentId}/like`, 
                    {}, 
                    getConfig()
                );
                
                console.log('✅ Like réussi:', result.data);
                
                dispatch({
                    type: LIBRARY_LIKE_SUCCESS,
                    payload: {
                        documentId: documentId,
                        document: result.data.document,
                        hasLiked: result.data.action === 'added'
                    }
                });
                
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur like document:', error);
                
                dispatch({
                    type: LIBRARY_LIKE_ERROR,
                    payload: {
                        documentId: documentId,
                        error: error.response?.data?.errors || [{ msg: 'خطأ في الإعجاب' }]
                    }
                });
                
                throw error;
            }
        }
        
        // ✅ ACTION COMMENTAIRE
        export const addComment = (documentId, commentData) => async (dispatch) => {
            dispatch({
                type: LIBRARY_COMMENT_LOADING,
                payload: { documentId }
            });
            
            try {
                const result = await axios.post(
                    `/api/library/${documentId}/comment`, 
                    commentData, 
                    getConfig()
                );
                
                dispatch({
                    type: EDIT_USER,
                    payload: {
                        documentId: documentId,
                        document: result.data.document,
                        comment: result.data.comment,
                        source: 'library'
                    }
                });
                
                return result.data;
            } catch (error) {
                console.error('❌ Erreur commentaire:', error);
                
                dispatch({
                    type: LIBRARY_LIKE_ERROR,
                    payload: {
                        documentId: documentId,
                        error: error.response?.data?.errors || [{ msg: 'خطأ في إضافة التعليق' }]
                    }
                });
                
                throw error;
            }
        }
        
        // ✅ ACTION TÉLÉCHARGEMENT
        export const downloadDocument = (documentId, fileId = null) => async (dispatch) => {
            dispatch({
                type: LIBRARY_DOWNLOAD_LOADING,
                payload: { documentId }
            });
            
            try {
                let downloadUrl;
                if (fileId) {
                    downloadUrl = `/api/library/${documentId}/download/${fileId}`;
                } else {
                    downloadUrl = `/api/library/${documentId}/download`;
                }
        
                const response = await fetch(downloadUrl, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    }
                });
        
                if (!response.ok) {
                    throw new Error(`خطأ ${response.status}: ${response.statusText}`);
                }
        
                const blob = await response.blob();
                let fileName = 'document';
                
                const contentDisposition = response.headers.get('content-disposition');
                if (contentDisposition) {
                    const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                    if (filenameMatch) {
                        fileName = decodeURIComponent(filenameMatch[1]);
                    }
                }
        
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = fileName;
                link.style.display = 'none';
                
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                window.URL.revokeObjectURL(url);
        
                // Mettre à jour le compteur de téléchargements
                dispatch({
                    type: EDIT_USER,
                    payload: {
                        documentId: documentId,
                        downloadCompleted: true,
                        source: 'library'
                    }
                });
        
                return { success: true, fileName };
        
            } catch (error) {
                console.error('❌ Erreur téléchargement:', error);
                
                dispatch({
                    type: LIBRARY_LIKE_ERROR,
                    payload: {
                        documentId: documentId,
                        error: [{ msg: error.message }]
                    }
                });
                
                throw error;
            }
        };
        
        // ✅ ACTION UPLOADER UN DOCUMENT
        export const uploadDocument = (formData) => async (dispatch) => {
            dispatch({ type: LOAD_Auth, payload: { source: 'library' } });
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        'Content-Type': 'multipart/form-data'
                    }
                };
        
                console.log('📤 Upload document avec formData:', formData);
        
                const result = await axios.post(
                    "/api/library/upload", 
                    formData, 
                    config
                );
                
                console.log('✅ Upload réussi:', result.data);
                
                dispatch({
                    type: SUCCESS_Auth, 
                    payload: {
                        document: result.data.document,
                        successMessages: result.data.success || [{msg: "✅ تم رفع الوثيقة بنجاح!"}],
                        source: 'library'
                    }
                });
                
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur upload document:', error);
                const errorMsg = error.response?.data?.errors?.[0]?.msg || 'خطأ في رفع الوثيقة';
                dispatch({
                    type: FAIL_AUTH, 
                    payload: [{ msg: errorMsg }]
                });
                throw error;
            }
        }
        
        // ✅ ACTION SUPPRIMER UN DOCUMENT
        export const deleteDocument = (documentId) => async (dispatch) => {
            dispatch({ type: LOAD_Auth, payload: { source: 'library' } });
            try {
                const result = await axios.delete(
                    `/api/library/${documentId}`, 
                    getConfig()
                );
                
                dispatch({
                    type: SUCCESS_Auth, 
                    payload: {
                        documentId: documentId,
                        successMessages: result.data.success || [{msg: "✅ تم حذف الوثيقة بنجاح!"}],
                        source: 'library'
                    }
                });
                
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur suppression document:', error);
                dispatch({
                    type: FAIL_AUTH, 
                    payload: error.response?.data?.errors || [{ msg: 'خطأ في حذف الوثيقة' }]
                });
                throw error;
            }
        }
        
        // ✅ ACTION OBTENIR LES STATISTIQUES
        export const getDocumentStats = () => async (dispatch) => {
            dispatch({ type: LOAD_Auth, payload: { source: 'library' } });
            try {
                const result = await axios.get(
                    `/api/library/stats`, 
                    getConfig()
                );
                
                dispatch({
                    type: SUCCESS_Auth, 
                    payload: {
                        stats: result.data.stats || {},
                        source: 'library'
                    }
                });
                
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur statistiques:', error);
                dispatch({
                    type: FAIL_AUTH, 
                    payload: error.response?.data?.errors || [{ msg: 'خطأ في تحميل الإحصائيات' }]
                });
                throw error;
            }
        }
        
        // ✅ ACTION RECHERCHE DE DOCUMENTS
        export const searchDocuments = (searchParams = {}) => async (dispatch) => {
            dispatch({ type: LOAD_Auth, payload: { source: 'library' } });
            try {
                const queryParams = new URLSearchParams();
                
                Object.keys(searchParams).forEach(key => {
                    if (searchParams[key] !== undefined && searchParams[key] !== '' && searchParams[key] !== null) {
                        queryParams.append(key, searchParams[key]);
                    }
                });
        
                console.log('🔍 Recherche avec params:', searchParams);
        
                const result = await axios.get(
                    `/api/library/documents?${queryParams}`, 
                    getConfig()
                );
                
                dispatch({
                    type: SUCCESS_Auth, 
                    payload: {
                        documents: result.data.documents || [],
                        pagination: result.data.pagination || {},
                        search: searchParams,
                        source: 'library'
                    }
                });
                
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur recherche documents:', error);
                dispatch({
                    type: FAIL_AUTH, 
                    payload: error.response?.data?.errors || [{ msg: 'خطأ في البحث' }]
                });
                throw error;
            }
        }
        
        // ✅ ACTION OBTENIR UN DOCUMENT PAR ID
        export const getDocumentById = (documentId) => async (dispatch) => {
            dispatch({ type: LOAD_Auth, payload: { source: 'library' } });
            try {
                const result = await axios.get(
                    `/api/library/${documentId}`, 
                    getConfig()
                );
                
                dispatch({
                    type: SUCCESS_Auth, 
                    payload: {
                        currentDocument: result.data.document,
                        source: 'library'
                    }
                });
                
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur document par ID:', error);
                dispatch({
                    type: FAIL_AUTH, 
                    payload: error.response?.data?.errors || [{ msg: 'خطأ في تحميل الوثيقة' }]
                });
                throw error;
            }
        }
        
        // ✅ ACTION POUR PRÉVISUALISATION
        export const previewDocument = (documentId, fileId = null) => async (dispatch) => {
            try {
                // Ouvrir dans un nouvel onglet
                let previewUrl;
                if (fileId) {
                    previewUrl = `/api/library/${documentId}/preview/${fileId}`;
                } else {
                    previewUrl = `/api/library/${documentId}/preview`;
                }
                
                window.open(previewUrl, '_blank');
                
                return { success: true };
            } catch (error) {
                console.error('❌ Erreur prévisualisation:', error);
                throw error;
            }
        }
        
        // ✅ ACTION OUVERTURE DE FICHIER
        export const openDocument = (documentId, fileId = null) => async (dispatch) => {
            try {
                let openUrl;
                if (fileId) {
                    openUrl = `/api/library/${documentId}/open/${fileId}`;
                } else {
                    openUrl = `/api/library/${documentId}/open`;
                }
                
                window.open(openUrl, '_blank');
                
                return { success: true };
            } catch (error) {
                console.error('❌ Erreur ouverture document:', error);
                throw error;
            }
        }
        
        // ✅ ACTION INCRÉMENTER LES VUES
        export const incrementViews = (documentId, fileId = null) => async (dispatch) => {
            try {
                const result = await axios.post(
                    `/api/library/${documentId}/view`,
                    { fileId },
                    getConfig()
                );
        
                dispatch({
                    type: INCREMENT_VIEW_COUNT,
                    payload: {
                        documentId: documentId,
                        metrics: {
                            views_count: result.data.views_count
                        }
                    }
                });
        
                return result.data;
                
            } catch (error) {
                console.error('❌ Erreur increment views:', error);
                return { success: false, message: 'Utilisation state local pour les vues' };
            }
        }
        
        // ✅ ACTION SYNCHRONISER LES MÉTRIQUES
        export const syncDocumentMetrics = (documentId) => async (dispatch) => {
            try {
                const result = await axios.post(
                    `/api/library/${documentId}/sync-metrics`,
                    {},
                    getConfig()
                );
                
                dispatch({
                    type: EDIT_USER,
                    payload: {
                        documentId: documentId,
                        document: result.data.document,
                        source: 'library'
                    }
                });
                
                return result.data;
            } catch (error) {
                console.error('❌ Erreur synchronisation métriques:', error);
            }
        }
        
        // AJOUTER DANS JS/actions/LibraryAction.js

// ✅ ACTION POUR OBTENIR LES UTILISATEURS POUR MENTION
export const getUsersForMention = () => async (dispatch) => {
    try {
        const result = await axios.get(
            '/api/user/users-for-mention', 
            getConfig()
        );
        
        console.log('✅ Utilisateurs pour mention:', result.data);
        return result.data.users || [];
        
    } catch (error) {
        console.error('❌ Erreur chargement utilisateurs mention:', error);
        return [];
    }
};

// ✅ ACTION POUR METTRE À JOUR UN DOCUMENT
export const updateDocument = (documentId, formData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth, payload: { source: 'library' } });
    try {
        const config = {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
                'Content-Type': 'multipart/form-data'
            }
        };

        console.log('✏️ Update document:', documentId);

        const result = await axios.put(
            `/api/library/${documentId}`, 
            formData, 
            config
        );
        
        console.log('✅ Update réussi:', result.data);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                document: result.data.document,
                successMessages: result.data.success || [{msg: "✅ Document mis à jour avec succès!"}],
                source: 'library'
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ Erreur update document:', error);
        const errorMsg = error.response?.data?.errors?.[0]?.msg || 'خطأ في تحديث الوثيقة';
        dispatch({
            type: FAIL_AUTH, 
            payload: [{ msg: errorMsg }]
        });
        throw error;
    }
}; */

/****************Teste 50***************************** */

// JS/actions/LibraryAction.js - VERSION COMPLÈTEMENT CORRIGÉE
/*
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
export const resetLibraryState = () => (dispatch) => {
    dispatch({
        type: SUCCESS_Auth,
        payload: {
            libraries: [],
            library: null,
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
export const searchLibraries = (searchParams) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 SEARCH LIBRARIES - Analyse complète des params:', searchParams);

        // ✅ CRÉATION MANUELLE POUR CONTRÔLE TOTAL
        const params = new URLSearchParams();
        
        // ✅ FILTRES CRITIQUES - Traitement spécial
        const libraryFilters = ['document_type', 'document_category'];
        
        libraryFilters.forEach(key => {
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
        const otherFilters = ['search', 'startDate', 'endDate', 'viewMode', 'page', 'limit'];
        otherFilters.forEach(key => {
            const value = searchParams[key];
            if (value !== undefined && value !== null && value !== '') {
                const cleanValue = typeof value === 'string' ? value.trim() : value;
                params.append(key, cleanValue);
                console.log(`🔧 AJOUT ${key}: "${cleanValue}"`);
            }
        });

        const queryString = params.toString();
        const fullUrl = `/api/library/search?${queryString}`;
        
        console.log('🔗 URL COMPLÈTE:', fullUrl);
        console.log('📊 RÉSUMÉ DES FILTRES:', {
            document_type: params.get('document_type'),
            document_category: params.get('document_category'),
            totalFilters: params.toString()
        });

        // ✅ APPEL API
        console.log('🚀 ENVOI DE LA REQUÊTE...');
        const result = await axios.get(fullUrl, getConfig());
        
        // ✅ ANALYSE DE LA RÉPONSE
        console.log('📥 RÉPONSE REÇUE:', {
            status: result.status,
            librariesCount: result.data.libraries?.length,
            total: result.data.total,
            hasLibraries: !!result.data.libraries,
            searchParamsUsed: result.data.search,
            message: result.data.message
        });

        if (result.data.libraries && result.data.libraries.length > 0) {
            console.log('✅ SUCCÈS - Documents trouvés:', result.data.libraries.length);
            result.data.libraries.forEach((library, index) => {
                console.log(`   ${index + 1}. ${library.document_type} - ${library.document_category}`);
            });
        } else {
            console.log('⚠️  ATTENTION - Aucun document trouvé avec ces filtres');
            console.log('💡 Suggestions:');
            console.log('   - Vérifier les valeurs dans la base de données');
            console.log('   - Tester avec viewMode="all"');
            console.log('   - Vérifier les permissions');
        }
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                libraries: result.data.libraries || [],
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
                        received: result.data.libraries?.length,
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

// ✅ ACTION DOCUMENTS FILTRÉS
export const getFilteredLibraries = (page = 1, limit = 20, filters = {}) => async (dispatch) => {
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

        console.log('🟢 GET FILTERED LIBRARIES - Filters:', filters);
        console.log('🔍 Query Params:', queryParams.toString());

        const result = await axios.get(
            `/api/library/filtered?${queryParams}`, 
            getConfig()
        );
        
        console.log('✅ DOCUMENTS FILTRÉS CHARGÉS:', result.data.libraries?.length);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                libraries: result.data.libraries || [],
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
        console.error('❌ ERREUR CHARGEMENT DOCUMENTS FILTRÉS:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des documents filtrés' }]
        });
        throw error;
    }
};


// ✅ ACTION CREATE LIBRARY CORRIGÉE
export const createLibrary = (formData, navigate) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION CREATE LIBRARY: Envoi FormData avec fichiers');
        
        // ✅ CONFIG POUR FORM_DATA
        const config = {
            headers: {
                'authorization': localStorage.getItem("token"),
                'Content-Type': 'multipart/form-data' // ✅ IMPORTANT
            }
        };

        const result = await axios.post("/api/library/", formData, config);
        console.log('✅ ACTION CREATE LIBRARY: Réponse serveur:', result.data);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                library: result.data.library,
                success: result.data.success || [{msg: "✅ Document créé avec succès!"}]
            }
        });
        
        if (navigate) {
            navigate('/digital-library');
        }
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ACTION CREATE LIBRARY: Erreur détaillée:', error);
        
        const errorMessage = error.response?.data?.errors || 
                           [{ msg: 'Erreur de création de document' }];
        
        dispatch({
            type: FAIL_AUTH, 
            payload: errorMessage
        });
        throw error;
    }
}



// ✅ ACTION MODIFICATION DOCUMENT
export const updateLibrary = (libraryId, libraryData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🔄 ACTION UPDATE LIBRARY: Démarrage avec:', { libraryId, libraryData });
        
        const result = await axios.put(
            `/api/library/${libraryId}`,
            libraryData, 
            getConfig()
        );
        
        console.log('✅ ACTION UPDATE LIBRARY: Réponse serveur:', result.data);
        
        dispatch({
            type: EDIT_USER, 
            payload: {
                library: result.data.library,
                success: result.data.success || [{msg: "✅ Document modifié avec succès!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ACTION UPDATE LIBRARY: Erreur détaillée:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        
        const errorMessage = error.response?.data?.errors || 
                           error.response?.data?.message || 
                           [{ msg: 'Erreur de modification de document' }];
        
        dispatch({
            type: FAIL_AUTH, 
            payload: errorMessage
        });
        throw error;
    }
}

// ✅ ACTION SUPPRESSION DOCUMENT
export const deleteLibrary = (libraryId) => async (dispatch) => {
    dispatch({ type: 'LOAD_Auth' });
    try {
        console.log('🗑️ DELETE LIBRARY ACTION - ID:', libraryId);

        const result = await axios.delete(`/api/library/${libraryId}`, getConfig());
        
        console.log('✅ DOCUMENT SUPPRIMÉ - Réponse serveur:', result.data);

        dispatch({
            type: 'SUCCESS_Auth',
            payload: {
                libraryId: libraryId,
                success: result.data.success || [{msg: "✅ Document supprimé avec succès!"}],
                message: "Document supprimé"
            }
        });

        return { 
            success: true, 
            data: result.data,
            message: result.data.success?.[0]?.msg || 'Document supprimé avec succès'
        };
        
    } catch (error) {
        console.error('❌ ERREUR SUPPRESSION DOCUMENT:', {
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

// ✅ ACTION LIKE DOCUMENT
export const likeLibrary = (libraryId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/library/${libraryId}/like`, 
            {}, 
            getConfig()
        );
        
        console.log('✅ LIKE DOCUMENT:', result.data);
        
        dispatch({
            type: EDIT_USER, 
            payload: {
                libraryId: libraryId,
                library: result.data.library,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR LIKE DOCUMENT:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de like' }]
        });
        throw error;
    }
}

// ✅ ACTION AJOUT COMMENTAIRE
export const addComment = (libraryId, commentData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/library/${libraryId}/comment`, 
            commentData, 
            getConfig()
        );
        
        console.log('✅ COMMENTAIRE AJOUTÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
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
export const replyToComment = (libraryId, commentId, replyData) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION REPLY TO COMMENT:', { libraryId, commentId, replyData });
        
        const result = await axios.post(
            `/api/library/${libraryId}/comments/${commentId}/reply`,
            replyData,
            getConfig()
        );
        
        console.log('✅ RÉPONSE AJOUTÉE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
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
export const likeComment = (libraryId, commentId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        console.log('🟢 ACTION LIKE COMMENT:', { libraryId, commentId });
        
        const result = await axios.post(
            `/api/library/${libraryId}/comments/${commentId}/like`,
            {},
            getConfig()
        );
        
        console.log('✅ LIKE COMMENTAIRE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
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
export const likeReply = (libraryId, commentId, replyId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/library/${libraryId}/comments/${commentId}/replies/${replyId}/like`,
            {},
            getConfig()
        );
        
        console.log('✅ LIKE RÉPONSE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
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

// ✅ ACTION TOUS LES DOCUMENTS
export const getAllLibraries = (page = 1, limit = 10) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/library?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        console.log('✅ DOCUMENTS CHARGÉS:', result.data.libraries?.length);
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                libraries: result.data.libraries || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR CHARGEMENT DOCUMENTS:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des documents' }]
        });
    }
}

// ✅ ACTION DOCUMENTS UTILISATEUR
export const getUserLibraries = (userId, page = 1, limit = 10) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/library/user/${userId}?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                libraries: result.data.libraries || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR DOCUMENTS UTILISATEUR:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des documents utilisateur' }]
        });
    }
}

// ✅ ACTION DOCUMENT PAR ID
export const getLibraryById = (libraryId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/library/${libraryId}`,
            getConfig()
        );
        
        console.log('✅ DOCUMENT PAR ID:', result.data);
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                library: result.data.library,
                isAdmin: result.data.isAdmin || false
            }
        });
        
        return result.data.library;
        
    } catch (error) {
        console.error('❌ ERREUR DOCUMENT PAR ID:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors de la récupération du document' }]
        });
        throw error;
    }
}

// ✅ ACTION UTILISATEURS POUR MENTION
export const getUsersForMention = () => async (dispatch) => {
    try {
        const result = await axios.get(
            "/api/library/mention/users", 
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
export const deleteComment = (libraryId, commentId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/library/${libraryId}/comments/${commentId}`,
            getConfig()
        );
        
        console.log('✅ COMMENTAIRE SUPPRIMÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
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
export const deleteReply = (libraryId, commentId, replyId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/library/${libraryId}/comments/${commentId}/replies/${replyId}`,
            getConfig()
        );
        
        console.log('✅ RÉPONSE SUPPRIMÉE:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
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
export const addIdentifiedUser = (libraryId, userId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            `/api/library/${libraryId}/identified-users`,
            { userId },
            getConfig()
        );
        
        console.log('✅ UTILISATEUR IDENTIFIÉ AJOUTÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
                library: result.data.library,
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
export const removeIdentifiedUser = (libraryId, userId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.delete(
            `/api/library/${libraryId}/identified-users/${userId}`,
            getConfig()
        );
        
        console.log('✅ UTILISATEUR IDENTIFIÉ RETIRÉ:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
                library: result.data.library,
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
export const clearLibraryErrors = () => (dispatch) => {
    dispatch({
        type: FAIL_AUTH,
        payload: []
    });
}

// ✅ ACTION RÉINITIALISATION SUCCÈS
export const clearLibrarySuccess = () => (dispatch) => {
    dispatch({
        type: SUCCESS_Auth,
        payload: {
            success: []
        }
    });
}

// ✅ ACTION CHARGEMENT DOCUMENTS IDENTIFIÉS
export const getIdentifiedLibraries = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/library/identified?page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                libraries: result.data.libraries || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'identified',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR DOCUMENTS IDENTIFIÉS:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des documents identifiés' }]
        });
    }
}

// ✅ ACTION CHARGEMENT DOCUMENTS PUBLIQUES
export const getPublicLibraries = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/library/filtered?viewMode=public&page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                libraries: result.data.libraries || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'public',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR DOCUMENTS PUBLIQUES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des documents publiques' }]
        });
    }
}

// ✅ ACTION CHARGEMENT DOCUMENTS PERSONNELS
export const getMyLibraries = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/library/filtered?viewMode=my&page=${page}&limit=${limit}`, 
            getConfig()
        );
        
        dispatch({
            type: SUCCESS_Auth, 
            payload: {
                libraries: result.data.libraries || [],
                pagination: result.data.pagination || {},
                count: result.data.count || 0,
                total: result.data.total || 0,
                viewMode: 'my',
                isAdmin: result.data.isAdmin || false
            }
        });
        
    } catch (error) {
        console.error('❌ ERREUR DOCUMENTS PERSONNELS:', error.response?.data);
        dispatch({
            type: FAIL_AUTH, 
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des documents personnels' }]
        });
    }
}

// ✅ ACTION MARQUER TOUS LES DOCUMENTS COMME VUES
export const markAllLibrariesAsViewed = () => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.post(
            '/api/library/mark-all-viewed',
            {},
            getConfig()
        );
        
        console.log('✅ DOCUMENTS MARQUÉS COMME VUES:', result.data);
        
        dispatch({
            type: SUCCESS_Auth,
            payload: {
                success: result.data.success || [{msg: "✅ Tous les documents marqués comme vues!"}]
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR MARQUAGE DOCUMENTS VUES:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du marquage des documents comme vues' }]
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
            `/api/library/admin/stats?${queryParams}`,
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

// ✅ ACTION TÉLÉCHARGEMENT DOCUMENT
export const downloadDocument = (libraryId) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/library/${libraryId}/download`,
            getConfig()
        );
        
        console.log('✅ TÉLÉCHARGEMENT DOCUMENT:', result.data);
        
        dispatch({
            type: EDIT_USER,
            payload: {
                libraryId: libraryId,
                downloads_count: result.data.downloads_count,
                success: result.data.success || []
            }
        });
        
        return result.data;
        
    } catch (error) {
        console.error('❌ ERREUR TÉLÉCHARGEMENT:', error.response?.data);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur lors du téléchargement' }]
        });
        throw error;
    }
}

// ✅ ACTION RECHERCHE AVANCÉE (alias pour compatibilité)
export const advancedSearch = (searchParams) => async (dispatch) => {
    return dispatch(searchLibraries(searchParams));
}

// ✅ ACTION RECHERCHE RAPIDE
export const quickSearch = (query) => async (dispatch) => {
    return dispatch(searchLibraries({ search: query }));
}

// ✅ ACTION FILTRER PAR DATE
export const filterByDate = (startDate, endDate) => async (dispatch) => {
    return dispatch(searchLibraries({ startDate, endDate }));
}

// ✅ ACTION FILTRER PAR TYPE
export const filterByType = (document_type, document_category = '') => async (dispatch) => {
    const filters = { document_type };
    if (document_category) {
        filters.document_category = document_category;
    }
    return dispatch(searchLibraries(filters));
}

// ✅ ACTION FILTRER PAR VUE
export const filterByView = (viewMode) => async (dispatch) => {
    return dispatch(searchLibraries({ viewMode }));
}*/