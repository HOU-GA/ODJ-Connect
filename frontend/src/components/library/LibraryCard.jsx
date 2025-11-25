
// components/library/LibraryCard.jsx - VERSION COMPLÈTE AVEC ÉVÉNEMENTS STATISTIQUES
/*
import React, { useState } from 'react';
import { Button, Badge, Alert, Spinner, Row, Col } from 'react-bootstrap';
import './LibraryCard.css';

const LibraryCard = ({ library, onEdit, onDelete, isAdmin = false, currentUserId }) => {
    const [loadingStates, setLoadingStates] = useState({});
    const [error, setError] = useState('');
    const [isFlipped, setIsFlipped] = useState(false);

    // ✅ PERMISSIONS
    const isOwner = library.user?._id === currentUserId;
    const canEdit = isAdmin || isOwner;
    const canDelete = isAdmin || isOwner;

    // ✅ FORMATAGE DES DONNÉES
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 بايت';
        const sizes = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ar-TN');
    };

    const getFileIcon = (fileType) => {
        if (fileType?.includes('pdf')) return '📑';
        if (fileType?.includes('word') || fileType?.includes('document')) return '📄';
        if (fileType?.includes('excel') || fileType?.includes('spreadsheet')) return '📈';
        if (fileType?.includes('powerpoint') || fileType?.includes('presentation')) return '📊';
        if (fileType?.startsWith('image/')) return '🖼️';
        if (fileType?.includes('zip') || fileType?.includes('rar')) return '📦';
        return '📎';
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'ساري المفعول':
                return <Badge bg="success" className="compact-badge">ساري</Badge>;
            case 'انتهى به العمل':
                return <Badge bg="warning" className="compact-badge">منتهي</Badge>;
            case 'ملغى':
                return <Badge bg="danger" className="compact-badge">ملغى</Badge>;
            default:
                return <Badge bg="secondary" className="compact-badge">{status}</Badge>;
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            'دستور': '#8B4513',
            'معاهدات دولية مصادق عليها': '#2F4F4F',
            'قانون أساسي': '#556B2F',
            'قانون عادي': '#483D8B',
            'مراسيم': '#8B008B',
            'أوامر': '#B22222',
            'قرارات': '#CD5C5C',
            'مناشير': '#20B2AA',
            'أحكام قضائية': '#4682B4',
            'مراسلات إدارية': '#32CD32',
            'مذكرات': '#FF8C00',
            'برقيات': '#FF69B4',
            'نشريات': '#7B68EE',
            'أدلة إجرائية': '#00CED1',
            'مجلات قانونية': '#DA70D6',
            'أخرى': '#696969'
        };
        return colors[category] || '#2c3e50';
    };

    // ✅ CHARGEMENT INDIVIDUEL
    const setLoading = (fileId, action, isLoading) => {
        setLoadingStates(prev => ({
            ...prev,
            [`${fileId}_${action}`]: isLoading
        }));
    };

    const isLoading = (fileId, action) => {
        return loadingStates[`${fileId}_${action}`] || false;
    };

    // ✅ ACTIONS FICHIERS AVEC ÉVÉNEMENTS STATISTIQUES
    const handleDownload = async (fileId) => {
        setLoading(fileId, 'download', true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/library/${library._id}/download/${fileId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('فشل في التحميل');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            const file = library.files.find(f => f._id === fileId);
            a.download = file?.originalName || 'document';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            // ✅ DÉCLENCHER L'ÉVÉNEMENT POUR LES STATISTIQUES DE TÉLÉCHARGEMENT
            window.dispatchEvent(new CustomEvent('fileDownloaded', {
                detail: {
                    libraryId: library._id,
                    fileId: fileId,
                    fileName: file?.originalName
                }
            }));

        } catch (err) {
            setError(err.message || 'فشل في تحميل الملف');
        } finally {
            setLoading(fileId, 'download', false);
        }
    };

    const handleView = async (fileId) => {
        setLoading(fileId, 'view', true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/library/${library._id}/view/${fileId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('فشل في المعاينة');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            
            const newWindow = window.open(url, '_blank');
            
            if (!newWindow) {
                setError('المرجو تعطيل مانع النوافذ المنبثقة لهذا الموقع');
                window.URL.revokeObjectURL(url);
            } else {
                // ✅ DÉCLENCHER L'ÉVÉNEMENT POUR LES STATISTIQUES DE VUE
                window.dispatchEvent(new CustomEvent('fileViewed', {
                    detail: {
                        libraryId: library._id,
                        fileId: fileId,
                        fileName: library.files.find(f => f._id === fileId)?.originalName
                    }
                }));
            }

        } catch (err) {
            setError(err.message || 'فشل في معاينة الملف');
        } finally {
            setLoading(fileId, 'view', false);
        }
    };

    // ✅ GESTION DE LA SUPPRESSION AVEC ÉVÉNEMENT
    const handleDelete = async () => {
        if (window.confirm('هل أنت متأكد من حذف هذه الوثيقة؟')) {
            try {
                await onDelete(library._id);
                // ✅ DÉCLENCHER L'ÉVÉNEMENT POUR METTRE À JOUR LES STATS
                window.dispatchEvent(new CustomEvent('libraryDeleted', {
                    detail: {
                        libraryId: library._id,
                        filesCount: library.files?.length || 0
                    }
                }));
                window.dispatchEvent(new CustomEvent('libraryUpdated'));
                window.dispatchEvent(new CustomEvent('statsShouldUpdate'));
                
                console.log('🗑️ Document supprimé - événements déclenchés');
            } catch (error) {
                console.error('Error deleting library:', error);
                setError('فشل في حذف الوثيقة');
            }
        }
    };

    // ✅ GESTION DE L'ÉDITION AVEC ÉVÉNEMENT
    const handleEdit = () => {
        onEdit(library);
        // ✅ DÉCLENCHER L'ÉVÉNEMENT POUR LES STATISTIQUES D'ÉDITION
        window.dispatchEvent(new CustomEvent('libraryEditOpened', {
            detail: { libraryId: library._id }
        }));
    };

    // ✅ GESTION DE L'OUVERTURE DU DOCUMENT AVEC ÉVÉNEMENT
    const handleOpenDocument = () => {
        setIsFlipped(true);
        // ✅ DÉCLENCHER L'ÉVÉNEMENT POUR LES VUES DE DOCUMENTS
        window.dispatchEvent(new CustomEvent('libraryOpened', {
            detail: {
                libraryId: library._id,
                libraryTitle: library.document_title
            }
        }));
        window.dispatchEvent(new CustomEvent('libraryUpdated'));
        
        console.log('📖 Document ouvert - événements déclenchés');
    };

    // ✅ GESTION DE LA FERMETURE DU DOCUMENT
    const handleCloseDocument = () => {
        setIsFlipped(false);
    };

    return (
        <div className={`book-container ${isFlipped ? 'flipped' : ''}`} dir="rtl">
            {/* CÔTÉ COUVERTURE DU LIVRE *//*}
            <div className="book-cover">
                <div 
                    className="cover-content"
                    style={{ 
                        background: `linear-gradient(135deg, ${getCategoryColor(library.document_category)} 0%, #2c3e50 100%)` 
                    }}
                >
                    <div className="cover-decoration">
                        <div className="spine"></div>
                        <div className="cover-title">
                            <h3 className="text-center">{library.document_title}</h3>
                            <div className="cover-category text-center">
                                {library.document_category}
                            </div>
                        </div>
                        <div className="cover-footer">
                            <Badge bg="light" text="dark" className="pages-badge">
                                {library.files?.length || 0} ملف
                            </Badge>
                            <Button 
                                variant="light" 
                                size="sm"
                                onClick={handleOpenDocument}
                                className="open-book-btn"
                            >
                                📖 افتح الوثيقة
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* CÔTÉ CONTENU DU LIVRE - VERSION COMPACT POUR ORDINATEUR *//*}
            <div className="book-pages">
                <div className="pages-content">
                    {/* EN-TÊTE PAGES *//*}
                    <div className="page-header">
                        <Button 
                            variant="outline-secondary" 
                            size="sm"
                            onClick={handleCloseDocument}
                            className="back-btn"
                        >
                            ↩ العودة
                        </Button>
                        <div className="header-title text-center w-100">
                            <h4 className="document-title text-center">{library.document_title}</h4>
                            <div className="document-meta justify-content-center">
                                <Badge 
                                    className="category-badge text-center"
                                    style={{ backgroundColor: getCategoryColor(library.document_category) }}
                                >
                                    {library.document_category}
                                </Badge>
                                {getStatusBadge(library.status)}
                            </div>
                        </div>
                    </div>

                    {/* CONTENU PRINCIPAL - VERSION COMPACT *//*}
                    <div className="page-body">
                        {/* INFORMATIONS PRINCIPALES - FORMAT COMPACT *//*}
                        <div className="compact-info-section">
                            <Row className="compact-info-grid">
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🏷️</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_title}</div>
                                            <div className="compact-info-label">عنوان الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>
                                
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📄</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_subject || 'غير محدد'}</div>
                                            <div className="compact-info-label">موضوع الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🔢</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.Number_Document || 'غير محدد'}</div>
                                            <div className="compact-info-label">رقم الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📅</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.Date_document ? formatDate(library.Date_document) : 'غير محدد'}</div>
                                            <div className="compact-info-label">تاريخ الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🏛️</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.organisme || 'غير محدد'}</div>
                                            <div className="compact-info-label">الهيئة المصدرة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">👤</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.user?.name || 'مستخدم'}</div>
                                            <div className="compact-info-label">الناشر</div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>

                            {/* LIGNE COMPACTE POUR CATÉGORIE ET STATUT *//*}
                            <Row className="compact-status-row">
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📑</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_category}</div>
                                            <div className="compact-info-label">نوع الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🔄</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{getStatusBadge(library.status)}</div>
                                            <div className="compact-info-label">حالة الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        </div>

                        {/* DESCRIPTION COMPACTE *//*}
                        {library.document_description && (
                            <div className="compact-description-section">
                                <div className="compact-section-header">
                                    <span className="section-icon">📝</span>
                                    <h6>وصف الوثيقة</h6>
                                </div>
                                <p className="compact-description-text">{library.document_description}</p>
                            </div>
                        )}

                        {/* FICHIERS COMPACTS *//*}
                        {library.files && library.files.length > 0 && (
                            <div className="compact-files-section">
                                <div className="compact-section-header">
                                    <span className="section-icon">📁</span>
                                    <h6>ملفات الوثيقة ({library.files.length})</h6>
                                </div>
                                
                                <div className="compact-files-list">
                                    {library.files.map((file, index) => (
                                        <div key={file._id} className="compact-file-item">
                                            <div className="compact-file-preview">
                                                <span className="compact-file-icon">
                                                    {getFileIcon(file.fileType)}
                                                </span>
                                                <div className="compact-file-details">
                                                    <div className="compact-file-name">{file.originalName}</div>
                                                    <div className="compact-file-meta">
                                                        {formatFileSize(file.fileSize)} • {file.fileType || 'غير معروف'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="compact-file-actions">
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    onClick={() => handleView(file._id)}
                                                    disabled={isLoading(file._id, 'view')}
                                                    className="compact-btn view-btn"
                                                >
                                                    {isLoading(file._id, 'view') ? (
                                                        <Spinner size="sm" animation="border" />
                                                    ) : (
                                                        <>
                                                            <span className="btn-icon">👁️</span>
                                                            <span className="btn-text">معاينة</span>
                                                        </>
                                                    )}
                                                </Button>
                                                <Button
                                                    variant="outline-success"
                                                    size="sm"
                                                    onClick={() => handleDownload(file._id)}
                                                    disabled={isLoading(file._id, 'download')}
                                                    className="compact-btn download-btn"
                                                >
                                                    {isLoading(file._id, 'download') ? (
                                                        <Spinner size="sm" animation="border" />
                                                    ) : (
                                                        <>
                                                            <span className="btn-icon">⬇️</span>
                                                            <span className="btn-text">تحميل</span>
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* MESSAGE D'ERREUR *//*}
                        {error && (
                            <Alert variant="danger" className="compact-error-alert text-center">
                                <div className="alert-content">
                                    <span className="alert-icon">⚠️</span>
                                    <small>{error}</small>
                                </div>
                            </Alert>
                        )}
                    </div>

                    {/* PIED DE PAGE - ACTIONS COMPACTES *//*}
                    {(canEdit || canDelete) && (
                        <div className="page-footer compact-footer">
                            <div className="actions-footer compact-actions-footer">
                                {canEdit && (
                                    <Button
                                        variant="outline-warning"
                                        size="sm"
                                        onClick={handleEdit}
                                        className="action-btn edit-btn compact-action-btn"
                                    >
                                        <span className="btn-icon">✏️</span>
                                        <span className="btn-text">تعديل الوثيقة</span>
                                    </Button>
                                )}
                                {canDelete && (
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={handleDelete}
                                        className="action-btn delete-btn compact-action-btn"
                                    >
                                        <span className="btn-icon">🗑️</span>
                                        <span className="btn-text">حذف الوثيقة</span>
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LibraryCard; 
*/

