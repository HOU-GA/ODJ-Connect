
// components/activity/ActivityCard.jsx - VERSION COMPLÈTE AVEC AMÉLIORATIONS BLOB

import React, { useState, useEffect, useCallback } from 'react'
import { Card, Button, Form, Spinner, Collapse, Modal, Badge, Alert } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { 
    likeActivity, 
    addComment, 
    deleteActivity,
    replyToComment,
    likeComment,
    getFilteredActivities
} from '../../JS/actions/ActivityAction'
import { getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'
import axios from 'axios'
import './ActivityCard.css'

const ActivityCard = ({ 
    activity, 
    onEdit,
    isAdminView = false,
    onDelete,
    showAdminControls = false 
}) => {
    const dispatch = useDispatch()
    const auth = useSelector(state => state.authReducer)
    
    const currentUser = auth.user

    // ✅ ÉTATS OPTIMISÉS
    const [isDeleting, setIsDeleting] = useState(false);
    const [hasLiked, setHasLiked] = useState(activity.userHasLiked || false)
    const [showComments, setShowComments] = useState(false)
    const [showDetails, setShowDetails] = useState(false)
    const [commentText, setCommentText] = useState('')
    const [isCommenting, setIsCommenting] = useState(false)
    const [isLiking, setIsLiking] = useState(false)
    const [showAuthorizedUsers, setShowAuthorizedUsers] = useState(false)
    const [isNewActivity, setIsNewActivity] = useState(false)
    const [isCheckingStatus, setIsCheckingStatus] = useState(false)
    const [replyingTo, setReplyingTo] = useState(null)
    const [replyText, setReplyText] = useState('')
    const [isReplying, setIsReplying] = useState(false)
    const [expandedReplies, setExpandedReplies] = useState({})
    const [fileLoading, setFileLoading] = useState({})
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)

    // ✅ FONCTION ROBUSTE POUR RÉCUPÉRER L'ID UTILISATEUR
    const getCurrentUserId = useCallback(() => {
        let userId = 
            currentUser?._id || 
            currentUser?.id || 
            currentUser?.user?._id ||
            currentUser?.user?.id ||
            (currentUser?.user && typeof currentUser.user === 'string' ? currentUser.user : null);
        
        if (!userId) {
            try {
                const token = localStorage.getItem('token');
                if (token) {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    userId = payload.id || payload._id || payload.userId;
                }
            } catch (error) {
                console.error('❌ Erreur décodage JWT:', error);
            }
        }

        if (!userId) {
            userId = auth.userId || auth._id;
        }

        return userId;
    }, [currentUser, auth]);

    const currentUserId = getCurrentUserId();

    // ✅ EFFETS POUR SYNCHRONISER LES ÉTATS
    useEffect(() => {
        setHasLiked(activity.userHasLiked || false)
    }, [activity.userHasLiked])

    // ✅ VÉRIFICATION DES NOUVELLES ACTIVITÉS
    useEffect(() => {
        const checkIfActivityIsNewForUser = async () => {
            if (!currentUserId || !activity._id) {
                setIsNewActivity(false);
                return;
            }
            
            // Ne pas afficher pour le créateur
            const activityCreatorId = activity.user?._id || activity.user;
            if (currentUserId.toString() === activityCreatorId?.toString()) {
                setIsNewActivity(false);
                return;
            }

            setIsCheckingStatus(true);
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setIsNewActivity(false);
                    return;
                }

                const config = {
                    headers: { authorization: token }
                };

                // Méthode principale
                try {
                    const response = await axios.get(
                        `/api/activity-view/${activity._id}/view-status`,
                        config
                    );
                    
                    if (response.data.success !== undefined) {
                        setIsNewActivity(response.data.isNewActivity);
                    } else {
                        throw new Error('Réponse API invalide');
                    }
                    
                } catch (apiError) {
                    // Fallback method
                    try {
                        const notifResponse = await axios.get(
                            `/api/notification-activity/unviewed-count`,
                            config
                        );
                        
                        const hasUnviewed = notifResponse.data.unviewedCount > 0;
                        
                        const activityDate = new Date(activity.createdAt);
                        const now = new Date();
                        const hoursDiff = (now - activityDate) / (1000 * 60 * 60);
                        const isRecent = hoursDiff < 24;
                        
                        const viewedActivities = JSON.parse(localStorage.getItem('viewedActivities') || '{}');
                        const wasViewed = viewedActivities[activity._id];
                        
                        const shouldBeNew = hasUnviewed && isRecent && !wasViewed;
                        setIsNewActivity(shouldBeNew);
                        
                    } catch (fallbackError) {
                        console.error('Toutes les méthodes ont échoué:', fallbackError);
                        setIsNewActivity(false);
                    }
                }
                
            } catch (error) {
                console.error('Erreur vérification:', error);
                setIsNewActivity(false);
            } finally {
                setIsCheckingStatus(false);
            }
        };

        checkIfActivityIsNewForUser();
    }, [activity._id, activity.user, activity.createdAt, currentUserId]);

    // ✅ FONCTION POUR MARQUER COMME VU
    const markActivityAsViewed = async () => {
        if (!currentUserId || !activity._id) return;

        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: { authorization: token }
            };

            // Méthode principale
            try {
                await axios.post(
                    `/api/activity-view/${activity._id}/mark-viewed`,
                    {},
                    config
                );
            } catch (routeError) {
                // Fallback: localStorage
                const viewedActivities = JSON.parse(localStorage.getItem('viewedActivities') || '{}');
                viewedActivities[activity._id] = {
                    viewedAt: new Date().toISOString(),
                    userId: currentUserId,
                    activityId: activity._id
                };
                localStorage.setItem('viewedActivities', JSON.stringify(viewedActivities));
            }

            setIsNewActivity(false);
            
            try {
                await dispatch(getUnviewedActivitiesCount());
            } catch (countError) {
                console.error('Erreur mise à jour compteur:', countError);
            }

        } catch (error) {
            console.error('Erreur marquage activité consultée:', error);
        }
    };

    // ✅ GESTION DES CLICS
    const handleCardClick = () => {
        if (isNewActivity) {
            markActivityAsViewed();
        }
    };


