
//pages/gallery/Gallery.jsx
/*import React, { useState, useEffect } from 'react';
import { 
    Container, Row, Col, Button, Form, InputGroup, 
    Alert, Spinner, Card, Badge, Tabs, Tab
} from 'react-bootstrap';
import { useSelector } from 'react-redux';
import GalleryCard from '../../components/gallery/GalleryCard';
import GalleryForm from '../../components/gallery/GalleryForm';
import './Gallery.css';

const Gallery = () => {
    const auth = useSelector(state => state.authReducer);
    
    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [events, setEvents] = useState([]);
    const [error, setError] = useState('');
    const [filterType, setFilterType] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    const currentUser = auth?.user;
    const canUpload = auth?.isAuth && currentUser;

    const eventTypes = [
        'حفل زفاف',
        'مناسبة عائلية',
        'حفل تخرج',
        'مناسبة دينية',
        'مناسبة وطنية',
        'مؤتمر',
        'حفل موسيقي',
        'مناسبة رياضية',
        'رحلات',
        'أخرى'
    ];

    const loadEvents = async (endpoint = '/api/gallery') => {
        try {
            setLoading(true);
            setError('');
            
            const token = localStorage.getItem('token');
            if (!token) {
                setError('يجب تسجيل الدخول أولاً');
                setLoading(false);
                return;
            }

            const response = await fetch(endpoint, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`خطأ ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                setEvents(result.events || []);
            } else {
                setError(result.message || result.errors?.[0]?.msg || 'خطأ في تحميل المناسبات');
            }
        } catch (err) {
            console.error('❌ خطأ الاتصال:', err);
            setError('خطأ في الاتصال بالخادم');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'all') {
            loadEvents();
        } else if (activeTab === 'my-events') {
            loadEvents('/api/gallery/my-events');
        }
    }, [activeTab]);

    const handleAddNew = () => {
        if (!canUpload) {
            setError('يجب تسجيل الدخول لإضافة مناسبات جديدة');
            return;
        }
        setEditingEvent(null);
        setShowForm(true);
    };

    const handleDelete = async (eventId) => {
        if (!window.confirm('هل أنت متأكد من حذف هذه المناسبة؟')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/gallery/${eventId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (result.success) {
                loadEvents(activeTab === 'my-events' ? '/api/gallery/my-events' : '/api/gallery');
            } else {
                setError(result.message || 'فشل في الحذف');
            }
        } catch (err) {
            console.error('❌ خطأ الحذف:', err);
            setError('خطأ في الإتصال');
        }
    };

    const handleEdit = (event) => {
        setEditingEvent(event);
        setShowForm(true);
    };

    const handleSuccess = () => {
        loadEvents(activeTab === 'my-events' ? '/api/gallery/my-events' : '/api/gallery');
        setShowForm(false);
        setEditingEvent(null);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingEvent(null);
    };

    const filteredEvents = events.filter(event => {
        const matchesSearch = 
            event.event_title?.toLowerCase().includes(search.toLowerCase()) ||
            event.event_description?.toLowerCase().includes(search.toLowerCase()) ||
            event.event_location?.toLowerCase().includes(search.toLowerCase()) ||
            event.tags?.some(tag => tag.toLowerCase().includes(search.toLowerCase()));

        const matchesType = !filterType || event.event_type === filterType;

        return matchesSearch && matchesType;
    });

    const resetFilters = () => {
        setSearch('');
        setFilterType('');
    };

    return (
        <Container fluid className="gallery-page py-4">
            {/* En-tête *//*}
            <div className="gallery-header mb-4">
                <Row className="align-items-center justify-content-between">
                    <Col xs={12} md={6} className="button-section">
                        <div className="d-flex justify-content-start">
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    className="upload-btn cinema-button"
                                    size="lg"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner size="sm" className="me-2" />
                                            جاري التحميل...
                                        </>
                                    ) : (
                                        <>
                                            <span className="btn-icon">🎬</span>
                                            إضافة مناسبة جديدة
                                            <span className="button-glow"></span>
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </Col>
                    
                    <Col xs={12} md={6} className="title-section">
                        <div className="d-flex align-items-center justify-content-end">
                            <div className="text-end">
                                <h1 className="gallery-title mb-2 cinema-title">
                                    معرض الصور والفيديوهات
                                    <span className="title-underline"></span>
                                </h1>
                                <p className="gallery-subtitle mb-0 cinema-subtitle">
                                    سجل ذكرياتك في مناسبات الحياة - تصميم سينمائي فاخر
                                </p>
                            </div>
                            <div className="gallery-icon ms-3 cinema-icon">
                                <div className="icon-wrapper">
                                    <div className="camera-animation">📸</div>
                                    <div className="film-roll">🎞️</div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>

            {/* Tabs et Recherche *//*}
            <Card className="search-card mb-5 cinema-card">
                <Card.Body className="p-4">
                    <Tabs
                        activeKey={activeTab}
                        onSelect={(tab) => setActiveTab(tab)}
                        className="mb-4 cinema-tabs"
                    >
                        <Tab eventKey="all" title={
                            <span className="tab-title">
                                🎪 جميع المناسبات
                            </span>
                        }>
                        </Tab>
                        {canUpload && (
                            <Tab eventKey="my-events" title={
                                <span className="tab-title">
                                    👤 مناسباتي
                                </span>
                            }>
                            </Tab>
                        )}
                    </Tabs>

                    <Row className="g-3 align-items-end">
                        <Col lg={4}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-white mb-2 search-label">
                                    🔍 بحث في المناسبات
                                </Form.Label>
                                <InputGroup>
                                    <Form.Control
                                        type="text"
                                        placeholder="ابحث في العنوان، الوصف، الموقع..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        disabled={loading}
                                        className="search-input cinema-input"
                                    />
                                    <Button 
                                        variant="outline-light" 
                                        disabled={loading}
                                        className="search-btn cinema-btn"
                                    >
                                        بحث
                                    </Button>
                                </InputGroup>
                            </Form.Group>
                        </Col>

                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-white mb-2">
                                    🎯 نوع المناسبة
                                </Form.Label>
                                <Form.Select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value)}
                                    disabled={loading}
                                    className="filter-select cinema-select"
                                >
                                    <option value="">جميع الأنواع</option>
                                    {eventTypes.map(type => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col lg={3}>
                            <Badge bg="light" text="dark" className="p-3 stats-badge text-center cinema-badge">
                                <div className="fw-bold fs-5 counter-animation">{filteredEvents.length}</div>
                                <div className="small">مناسبة معروضة</div>
                            </Badge>
                        </Col>

                        <Col lg={2}>
                            {(search || filterType) && (
                                <Button 
                                    variant="outline-light" 
                                    size="sm" 
                                    onClick={resetFilters}
                                    className="reset-filters-btn cinema-btn"
                                >
                                    🗑️ إعادة الضبط
                                </Button>
                            )}
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')} className="mb-4 cinema-alert">
                    <div className="d-flex align-items-center">
                        <span className="alert-icon me-2">⚠️</span>
                        <div>
                            <strong>خطأ:</strong> {error}
                        </div>
                    </div>
                </Alert>
            )}

            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" size="lg" className="cinema-spinner" />
                    <p className="mt-3 text-white fs-5 loading-text">جاري تحميل المناسبات...</p>
                </div>
            ) : filteredEvents.length > 0 ? (
                <div className="gallery-grid">
                    <Row>
                        {filteredEvents.map((event) => (
                            <Col key={event._id} xl={4} lg={6} md={6} className="mb-4">
                                <GalleryCard
                                    event={event}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    currentUserId={currentUser?._id}
                                />
                            </Col>
                        ))}
                    </Row>
                </div>
            ) : (
                <Card className="text-center py-5 empty-state cinema-empty">
                    <Card.Body className="p-5">
                        <div className="empty-icon" style={{fontSize: '5rem'}}>
                            <div className="floating-camera">🎥</div>
                        </div>
                        <h3 className="text-white mt-4 cinema-text">
                            {search || filterType 
                                ? 'لم نعثر على مناسبات تطابق بحثك' 
                                : 'لا توجد مناسبات بعد'
                            }
                        </h3>
                        <p className="text-light mb-4 fs-5 cinema-text">
                            {search || filterType 
                                ? 'جرب تغيير كلمات البحث أو إعادة ضبط الفلاتر'
                                : 'ابدأ برفع أول مناسبة وسجل ذكرياتك الجميلة'
                            }
                        </p>
                        
                        <div className="d-flex justify-content-center gap-3 mt-4">
                            {(search || filterType) && (
                                <Button 
                                    variant="outline-light" 
                                    onClick={resetFilters}
                                    size="lg"
                                    className="cinema-action-btn"
                                >
                                    🔄 عرض كل المناسبات
                                </Button>
                            )}
                            
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    size="lg"
                                    className="cinema-action-btn"
                                >
                                    🎬 ابدأ برفع أول مناسبة
                                </Button>
                            )}
                        </div>
                    </Card.Body>
                </Card>
            )}

            <GalleryForm
                show={showForm}
                onHide={handleCloseForm}
                eventToEdit={editingEvent}
                onSuccess={handleSuccess}
            />
        </Container>
    );
};

export default Gallery; */