/************04-11-2025***OK cv reste simple amelioration********************************* */
/*
// components/library/LibraryCard.jsx - VERSION CORRIGÉE
import React, { useState } from 'react';
import { Button, Badge, Alert, Spinner, Row, Col } from 'react-bootstrap';
import './LibraryCard.css';

const LibraryCard = ({ library, onEdit, onDelete, isAdmin = false, currentUserId }) => {
    const [loadingStates, setLoadingStates] = useState({});
    const [error, setError] = useState('');
    const [isFlipped, setIsFlipped] = useState(false);

    // ✅ PERMISSIONS
    const isOwner = library.user?._id === currentUserId;
    const canEdit = isAdmin || isOwner;
    const canDelete = isAdmin || isOwner;

    // ✅ FORMATAGE DES DONNÉES
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 بايت';
        const sizes = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ar-TN');
    };

    const getFileIcon = (fileType) => {
        if (fileType?.includes('pdf')) return '📑';
        if (fileType?.includes('word') || fileType?.includes('document')) return '📄';
        if (fileType?.includes('excel') || fileType?.includes('spreadsheet')) return '📈';
        if (fileType?.includes('powerpoint') || fileType?.includes('presentation')) return '📊';
        if (fileType?.startsWith('image/')) return '🖼️';
        if (fileType?.includes('zip') || fileType?.includes('rar')) return '📦';
        return '📎';
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'ساري المفعول':
                return <Badge bg="success" className="compact-badge">ساري</Badge>;
            case 'انتهى به العمل':
                return <Badge bg="warning" className="compact-badge">منتهي</Badge>;
            case 'ملغى':
                return <Badge bg="danger" className="compact-badge">ملغى</Badge>;
            default:
                return <Badge bg="secondary" className="compact-badge">{status}</Badge>;
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            'دستور': '#8B4513',
            'معاهدات دولية مصادق عليها': '#2F4F4F',
            'قانون أساسي': '#556B2F',
            'قانون عادي': '#483D8B',
            'مراسيم': '#8B008B',
            'أوامر': '#B22222',
            'قرارات': '#CD5C5C',
            'مناشير': '#20B2AA',
            'أحكام قضائية': '#4682B4',
            'مراسلات إدارية': '#32CD32',
            'مذكرات': '#FF8C00',
            'برقيات': '#FF69B4',
            'نشريات': '#7B68EE',
            'أدلة إجرائية': '#00CED1',
            'مجلات قانونية': '#DA70D6',
            'أخرى': '#696969'
        };
        return colors[category] || '#2c3e50';
    };

    // ✅ CHARGEMENT INDIVIDUEL
    const setLoading = (fileId, action, isLoading) => {
        setLoadingStates(prev => ({
            ...prev,
            [`${fileId}_${action}`]: isLoading
        }));
    };

    const isLoading = (fileId, action) => {
        return loadingStates[`${fileId}_${action}`] || false;
    };

    // ✅ ACTION DE VISUALISATION - INCRÉMENTE LES VUES
    const handleView = async (fileId) => {
        setLoading(fileId, 'view', true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/library/${library._id}/view/${fileId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('فشل في المعاينة');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            
            const newWindow = window.open(url, '_blank');
            
            if (!newWindow) {
                setError('المرجو تعطيل مانع النوافذ المنبثقة لهذا الموقع');
                window.URL.revokeObjectURL(url);
            } else {
                // ✅ DÉCLENCHER L'ÉVÉNEMENT POUR LES STATISTIQUES DE VUE
                window.dispatchEvent(new CustomEvent('fileViewed', {
                    detail: {
                        libraryId: library._id,
                        fileId: fileId,
                        fileName: library.files.find(f => f._id === fileId)?.originalName
                    }
                }));
                
                // ✅ INCRÉMENTER LES VUES DE FICHIERS
                await fetch('/api/library/stats/increment-file-views', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        libraryId: library._id,
                        fileId: fileId
                    })
                });
                
                console.log('👁️ Vue de fichier incrémentée');
            }

        } catch (err) {
            setError(err.message || 'فشل في معاينة الملف');
        } finally {
            setLoading(fileId, 'view', false);
        }
    };

    // ✅ CORRECTION CRITIQUE: ACTION DE TÉLÉCHARGEMENT - INCRÉMENTE LES UPLOADS
    const handleDownload = async (fileId) => {
        setLoading(fileId, 'download', true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/library/${library._id}/download/${fileId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('فشل في التحميل');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            const file = library.files.find(f => f._id === fileId);
            a.download = file?.originalName || 'document';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            // ✅ CORRECTION: DÉCLENCHER L'ÉVÉNEMENT POUR LES UPLOADS (pas les vues)
            window.dispatchEvent(new CustomEvent('fileDownloaded', {
                detail: {
                    libraryId: library._id,
                    fileId: fileId,
                    fileName: file?.originalName
                }
            }));
            
            // ✅ INCRÉMENTER LES UPLOADS
            await fetch('/api/library/stats/increment-uploads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    count: 1,
                    libraryId: library._id,
                    fileId: fileId
                })
            });
            
            console.log('⬆️ Upload incrémenté pour le téléchargement');

        } catch (err) {
            setError(err.message || 'فشل في تحميل الملف');
        } finally {
            setLoading(fileId, 'download', false);
        }
    };

    // ✅ GESTION DE LA SUPPRESSION
    const handleDelete = async () => {
        if (window.confirm('هل أنت متأكد من حذف هذه الوثيقة؟')) {
            try {
                await onDelete(library._id);
                window.dispatchEvent(new CustomEvent('libraryDeleted'));
                window.dispatchEvent(new CustomEvent('statsShouldUpdate'));
            } catch (error) {
                console.error('Error deleting library:', error);
                setError('فشل في حذف الوثيقة');
            }
        }
    };

    // ✅ GESTION DE L'ÉDITION
    const handleEdit = () => {
        onEdit(library);
    };

    // ✅ GESTION DE L'OUVERTURE DU DOCUMENT
    const handleOpenDocument = () => {
        setIsFlipped(true);
        window.dispatchEvent(new CustomEvent('libraryOpened'));
    };

    // ✅ GESTION DE LA FERMETURE DU DOCUMENT
    const handleCloseDocument = () => {
        setIsFlipped(false);
    };

    return (
        <div className={`book-container ${isFlipped ? 'flipped' : ''}`} dir="rtl">
            {/* CÔTÉ COUVERTURE DU LIVRE *//*}
            <div className="book-cover">
                <div 
                    className="cover-content"
                    style={{ 
                        background: `linear-gradient(135deg, ${getCategoryColor(library.document_category)} 0%, #2c3e50 100%)` 
                    }}
                >
                    <div className="cover-decoration">
                        <div className="spine"></div>
                        <div className="cover-title">
                            <h3 className="text-center">{library.document_title}</h3>
                            <div className="cover-category text-center">
                                {library.document_category}
                            </div>
                        </div>
                        <div className="cover-footer">
                            <Badge bg="light" text="dark" className="pages-badge">
                                {library.files?.length || 0} ملف
                            </Badge>
                            <Button 
                                variant="light" 
                                size="sm"
                                onClick={handleOpenDocument}
                                className="open-book-btn"
                            >
                                📖 افتح الوثيقة
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* CÔTÉ CONTENU DU LIVRE *//*}
            <div className="book-pages">
                <div className="pages-content">
                    {/* EN-TÊTE PAGES *//*}
                    <div className="page-header">
                        <Button 
                            variant="outline-secondary" 
                            size="sm"
                            onClick={handleCloseDocument}
                            className="back-btn"
                        >
                            ↩ العودة
                        </Button>
                        <div className="header-title text-center w-100">
                            <h4 className="document-title text-center">{library.document_title}</h4>
                            <div className="document-meta justify-content-center">
                                <Badge 
                                    className="category-badge text-center"
                                    style={{ backgroundColor: getCategoryColor(library.document_category) }}
                                >
                                    {library.document_category}
                                </Badge>
                                {getStatusBadge(library.status)}
                            </div>
                        </div>
                    </div>

                    {/* CONTENU PRINCIPAL *//*}
                    <div className="page-body">
                        {/* INFORMATIONS PRINCIPALES *//*}
                        <div className="compact-info-section">
                            <Row className="compact-info-grid">
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🏷️</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_title}</div>
                                            <div className="compact-info-label">عنوان الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>
                                
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📄</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_subject || 'غير محدد'}</div>
                                            <div className="compact-info-label">موضوع الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🔢</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.Number_Document || 'غير محدد'}</div>
                                            <div className="compact-info-label">رقم الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📅</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.Date_document ? formatDate(library.Date_document) : 'غير محدد'}</div>
                                            <div className="compact-info-label">تاريخ الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🏛️</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.organisme || 'غير محدد'}</div>
                                            <div className="compact-info-label">الهيئة المصدرة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">👤</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.user?.name || 'مستخدم'}</div>
                                            <div className="compact-info-label">الناشر</div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>

                            {/* LIGNE COMPACTE POUR CATÉGORIE ET STATUT *//*}
                            <Row className="compact-status-row">
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📑</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_category}</div>
                                            <div className="compact-info-label">نوع الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🔄</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{getStatusBadge(library.status)}</div>
                                            <div className="compact-info-label">حالة الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        </div>

                        {/* DESCRIPTION COMPACTE *//*}
                        {library.document_description && (
                            <div className="compact-description-section">
                                <div className="compact-section-header">
                                    <span className="section-icon">📝</span>
                                    <h6>وصف الوثيقة</h6>
                                </div>
                                <p className="compact-description-text">{library.document_description}</p>
                            </div>
                        )}

                        {/* FICHIERS COMPACTS *//*}
                        {library.files && library.files.length > 0 && (
                            <div className="compact-files-section">
                                <div className="compact-section-header">
                                    <span className="section-icon">📁</span>
                                    <h6>ملفات الوثيقة ({library.files.length})</h6>
                                </div>
                                
                                <div className="compact-files-list">
                                    {library.files.map((file, index) => (
                                        <div key={file._id} className="compact-file-item">
                                            <div className="compact-file-preview">
                                                <span className="compact-file-icon">
                                                    {getFileIcon(file.fileType)}
                                                </span>
                                                <div className="compact-file-details">
                                                    <div className="compact-file-name">{file.originalName}</div>
                                                    <div className="compact-file-meta">
                                                        {formatFileSize(file.fileSize)} • {file.fileType || 'غير معروف'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="compact-file-actions">
                                                {/* BOUTON VISUALISATION - INCRÉMENTE LES VUES *//*}
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    onClick={() => handleView(file._id)}
                                                    disabled={isLoading(file._id, 'view')}
                                                    className="compact-btn view-btn"
                                                >
                                                    {isLoading(file._id, 'view') ? (
                                                        <Spinner size="sm" animation="border" />
                                                    ) : (
                                                        <>
                                                            <span className="btn-icon">👁️</span>
                                                            <span className="btn-text">معاينة</span>
                                                        </>
                                                    )}
                                                </Button>
                                                
                                                {/* ✅ CORRECTION: BOUTON TÉLÉCHARGEMENT - INCRÉMENTE LES UPLOADS *//*}
                                                <Button
                                                    variant="outline-success"
                                                    size="sm"
                                                    onClick={() => handleDownload(file._id)}
                                                    disabled={isLoading(file._id, 'download')}
                                                    className="compact-btn download-btn"
                                                >
                                                    {isLoading(file._id, 'download') ? (
                                                        <Spinner size="sm" animation="border" />
                                                    ) : (
                                                        <>
                                                            <span className="btn-icon">⬇️</span>
                                                            <span className="btn-text">تحميل</span>
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* MESSAGE D'ERREUR *//*}
                        {error && (
                            <Alert variant="danger" className="compact-error-alert text-center">
                                <div className="alert-content">
                                    <span className="alert-icon">⚠️</span>
                                    <small>{error}</small>
                                </div>
                            </Alert>
                        )}
                    </div>

                    {/* PIED DE PAGE *//*}
                    {(canEdit || canDelete) && (
                        <div className="page-footer compact-footer">
                            <div className="actions-footer compact-actions-footer">
                                {canEdit && (
                                    <Button
                                        variant="outline-warning"
                                        size="sm"
                                        onClick={handleEdit}
                                        className="action-btn edit-btn compact-action-btn"
                                    >
                                        <span className="btn-icon">✏️</span>
                                        <span className="btn-text">تعديل الوثيقة</span>
                                    </Button>
                                )}
                                {canDelete && (
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={handleDelete}
                                        className="action-btn delete-btn compact-action-btn"
                                    >
                                        <span className="btn-icon">🗑️</span>
                                        <span className="btn-text">حذف الوثيقة</span>
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LibraryCard; */