// ✅ FONCTION CONSULTATION AVEC VRAI BLOB (comme Library)
const handleViewFile = async (file) => {
    if (!file.filename) {
        setError('اسم الملف غير متوفر');
        return;
    }

    setFileLoading(prev => ({ ...prev, [file.filename]: true }));
    
    try {
        console.log('👁️ Tentative consultation avec vrai BLOB:', file.filename);

        // ✅ APPROCHE 1: Créer un vrai BLOB comme Library
        const response = await fetch(`/api/activity/files/blob/${file.filename}`, {
            headers: {
                'Authorization': localStorage.getItem('token')
            }
        });

        if (!response.ok) {
            throw new Error('Erreur de récupération du fichier');
        }

        const blob = await response.blob();
        
        // ✅ CRÉER UNE VRAIE URL BLOB (comme Library)
        const blobUrl = URL.createObjectURL(blob);
        
        console.log('✅ Vrai URL BLOB créée:', blobUrl);

        // Ouvrir dans nouvel onglet
        const newWindow = window.open(blobUrl, '_blank');
        
        if (!newWindow) {
            // Fallback: ouvrir dans le même onglet
            window.location.href = blobUrl;
        }
        
    } catch (error) {
        console.error('❌ Erreur consultation BLOB:', error);
        
        // ✅ FALLBACK : Utiliser l'ancienne méthode
        try {
            const directUrl = `/api/activity/files/direct/${file.filename}`;
            window.open(directUrl, '_blank');
            console.log('🔄 Fallback vers méthode directe');
        } catch (fallbackError) {
            console.error('❌ Les deux méthodes ont échoué:', fallbackError);
            setError('فشل في فتح الملف - يرجى المحاولة لاحقاً');
        }
    } finally {
        setFileLoading(prev => ({ ...prev, [file.filename]: false }));
    }
};

// ✅ FONCTION TÉLÉCHARGEMENT AVEC VRAI BLOB
const handleDownloadFile = async (file) => {
    if (!file.filename) {
        setError('اسم الملف غير متوفر');
        return;
    }

    setFileLoading(prev => ({ ...prev, [file.filename]: true }));
    
    try {
        console.log('📥 Tentative téléchargement avec vrai BLOB:', file.filename);

        // ✅ APPROCHE BLOB AVEC TÉLÉCHARGEMENT
        const response = await fetch(`/api/activity/files/blob/${file.filename}`, {
            headers: {
                'Authorization': localStorage.getItem('token')
            }
        });

        if (!response.ok) {
            throw new Error('Erreur de récupération du fichier');
        }

        const blob = await response.blob();
        
        // ✅ CRÉER UNE VRAIE URL BLOB POUR TÉLÉCHARGEMENT
        const blobUrl = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = file.originalName || file.filename;
        link.target = '_blank';
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // ✅ NETTOYER L'URL BLOB APRÈS UTILISATION
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
        
        console.log('✅ Téléchargement BLOB initié');
        setSuccess('بدأ تحميل الملف');
        
    } catch (error) {
        console.error('❌ Erreur téléchargement BLOB:', error);
        
        // ✅ FALLBACK : Méthode directe
        try {
            const directUrl = `/api/activity/files/direct/${file.filename}?download=true`;
            const link = document.createElement('a');
            link.href = directUrl;
            link.download = file.originalName || file.filename;
            link.target = '_blank';
            link.style.display = 'none';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            console.log('🔄 Fallback téléchargement direct');
        } catch (fallbackError) {
            console.error('❌ Toutes les méthodes ont échoué:', fallbackError);
            setError('فشل في تحميل الملف');
        }
    } finally {
        setFileLoading(prev => ({ ...prev, [file.filename]: false }));
    }
};