/**************************************************** */

import React, { useState, useEffect } from 'react';
import { 
    Container, Row, Col, Button, Form, InputGroup, 
    Alert, Spinner, Card, Badge, Tabs, Tab
} from 'react-bootstrap';
import { useSelector } from 'react-redux';
import GalleryCard from '../../components/gallery/GalleryCard';
import GalleryForm from '../../components/gallery/GalleryForm';
import './Gallery.css';

const Gallery = () => {
    const auth = useSelector(state => state.authReducer);
    
    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [events, setEvents] = useState([]);
    const [error, setError] = useState('');
    const [filterType, setFilterType] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    const currentUser = auth?.user;
    const canUpload = auth?.isAuth && currentUser;

    const eventTypes = [
        'أيام تكوينية',
            'أيام دراسية',
            'ندوات',
            'زيارات ميدانية',
            
            'أخرى'
    ];

    const loadEvents = async (endpoint = '/api/gallery') => {
        try {
            setLoading(true);
            setError('');
            
            const token = localStorage.getItem('token');
            if (!token) {
                setError('يجب تسجيل الدخول أولاً');
                setLoading(false);
                return;
            }

            const response = await fetch(endpoint, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`خطأ ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                setEvents(result.events || []);
            } else {
                setError(result.message || result.errors?.[0]?.msg || 'خطأ في تحميل المناسبات');
            }
        } catch (err) {
            console.error('❌ خطأ الاتصال:', err);
            setError('خطأ في الاتصال بالخادم');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'all') {
            loadEvents();
        } else if (activeTab === 'my-events') {
            loadEvents('/api/gallery/my-events');
        }
    }, [activeTab]);

    const handleAddNew = () => {
        if (!canUpload) {
            setError('يجب تسجيل الدخول لإضافة مناسبات جديدة');
            return;
        }
        setEditingEvent(null);
        setShowForm(true);
    };

    const handleDelete = async (eventId) => {
        if (!window.confirm('هل أنت متأكد من حذف هذه المناسبة؟')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/gallery/${eventId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (result.success) {
                loadEvents(activeTab === 'my-events' ? '/api/gallery/my-events' : '/api/gallery');
            } else {
                setError(result.message || 'فشل في الحذف');
            }
        } catch (err) {
            console.error('❌ خطأ الحذف:', err);
            setError('خطأ في الإتصال');
        }
    };

    const handleEdit = (event) => {
        setEditingEvent(event);
        setShowForm(true);
    };

    const handleSuccess = () => {
        loadEvents(activeTab === 'my-events' ? '/api/gallery/my-events' : '/api/gallery');
        setShowForm(false);
        setEditingEvent(null);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingEvent(null);
    };

    const filteredEvents = events.filter(event => {
        const matchesSearch = 
            event.event_title?.toLowerCase().includes(search.toLowerCase()) ||
            event.event_description?.toLowerCase().includes(search.toLowerCase()) ||
            event.event_location?.toLowerCase().includes(search.toLowerCase()) ||
            event.tags?.some(tag => tag.toLowerCase().includes(search.toLowerCase()));

        const matchesType = !filterType || event.event_type === filterType;

        return matchesSearch && matchesType;
    });

    const resetFilters = () => {
        setSearch('');
        setFilterType('');
    };

    return (
        <Container fluid className="gallery-page py-4">
            {/* En-tête avec bouton à GAUCHE et titre à DROITE */}
            <div className="gallery-header mb-5">
                <Row className="align-items-center justify-content-between">
                    {/* Bouton ajouter - À GAUCHE */}
                    <Col xs={12} md={6} className="button-section">
                        <div className="d-flex justify-content-start">
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    className="upload-btn cinema-button-3d"
                                    size="lg"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner size="sm" className="me-2" />
                                            جاري التحميل...
                                        </>
                                    ) : (
                                        <>
                                            <span className="btn-icon">✨</span>
                                            إضافة مناسبة جديدة
                                            <span className="button-shine"></span>
                                            <span className="button-reflection"></span>
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </Col>
                    
                    {/* Titre principal - À DROITE */}
                    <Col xs={12} md={6} className="title-section">
                        <div className="d-flex align-items-center justify-content-end">
                            <div className="text-end">
                                <h1 className="gallery-title mb-2 cinema-title">
                                    معرض الوسائط الرقمية
                                    <span className="title-underline"></span>
                                    <span className="title-glow"></span>
                                </h1>
                                <p className="gallery-subtitle mb-0 cinema-subtitle">
                                    🎭 الاطلاع على مختلف المناسبات والزيارات الرسمية
                                </p>
                            </div>
                            <div className="gallery-icon me-3 cinema-icon">
                                <div className="icon-wrapper">
                                    <div className="camera-animation">🎬</div>
                                    <div className="film-roll">🎞️</div>
                                    <div className="spotlight"></div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>

            {/* Effet rideau de cinéma */}
            <div className="cinema-curtains">
                <div className="curtain left-curtain"></div>
                <div className="curtain right-curtain"></div>
            </div>

            {/* Tabs et Recherche avec effet 3D */}
            <Card className="search-card mb-5 cinema-card-3d">
                <div className="card-glow"></div>
                <Card.Body className="p-4">
                    <Tabs
                        activeKey={activeTab}
                        onSelect={(tab) => setActiveTab(tab)}
                        className="mb-4 cinema-tabs-3d"
                    >
                        <Tab eventKey="all" title={
                            <span className="tab-title-3d">
                                <span className="tab-icon">🎪</span>
                                جميع المناسبات
                                <span className="tab-glow"></span>
                            </span>
                        }>
                        </Tab>
                        {canUpload && (
                            <Tab eventKey="my-events" title={
                                <span className="tab-title-3d">
                                    <span className="tab-icon">👤</span>
                                    مناسباتي
                                    <span className="tab-glow"></span>
                                </span>
                            }>
                            </Tab>
                        )}
                    </Tabs>

                    <Row className="g-3 align-items-end">
                        <Col lg={4}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-white mb-2 search-label">
                                    <span className="search-icon">🔍</span>
                                    بحث في المناسبات
                                </Form.Label>
                                <InputGroup className="search-group-3d">
                                    <Form.Control
                                        type="text"
                                        placeholder="ابحث في العنوان، الوصف، الموقع..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        disabled={loading}
                                        className="search-input cinema-input-3d"
                                    />
                                    <Button 
                                        variant="outline-light" 
                                        disabled={loading}
                                        className="search-btn cinema-btn-3d"
                                    >
                                        <span className="btn-sparkle">✨</span>
                                        بحث
                                    </Button>
                                </InputGroup>
                            </Form.Group>
                        </Col>

                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-white mb-2 filter-label">
                                    <span className="filter-icon">🎯</span>
                                    نوع المناسبة
                                </Form.Label>
                                <div className="select-wrapper-3d">
                                    <Form.Select
                                        value={filterType}
                                        onChange={(e) => setFilterType(e.target.value)}
                                        disabled={loading}
                                        className="filter-select cinema-select-3d"
                                    >
                                        <option value="">جميع الأنواع</option>
                                        {eventTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </Form.Select>
                                    <div className="select-arrow">▼</div>
                                </div>
                            </Form.Group>
                        </Col>

                        <Col lg={3}>
                            <div className="stats-badge-3d">
                                <div className="stats-content">
                                    <div className="fw-bold fs-5 counter-animation-3d">{filteredEvents.length}</div>
                                    <div className="small">المناسبات المعروضة</div>
                                    <div className="stats-glow"></div>
                                </div>
                            </div>
                        </Col>

                        <Col lg={2}>
                            {(search || filterType) && (
                                <Button 
                                    variant="outline-light" 
                                    size="sm" 
                                    onClick={resetFilters}
                                    className="reset-filters-btn cinema-btn-3d"
                                >
                                    <span className="reset-icon">🔄</span>
                                    إعادة الضبط
                                </Button>
                            )}
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Screen Effect */}
            <div className="cinema-screen">
                <div className="screen-glow"></div>
                <div className="screen-reflection"></div>
            </div>

            {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')} className="mb-4 cinema-alert-3d">
                    <div className="d-flex align-items-center">
                        <span className="alert-icon me-2">⚠️</span>
                        <div>
                            <strong>خطأ:</strong> {error}
                        </div>
                    </div>
                    <div className="alert-glow"></div>
                </Alert>
            )}

            {loading ? (
                <div className="text-center py-5 cinema-loader">
                    <div className="film-reel-loader">
                        <div className="reel"></div>
                        <div className="reel"></div>
                    </div>
                    <p className="mt-3 text-white fs-5 loading-text">جاري تحميل المناسبات...</p>
                    <div className="loader-glow"></div>
                </div>
            ) : filteredEvents.length > 0 ? (
                <div className="gallery-grid-3d">
                    <div className="grid-glow"></div>
                    <Row>
                        {filteredEvents.map((event, index) => (
                            <Col key={event._id} xl={4} lg={6} md={6} className="mb-4">
                                <div 
                                    className="card-wrapper-3d"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <GalleryCard
                                        event={event}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        currentUserId={currentUser?._id}
                                    />
                                </div>
                            </Col>
                        ))}
                    </Row>
                </div>
            ) : (
                <Card className="text-center py-5 empty-state cinema-empty-3d">
                    <div className="empty-glow"></div>
                    <Card.Body className="p-5">
                        <div className="empty-icon-3d">
                            <div className="floating-camera">🎥</div>
                            <div className="film-strip">🎞️🎞️🎞️</div>
                        </div>
                        <h3 className="text-white mt-4 cinema-text-3d">
                            {search || filterType 
                                ? 'لم نعثر على مناسبات تطابق بحثك' 
                                : 'لا توجد مناسبات بعد'
                            }
                        </h3>
                        <p className="text-light mb-4 fs-5 cinema-text-3d">
                            {search || filterType 
                                ? 'جرب تغيير كلمات البحث أو إعادة ضبط الفلاتر'
                                : 'ابدأ برفع أول مناسبة وسجل ذكرياتك الجميلة'
                            }
                        </p>
                        
                        <div className="d-flex justify-content-center gap-3 mt-4">
                            {(search || filterType) && (
                                <Button 
                                    variant="outline-light" 
                                    onClick={resetFilters}
                                    size="lg"
                                    className="cinema-action-btn-3d"
                                >
                                    🔄 عرض كل المناسبات
                                </Button>
                            )}
                            
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    size="lg"
                                    className="cinema-action-btn-3d"
                                >
                                    🎬 ابدأ برفع أول مناسبة
                                </Button>
                            )}
                        </div>
                    </Card.Body>
                </Card>
            )}

            <GalleryForm
                show={showForm}
                onHide={handleCloseForm}
                eventToEdit={editingEvent}
                onSuccess={handleSuccess}
            />

            {/* Effets de lumière de cinéma */}
            <div className="cinema-lights">
                <div className="light left-light"></div>
                <div className="light right-light"></div>
                <div className="light center-light"></div>
            </div>
        </Container>
    );
};

export default Gallery;