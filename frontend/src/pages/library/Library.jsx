
// pages/library/Library.jsx - VERSION CORRIGÉE
/*
import React, { useState, useEffect } from 'react';
import { 
    Container, Row, Col, Button, Form, InputGroup, 
    Alert, Spinner, Card, Badge 
} from 'react-bootstrap';
import { useSelector } from 'react-redux';
import LibraryCard from '../../components/library/LibraryCard';
import LibraryForm from '../../components/library/LibraryForm';
import './Library.css';

const Library = () => {
    const auth = useSelector(state => state.authReducer);
    
    const [showForm, setShowForm] = useState(false);
    const [editingDoc, setEditingDoc] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [libraries, setLibraries] = useState([]);
    const [error, setError] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterOrganisme, setFilterOrganisme] = useState('');

    // ✅ VÉRIFICATION AUTH CORRECTE
    const currentUser = auth?.user;
    const canUpload = auth?.isAuth && currentUser;
    const isAdmin = currentUser?.role === 'admin';

    // ✅ CATÉGORIES ET ORGANISMES POUR LES FILTRES
    const documentCategories = [
        'دستور',
        'معاهدات دولية مصادق عليها', 
        'قانون أساسي',
        'قانون عادي',
        'مراسيم',
        'أوامر',
        'قرارات',
        'مناشير',
        'أحكام قضائية',
        'مراسلات إدارية',
        'مذكرات',
        'برقيات',
        'نشريات',
        'أدلة إجرائية',
        'مجلات قانونية',
        'أخرى'
    ];

    const organismes = [
        'رئاسة الحكومة',
        'وزارة الداخلية',
        'وزارة الدفاع الوطني',
        'وزارة الخارجية',
        'وزارة المالية',
        'وزارة التربية',
        'وزارة التعليم العالي والبحث العلمي',
        'وزارة الصحة',
        'وزارة الشؤون الاجتماعية',
        'وزارة العدل',
        'وزارة الفلاحة والموارد المائية والصيد البحري',
        'وزارة التجهيز والإسكان والتهيئة الترابية',
        'وزارة الصناعة والطاقة والمناجم',
        'وزارة التجارة وتنمية الصادرات',
        'وزارة السياحة',
        'وزارة النقل',
        'وزارة تكنولوجيات الاتصال',
        'وزارة الشؤون الثقافية',
        'وزارة الشباب والرياضة',
        'وزارة المرأة والأسرة والطفولة وكبار السن',
        'وزارة البيئة',
        'وزارة الشؤون الدينية',
        'أخرى'
    ];

    // ✅ CHARGEMENT DES DONNÉES
    const loadLibraries = async () => {
        try {
            setLoading(true);
            setError('');
            
            const token = localStorage.getItem('token');
            if (!token) {
                setError('يجب تسجيل الدخول أولاً');
                setLoading(false);
                return;
            }

            const response = await fetch('/api/library', {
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
                setLibraries(result.libraries || []);
                console.log('✅ المستندات المحملة:', result.libraries?.length);
            } else {
                setError(result.message || result.errors?.[0]?.msg || 'خطأ في تحميل المستندات');
            }
        } catch (err) {
            console.error('❌ خطأ الاتصال:', err);
            setError('خطأ في الاتصال بالخادم');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLibraries();
    }, []);

    // ✅ OUVERTURE MODAL AJOUT
    const handleAddNew = () => {
        if (!canUpload) {
            setError('يجب تسجيل الدخول لإضافة وثائق جديدة');
            return;
        }
        setEditingDoc(null);
        setShowForm(true);
    };

    // ✅ SUPPRESSION
    const handleDelete = async (libraryId) => {
        if (!window.confirm('هل أنت متأكد من حذف هذه الوثيقة؟')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/library/${libraryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (result.success) {
                await loadLibraries();
            } else {
                setError(result.message || 'فشل في الحذف');
            }
        } catch (err) {
            console.error('❌ خطأ الحذف:', err);
            setError('خطأ في الإتصال');
        }
    };

    // ✅ ÉDITION
    const handleEdit = (library) => {
        setEditingDoc(library);
        setShowForm(true);
    };

    // ✅ SUCCÈS FORMULAIRE
    const handleSuccess = () => {
        loadLibraries();
        setShowForm(false);
        setEditingDoc(null);
    };

    // ✅ FERMETURE MODAL
    const handleCloseForm = () => {
        setShowForm(false);
        setEditingDoc(null);
    };

    // ✅ RECHERCHE ET FILTRES
    const filteredLibraries = libraries.filter(library => {
        const matchesSearch = 
            library.document_title?.toLowerCase().includes(search.toLowerCase()) ||
            library.document_description?.toLowerCase().includes(search.toLowerCase()) ||
            library.document_category?.toLowerCase().includes(search.toLowerCase()) ||
            library.Number_Document?.toLowerCase().includes(search.toLowerCase()) ||
            library.organisme?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory = !filterCategory || library.document_category === filterCategory;
        const matchesOrganisme = !filterOrganisme || library.organisme === filterOrganisme;

        return matchesSearch && matchesCategory && matchesOrganisme;
    });

    // ✅ RÉINITIALISER LES FILTRES
    const resetFilters = () => {
        setSearch('');
        setFilterCategory('');
        setFilterOrganisme('');
    };

    return (
        <Container fluid className="library-page py-4">
            {/* EN-TÊTE BIBLIOTHÈQUE - POSITIONS INVERSÉES *//*}
            <div className="library-header mb-5">
                <Row className="align-items-center justify-content-between">
                    {/* BOUTON AJOUT À GAUCHE *//*}
                    <Col xs={12} md={6} className="button-section">
                        <div className="d-flex justify-content-start">
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    className="upload-btn"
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
                                            <span className="btn-icon">📄</span>
                                            إضافة وثيقة جديدة
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </Col>
                    
                    {/* TITRE ET LOGO À DROITE *//*}
                    <Col xs={12} md={6} className="title-section">
                        <div className="d-flex align-items-center justify-content-end">
                            <div className="text-end">
                                <h1 className="library-title mb-2">المكتبة الرقمية</h1>
                                <p className="library-subtitle mb-0">
                                    مركز الوثائق والمستندات الرسمية - رحلة في عالم المعرفة
                                </p>
                            </div>
                            <div className="library-icon ms-3">
                                <div className="icon-wrapper">📚</div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>

            {/* BARRE DE RECHERCHE ET FILTRES AVANCÉS *//*}
            <Card className="search-card mb-5">
                <Card.Body className="p-4">
                    <Row className="g-3 align-items-end">
                        {/* RECHERCHE TEXTUELLE *//*}
                        <Col lg={4}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2">
                                    🔍 بحث في الوثائق
                                </Form.Label>
                                <InputGroup>
                                    <Form.Control
                                        type="text"
                                        placeholder="ابحث في العنوان، الوصف، الرقم..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        disabled={loading}
                                        className="search-input"
                                    />
                                    <Button 
                                        variant="outline-secondary" 
                                        disabled={loading}
                                        className="search-btn"
                                    >
                                        بحث
                                    </Button>
                                </InputGroup>
                            </Form.Group>
                        </Col>

                        {/* FILTRE CATÉGORIE *//*}
                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2">
                                    📑 التصنيف
                                </Form.Label>
                                <Form.Select
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value)}
                                    disabled={loading}
                                    className="filter-select"
                                >
                                    <option value="">جميع التصنيفات</option>
                                    {documentCategories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        {/* FILTRE ORGANISME *//*}
                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2">
                                    🏛️ الهيئة
                                </Form.Label>
                                <Form.Select
                                    value={filterOrganisme}
                                    onChange={(e) => setFilterOrganisme(e.target.value)}
                                    disabled={loading}
                                    className="filter-select"
                                >
                                    <option value="">جميع الهيئات</option>
                                    {organismes.map(org => (
                                        <option key={org} value={org}>{org}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        {/* STATISTIQUES ET ACTIONS *//*}
                        <Col lg={2}>
                            <div className="d-flex flex-column gap-2">
                                <Badge bg="light" text="dark" className="p-3 stats-badge text-center">
                                    <div className="fw-bold fs-5">{filteredLibraries.length}</div>
                                    <div className="small">وثيقة</div>
                                </Badge>
                                
                                {(search || filterCategory || filterOrganisme) && (
                                    <Button 
                                        variant="outline-secondary" 
                                        size="sm" 
                                        onClick={resetFilters}
                                        className="reset-filters-btn"
                                    >
                                        🗑️ إعادة الضبط
                                    </Button>
                                )}
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* MESSAGES D'ERREUR *//*}
            {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')} className="mb-4">
                    <div className="d-flex align-items-center">
                        <span className="alert-icon me-2">⚠️</span>
                        <div>
                            <strong>خطأ:</strong> {error}
                        </div>
                    </div>
                </Alert>
            )}

            {/* CONTENU PRINCIPAL - 1 CARTE PAR LIGNE *//*}
            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" size="lg" />
                    <p className="mt-3 text-muted fs-5">جاري تحميل الوثائق...</p>
                </div>
            ) : filteredLibraries.length > 0 ? (
                <div className="library-grid">
                    {filteredLibraries.map(library => (
                        <LibraryCard
                            key={library._id}
                            library={library}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            isAdmin={isAdmin}
                            currentUserId={currentUser?._id}
                        />
                    ))}
                </div>
            ) : (
                /* ÉTAT VIDE */
               /* <Card className="text-center py-5 empty-state">
                    <Card.Body className="p-5">
                        <div className="empty-icon" style={{fontSize: '5rem'}}>📚</div>
                        <h3 className="text-muted mt-4">
                            {search || filterCategory || filterOrganisme 
                                ? 'لم نعثر على وثائق تطابق بحثك' 
                                : 'لا توجد وثائق بعد'
                            }
                        </h3>
                        <p className="text-muted mb-4 fs-5">
                            {search || filterCategory || filterOrganisme 
                                ? 'جرب تغيير كلمات البحث أو إعادة ضبط الفلاتر'
                                : 'كن أول من يشارك وثيقة في المكتبة الرقمية ويساهم في بناء المعرفة'
                            }
                        </p>
                        
                        {/* ACTIONS DANS L'ÉTAT VIDE *//*}
                        <div className="d-flex justify-content-center gap-3 mt-4">
                            {(search || filterCategory || filterOrganisme) && (
                                <Button 
                                    variant="outline-primary" 
                                    onClick={resetFilters}
                                    size="lg"
                                >
                                    🔄 عرض كل الوثائق
                                </Button>
                            )}
                            
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    size="lg"
                                >
                                    📄 ابدأ برفع أول وثيقة
                                </Button>
                            )}
                        </div>
                    </Card.Body>
                </Card>
            )}

            {/* MODAL FORMULAIRE *//*}
            <LibraryForm
                show={showForm}
                onHide={handleCloseForm}
                documentToEdit={editingDoc}
                onSuccess={handleSuccess}
            />
        </Container>
    );
};

export default Library;*/

