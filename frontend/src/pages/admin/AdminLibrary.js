// src/pages/admin/AdminLibrary.js - VERSION COMPLÈTE
import React, { useState, useEffect, useCallback } from 'react';
import { 
    Container, Row, Col, Button, Card, Table, Badge, 
    Form, InputGroup, Spinner, Alert, Modal, Pagination,
    Dropdown, ProgressBar, Tabs, Tab
} from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { 
    getAllLibraries, 
    searchLibraries, 
    getAdminStats,
    updateLibrary,
    deleteLibrary,
    createLibrary
} from '../../JS/actions/LibraryAction';
import DocumentForm from '../../components/library/DocumentForm';
import './AdminLibrary.css';

const AdminLibrary = () => {
    const dispatch = useDispatch();
    
    // ✅ SELECTORS
    const libraryState = useSelector(state => state.libraryReducer || {});
    const auth = useSelector(state => state.authReducer || {});
    
    // ✅ ÉTATS ADMIN
    const [activeTab, setActiveTab] = useState('documents');
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingLibrary, setEditingLibrary] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);
    const [stats, setStats] = useState(null);
    const [userFilter, setUserFilter] = useState('');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });

    // ✅ PROTECTIONS
    const libraries = Array.isArray(libraryState?.libraries) ? libraryState.libraries : [];
    const isLoading = libraryState?.loadLibrary || false;
    const errors = Array.isArray(libraryState?.errors) ? libraryState.errors : [];
    const success = Array.isArray(libraryState?.success) ? libraryState.success : [];
    const totalLibraries = libraryState?.total || 0;

    // ✅ CHARGEMENT INITIAL
    useEffect(() => {
        loadAdminData();
    }, [dispatch]);

    const loadAdminData = useCallback(async () => {
        try {
            await dispatch(getAllLibraries(currentPage, itemsPerPage));
            const statsResult = await dispatch(getAdminStats());
            if (statsResult?.stats) {
                setStats(statsResult.stats);
            }
        } catch (error) {
            console.error('❌ Erreur chargement admin:', error);
        }
    }, [dispatch, currentPage, itemsPerPage]);

    // ✅ GESTION RECHERCHE ADMIN
    const handleSearch = useCallback((e) => {
        e.preventDefault();
        const searchParams = {
            page: 1,
            limit: itemsPerPage,
            ...(searchQuery && { search: searchQuery }),
            ...(selectedType && { document_type: selectedType }),
            ...(selectedStatus && { status: selectedStatus }),
            ...(userFilter && { userId: userFilter }),
            ...(dateRange.start && { startDate: dateRange.start }),
            ...(dateRange.end && { endDate: dateRange.end })
        };
        
        setCurrentPage(1);
        dispatch(searchLibraries(searchParams));
    }, [searchQuery, selectedType, selectedStatus, userFilter, dateRange, itemsPerPage, dispatch]);

    // ✅ GESTION CRUD
    const handleEdit = useCallback((library) => {
        setEditingLibrary(library);
        setShowFormModal(true);
    }, []);

    const handleDelete = useCallback(async (libraryId) => {
        if (window.confirm('هل أنت متأكد من حذف هذه الوثيقة؟ هذا الإجراء لا يمكن التراجع عنه.')) {
            try {
                await dispatch(deleteLibrary(libraryId));
                setTimeout(() => loadAdminData(), 500);
            } catch (error) {
                console.error('❌ Erreur suppression:', error);
            }
        }
    }, [dispatch, loadAdminData]);

    const handleStatusChange = useCallback(async (libraryId, newStatus) => {
        try {
            await dispatch(updateLibrary(libraryId, { status: newStatus }));
            setTimeout(() => loadAdminData(), 300);
        } catch (error) {
            console.error('❌ Erreur changement statut:', error);
        }
    }, [dispatch, loadAdminData]);

    const handleSuccess = useCallback(() => {
        setShowFormModal(false);
        setEditingLibrary(null);
        setTimeout(() => loadAdminData(), 1000);
    }, [loadAdminData]);

    // ✅ OPTIONS
    const documentTypeOptions = [
        'وثيقة رسمية', 'تقرير إداري', 'مذكرة داخلية', 'عرض تقديمي',
        'دليل تشغيلي', 'نموذج معياري', 'دراسة ميدانية', 'مرجع قانوني',
        'وثيقة تدريبية', 'نوع آخر'
    ];

    const statusOptions = [
        { value: 'منشور', label: 'منشور', variant: 'success' },
        { value: 'مسودة', label: 'مسودة', variant: 'secondary' },
        { value: 'مراجعة', label: 'مراجعة', variant: 'warning' },
        { value: 'مؤرشف', label: 'مؤرشف', variant: 'info' }
    ];

    // ✅ CALCULS STATISTIQUES
    const getStatusCount = (status) => {
        return libraries.filter(lib => lib.status === status).length;
    };

    const getTypeDistribution = () => {
        const distribution = {};
        libraries.forEach(lib => {
            distribution[lib.document_type] = (distribution[lib.document_type] || 0) + 1;
        });
        return distribution;
    };

    return (
        <div className="admin-library-page">
            <Container fluid>
                {/* Header Admin */}
                <div className="admin-header mb-4">
                    <Row className="align-items-center">
                        <Col>
                            <h1 className="admin-title mb-2">إدارة المكتبة الرقمية</h1>
                            <p className="admin-subtitle text-muted">
                                لوحة تحكم متكاملة لإدارة الوثائق والمستندات
                            </p>
                        </Col>
                        <Col xs="auto">
                            <Button 
                                variant="primary" 
                                onClick={() => setShowFormModal(true)}
                                size="lg"
                            >
                                <i className="fas fa-plus me-2"></i>
                                إضافة وثيقة جديدة
                            </Button>
                        </Col>
                    </Row>
                </div>

                {/* Statistiques Rapides */}
                {stats && (
                    <Row className="mb-4">
                        <Col xl={2} md={4} sm={6} className="mb-3">
                            <Card className="stat-card">
                                <Card.Body className="text-center">
                                    <div className="stat-number text-primary">
                                        {stats.generalStats?.totalLibraries || 0}
                                    </div>
                                    <div className="stat-label">إجمالي الوثائق</div>
                                    <Badge bg="primary">📚</Badge>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col xl={2} md={4} sm={6} className="mb-3">
                            <Card className="stat-card">
                                <Card.Body className="text-center">
                                    <div className="stat-number text-success">
                                        {getStatusCount('منشور')}
                                    </div>
                                    <div className="stat-label">منشورة</div>
                                    <Badge bg="success">✅</Badge>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col xl={2} md={4} sm={6} className="mb-3">
                            <Card className="stat-card">
                                <Card.Body className="text-center">
                                    <div className="stat-number text-warning">
                                        {getStatusCount('مراجعة')}
                                    </div>
                                    <div className="stat-label">قيد المراجعة</div>
                                    <Badge bg="warning">🔄</Badge>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col xl={2} md={4} sm={6} className="mb-3">
                            <Card className="stat-card">
                                <Card.Body className="text-center">
                                    <div className="stat-number text-info">
                                        {stats.generalStats?.totalDownloads || 0}
                                    </div>
                                    <div className="stat-label">التحميلات</div>
                                    <Badge bg="info">⬇️</Badge>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col xl={2} md={4} sm={6} className="mb-3">
                            <Card className="stat-card">
                                <Card.Body className="text-center">
                                    <div className="stat-number text-danger">
                                        {stats.generalStats?.totalViews || 0}
                                    </div>
                                    <div className="stat-label">المشاهدات</div>
                                    <Badge bg="danger">👁️</Badge>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col xl={2} md={4} sm={6} className="mb-3">
                            <Card className="stat-card">
                                <Card.Body className="text-center">
                                    <div className="stat-number text-secondary">
                                        {stats.generalStats?.totalUsers || 0}
                                    </div>
                                    <div className="stat-label">المستخدمين</div>
                                    <Badge bg="secondary">👥</Badge>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                )}

                {/* Tabs Principales */}
                <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
                    {/* Tab 1: Gestion des Documents */}
                    <Tab eventKey="documents" title="📄 إدارة الوثائق">
                        <Card>
                            <Card.Header>
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0">قائمة الوثائق</h5>
                                    <Badge bg="primary">{totalLibraries} وثيقة</Badge>
                                </div>
                            </Card.Header>
                            <Card.Body>
                                {/* Barre de recherche admin */}
                                <Row className="mb-3">
                                    <Col lg={4}>
                                        <InputGroup>
                                            <Form.Control
                                                placeholder="بحث في الوثائق..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                            <Button variant="primary" onClick={handleSearch}>
                                                بحث
                                            </Button>
                                        </InputGroup>
                                    </Col>
                                    <Col lg={2}>
                                        <Form.Select
                                            value={selectedType}
                                            onChange={(e) => setSelectedType(e.target.value)}
                                        >
                                            <option value="">كل الأنواع</option>
                                            {documentTypeOptions.map(type => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </Form.Select>
                                    </Col>
                                    <Col lg={2}>
                                        <Form.Select
                                            value={selectedStatus}
                                            onChange={(e) => setSelectedStatus(e.target.value)}
                                        >
                                            <option value="">كل الحالات</option>
                                            {statusOptions.map(status => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </Form.Select>
                                    </Col>
                                    <Col lg={2}>
                                        <Form.Control
                                            type="date"
                                            placeholder="من تاريخ"
                                            value={dateRange.start}
                                            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                                        />
                                    </Col>
                                    <Col lg={2}>
                                        <Button variant="outline-secondary" onClick={loadAdminData}>
                                            <i className="fas fa-sync-alt"></i>
                                        </Button>
                                    </Col>
                                </Row>

                                {/* Tableau des documents */}
                                {isLoading ? (
                                    <div className="text-center py-5">
                                        <Spinner animation="border" />
                                        <p className="mt-2">جاري تحميل البيانات...</p>
                                    </div>
                                ) : (
                                    <div className="table-responsive">
                                        <Table striped hover>
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>العنوان</th>
                                                    <th>النوع</th>
                                                    <th>الحالة</th>
                                                    <th>المستخدم</th>
                                                    <th>المشاهدات</th>
                                                    <th>التحميلات</th>
                                                    <th>التاريخ</th>
                                                    <th>الإجراءات</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {libraries.map((library, index) => (
                                                    <tr key={library._id}>
                                                        <td>{index + 1}</td>
                                                        <td>
                                                            <div className="d-flex align-items-center">
                                                                <i className="fas fa-file text-muted me-2"></i>
                                                                <span className="text-truncate" style={{maxWidth: '200px'}}>
                                                                    {library.document_title}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <Badge bg="light" text="dark">
                                                                {library.document_type}
                                                            </Badge>
                                                        </td>
                                                        <td>
                                                            <Dropdown>
                                                                <Dropdown.Toggle 
                                                                    variant={statusOptions.find(s => s.value === library.status)?.variant || 'secondary'}
                                                                    size="sm"
                                                                >
                                                                    {library.status}
                                                                </Dropdown.Toggle>
                                                                <Dropdown.Menu>
                                                                    {statusOptions.map(status => (
                                                                        <Dropdown.Item 
                                                                            key={status.value}
                                                                            onClick={() => handleStatusChange(library._id, status.value)}
                                                                        >
                                                                            {status.label}
                                                                        </Dropdown.Item>
                                                                    ))}
                                                                </Dropdown.Menu>
                                                            </Dropdown>
                                                        </td>
                                                        <td>
                                                            {library.user?.name || 'غير معروف'}
                                                        </td>
                                                        <td>
                                                            <Badge bg="info">
                                                                {library.engagement_metrics?.views_count || 0}
                                                            </Badge>
                                                        </td>
                                                        <td>
                                                            <Badge bg="success">
                                                                {library.engagement_metrics?.downloads_count || 0}
                                                            </Badge>
                                                        </td>
                                                        <td>
                                                            {new Date(library.createdAt).toLocaleDateString('ar-TN')}
                                                        </td>
                                                        <td>
                                                            <div className="d-flex gap-1">
                                                                <Button
                                                                    variant="outline-primary"
                                                                    size="sm"
                                                                    onClick={() => handleEdit(library)}
                                                                >
                                                                    <i className="fas fa-edit"></i>
                                                                </Button>
                                                                <Button
                                                                    variant="outline-danger"
                                                                    size="sm"
                                                                    onClick={() => handleDelete(library._id)}
                                                                >
                                                                    <i className="fas fa-trash"></i>
                                                                </Button>
                                                                <Button
                                                                    variant="outline-info"
                                                                    size="sm"
                                                                    onClick={() => window.open(`/library/${library._id}`, '_blank')}
                                                                >
                                                                    <i className="fas fa-eye"></i>
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    </div>
                                )}

                                {/* Pagination */}
                                {totalLibraries > itemsPerPage && (
                                    <div className="d-flex justify-content-center mt-3">
                                        <Pagination>
                                            <Pagination.Prev 
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage(prev => prev - 1)}
                                            />
                                            <Pagination.Item active>{currentPage}</Pagination.Item>
                                            <Pagination.Next 
                                                disabled={libraries.length < itemsPerPage}
                                                onClick={() => setCurrentPage(prev => prev + 1)}
                                            />
                                        </Pagination>
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    </Tab>

                    {/* Tab 2: Statistiques Détaillées */}
                    <Tab eventKey="stats" title="📊 الإحصائيات">
                        <Card>
                            <Card.Header>
                                <h5 className="mb-0">تقارير وإحصائيات مفصلة</h5>
                            </Card.Header>
                            <Card.Body>
                                {stats ? (
                                    <Row>
                                        {/* Distribution par type */}
                                        <Col lg={6} className="mb-4">
                                            <h6>التوزيع حسب النوع</h6>
                                            {Object.entries(getTypeDistribution()).map(([type, count]) => (
                                                <div key={type} className="mb-2">
                                                    <div className="d-flex justify-content-between mb-1">
                                                        <span>{type}</span>
                                                        <span>{count}</span>
                                                    </div>
                                                    <ProgressBar 
                                                        now={(count / totalLibraries) * 100} 
                                                        variant="primary"
                                                        label={`${Math.round((count / totalLibraries) * 100)}%`}
                                                    />
                                                </div>
                                            ))}
                                        </Col>

                                        {/* Statistiques d'engagement */}
                                        <Col lg={6} className="mb-4">
                                            <h6>مقاييس التفاعل</h6>
                                            <Table striped bordered>
                                                <tbody>
                                                    <tr>
                                                        <td>إجمالي المشاهدات</td>
                                                        <td>
                                                            <Badge bg="info">
                                                                {stats.generalStats?.totalViews || 0}
                                                            </Badge>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>إجمالي التحميلات</td>
                                                        <td>
                                                            <Badge bg="success">
                                                                {stats.generalStats?.totalDownloads || 0}
                                                            </Badge>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>إجمالي الإعجابات</td>
                                                        <td>
                                                            <Badge bg="warning">
                                                                {stats.generalStats?.totalLikes || 0}
                                                            </Badge>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>إجمالي التعليقات</td>
                                                        <td>
                                                            <Badge bg="secondary">
                                                                {stats.generalStats?.totalComments || 0}
                                                            </Badge>
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </Table>
                                        </Col>

                                        {/* Top Documents */}
                                        {stats.topDocuments && stats.topDocuments.length > 0 && (
                                            <Col lg={12}>
                                                <h6>الوثائق الأكثر تفاعلاً</h6>
                                                <Table striped>
                                                    <thead>
                                                        <tr>
                                                            <th>الوثيقة</th>
                                                            <th>المشاهدات</th>
                                                            <th>التحميلات</th>
                                                            <th>الإعجابات</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {stats.topDocuments.slice(0, 5).map((doc, index) => (
                                                            <tr key={doc._id}>
                                                                <td>
                                                                    <div className="d-flex align-items-center">
                                                                        <span className="me-2">{index + 1}.</span>
                                                                        <span className="text-truncate" style={{maxWidth: '250px'}}>
                                                                            {doc.document_title}
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                                <td>{doc.engagement_metrics?.views_count || 0}</td>
                                                                <td>{doc.engagement_metrics?.downloads_count || 0}</td>
                                                                <td>{doc.engagement_metrics?.likes_count || 0}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </Table>
                                            </Col>
                                        )}
                                    </Row>
                                ) : (
                                    <div className="text-center py-4">
                                        <Spinner animation="border" />
                                        <p className="mt-2">جاري تحميل الإحصائيات...</p>
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    </Tab>
                </Tabs>

                {/* Messages d'état */}
                {errors.length > 0 && (
                    <Alert variant="danger">
                        {errors.map((error, index) => (
                            <div key={index}>❌ {error.msg || error}</div>
                        ))}
                    </Alert>
                )}

                {success.length > 0 && (
                    <Alert variant="success">
                        {success.map((msg, index) => (
                            <div key={index}>✅ {msg.msg || msg}</div>
                        ))}
                    </Alert>
                )}
            </Container>

            {/* Modal de formulaire */}
            <DocumentForm 
                show={showFormModal}
                onHide={() => {
                    setShowFormModal(false);
                    setEditingLibrary(null);
                }}
                documentToEdit={editingLibrary}
                onSuccess={handleSuccess}
            />
        </div>
    );
};

export default AdminLibrary;