/*****************Teste Amelioration**************************** */


// components/library/LibraryCard.jsx - VERSION CORRIGÉE
import React, { useState } from 'react';
import { Button, Badge, Alert, Spinner, Row, Col } from 'react-bootstrap';
import './LibraryCard.css';

const LibraryCard = ({ library, onEdit, onDelete, isAdmin = false, currentUserId }) => {
    const [loadingStates, setLoadingStates] = useState({});
    const [error, setError] = useState('');
    const [isFlipped, setIsFlipped] = useState(false);

    // ✅ PERMISSIONS
    const isOwner = library.user?._id === currentUserId;
    const canEdit = isAdmin || isOwner;
    const canDelete = isAdmin || isOwner;

    // ✅ FORMATAGE DES DONNÉES
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 بايت';
        const sizes = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ar-TN');
    };

    const getFileIcon = (fileType) => {
        if (fileType?.includes('pdf')) return '📑';
        if (fileType?.includes('word') || fileType?.includes('document')) return '📄';
        if (fileType?.includes('excel') || fileType?.includes('spreadsheet')) return '📈';
        if (fileType?.includes('powerpoint') || fileType?.includes('presentation')) return '📊';
        if (fileType?.startsWith('image/')) return '🖼️';
        if (fileType?.includes('zip') || fileType?.includes('rar')) return '📦';
        return '📎';
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'ساري المفعول':
                return <Badge bg="success" className="compact-badge">ساري</Badge>;
            case 'انتهى به العمل':
                return <Badge bg="warning" className="compact-badge">منتهي</Badge>;
            case 'ملغى':
                return <Badge bg="danger" className="compact-badge">ملغى</Badge>;
            default:
                return <Badge bg="secondary" className="compact-badge">{status}</Badge>;
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            'دستور': '#8B4513',
            'معاهدات دولية مصادق عليها': '#2F4F4F',
            'قانون أساسي': '#556B2F',
            'قانون عادي': '#483D8B',
            'مراسيم': '#8B008B',
            'أوامر': '#B22222',
            'قرارات': '#CD5C5C',
            'مناشير': '#20B2AA',
            'أحكام قضائية': '#4682B4',
            'مراسلات إدارية': '#32CD32',
            'مذكرات': '#FF8C00',
            'برقيات': '#FF69B4',
            'نشريات': '#7B68EE',
            'أدلة إجرائية': '#00CED1',
            'مجلات قانونية': '#DA70D6',
            'أخرى': '#696969'
        };
        return colors[category] || '#2c3e50';
    };

    // ✅ CHARGEMENT INDIVIDUEL
    const setLoading = (fileId, action, isLoading) => {
        setLoadingStates(prev => ({
            ...prev,
            [`${fileId}_${action}`]: isLoading
        }));
    };

    const isLoading = (fileId, action) => {
        return loadingStates[`${fileId}_${action}`] || false;
    };

    // components/library/LibraryCard.jsx - VERSION SIMPLIFIÉE CORRIGÉE