/**************OK Valide dernier version*************************** */

// pages/library/Library.jsx - VERSION AVEC ANIMATIONS AMÉLIORÉES
/*import React, { useState, useEffect } from 'react';
import { 
    Container, Row, Col, Button, Form, InputGroup, 
    Alert, Spinner, Card, Badge 
} from 'react-bootstrap';
import { useSelector } from 'react-redux';
import LibraryCard from '../../components/library/LibraryCard';
import LibraryForm from '../../components/library/LibraryForm';
import './Library.css';

const Library = () => {
    const auth = useSelector(state => state.authReducer);
    
    const [showForm, setShowForm] = useState(false);
    const [editingDoc, setEditingDoc] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [libraries, setLibraries] = useState([]);
    const [error, setError] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterOrganisme, setFilterOrganisme] = useState('');

    // ✅ VÉRIFICATION AUTH CORRECTE
    const currentUser = auth?.user;
    const canUpload = auth?.isAuth && currentUser;
    const isAdmin = currentUser?.role === 'admin';

    // ✅ CATÉGORIES ET ORGANISMES POUR LES FILTRES
    const documentCategories = [
        'دستور',
        'معاهدات دولية مصادق عليها', 
        'قانون أساسي',
        'قانون عادي',
        'مراسيم',
        'أوامر',
        'قرارات',
        'مناشير',
        'أحكام قضائية',
        'مراسلات إدارية',
        'مذكرات',
        'برقيات',
        'نشريات',
        'أدلة إجرائية',
        'مجلات قانونية',
        'أخرى'
    ];

    const organismes = [
        'رئاسة الحكومة',
        'وزارة الداخلية',
        'وزارة الدفاع الوطني',
        'وزارة الخارجية',
        'وزارة المالية',
        'وزارة التربية',
        'وزارة التعليم العالي والبحث العلمي',
        'وزارة الصحة',
        'وزارة الشؤون الاجتماعية',
        'وزارة العدل',
        'وزارة الفلاحة والموارد المائية والصيد البحري',
        'وزارة التجهيز والإسكان والتهيئة الترابية',
        'وزارة الصناعة والطاقة والمناجم',
        'وزارة التجارة وتنمية الصادرات',
        'وزارة السياحة',
        'وزارة النقل',
        'وزارة تكنولوجيات الاتصال',
        'وزارة الشؤون الثقافية',
        'وزارة الشباب والرياضة',
        'وزارة المرأة والأسرة والطفولة وكبار السن',
        'وزارة البيئة',
        'وزارة الشؤون الدينية',
        'أخرى'
    ];

    // ✅ CHARGEMENT DES DONNÉES
    const loadLibraries = async () => {
        try {
            setLoading(true);
            setError('');
            
            const token = localStorage.getItem('token');
            if (!token) {
                setError('يجب تسجيل الدخول أولاً');
                setLoading(false);
                return;
            }

            const response = await fetch('/api/library', {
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
                setLibraries(result.libraries || []);
                console.log('✅ المستندات المحملة:', result.libraries?.length);
            } else {
                setError(result.message || result.errors?.[0]?.msg || 'خطأ في تحميل المستندات');
            }
        } catch (err) {
            console.error('❌ خطأ الاتصال:', err);
            setError('خطأ في الاتصال بالخادم');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLibraries();
    }, []);

    // ✅ OUVERTURE MODAL AJOUT
    const handleAddNew = () => {
        if (!canUpload) {
            setError('يجب تسجيل الدخول لإضافة وثائق جديدة');
            return;
        }
        setEditingDoc(null);
        setShowForm(true);
    };

    // ✅ SUPPRESSION
    const handleDelete = async (libraryId) => {
        if (!window.confirm('هل أنت متأكد من حذف هذه الوثيقة؟')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/library/${libraryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (result.success) {
                await loadLibraries();
            } else {
                setError(result.message || 'فشل في الحذف');
            }
        } catch (err) {
            console.error('❌ خطأ الحذف:', err);
            setError('خطأ في الإتصال');
        }
    };

    // ✅ ÉDITION
    const handleEdit = (library) => {
        setEditingDoc(library);
        setShowForm(true);
    };

    // ✅ SUCCÈS FORMULAIRE
    const handleSuccess = () => {
        loadLibraries();
        setShowForm(false);
        setEditingDoc(null);
    };

    // ✅ FERMETURE MODAL
    const handleCloseForm = () => {
        setShowForm(false);
        setEditingDoc(null);
    };

    // ✅ RECHERCHE ET FILTRES
    const filteredLibraries = libraries.filter(library => {
        const matchesSearch = 
            library.document_title?.toLowerCase().includes(search.toLowerCase()) ||
            library.document_description?.toLowerCase().includes(search.toLowerCase()) ||
            library.document_category?.toLowerCase().includes(search.toLowerCase()) ||
            library.Number_Document?.toLowerCase().includes(search.toLowerCase()) ||
            library.organisme?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory = !filterCategory || library.document_category === filterCategory;
        const matchesOrganisme = !filterOrganisme || library.organisme === filterOrganisme;

        return matchesSearch && matchesCategory && matchesOrganisme;
    });

    // ✅ RÉINITIALISER LES FILTRES
    const resetFilters = () => {
        setSearch('');
        setFilterCategory('');
        setFilterOrganisme('');
    };

    return (
        <Container fluid className="library-page py-4">
            {/* EN-TÊTE BIBLIOTHÈQUE - ANIMATIONS AMÉLIORÉES *//*}
            <div className="library-header mb-5">
                <Row className="align-items-center justify-content-between">
                    {/* BOUTON AJOUT À GAUCHE *//*}
                    <Col xs={12} md={6} className="button-section">
                        <div className="d-flex justify-content-start">
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    className="upload-btn animated-button"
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
                                            <span className="btn-icon">📄</span>
                                            إضافة وثيقة جديدة
                                            <span className="button-glow"></span>
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </Col>
                    
                    {/* TITRE ET LOGO À DROITE *//*}
                    <Col xs={12} md={6} className="title-section">
                        <div className="d-flex align-items-center justify-content-end">
                            <div className="text-end">
                                <h1 className="library-title mb-2 animated-title">
                                    المكتبة الرقمية
                                    <span className="title-underline"></span>
                                </h1>
                                <p className="library-subtitle mb-0 animated-subtitle">
                                    مركز الوثائق والمستندات الرسمية - رحلة في عالم المعرفة
                                </p>
                            </div>
                            <div className="library-icon ms-3 animated-icon">
                                <div className="icon-wrapper">
                                    <div className="book-animation">📚</div>
                                    <div className="sparkle">✨</div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>

            {/* BARRE DE RECHERCHE ET FILTRES AVANCÉS *//*}
            <Card className="search-card mb-5 animated-card">
                <Card.Body className="p-4">
                    <Row className="g-3 align-items-end">
                        {/* RECHERCHE TEXTUELLE *//*}
                        <Col lg={4}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2 search-label">
                                    🔍 بحث في الوثائق
                                </Form.Label>
                                <InputGroup>
                                    <Form.Control
                                        type="text"
                                        placeholder="ابحث في العنوان، الوصف، الرقم..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        disabled={loading}
                                        className="search-input animated-input"
                                    />
                                    <Button 
                                        variant="outline-secondary" 
                                        disabled={loading}
                                        className="search-btn animated-search"
                                    >
                                        بحث
                                    </Button>
                                </InputGroup>
                            </Form.Group>
                        </Col>

                        {/* FILTRE CATÉGORIE *//*}
                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2">
                                    📑 التصنيف
                                </Form.Label>
                                <Form.Select
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value)}
                                    disabled={loading}
                                    className="filter-select animated-select"
                                >
                                    <option value="">جميع التصنيفات</option>
                                    {documentCategories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        {/* FILTRE ORGANISME *//*}
                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2">
                                    🏛️ الهيئة
                                </Form.Label>
                                <Form.Select
                                    value={filterOrganisme}
                                    onChange={(e) => setFilterOrganisme(e.target.value)}
                                    disabled={loading}
                                    className="filter-select animated-select"
                                >
                                    <option value="">جميع الهيئات</option>
                                    {organismes.map(org => (
                                        <option key={org} value={org}>{org}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        {/* STATISTIQUES ET ACTIONS *//*}
                        <Col lg={2}>
                            <div className="d-flex flex-column gap-2">
                                <Badge bg="light" text="dark" className="p-3 stats-badge text-center animated-badge">
                                    <div className="fw-bold fs-5 counter-animation">{filteredLibraries.length}</div>
                                    <div className="small">وثيقة</div>
                                </Badge>
                                
                                {(search || filterCategory || filterOrganisme) && (
                                    <Button 
                                        variant="outline-secondary" 
                                        size="sm" 
                                        onClick={resetFilters}
                                        className="reset-filters-btn animated-reset"
                                    >
                                        🗑️ إعادة الضبط
                                    </Button>
                                )}
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* MESSAGES D'ERREUR *//*}
            {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')} className="mb-4 animated-alert">
                    <div className="d-flex align-items-center">
                        <span className="alert-icon me-2">⚠️</span>
                        <div>
                            <strong>خطأ:</strong> {error}
                        </div>
                    </div>
                </Alert>
            )}

            {/* CONTENU PRINCIPAL - 1 CARTE PAR LIGNE *//*}
            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" size="lg" className="animated-spinner" />
                    <p className="mt-3 text-muted fs-5 loading-text">جاري تحميل الوثائق...</p>
                </div>
            ) : filteredLibraries.length > 0 ? (
                <div className="library-grid">
                    {filteredLibraries.map((library, index) => (
                        <div key={library._id} className="card-wrapper">
                            <LibraryCard
                                library={library}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                isAdmin={isAdmin}
                                currentUserId={currentUser?._id}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                /* ÉTAT VIDE */
              /*  <Card className="text-center py-5 empty-state animated-empty">
                    <Card.Body className="p-5">
                        <div className="empty-icon" style={{fontSize: '5rem'}}>
                            <div className="floating-book">📚</div>
                        </div>
                        <h3 className="text-muted mt-4 animated-text">
                            {search || filterCategory || filterOrganisme 
                                ? 'لم نعثر على وثائق تطابق بحثك' 
                                : 'لا توجد وثائق بعد'
                            }
                        </h3>
                        <p className="text-muted mb-4 fs-5 animated-text">
                            {search || filterCategory || filterOrganisme 
                                ? 'جرب تغيير كلمات البحث أو إعادة ضبط الفلاتر'
                                : 'كن أول من يشارك وثيقة في المكتبة الرقمية ويساهم في بناء المعرفة'
                            }
                        </p>
                        
                        {/* ACTIONS DANS L'ÉTAT VIDE *//*}
                        <div className="d-flex justify-content-center gap-3 mt-4">
                            {(search || filterCategory || filterOrganisme) && (
                                <Button 
                                    variant="outline-primary" 
                                    onClick={resetFilters}
                                    size="lg"
                                    className="animated-action-btn"
                                >
                                    🔄 عرض كل الوثائق
                                </Button>
                            )}
                            
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    size="lg"
                                    className="animated-action-btn"
                                >
                                    📄 ابدأ برفع أول وثيقة
                                </Button>
                            )}
                        </div>
                    </Card.Body>
                </Card>
            )}

            {/* MODAL FORMULAIRE *//*}
            <LibraryForm
                show={showForm}
                onHide={handleCloseForm}
                documentToEdit={editingDoc}
                onSuccess={handleSuccess}
            />
        </Container>
    );
};

export default Library;  */

