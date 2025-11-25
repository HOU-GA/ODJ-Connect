
// components/gallery/GalleryCard.js - CORRECTION VIDÉOS
import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, Spinner } from 'react-bootstrap';
import './GalleryCard.css';

const GalleryCard = ({ event, onEdit, onDelete, currentUserId }) => {
    const [showModal, setShowModal] = useState(false);
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [loading, setLoading] = useState(false);
    const [mediaUrls, setMediaUrls] = useState({});

    const isOwner = event.user?._id === currentUserId;

    // ✅ CORRECTION : Générer les URLs directes avec token
    const getMediaUrl = (media) => {
        return `/api/gallery/${event._id}/view/${media._id}`;
    };

    // ✅ CORRECTION : Ajouter le token à l'URL pour les vidéos
    const getMediaUrlWithToken = (media) => {
        const token = localStorage.getItem('token');
        return `/api/gallery/${event._id}/view/${media._id}?token=${token}`;
    };

    const formatDuration = (seconds) => {
        if (!seconds) return '';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleMediaClick = (media) => {
        setSelectedMedia(media);
        setShowModal(true);
    };

    // ✅ COMPOSANT MediaPreview corrigé
    const MediaPreview = ({ media, index }) => {
        const [imgSrc, setImgSrc] = useState('');
        const [loading, setLoading] = useState(true);
        const [error, setError] = useState(false);

        useEffect(() => {
            const loadMedia = async () => {
                // ✅ POUR LES VIDÉOS : utiliser l'URL directe avec token
                if (media.media_type === 'video') {
                    setLoading(false);
                    return;
                }

                // ✅ POUR LES IMAGES : charger via fetch
                try {
                    const token = localStorage.getItem('token');
                    const response = await fetch(getMediaUrl(media), {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    if (response.ok) {
                        const blob = await response.blob();
                        setImgSrc(URL.createObjectURL(blob));
                    } else {
                        setError(true);
                    }
                } catch (err) {
                    console.error('❌ Erreur chargement média:', err);
                    setError(true);
                } finally {
                    setLoading(false);
                }
            };

            loadMedia();
        }, [media]);

        if (loading && media.media_type === 'image') {
            return (
                <div className="media-loading">
                    <Spinner animation="border" size="sm" />
                </div>
            );
        }

        if (error) {
            return (
                <div className="media-error">
                    ❌ Erreur
                </div>
            );
        }

        return (
            <div 
                className={`media-item ${index === 0 ? 'featured' : ''}`}
                onClick={() => handleMediaClick(media)}
            >
                {media.media_type === 'image' ? (
                    <img 
                        src={imgSrc} 
                        alt={media.originalName}
                        className="media-preview"
                    />
                ) : (
                    <div className="video-preview">
                        {/* ✅ VIDÉO : utiliser directement la source avec token */}
                        <video className="media-preview" preload="metadata">
                            <source src={getMediaUrlWithToken(media)} type={media.fileType} />
                        </video>
                        <div className="video-overlay">
                            <span className="play-icon">▶</span>
                        </div>
                    </div>
                )}
                
                {media.media_type === 'video' && media.duration && (
                    <div className="duration-badge">
                        {formatDuration(media.duration)}
                    </div>
                )}
                
                {index === 3 && event.media_files.length > 4 && (
                    <div className="more-files-overlay">
                        +{event.media_files.length - 4}
                    </div>
                )}
            </div>
        );
    };

    const handleDownload = async (media) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/gallery/${event._id}/download/${media._id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = media.originalName;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                console.error('❌ Erreur téléchargement:', response.status);
            }
        } catch (error) {
            console.error('❌ Download error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Card className="gallery-card cinema-theme">
                <div className="card-header-cinema">
                    <Badge bg="primary" className="event-type-badge">
                        {event.event_type}
                    </Badge>
                    {event.featured && (
                        <Badge bg="warning" className="featured-badge">
                            ⭐ مميز
                        </Badge>
                    )}
                </div>

                <div className="media-grid">
                    {event.media_files.slice(0, 4).map((media, index) => (
                        <MediaPreview 
                            key={media._id} 
                            media={media} 
                            index={index} 
                        />
                    ))}
                </div>

                <Card.Body className="card-body-cinema">
                    <Card.Title className="event-title">{event.event_title}</Card.Title>
                    <Card.Text className="event-description">
                        {event.event_description}
                    </Card.Text>
                    
                    <div className="event-meta">
                        <div className="meta-item">
                            <span className="meta-icon">📅</span>
                            {new Date(event.event_date).toLocaleDateString('ar-TN')}
                        </div>
                        <div className="meta-item">
                            <span className="meta-icon">📍</span>
                            {event.event_location}
                        </div>
                        <div className="meta-item">
                            <span className="meta-icon">👤</span>
                            {event.user?.name}
                        </div>
                    </div>

                    <div className="media-stats">
                        <Badge bg="outline-light" className="stat-badge">
                            📸 {event.media_files.filter(m => m.media_type === 'image').length}
                        </Badge>
                        <Badge bg="outline-light" className="stat-badge">
                            🎥 {event.media_files.filter(m => m.media_type === 'video').length}
                        </Badge>
                    </div>

                    {event.tags && event.tags.length > 0 && (
                        <div className="tags-section">
                            {event.tags.map(tag => (
                                <Badge key={tag} bg="secondary" className="tag-badge">
                                    #{tag}
                                </Badge>
                            ))}
                        </div>
                    )}

                    <div className="card-actions">
                        <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => setShowModal(true)}
                        >
                            👀 عرض الكل
                        </Button>
                        {isOwner && (
                            <>
                                <Button 
                                    variant="outline-warning" 
                                    size="sm"
                                    onClick={() => onEdit(event)}
                                >
                                    ✏️ تعديل
                                </Button>
                                <Button 
                                    variant="outline-danger" 
                                    size="sm"
                                    onClick={() => onDelete(event._id)}
                                >
                                    🗑️ حذف
                                </Button>
                            </>
                        )}
                    </div>
                </Card.Body>
            </Card>

            {/* Modal de visualisation */}
            <Modal 
                show={showModal} 
                onHide={() => setShowModal(false)}
                size="xl"
                centered
                className="cinema-modal"
            >
                <Modal.Header closeButton className="cinema-modal-header">
                    <Modal.Title>{event.event_title}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="cinema-modal-body">
                    {selectedMedia ? (
                        <MediaViewer media={selectedMedia} event={event} />
                    ) : (
                        <div className="all-media-grid">
                            {event.media_files.map(media => (
                                <div 
                                    key={media._id}
                                    className="media-thumbnail"
                                    onClick={() => setSelectedMedia(media)}
                                >
                                    <MediaThumbnail media={media} event={event} />
                                    {media.media_type === 'video' && (
                                        <div className="video-indicator">🎥</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer className="cinema-modal-footer">
                    {selectedMedia && (
                        <>
                            <Button 
                                variant="primary"
                                onClick={() => handleDownload(selectedMedia)}
                                disabled={loading}
                            >
                                {loading ? <Spinner size="sm" /> : '⬇️ تحميل'}
                            </Button>
                            <Button 
                                variant="secondary"
                                onClick={() => setSelectedMedia(null)}
                            >
                                📋 عرض الكل
                            </Button>
                        </>
                    )}
                </Modal.Footer>
            </Modal>
        </>
    );
};

// ✅ COMPOSANT MediaViewer corrigé pour les vidéos
const MediaViewer = ({ media, event }) => {
    const [loading, setLoading] = useState(false);

    // ✅ CORRECTION : URL avec token pour les vidéos dans le modal
    const getMediaUrlWithToken = (media) => {
        const token = localStorage.getItem('token');
        return `/api/gallery/${event._id}/view/${media._id}?token=${token}`;
    };

    return (
        <div className="media-viewer">
            {media.media_type === 'image' ? (
                <img 
                    src={getMediaUrlWithToken(media)}
                    alt={media.originalName}
                    className="full-size-media"
                    onLoad={() => setLoading(false)}
                    onError={() => setLoading(false)}
                />
            ) : (
                <video 
                    controls
                    autoPlay
                    className="full-size-media"
                    onLoadStart={() => setLoading(false)}
                    onError={() => setLoading(false)}
                >
                    <source src={getMediaUrlWithToken(media)} type={media.fileType} />
                    Votre navigateur ne supporte pas la lecture vidéo.
                </video>
            )}
            
            {loading && (
                <div className="media-loading-overlay">
                    <Spinner animation="border" />
                    <p>جاري التحميل...</p>
                </div>
            )}
            
            <div className="media-info">
                <h6>{media.originalName}</h6>
                <div className="media-meta">
                    <span>الحجم: {Math.round(media.fileSize / 1024 / 1024)} MB</span>
                    {media.duration && (
                        <span className="duration-text">المدة: {formatDuration(media.duration)}</span>
                    )}
                </div>
            </div>
        </div>
    );
};

// ✅ COMPOSANT MediaThumbnail corrigé
const MediaThumbnail = ({ media, event }) => {
    const [imgSrc, setImgSrc] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadThumbnail = async () => {
            // ✅ Pour les vidéos, pas besoin de charger une miniature
            if (media.media_type === 'video') {
                setLoading(false);
                return;
            }

            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`/api/gallery/${event._id}/view/${media._id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const blob = await response.blob();
                    setImgSrc(URL.createObjectURL(blob));
                }
            } catch (error) {
                console.error('❌ Erreur chargement miniature:', error);
            } finally {
                setLoading(false);
            }
        };

        loadThumbnail();
    }, [media, event]);

    if (loading && media.media_type === 'image') {
        return <div className="thumbnail-loading">...</div>;
    }

    if (media.media_type === 'video') {
        return (
            <div className="video-thumbnail">
                <div className="video-thumbnail-icon">🎥</div>
            </div>
        );
    }

    return (
        <img 
            src={imgSrc} 
            alt={media.originalName}
        />
    );
};

// ✅ Fonction utilitaire pour formater la durée
const formatDuration = (seconds) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default GalleryCard; 

/************************************************ */

// components/gallery/GalleryCard.js - DESIGN AMÉLIORÉ
/*import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, Spinner } from 'react-bootstrap';
import './GalleryCard.css';

const GalleryCard = ({ event, onEdit, onDelete, currentUserId }) => {
    const [showModal, setShowModal] = useState(false);
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const isOwner = event.user?._id === currentUserId;

    const getMediaUrl = (media) => {
        return `/api/gallery/${event._id}/view/${media._id}`;
    };

    const getMediaUrlWithToken = (media) => {
        const token = localStorage.getItem('token');
        return `/api/gallery/${event._id}/view/${media._id}?token=${token}`;
    };

    const formatDuration = (seconds) => {
        if (!seconds) return '';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleMediaClick = (media) => {
        setSelectedMedia(media);
        setShowModal(true);
    };

    const MediaPreview = ({ media, index }) => {
        const [imgSrc, setImgSrc] = useState('');
        const [loading, setLoading] = useState(true);
        const [error, setError] = useState(false);

        useEffect(() => {
            const loadMedia = async () => {
                if (media.media_type === 'video') {
                    setLoading(false);
                    return;
                }

                try {
                    const token = localStorage.getItem('token');
                    const response = await fetch(getMediaUrl(media), {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    if (response.ok) {
                        const blob = await response.blob();
                        setImgSrc(URL.createObjectURL(blob));
                    } else {
                        setError(true);
                    }
                } catch (err) {
                    setError(true);
                } finally {
                    setLoading(false);
                }
            };

            loadMedia();
        }, [media]);

        if (loading && media.media_type === 'image') {
            return (
                <div className="media-loading">
                    <div className="loading-spinner"></div>
                </div>
            );
        }

        if (error) {
            return (
                <div className="media-error">
                    <span className="error-icon">⚠️</span>
                </div>
            );
        }

        return (
            <div 
                className={`media-item ${index === 0 ? 'featured' : ''} ${media.media_type}`}
                onClick={() => handleMediaClick(media)}
            >
                {media.media_type === 'image' ? (
                    <img 
                        src={imgSrc} 
                        alt={media.originalName}
                        className="media-preview"
                    />
                ) : (
                    <div className="video-preview">
                        <video className="media-preview" preload="metadata">
                            <source src={getMediaUrlWithToken(media)} type={media.fileType} />
                        </video>
                        <div className="video-overlay">
                            <div className="play-button">
                                <div className="play-triangle"></div>
                            </div>
                        </div>
                    </div>
                )}
                
                {media.media_type === 'video' && media.duration && (
                    <div className="duration-badge">
                        {formatDuration(media.duration)}
                    </div>
                )}
                
                {index === 3 && event.media_files.length > 4 && (
                    <div className="more-files-overlay">
                        <span className="more-count">+{event.media_files.length - 4}</span>
                    </div>
                )}

                {/* Overlay au survol *//*}
                <div className="media-hover-overlay">
                    <span className="view-text">👁️ عرض</span>
                </div>
            </div>
        );
    };

    const handleDownload = async (media) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/gallery/${event._id}/download/${media._id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = media.originalName;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error('❌ Download error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Card 
                className="gallery-card cinema-theme"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Header avec effet de brillance *//*}
                <div className="card-header-cinema">
                    <div className="badge-container">
                        <Badge bg="primary" className="event-type-badge neon-glow">
                            {event.event_type}
                        </Badge>
                        {event.featured && (
                            <Badge bg="warning" className="featured-badge pulse">
                                ⭐ مميز
                            </Badge>
                        )}
                    </div>
                    <div className="header-actions">
                        <span className="media-count">
                            {event.media_files.length} ملف
                        </span>
                    </div>
                </div>

                {/* Grid des médias avec effet de profondeur *//*}
                <div className="media-grid-container">
                    <div className="media-grid">
                        {event.media_files.slice(0, 4).map((media, index) => (
                            <MediaPreview 
                                key={media._id} 
                                media={media} 
                                index={index} 
                            />
                        ))}
                    </div>
                    {isHovered && (
                        <div className="card-hover-effect"></div>
                    )}
                </div>

                {/* Corps de la carte *//*}
                <Card.Body className="card-body-cinema">
                    <div className="title-section">
                        <Card.Title className="event-title">
                            {event.event_title}
                        </Card.Title>
                        <div className="title-decoration"></div>
                    </div>
                    
                    <Card.Text className="event-description">
                        {event.event_description}
                    </Card.Text>
                    
                    {/* Métadonnées avec icônes modernes *//*}
                    <div className="event-meta">
                        <div className="meta-item">
                            <div className="meta-icon-wrapper">
                                <span className="meta-icon">📅</span>
                            </div>
                            <span className="meta-text">
                                {new Date(event.event_date).toLocaleDateString('ar-TN')}
                            </span>
                        </div>
                        <div className="meta-item">
                            <div className="meta-icon-wrapper">
                                <span className="meta-icon">📍</span>
                            </div>
                            <span className="meta-text">
                                {event.event_location}
                            </span>
                        </div>
                        <div className="meta-item">
                            <div className="meta-icon-wrapper">
                                <span className="meta-icon">👤</span>
                            </div>
                            <span className="meta-text">
                                {event.user?.name}
                            </span>
                        </div>
                    </div>

                    {/* Statistiques avec barre de progression visuelle *//*}
                    <div className="media-stats">
                        <div className="stat-item">
                            <div className="stat-header">
                                <span className="stat-icon">📸</span>
                                <span className="stat-label">الصور</span>
                            </div>
                            <div className="stat-bar">
                                <div 
                                    className="stat-progress image-progress"
                                    style={{
                                        width: `${(event.media_files.filter(m => m.media_type === 'image').length / event.media_files.length) * 100}%`
                                    }}
                                ></div>
                            </div>
                            <span className="stat-count">
                                {event.media_files.filter(m => m.media_type === 'image').length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <div className="stat-header">
                                <span className="stat-icon">🎥</span>
                                <span className="stat-label">الفيديوهات</span>
                            </div>
                            <div className="stat-bar">
                                <div 
                                    className="stat-progress video-progress"
                                    style={{
                                        width: `${(event.media_files.filter(m => m.media_type === 'video').length / event.media_files.length) * 100}%`
                                    }}
                                ></div>
                            </div>
                            <span className="stat-count">
                                {event.media_files.filter(m => m.media_type === 'video').length}
                            </span>
                        </div>
                    </div>

                    {/* Tags avec effet de bulles *//*}
                    {event.tags && event.tags.length > 0 && (
                        <div className="tags-section">
                            <div className="tags-container">
                                {event.tags.slice(0, 3).map(tag => (
                                    <Badge key={tag} bg="secondary" className="tag-bubble">
                                        #{tag}
                                    </Badge>
                                ))}
                                {event.tags.length > 3 && (
                                    <Badge bg="outline-light" className="more-tags-badge">
                                        +{event.tags.length - 3}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Actions avec effets modernes *//*}
                    <div className="card-actions">
                        <Button 
                            variant="outline-light" 
                            size="sm"
                            className="action-btn view-all-btn"
                            onClick={() => setShowModal(true)}
                        >
                            <span className="btn-icon">👁️</span>
                            <span className="btn-text">عرض المعرض</span>
                        </Button>
                        {isOwner && (
                            <div className="owner-actions">
                                <Button 
                                    variant="outline-warning" 
                                    size="sm"
                                    className="action-btn edit-btn"
                                    onClick={() => onEdit(event)}
                                >
                                    <span className="btn-icon">✏️</span>
                                    <span className="btn-text">تعديل</span>
                                </Button>
                                <Button 
                                    variant="outline-danger" 
                                    size="sm"
                                    className="action-btn delete-btn"
                                    onClick={() => onDelete(event._id)}
                                >
                                    <span className="btn-icon">🗑️</span>
                                    <span className="btn-text">حذف</span>
                                </Button>
                            </div>
                        )}
                    </div>
                </Card.Body>

                {/* Effet de bordure animé *//*}
                <div className="card-border-animation"></div>
            </Card>

            {/* Modal amélioré *//*}
            <Modal 
                show={showModal} 
                onHide={() => setShowModal(false)}
                size="xl"
                centered
                className="cinema-modal premium-modal"
            >
                <Modal.Header closeButton className="cinema-modal-header">
                    <div className="modal-title-section">
                        <Modal.Title>{event.event_title}</Modal.Title>
                        <div className="modal-subtitle">
                            {event.event_description}
                        </div>
                    </div>
                </Modal.Header>
                <Modal.Body className="cinema-modal-body">
                    {selectedMedia ? (
                        <MediaViewer media={selectedMedia} event={event} />
                    ) : (
                        <div className="all-media-grid">
                            {event.media_files.map(media => (
                                <div 
                                    key={media._id}
                                    className="media-thumbnail"
                                    onClick={() => setSelectedMedia(media)}
                                >
                                    <MediaThumbnail media={media} event={event} />
                                    {media.media_type === 'video' && (
                                        <div className="video-indicator">🎥</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer className="cinema-modal-footer">
                    {selectedMedia && (
                        <>
                            <Button 
                                variant="primary"
                                className="download-btn"
                                onClick={() => handleDownload(selectedMedia)}
                                disabled={loading}
                            >
                                {loading ? (
                                    <div className="btn-spinner"></div>
                                ) : (
                                    <>
                                        <span className="btn-icon">⬇️</span>
                                        تحميل
                                    </>
                                )}
                            </Button>
                            <Button 
                                variant="outline-light"
                                onClick={() => setSelectedMedia(null)}
                            >
                                <span className="btn-icon">📋</span>
                                عرض الكل
                            </Button>
                        </>
                    )}
                </Modal.Footer>
            </Modal>
        </>
    );
};


// ✅ COMPOSANT MediaViewer corrigé pour les vidéos
const MediaViewer = ({ media, event }) => {
    const [loading, setLoading] = useState(false);

    // ✅ CORRECTION : URL avec token pour les vidéos dans le modal
    const getMediaUrlWithToken = (media) => {
        const token = localStorage.getItem('token');
        return `/api/gallery/${event._id}/view/${media._id}?token=${token}`;
    };

    return (
        <div className="media-viewer">
            {media.media_type === 'image' ? (
                <img 
                    src={getMediaUrlWithToken(media)}
                    alt={media.originalName}
                    className="full-size-media"
                    onLoad={() => setLoading(false)}
                    onError={() => setLoading(false)}
                />
            ) : (
                <video 
                    controls
                    autoPlay
                    className="full-size-media"
                    onLoadStart={() => setLoading(false)}
                    onError={() => setLoading(false)}
                >
                    <source src={getMediaUrlWithToken(media)} type={media.fileType} />
                    Votre navigateur ne supporte pas la lecture vidéo.
                </video>
            )}
            
            {loading && (
                <div className="media-loading-overlay">
                    <Spinner animation="border" />
                    <p>جاري التحميل...</p>
                </div>
            )}
            
            <div className="media-info">
                <h6>{media.originalName}</h6>
                <div className="media-meta">
                    <span>الحجم: {Math.round(media.fileSize / 1024 / 1024)} MB</span>
                    {media.duration && (
                        <span className="duration-text">المدة: {formatDuration(media.duration)}</span>
                    )}
                </div>
            </div>
        </div>
    );
};

// ✅ COMPOSANT MediaThumbnail corrigé
const MediaThumbnail = ({ media, event }) => {
    const [imgSrc, setImgSrc] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadThumbnail = async () => {
            // ✅ Pour les vidéos, pas besoin de charger une miniature
            if (media.media_type === 'video') {
                setLoading(false);
                return;
            }

            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`/api/gallery/${event._id}/view/${media._id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const blob = await response.blob();
                    setImgSrc(URL.createObjectURL(blob));
                }
            } catch (error) {
                console.error('❌ Erreur chargement miniature:', error);
            } finally {
                setLoading(false);
            }
        };

        loadThumbnail();
    }, [media, event]);

    if (loading && media.media_type === 'image') {
        return <div className="thumbnail-loading">...</div>;
    }

    if (media.media_type === 'video') {
        return (
            <div className="video-thumbnail">
                <div className="video-thumbnail-icon">🎥</div>
            </div>
        );
    }

    return (
        <img 
            src={imgSrc} 
            alt={media.originalName}
        />
    );
};

// ✅ Fonction utilitaire pour formater la durée
const formatDuration = (seconds) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default GalleryCard; */

/************************************************ */