// ✅ ACTION DE VISUALISATION - INCRÉMENTE LES VUES SEULEMENT
const handleView = async (fileId) => {
    setLoading(fileId, 'view', true);
    setError('');

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/library/${library._id}/view/${fileId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('فشل في المعاينة');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        const newWindow = window.open(url, '_blank');
        
        if (!newWindow) {
            setError('المرجو تعطيل مانع النوافذ المنبثقة لهذا الموقع');
            window.URL.revokeObjectURL(url);
        } else {
            // ✅ L'incrémentation se fait automatiquement via la route (incrementFileViews)
            console.log('👁️ Visualisation - Vue de fichier incrémentée automatiquement');
        }

    } catch (err) {
        setError(err.message || 'فشل في معاينة الملف');
    } finally {
        setLoading(fileId, 'view', false);
    }
};

// ✅ ACTION DE TÉLÉCHARGEMENT - INCRÉMENTE LES UPLOADS SEULEMENT
const handleDownload = async (fileId) => {
    setLoading(fileId, 'download', true);
    setError('');

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/library/${library._id}/download/${fileId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('فشل في التحميل');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        const file = library.files.find(f => f._id === fileId);
        a.download = file?.originalName || 'document';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        // ✅ L'incrémentation se fait automatiquement dans le controller downloadFile
        console.log('⬇️ Téléchargement - Upload incrémenté automatiquement');

    } catch (err) {
        setError(err.message || 'فشل في تحميل الملف');
    } finally {
        setLoading(fileId, 'download', false);
    }
};


    // ✅ GESTION DE LA SUPPRESSION
    const handleDelete = async () => {
        if (window.confirm('هل أنت متأكد من حذف هذه الوثيقة؟')) {
            try {
                await onDelete(library._id);
                window.dispatchEvent(new CustomEvent('libraryDeleted'));
                window.dispatchEvent(new CustomEvent('statsShouldUpdate'));
            } catch (error) {
                console.error('Error deleting library:', error);
                setError('فشل في حذف الوثيقة');
            }
        }
    };

    // ✅ GESTION DE L'ÉDITION
    const handleEdit = () => {
        onEdit(library);
    };

    // ✅ GESTION DE L'OUVERTURE DU DOCUMENT
    const handleOpenDocument = () => {
        setIsFlipped(true);
        window.dispatchEvent(new CustomEvent('libraryOpened'));
    };

    // ✅ GESTION DE LA FERMETURE DU DOCUMENT
    const handleCloseDocument = () => {
        setIsFlipped(false);
    };

    return (
        <div className={`book-container ${isFlipped ? 'flipped' : ''}`} dir="rtl">
            {/* CÔTÉ COUVERTURE DU LIVRE */}
            <div className="book-cover">
                <div 
                    className="cover-content"
                    style={{ 
                        background: `linear-gradient(135deg, ${getCategoryColor(library.document_category)} 0%, #2c3e50 100%)` 
                    }}
                >
                    <div className="cover-decoration">
                        <div className="spine"></div>
                        <div className="cover-title">
                            <h3 className="text-center">{library.document_title}</h3>
                            <div className="cover-category text-center">
                                {library.document_category}
                            </div>
                        </div>
                        <div className="cover-footer">
                            <Badge bg="light" text="dark" className="pages-badge">
                                {library.files?.length || 0} ملف
                            </Badge>
                            <Button 
                                variant="light" 
                                size="sm"
                                onClick={handleOpenDocument}
                                className="open-book-btn"
                            >
                                📖 افتح الوثيقة
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* CÔTÉ CONTENU DU LIVRE */}
            <div className="book-pages">
                <div className="pages-content">
                    {/* EN-TÊTE PAGES */}
                    <div className="page-header">
                        <Button 
                            variant="outline-secondary" 
                            size="sm"
                            onClick={handleCloseDocument}
                            className="back-btn"
                        >
                            ↩ العودة
                        </Button>
                        <div className="header-title text-center w-100">
                            <h4 className="document-title text-center">{library.document_title}</h4>
                            <div className="document-meta justify-content-center">
                                <Badge 
                                    className="category-badge text-center"
                                    style={{ backgroundColor: getCategoryColor(library.document_category) }}
                                >
                                    {library.document_category}
                                </Badge>
                                {getStatusBadge(library.status)}
                            </div>
                        </div>
                    </div>

                    {/* CONTENU PRINCIPAL */}
                    <div className="page-body">
                        {/* INFORMATIONS PRINCIPALES */}
                        <div className="compact-info-section">
                            <Row className="compact-info-grid">
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🏷️</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_title}</div>
                                            <div className="compact-info-label">عنوان الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>
                                
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📄</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_subject || 'غير محدد'}</div>
                                            <div className="compact-info-label">موضوع الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🔢</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.Number_Document || 'غير محدد'}</div>
                                            <div className="compact-info-label">رقم الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📅</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.Date_document ? formatDate(library.Date_document) : 'غير محدد'}</div>
                                            <div className="compact-info-label">تاريخ الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🏛️</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.organisme || 'غير محدد'}</div>
                                            <div className="compact-info-label">الهيئة المصدرة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={3} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">👤</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.user?.name || 'مستخدم'}</div>
                                            <div className="compact-info-label">الناشر</div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>

                            {/* LIGNE COMPACTE POUR CATÉGORIE ET STATUT */}
                            <Row className="compact-status-row">
                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">📑</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{library.document_category}</div>
                                            <div className="compact-info-label">نوع الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>

                                <Col md={6} className="compact-info-group">
                                    <div className="compact-info-item">
                                        <span className="compact-info-icon">🔄</span>
                                        <div className="compact-info-content">
                                            <div className="compact-info-value">{getStatusBadge(library.status)}</div>
                                            <div className="compact-info-label">حالة الوثيقة</div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        </div>

                        {/* DESCRIPTION COMPACTE */}
                        {library.document_description && (
                            <div className="compact-description-section">
                                <div className="compact-section-header">
                                    <span className="section-icon">📝</span>
                                    <h6>وصف الوثيقة</h6>
                                </div>
                                <p className="compact-description-text">{library.document_description}</p>
                            </div>
                        )}

                        {/* FICHIERS COMPACTS */}
                        {library.files && library.files.length > 0 && (
                            <div className="compact-files-section">
                                <div className="compact-section-header">
                                    <span className="section-icon">📁</span>
                                    <h6>ملفات الوثيقة ({library.files.length})</h6>
                                </div>
                                
                                <div className="compact-files-list">
                                    {library.files.map((file, index) => (
                                        <div key={file._id} className="compact-file-item">
                                            <div className="compact-file-preview">
                                                <span className="compact-file-icon">
                                                    {getFileIcon(file.fileType)}
                                                </span>
                                                <div className="compact-file-details">
                                                    <div className="compact-file-name">{file.originalName}</div>
                                                    <div className="compact-file-meta">
                                                        {formatFileSize(file.fileSize)} • {file.fileType || 'غير معروف'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="compact-file-actions">
                                                {/* BOUTON VISUALISATION - INCRÉMENTE LES VUES */}
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    onClick={() => handleView(file._id)}
                                                    disabled={isLoading(file._id, 'view')}
                                                    className="compact-btn view-btn"
                                                >
                                                    {isLoading(file._id, 'view') ? (
                                                        <Spinner size="sm" animation="border" />
                                                    ) : (
                                                        <>
                                                            <span className="btn-icon">👁️</span>
                                                            <span className="btn-text">معاينة</span>
                                                        </>
                                                    )}
                                                </Button>
                                                
                                                {/* ✅ CORRECTION: BOUTON TÉLÉCHARGEMENT - INCRÉMENTE LES UPLOADS */}
                                                <Button
                                                    variant="outline-success"
                                                    size="sm"
                                                    onClick={() => handleDownload(file._id)}
                                                    disabled={isLoading(file._id, 'download')}
                                                    className="compact-btn download-btn"
                                                >
                                                    {isLoading(file._id, 'download') ? (
                                                        <Spinner size="sm" animation="border" />
                                                    ) : (
                                                        <>
                                                            <span className="btn-icon">⬇️</span>
                                                            <span className="btn-text">تحميل</span>
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* MESSAGE D'ERREUR */}
                        {error && (
                            <Alert variant="danger" className="compact-error-alert text-center">
                                <div className="alert-content">
                                    <span className="alert-icon">⚠️</span>
                                    <small>{error}</small>
                                </div>
                            </Alert>
                        )}
                    </div>

                    {/* PIED DE PAGE */}
                    {(canEdit || canDelete) && (
                        <div className="page-footer compact-footer">
                            <div className="actions-footer compact-actions-footer">
                                {canEdit && (
                                    <Button
                                        variant="outline-warning"
                                        size="sm"
                                        onClick={handleEdit}
                                        className="action-btn edit-btn compact-action-btn"
                                    >
                                        <span className="btn-icon">✏️</span>
                                        <span className="btn-text">تعديل الوثيقة</span>
                                    </Button>
                                )}
                                {canDelete && (
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={handleDelete}
                                        className="action-btn delete-btn compact-action-btn"
                                    >
                                        <span className="btn-icon">🗑️</span>
                                        <span className="btn-text">حذف الوثيقة</span>
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LibraryCard;