// ✅ FONCTION BLOB AVANCÉE POUR MAXIMISER LA COMPATIBILITÉ
const handleAdvancedBlobView = async (file) => {
    try {
        console.log('🚀 Méthode BLOB avancée pour:', file.filename);
        
        // Récupérer le fichier en blob
        const response = await fetch(`/api/activity/files/blob/${file.filename}`, {
            headers: {
                'Authorization': localStorage.getItem('token')
            }
        });

        if (!response.ok) throw new Error('Erreur fetch');

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        
        console.log('✅ Vrai URL BLOB créée:', blobUrl);

        // ✅ APPROCHE 1: Nouvel onglet simple
        try {
            const newWindow = window.open(blobUrl, '_blank');
            if (newWindow) {
                // Nettoyer après chargement
                newWindow.onload = () => URL.revokeObjectURL(blobUrl);
                return true;
            }
        } catch (windowError) {
            console.warn('❌ Ouverture fenêtre échouée:', windowError);
        }
        
        // ✅ APPROCHE 2: Redirection
        window.location.href = blobUrl;
        
        // Nettoyer après un délai
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        
        return true;
        
    } catch (error) {
        console.error('❌ Méthode BLOB avancée échouée:', error);
        return false;
    }
};

    // ✅ FONCTION POUR OBTENIR LES URLs D'ACCÈS AUX FICHIERS
    const getFileAccessUrls = (file) => {
        const baseUrls = {
            // URLs directes (comme gallery)
            directView: `/api/activity/files/direct/${file.filename}`,
            directDownload: `/api/activity/files/direct/${file.filename}?download=true`,
            
            // URLs avec authentification
            secureView: `/api/activity/files/${activity._id}/view/${file._id || file.filename}`,
            secureDownload: `/api/activity/files/${activity._id}/download/${file._id || file.filename}`,
            
            // URLs simples
            simpleView: `/api/activity/files/${file.filename}`,
            simpleDownload: `/api/activity/files/${file.filename}?download=true`
        };

        return baseUrls;
    };

    // ✅ FONCTION DE TEST DE CONNEXION
    const testFileConnection = async (file) => {
        console.log('🧪 Test connexion fichier:', file);
        
        const testUrls = [
            `/api/activity/files/direct/${file.filename}`,
            `/api/activity/files/${file.filename}`,
            `/api/activity/${activity._id}/files/${file._id || file.filename}/view`
        ];
        
        for (const testUrl of testUrls) {
            try {
                const response = await fetch(testUrl, { method: 'HEAD' });
                console.log(`🔍 Test ${testUrl}:`, response.status);
                
                if (response.ok) {
                    setSuccess(`✅ الملف متاح على: ${testUrl}`);
                    return;
                }
            } catch (error) {
                console.warn(`❌ Test échoué ${testUrl}:`, error);
            }
        }
        
        setError('❌ الملف غير متوفر على أي من المسارات');
    };

    // ✅ FONCTIONS UTILITAIRES POUR LES FICHIERS
    const getFileIcon = (fileType) => {
        const icons = {
            'pdf': '📑',
            'image': '🖼️',
            'document': '📄',
            'spreadsheet': '📊',
            'presentation': '📈',
            'video': '🎬',
            'audio': '🎵',
            'archive': '📦',
            'text': '📝',
            'code': '💻'
        };
        
        if (fileType?.includes('pdf')) return icons.pdf;
        if (fileType?.includes('image')) return icons.image;
        if (fileType?.includes('video')) return icons.video;
        if (fileType?.includes('audio')) return icons.audio;
        if (fileType?.includes('zip') || fileType?.includes('rar')) return icons.archive;
        if (fileType?.includes('text')) return icons.text;
        if (fileType?.includes('javascript') || fileType?.includes('python')) return icons.code;
        
        return icons.document;
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Bytes';
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    // ✅ COMPOSANT FICHIER AMÉLIORÉ
    const FileItem = ({ file, index }) => {
        const urls = getFileAccessUrls(file);
        
        return (
            <div key={file._id || index} className="upload-item">
                <div className="file-icon">
                    {getFileIcon(file.file_type)}
                </div>
                <div className="file-info">
                    <span 
                        className="file-name" 
                        title={file.originalName || file.filename}
                    >
                        {file.originalName || file.filename}
                    </span>
                    <div className="file-meta">
                        <span className="file-size">
                            ({formatFileSize(file.file_size)})
                        </span>
                        <Badge bg="secondary" className="file-type-badge">
                            {file.file_type}
                        </Badge>
                        {file.upload_date && (
                            <span className="file-date">
                                {new Date(file.upload_date).toLocaleDateString('fr-FR')}
                            </span>
                        )}
                    </div>
                    
                    
                </div>
                
               
<div className="file-actions">
    {/* BOUTON CONSULTER AVEC VRAI BLOB */}
    <button
        onClick={() => handleViewFile(file)}
        className="btn btn-outline-info btn-sm view-file-btn"
        title="معاينة الملف باستخدام BLOB"
        disabled={fileLoading[file.filename]}
    >
        {fileLoading[file.filename] ? (
            <Spinner size="sm" animation="border" />
        ) : (
            <>
                <span>🔍</span>
                <span className="ms-1">معاينة BLOB</span>
            </>
        )}
    </button>
    
    {/* BOUTON TÉLÉCHARGER AVEC VRAI BLOB */}
    <button
        onClick={() => handleDownloadFile(file)}
        className="btn btn-outline-primary btn-sm download-btn"
        title="تحميل الملف باستخدام BLOB"
        disabled={fileLoading[file.filename]}
    >
        {fileLoading[file.filename] ? (
            <Spinner size="sm" animation="border" />
        ) : (
            <>
                <span>⬇️</span>
                <span className="ms-1">تحميل BLOB</span>
            </>
        )}
    </button>
</div>


            </div>
        );
    };

    // ✅ RÉCUPÉRATION DES INFORMATIONS UTILISATEUR
    const getActivityUserId = () => {
        return activity.user?._id || activity.user;
    };

    const activityUserId = getActivityUserId();

    // ✅ PERMISSIONS
    const isOwner = currentUserId && currentUserId.toString() === activityUserId.toString();
    const isAdmin = currentUser?.role === 'admin' || auth.role === 'admin';
    const shouldShowNewIndicator = isNewActivity && !isOwner;
    const canEdit = isAdminView ? true : (isOwner || isAdmin);
    const canDelete = isAdminView ? true : isAdmin;

    // ✅ GESTION DES ERREURS ET SUCCÈS
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    // ✅ FONCTION DE SUPPRESSION AMÉLIORÉE
    const handleDelete = async () => {
        if (!canDelete) {
            setError('❌ Seul un administrateur peut supprimer les publications');
            return;
        }

        if (!window.confirm('هل أنت متأكد من حذف هذا النشاط؟')) {
            return;
        }

        try {
            setIsDeleting(true);
            setError(null);
            
            const result = await dispatch(deleteActivity(activity._id));
            
            if (result && onDelete) {
                onDelete(activity._id);
            }
            
            setSuccess('✅ تم حذف النشاط بنجاح');
            
        } catch (error) {
            console.error('Erreur suppression:', error);
            setError('❌ فشل في حذف النشاط');
        } finally {
            setIsDeleting(false);
        }
    };

    // ✅ FONCTION DE MODIFICATION
    const handleEdit = () => {
        if (onEdit && typeof onEdit === 'function') {
            onEdit(activity);
        } else {
            setError('❌ Fonction modification non disponible');
        }
    };

    // ✅ COMPOSANTS BOUTONS
    const EditButton = () => {
        if (!canEdit) return null;

        return (
            <Button 
                variant="warning"
                size="sm"
                onClick={handleEdit}
                title={isAdmin ? "تعديل النشاط (مسؤول)" : "تعديل النشاط"}
                className="me-2"
                disabled={isDeleting}
            >
                <span>✏️</span>
                <span className="ms-1">{isAdmin ? 'تعديل (مسؤول)' : 'تعديل'}</span>
            </Button>
        );
    };

    const DeleteButton = () => {
        if (!canDelete) return null;

        return (
            <Button 
                variant="danger"
                size="sm"
                onClick={handleDelete}
                title="حذف النشاط (مسؤول فقط)"
                disabled={isDeleting}
            >
                {isDeleting ? (
                    <Spinner size="sm" animation="border" />
                ) : (
                    <>
                        <span>🗑️</span>
                        <span className="ms-1">حذف {isAdminView ? '(مسؤول)' : ''}</span>
                    </>
                )}
            </Button>
        );
    };

    // ✅ FONCTIONS D'INTERACTION
    const handleLike = async () => {
        if (isLiking || !currentUser) return;
        
        setIsLiking(true);
        setError(null);
        
        try {
            const newLikeState = !hasLiked;
            setHasLiked(newLikeState);
            
            const result = await dispatch(likeActivity(activity._id));
            
            if (!result) {
                setHasLiked(!newLikeState);
                setError('فشل في تسجيل الإعجاب');
            }
        } catch (error) {
            console.error('Erreur like:', error);
            setHasLiked(!hasLiked);
            setError('فشل في تسجيل الإعجاب');
        } finally {
            setIsLiking(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim() || !currentUser) return;

        setIsCommenting(true);
        setError(null);
        
        try {
            await dispatch(addComment(activity._id, { content: commentText }));
            setCommentText('');
            setSuccess('تم إضافة التعليق بنجاح');
        } catch (error) {
            console.error('Erreur commentaire:', error);
            setError('فشل في إضافة التعليق');
        } finally {
            setIsCommenting(false);
        }
    };

    // ✅ GESTION DES RÉPONSES
    const handleReply = (commentId) => {
        setReplyingTo(commentId);
        setReplyText('');
    };

    const cancelReply = () => {
        setReplyingTo(null);
        setReplyText('');
    };

    const handleSubmitReply = async (commentId, e) => {
        e.preventDefault();
        if (!replyText.trim() || !currentUser) return;

        setIsReplying(true);
        setError(null);
        
        try {
            await dispatch(replyToComment(activity._id, commentId, { content: replyText }));
            setReplyingTo(null);
            setReplyText('');
            setExpandedReplies(prev => ({ ...prev, [commentId]: true }));
            setSuccess('تم إضافة الرد بنجاح');
        } catch (error) {
            console.error('Erreur réponse:', error);
            setError('فشل في إضافة الرد');
        } finally {
            setIsReplying(false);
        }
    };

    const toggleReplies = (commentId) => {
        setExpandedReplies(prev => ({
            ...prev,
            [commentId]: !prev[commentId]
        }));
    };

    const handleLikeComment = async (commentId) => {
        if (!currentUser) return;
        
        try {
            await dispatch(likeComment(activity._id, commentId));
            
            setTimeout(() => {
                dispatch(getFilteredActivities(1, 20, { viewMode: 'all' }));
            }, 300);
            
        } catch (error) {
            console.error('Erreur like commentaire:', error);
            setError('فشل في تسجيل إعجاب التعليق');
        }
    };

    // ✅ COMPOSANT COMMENTAIRE
    const CommentItem = ({ comment }) => {
        const calculateUserHasLiked = (comment) => {
            if (comment.userHasLiked !== undefined) {
                return comment.userHasLiked;
            }
            
            if (comment.likes && currentUserId) {
                return comment.likes.some(like => 
                    like.user?._id === currentUserId || 
                    like.user === currentUserId ||
                    like.userId === currentUserId
                );
            }
            
            return false;
        };

        const hasReplies = comment.replies && comment.replies.length > 0;
        const isExpanded = expandedReplies[comment._id];
        const isLiked = calculateUserHasLiked(comment);
        const replyCount = comment.replies ? comment.replies.length : 0;
        const likeCount = comment.likes ? comment.likes.length : 0;

        return (
            <div className="comment-item">
                <div className="comment-avatar-container">
                    <img 
                        src={getAvatarUrl(comment.user)}
                        alt={getUserName(comment.user)}
                        className="comment-avatar"
                        onError={(e) => {
                            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNEN0Q4REIiLz4KPC9zdmc+';
                        }}
                    />
                </div>
                <div className="comment-content">
                    <div className="comment-header">
                        <div className="comment-user">
                            <span className="comment-author">{getUserName(comment.user)}</span>
                            <span className="comment-career-plan">
                                {getUserCareerPlan(comment.user)}
                            </span>
                        </div>
                        <div className="comment-meta">
                            <span className="comment-time">
                                {new Date(comment.commented_at).toLocaleString('ar-TN')}
                            </span>
                        </div>
                    </div>
                    <p className="comment-text">{comment.content}</p>
                    
                    <div className="comment-actions">
                        <button 
                            className={`comment-like-btn ${isLiked ? 'liked' : ''}`}
                            onClick={() => handleLikeComment(comment._id)}
                            disabled={!currentUser}
                        >
                            <span className="like-icon">
                                {isLiked ? '❤️' : '🤍'}
                            </span>
                            <span className="like-count">{likeCount}</span>
                        </button>
                        
                        <button 
                            className="comment-reply-btn"
                            onClick={() => handleReply(comment._id)}
                            disabled={!currentUser}
                        >
                            <span className="reply-icon">↩️</span>
                            <span>رد</span>
                        </button>
                        
                        {hasReplies && (
                            <button 
                                className="toggle-replies-btn"
                                onClick={() => toggleReplies(comment._id)}
                            >
                                <span className="reply-icon">
                                    {isExpanded ? '⬆️' : '⬇️'}
                                </span>
                                <span>
                                    {isExpanded ? 'إخفاء الردود' : `عرض الردود (${replyCount})`}
                                </span>
                            </button>
                        )}
                    </div>

                    {replyingTo === comment._id && (
                        <Form onSubmit={(e) => handleSubmitReply(comment._id, e)} className="reply-form">
                            <div className="reply-input-container">
                                <Form.Control
                                    as="textarea"
                                    rows={2}
                                    placeholder="اكتب ردك..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    disabled={isReplying}
                                    className="reply-input"
                                    autoFocus
                                />
                                <div className="reply-actions">
                                    <Button 
                                        type="submit" 
                                        className="reply-submit-btn"
                                        disabled={!replyText.trim() || isReplying}
                                        variant="primary"
                                        size="sm"
                                    >
                                        {isReplying ? <Spinner size="sm" /> : 'إرسال'}
                                    </Button>
                                    <Button 
                                        variant="outline-secondary" 
                                        className="reply-cancel-btn"
                                        onClick={cancelReply}
                                        type="button"
                                        size="sm"
                                    >
                                        إلغاء
                                    </Button>
                                </div>
                            </div>
                        </Form>
                    )}

                    {hasReplies && isExpanded && (
                        <div className="replies-list">
                            {comment.replies.map((reply, replyIndex) => (
                                <div key={reply._id || replyIndex} className="reply-item">
                                    <div className="reply-avatar-container">
                                        <img 
                                            src={getAvatarUrl(reply.user)}
                                            alt={getUserName(reply.user)}
                                            className="reply-avatar"
                                            onError={(e) => {
                                                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNEN0Q4REIiLz4KPC9zdmc+';
                                            }}
                                        />
                                    </div>
                                    <div className="reply-content">
                                        <div className="reply-header">
                                            <div className="reply-user">
                                                <span className="reply-author">
                                                    {getUserName(reply.user)}
                                                </span>
                                                <span className="reply-career-plan">
                                                    {getUserCareerPlan(reply.user)}
                                                </span>
                                            </div>
                                            <div className="reply-meta">
                                                <span className="reply-time">
                                                    {new Date(reply.replied_at).toLocaleString('ar-TN')}
                                                </span>
                                            </div>
                                        </div>
                                        <p className="reply-text">{reply.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // ✅ FONCTIONS UTILITAIRES
    const getGeneralActivityIcon = (activityType) => {
        const icons = {
            'اجتماع': '👥', 'تدريب': '🎓', 'مهمة': '🚀', 'عمل عن بعد': '🏠',
            'تقرير': '📄', 'تحليل': '📊', 'عرض': '📢', 'تدقيق': '🔍',
            'تخطيط': '📅', 'تقييم': '⭐', 'مقابلة': '💼', 'عمل مكتب': '💻',
            'حدث': '🎉', 'أخرى': '📌'
        };
        return icons[activityType] || '📌';
    };

    const getActivityTypeIcon = (activityType) => {
        const icons = {
            'اجتماع داخلي': '🏢', 'اجتماع خارجي': '🌐', 'تدريب داخلي': '🎓',
            'تدريب خارجي': '🌍', 'مهمة ميدانية': '📍', 'مهمة إدارية': '📋',
            'عمل ميداني': '🌳', 'عمل مكتبي': '💼', 'زيارة ميدانية': '🏭',
            'دورة تدريبية': '🎯', 'ورشة عمل': '🛠️', 'محاضرة': '🎤',
            'ندوة': '📢', 'مؤتمر': '🏛️', 'لقاء': '🤝'
        };
        return icons[activityType] || '📌';
    };

    const getGeneralActivityColor = (activityType) => {
        const colors = {
            'اجتماع': '#3498db', 'تدريب': '#9b59b6', 'مهمة': '#e74c3c',
            'عمل عن بعد': '#2ecc71', 'تقرير': '#f39c12', 'تحليل': '#1abc9c',
            'عرض': '#d35400', 'تدقيق': '#c0392b', 'تخطيط': '#8e44ad',
            'تقييم': '#f1c40f', 'مقابلة': '#16a085', 'عمل مكتب': '#7f8c8d',
            'حدث': '#e84393', 'أخرى': '#95a5a6'
        };
        return colors[activityType] || '#95a5a6';
    };

    const getActivityTypeColor = (activityType) => {
        const colors = {
            'اجتماع داخلي': '#2980b9', 'اجتماع خارجي': '#3498db',
            'تدريب داخلي': '#8e44ad', 'تدريب خارجي': '#9b59b6',
            'مهمة ميدانية': '#e74c3c', 'مهمة إدارية': '#c0392b',
            'عمل ميداني': '#27ae60', 'عمل مكتبي': '#7f8c8d',
            'زيارة ميدانية': '#d35400', 'دورة تدريبية': '#f39c12',
            'ورشة عمل': '#e67e22', 'محاضرة': '#16a085',
            'ندوة': '#1abc9c', 'مؤتمر': '#2c3e50', 'لقاء': '#34495e'
        };
        return colors[activityType] || '#95a5a6';
    };

    const displayGeneralActivity = activity.general_activity || 'نشاط';
    const displayActivityType = activity.activity_type || 'نوع النشاط';

    const getAuthorizedUsers = () => {
        if (activity.visibility === 'عام') {
            return [{ name: 'جميع المستخدمين', current: 'الجميع' }];
        }
        
        if (activity.visibility === 'خاص') {
            return [activity.user || { name: 'المالك', current: 'صاحب النشاط' }];
        }
        
        if (activity.visibility === 'مستخدمين محددين') {
            if (activity.identified_users && activity.identified_users.length > 0) {
                return activity.identified_users.map(user => ({
                    name: user.name || 'مستخدم',
                    current: user.current || 'غير محدد',
                    profile_picture: user.profile_picture,
                    email: user.email
                }));
            }
            
            if (activity.authorized_viewers && activity.authorized_viewers.length > 0) {
                return activity.authorized_viewers.map(user => ({
                    name: user.name || 'مستخدم',
                    current: user.current || 'غير محدد',
                    profile_picture: user.profile_picture,
                    email: user.email
                }));
            }
            
            return [{ name: 'لا يوجد مستخدمون محددون', current: 'غير محدد' }];
        }
        
        return [];
    };

    const getVisibilityLabel = () => {
        const labels = {
            'عام': '🌍 عام',
            'خاص': '🔒 خاص',
            'مستخدمين محددين': '👥 مستخدمين محددين'
        };
        return labels[activity.visibility] || '🔒 خاص';
    };

    const getVisibilityDescription = () => {
        const authorizedUsers = getAuthorizedUsers();
        const userCount = authorizedUsers.length;
        
        if (activity.visibility === 'عام') {
            return `يمكن لجميع المستخدمين رؤية هذا النشاط`;
        }
        
        if (activity.visibility === 'خاص') {
            return `يمكن فقط لصاحب النشاط رؤيته`;
        }
        
        if (activity.visibility === 'مستخدمين محددين') {
            return `${userCount} مستخدم ${userCount === 1 ? 'مسموح له' : 'مسموح لهم'} برؤية هذا النشاط`;
        }
        
        return 'إعدادات الرؤية غير معروفة';
    };

    const calculateDuration = () => {
        if (!activity.start_date || !activity.end_date || !activity.start_time || !activity.end_time) {
            return 'غير محدد';
        }
        
        try {
            const startDate = new Date(activity.start_date);
            const [startHours, startMinutes] = activity.start_time.split(':').map(Number);
            startDate.setHours(startHours, startMinutes, 0, 0);

            const endDate = new Date(activity.end_date);
            const [endHours, endMinutes] = activity.end_time.split(':').map(Number);
            endDate.setHours(endHours, endMinutes, 0, 0);

            const diffMs = endDate - startDate;
            
            if (diffMs <= 0) return 'غير محدد';

            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

            if (diffHours === 0) {
                return `${diffMinutes} دقيقة`;
            } else if (diffMinutes === 0) {
                return diffHours === 1 ? 'ساعة واحدة' : `${diffHours} ساعات`;
            } else {
                return `${diffHours} ساعة و ${diffMinutes} دقيقة`;
            }
        } catch (error) {
            console.error('Erreur calcul durée:', error);
            return 'غير محدد';
        }
    };

    const formatActivityDate = (dateString) => {
        if (!dateString) return 'غير محدد';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ar-TN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'غير محدد';
        }
    };

    const getUserCareerPlan = (user) => {
        return user?.current_career_plan || user?.current || 'لا يوجد تخصص';
    };

    const getUserName = (user) => {
        return user?.name || 'مستخدم غير معروف';
    };

    const getAvatarUrl = (user) => {
        return user?.profile_picture || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNEN0Q4REIiLz4KPC9zdmc+';
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'غير محدد';
        try {
            const date = new Date(dateString);
            const options = { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            };
            return date.toLocaleDateString('ar-TN', options);
        } catch (error) {
            return 'غير محدد';
        }
    };

    const getEngagementMetrics = () => {
        return {
            likes: activity.engagement_metrics?.likes_count || activity.likes?.length || 0,
            comments: activity.engagement_metrics?.comments_count || activity.comments?.length || 0,
            views: activity.engagement_metrics?.views_count || 0
        };
    };

    const authorizedUsers = getAuthorizedUsers();
    const visibilityDescription = getVisibilityDescription();
    const metrics = getEngagementMetrics();

    return (
        <>
            {/* ✅ ALERTES */}
            {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}
            
            {success && (
                <Alert variant="success" dismissible onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            {/* ✅ BADGE ADMIN */}
            {isAdminView && (
                <div className="activity-admin-badge">
                    <Badge bg="warning">👑 عرض المسؤول</Badge>
                    {activity.visibility === 'خاص' && <Badge bg="secondary">🔒 خاص</Badge>}
                    {activity.visibility === 'عام' && <Badge bg="success">🌍 عام</Badge>}
                    {activity.visibility === 'مستخدمين محددين' && <Badge bg="info">🎯 محدد</Badge>}
                    {isAdminView && isOwner && <Badge bg="outline-primary">المالك</Badge>}
                </div>
            )}

            {/* ✅ MODAL UTILISATEURS AUTORISÉS */}
            <Modal show={showAuthorizedUsers} onHide={() => setShowAuthorizedUsers(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        👥 المستخدمون المسموح لهم بالمشاهدة
                        <Badge bg="primary" className="ms-2">{authorizedUsers.length}</Badge>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="authorized-users-list">
                        {authorizedUsers.map((user, index) => (
                            <div key={index} className="authorized-user-item">
                                <div className="user-avatar-container">
                                    <img 
                                        src={getAvatarUrl(user)}
                                        alt={user.name}
                                        className="user-avatar-small"
                                        onError={(e) => {
                                            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNEN0Q4REIiLz4KPC9zdmc+';
                                        }}
                                    />
                                </div>
                                <div className="user-details">
                                    <div className="user-name">{user.name}</div>
                                    <div className="user-current">{user.current}</div>
                                    {user.email && (
                                        <div className="user-email">
                                            <small>{user.email}</small>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowAuthorizedUsers(false)}>
                        إغلاق
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* ✅ INDICATEUR NOUVELLE ACTIVITÉ */}
            {shouldShowNewIndicator && (
                <div 
                    className="new-activity-indicator"
                    title="نشاط جديد"
                />
            )}

            {/* ✅ CARTE PRINCIPALE */}
            <Card 
                className={`activity-card ${shouldShowNewIndicator ? 'new-activity' : ''}`}
                onClick={handleCardClick}
            >
                <Card.Header className="activity-header">
                    <div className="user-info">
                        <img 
                            src={getAvatarUrl(activity.user)}
                            alt={getUserName(activity.user)}
                            className="user-avatar"
                            onError={(e) => {
                                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNEN0Q4REIiLz4KPC9zdmc+';
                            }}
                        />
                        <div className="user-details">
                            <h6 className="user-name">{getUserName(activity.user)}</h6>
                            <p className="user-career-plan">
                                {getUserCareerPlan(activity.user)}
                            </p>
                        </div>
                    </div>
                    <div className="activity-meta">
                        {shouldShowNewIndicator && (
                            <Badge 
                                bg="danger" 
                                className="me-2 new-activity-badge"
                            >
                                جديد
                            </Badge>
                        )}
                        <span 
                            className="visibility-badge"
                            onClick={() => setShowAuthorizedUsers(true)}
                            title={visibilityDescription}
                        >
                            {getVisibilityLabel()}
                        </span>
                        <span className="activity-time">{formatDate(activity.createdAt)}</span>
                    </div>
                </Card.Header>

                <Card.Body className="activity-content">
                    {/* ✅ TYPES D'ACTIVITÉS */}
                    <div className="activity-type-badges">
                        <Badge 
                            bg="primary"
                            className="me-2 type-badge"
                            style={{
                                backgroundColor: getGeneralActivityColor(displayGeneralActivity)
                            }}
                        >
                            <span className="badge-icon">
                                {getGeneralActivityIcon(displayGeneralActivity)}
                            </span>
                            {displayGeneralActivity}
                        </Badge>
                        <Badge 
                            bg="secondary"
                            className="type-badge"
                            style={{
                                backgroundColor: getActivityTypeColor(displayActivityType)
                            }}
                        >
                            <span className="badge-icon">
                                {getActivityTypeIcon(displayActivityType)}
                            </span>
                            {displayActivityType}
                        </Badge>
                    </div>

                    <h5 className="activity-subject">{activity.activity_subject}</h5>

                    {/* ✅ TIMING */}
                    <div className="activity-timing-info">
                        <div className="timing-header">
                            <h6 className="timing-title">معلومات التوقيت</h6>
                        </div>
                        
                        <div className="timing-grid">
                            <div className="timing-item">
                                <div className="timing-icon">📅</div>
                                <div className="timing-content">
                                    <span className="timing-label">بداية النشاط</span>
                                    <span className="timing-value">
                                        {formatActivityDate(activity.start_date)}
                                    </span>
                                    <span className="timing-time">{activity.start_time}</span>
                                </div>
                            </div>
                            
                            <div className="timing-item">
                                <div className="timing-icon">⏰</div>
                                <div className="timing-content">
                                    <span className="timing-label">نهاية النشاط</span>
                                    <span className="timing-value">
                                        {formatActivityDate(activity.end_date)}
                                    </span>
                                    <span className="timing-time">{activity.end_time}</span>
                                </div>
                            </div>
                            
                            <div className="timing-duration-section">
                                <div className="duration-content">
                                    <div className="duration-icon">⏱️</div>
                                    <div className="duration-text">
                                        <span className="duration-label">المدة الإجمالية</span>
                                        <span className="duration-value">{calculateDuration()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Collapse in={showDetails}>
                        <div>
                            {/* ✅ DESCRIPTION */}
                            {activity.description && (
                                <div className="activity-description-section">
                                    <h6 className="description-label">📄 الوصف:</h6>
                                    <p className="activity-description">{activity.description}</p>
                                </div>
                            )}

                            {/* ✅ NOTES */}
                            {activity.notes && (
                                <div className="activity-notes-section">
                                    <h6 className="notes-label">📝 الملاحظات:</h6>
                                    <p className="activity-notes">{activity.notes}</p>
                                </div>
                            )}

                            {/* ✅ FICHIERS - VERSION AMÉLIORÉE AVEC BLOB */}
                            {activity.uploads && activity.uploads.length > 0 ? (
                                <div className="uploads-section">
                                    <h6 className="uploads-label">📎 الملفات المرفقة:</h6>
                                    <div className="uploads-list">
                                        {activity.uploads.map((file, index) => (
                                            <FileItem key={file._id || index} file={file} index={index} />
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p className="no-files-text">لا توجد ملفات مرفقة</p>
                            )}
                        </div>
                    </Collapse>

                    <div className="details-toggle">
                        <Button 
                            variant="link" 
                            className="toggle-btn"
                            onClick={() => {
                                setShowDetails(!showDetails);
                                if (isNewActivity && !showDetails) {
                                    markActivityAsViewed();
                                }
                            }}
                        >
                            {showDetails ? '📋 إخفاء التفاصيل' : '📋 عرض التفاصيل'}
                        </Button>
                    </div>
                </Card.Body>

                {/* ✅ ENGAGEMENT */}
                <div className="engagement-actions">
                    <div className="action-stats">
                        <div className="stat-item">
                            <span className="stat-count">{metrics.likes}</span>
                            <span className="stat-label">إعجاب</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-count">{metrics.comments}</span>
                            <span className="stat-label">تعليق</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-count">{metrics.views}</span>
                            <span className="stat-label">مشاهدة</span>
                        </div>
                    </div>

                    <div className="action-buttons">
                        <button 
                            className={`like-btn ${hasLiked ? 'liked' : ''}`}
                            onClick={handleLike}
                            disabled={isLiking || !currentUser}
                        >
                            <span className="like-icon">
                                {hasLiked ? '❤️' : '🤍'}
                            </span>
                            <span className="like-text">
                                {hasLiked ? 'معجب به' : 'إعجاب'}
                            </span>
                            {isLiking && <Spinner size="sm" animation="border" className="ms-1" />}
                        </button>
                        
                        <button 
                            className={`comment-btn ${showComments ? 'active' : ''}`}
                            onClick={() => {
                                setShowComments(!showComments);
                                if (isNewActivity && !showComments) {
                                    markActivityAsViewed();
                                }
                            }}
                            disabled={!currentUser}
                        >
                            <span className="comment-icon">💬</span>
                            <span className="comment-text">تعليق</span>
                        </button>
                    </div>
                </div>

                {/* ✅ COMMENTAIRES */}
                <Collapse in={showComments}>
                    <div className="comments-section">
                        <div className="comments-header">
                            <h6 className="comments-title">التعليقات ({metrics.comments})</h6>
                        </div>

                        {activity.comments && activity.comments.length > 0 ? (
                            <div className="comments-list">
                                {activity.comments.map((comment, index) => (
                                    <CommentItem 
                                        key={comment._id || index} 
                                        comment={comment}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="no-comments">
                                <div className="no-comments-icon">💬</div>
                                <p className="no-comments-text">لا توجد تعليقات بعد</p>
                            </div>
                        )}

                        {currentUser && (
                            <Form onSubmit={handleAddComment} className="comment-form">
                                <div className="comment-input-container">
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        placeholder="أضف تعليقك..."
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        disabled={isCommenting}
                                        className="comment-input"
                                    />
                                    <Button 
                                        type="submit" 
                                        className="comment-submit-btn"
                                        disabled={!commentText.trim() || isCommenting}
                                        variant="primary"
                                    >
                                        {isCommenting ? (
                                            <Spinner size="sm" animation="border" />
                                        ) : (
                                            'إرسال'
                                        )}
                                    </Button>
                                </div>
                            </Form>
                        )}
                    </div>
                </Collapse>

                {/* ✅ FOOTER */}
                <Card.Footer className="activity-footer">
                    <div className="footer-info">
                        <span className="update-time">
                            آخر تحديث: {formatDate(activity.updatedAt)}
                        </span>
                    </div>
                    <div className="footer-actions">
                        <EditButton />
                        <DeleteButton />
                    </div>
                </Card.Footer>
            </Card>
        </>
    );
};

export default ActivityCard;