/********************************************* */

// pages/library/Library.jsx - VERSION COMPLÈTE AVEC STATISTIQUES
import React, { useState, useEffect } from 'react';
import { 
    Container, Row, Col, Button, Form, InputGroup, 
    Alert, Spinner, Card, Badge 
} from 'react-bootstrap';
import { useSelector } from 'react-redux';
import LibraryCard from '../../components/library/LibraryCard';
import LibraryForm from '../../components/library/LibraryForm';
import LibraryStats from '../../components/library/LibraryStats';
import './Library.css';

const Library = () => {
    const auth = useSelector(state => state.authReducer);
    
    const [showForm, setShowForm] = useState(false);
    const [editingDoc, setEditingDoc] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [libraries, setLibraries] = useState([]);
    const [error, setError] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterOrganisme, setFilterOrganisme] = useState('');

    // ✅ VÉRIFICATION AUTH CORRECTE
    const currentUser = auth?.user;
    const canUpload = auth?.isAuth && currentUser;
    const isAdmin = currentUser?.role === 'admin';

    // ✅ CATÉGORIES ET ORGANISMES POUR LES FILTRES
    const documentCategories = [
        'دستور',
        'معاهدات دولية مصادق عليها', 
        'قانون أساسي',
        'قانون عادي',
        'مراسيم',
        'أوامر',
        'قرارات',
        'مناشير',
        'أحكام قضائية',
        'مراسلات إدارية',
        'مذكرات',
        'برقيات',
        'نشريات',
        'أدلة إجرائية',
        'مجلات قانونية',
        'أخرى'
    ];

    const organismes = [
        'رئاسة الحكومة',
        'وزارة الداخلية',
        'وزارة الدفاع الوطني',
        'وزارة الخارجية',
        'وزارة المالية',
        'وزارة التربية',
        'وزارة التعليم العالي والبحث العلمي',
        'وزارة الصحة',
        'وزارة الشؤون الاجتماعية',
        'وزارة العدل',
        'وزارة الفلاحة والموارد المائية والصيد البحري',
        'وزارة التجهيز والإسكان والتهيئة الترابية',
        'وزارة الصناعة والطاقة والمناجم',
        'وزارة التجارة وتنمية الصادرات',
        'وزارة السياحة',
        'وزارة النقل',
        'وزارة تكنولوجيات الاتصال',
        'وزارة الشؤون الثقافية',
        'وزارة الشباب والرياضة',
        'وزارة المرأة والأسرة والطفولة وكبار السن',
        'وزارة البيئة',
        'وزارة الشؤون الدينية',
        'أخرى'
    ];

    // ✅ CHARGEMENT DES DONNÉES
    const loadLibraries = async () => {
        try {
            setLoading(true);
            setError('');
            
            const token = localStorage.getItem('token');
            if (!token) {
                setError('يجب تسجيل الدخول أولاً');
                setLoading(false);
                return;
            }

            const response = await fetch('/api/library', {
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
                setLibraries(result.libraries || []);
                console.log('✅ المستندات المحملة:', result.libraries?.length);
            } else {
                setError(result.message || result.errors?.[0]?.msg || 'خطأ في تحميل المستندات');
            }
        } catch (err) {
            console.error('❌ خطأ الاتصال:', err);
            setError('خطأ في الاتصال بالخادم');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLibraries();
    }, []);

    // ✅ OUVERTURE MODAL AJOUT
    const handleAddNew = () => {
        if (!canUpload) {
            setError('يجب تسجيل الدخول لإضافة وثائق جديدة');
            return;
        }
        setEditingDoc(null);
        setShowForm(true);
    };

    // ✅ SUPPRESSION
    const handleDelete = async (libraryId) => {
        if (!window.confirm('هل أنت متأكد من حذف هذه الوثيقة؟')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/library/${libraryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (result.success) {
                await loadLibraries();
            } else {
                setError(result.message || 'فشل في الحذف');
            }
        } catch (err) {
            console.error('❌ خطأ الحذف:', err);
            setError('خطأ في الإتصال');
        }
    };

    // ✅ ÉDITION
    const handleEdit = (library) => {
        setEditingDoc(library);
        setShowForm(true);
    };

    // ✅ SUCCÈS FORMULAIRE
    const handleSuccess = () => {
        loadLibraries();
        setShowForm(false);
        setEditingDoc(null);
    };

    // ✅ FERMETURE MODAL
    const handleCloseForm = () => {
        setShowForm(false);
        setEditingDoc(null);
    };

    // ✅ RECHERCHE ET FILTRES
    const filteredLibraries = libraries.filter(library => {
        const matchesSearch = 
            library.document_title?.toLowerCase().includes(search.toLowerCase()) ||
            library.document_description?.toLowerCase().includes(search.toLowerCase()) ||
            library.document_category?.toLowerCase().includes(search.toLowerCase()) ||
            library.Number_Document?.toLowerCase().includes(search.toLowerCase()) ||
            library.organisme?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory = !filterCategory || library.document_category === filterCategory;
        const matchesOrganisme = !filterOrganisme || library.organisme === filterOrganisme;

        return matchesSearch && matchesCategory && matchesOrganisme;
    });

    // ✅ RÉINITIALISER LES FILTRES
    const resetFilters = () => {
        setSearch('');
        setFilterCategory('');
        setFilterOrganisme('');
    };

    return (
        <Container fluid className="library-page py-4">
            {/* EN-TÊTE BIBLIOTHÈQUE */}
            <div className="library-header mb-4">
                <Row className="align-items-center justify-content-between">
                    {/* BOUTON AJOUT À GAUCHE */}
                    <Col xs={12} md={6} className="button-section">
                        <div className="d-flex justify-content-start">
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    className="upload-btn animated-button"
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
                                            <span className="btn-icon">📄</span>
                                            إضافة وثيقة جديدة
                                            <span className="button-glow"></span>
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </Col>
                    
                    {/* TITRE ET LOGO À DROITE */}
                    <Col xs={12} md={6} className="title-section">
                        <div className="d-flex align-items-center justify-content-end">
                            <div className="text-end">
                                <h1 className="library-title mb-2 animated-title">
                                    المكتبة الرقمية
                                    <span className="title-underline"></span>
                                </h1>
                                <p className="library-subtitle mb-0 animated-subtitle">
                                    مركز الوثائق والمستندات الرسمية - رحلة في عالم المعرفة
                                </p>
                            </div>
                            <div className="library-icon ms-3 animated-icon">
                                <div className="icon-wrapper">
                                    <div className="book-animation">📚</div>
                                    <div className="sparkle">✨</div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>

            {/* ✅ COMPOSANT STATISTIQUES - NOUVEAU */}
            <LibraryStats />

            {/* BARRE DE RECHERCHE ET FILTRES AVANCÉS */}
            <Card className="search-card mb-5 animated-card">
                <Card.Body className="p-4">
                    <Row className="g-3 align-items-end">
                        {/* RECHERCHE TEXTUELLE */}
                        <Col lg={4}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2 search-label">
                                    🔍 بحث في الوثائق
                                </Form.Label>
                                <InputGroup>
                                    <Form.Control
                                        type="text"
                                        placeholder="ابحث في العنوان، الوصف، الرقم..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        disabled={loading}
                                        className="search-input animated-input"
                                    />
                                    <Button 
                                        variant="outline-secondary" 
                                        disabled={loading}
                                        className="search-btn animated-search"
                                    >
                                        بحث
                                    </Button>
                                </InputGroup>
                            </Form.Group>
                        </Col>

                        {/* FILTRE CATÉGORIE */}
                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2">
                                    📑 التصنيف
                                </Form.Label>
                                <Form.Select
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value)}
                                    disabled={loading}
                                    className="filter-select animated-select"
                                >
                                    <option value="">جميع التصنيفات</option>
                                    {documentCategories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        {/* FILTRE ORGANISME */}
                        <Col lg={3}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark mb-2">
                                    🏛️ الهيئة
                                </Form.Label>
                                <Form.Select
                                    value={filterOrganisme}
                                    onChange={(e) => setFilterOrganisme(e.target.value)}
                                    disabled={loading}
                                    className="filter-select animated-select"
                                >
                                    <option value="">جميع الهيئات</option>
                                    {organismes.map(org => (
                                        <option key={org} value={org}>{org}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        {/* STATISTIQUES ET ACTIONS */}
                        <Col lg={2}>
                            <div className="d-flex flex-column gap-2">
                                <Badge bg="light" text="dark" className="p-3 stats-badge text-center animated-badge">
                                    <div className="fw-bold fs-5 counter-animation">{filteredLibraries.length}</div>
                                    <div className="small">وثيقة معروضة</div>
                                </Badge>
                                
                                {(search || filterCategory || filterOrganisme) && (
                                    <Button 
                                        variant="outline-secondary" 
                                        size="sm" 
                                        onClick={resetFilters}
                                        className="reset-filters-btn animated-reset"
                                    >
                                        🗑️ إعادة الضبط
                                    </Button>
                                )}
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* MESSAGES D'ERREUR */}
            {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')} className="mb-4 animated-alert">
                    <div className="d-flex align-items-center">
                        <span className="alert-icon me-2">⚠️</span>
                        <div>
                            <strong>خطأ:</strong> {error}
                        </div>
                    </div>
                </Alert>
            )}

            {/* CONTENU PRINCIPAL - 1 CARTE PAR LIGNE */}
            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" size="lg" className="animated-spinner" />
                    <p className="mt-3 text-muted fs-5 loading-text">جاري تحميل الوثائق...</p>
                </div>
            ) : filteredLibraries.length > 0 ? (
                <div className="library-grid">
                    {filteredLibraries.map((library, index) => (
                        <div key={library._id} className="card-wrapper">
                            <LibraryCard
                                library={library}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                isAdmin={isAdmin}
                                currentUserId={currentUser?._id}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                /* ÉTAT VIDE */
                <Card className="text-center py-5 empty-state animated-empty">
                    <Card.Body className="p-5">
                        <div className="empty-icon" style={{fontSize: '5rem'}}>
                            <div className="floating-book">📚</div>
                        </div>
                        <h3 className="text-muted mt-4 animated-text">
                            {search || filterCategory || filterOrganisme 
                                ? 'لم نعثر على وثائق تطابق بحثك' 
                                : 'لا توجد وثائق بعد'
                            }
                        </h3>
                        <p className="text-muted mb-4 fs-5 animated-text">
                            {search || filterCategory || filterOrganisme 
                                ? 'جرب تغيير كلمات البحث أو إعادة ضبط الفلاتر'
                                : 'كن أول من يشارك وثيقة في المكتبة الرقمية ويساهم في بناء المعرفة'
                            }
                        </p>
                        
                        {/* ACTIONS DANS L'ÉTAT VIDE */}
                        <div className="d-flex justify-content-center gap-3 mt-4">
                            {(search || filterCategory || filterOrganisme) && (
                                <Button 
                                    variant="outline-primary" 
                                    onClick={resetFilters}
                                    size="lg"
                                    className="animated-action-btn"
                                >
                                    🔄 عرض كل الوثائق
                                </Button>
                            )}
                            
                            {canUpload && (
                                <Button 
                                    variant="primary" 
                                    onClick={handleAddNew}
                                    size="lg"
                                    className="animated-action-btn"
                                >
                                    📄 ابدأ برفع أول وثيقة
                                </Button>
                            )}
                        </div>
                    </Card.Body>
                </Card>
            )}

            {/* MODAL FORMULAIRE */}
            <LibraryForm
                show={showForm}
                onHide={handleCloseForm}
                documentToEdit={editingDoc}
                onSuccess={handleSuccess}
            />
        </Container>
    );
};

export default Library;