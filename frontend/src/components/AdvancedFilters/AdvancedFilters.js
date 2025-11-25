
// components/AdvancedFilters/AdvancedFilters.js - VERSION COMPLÈTEMENT CORRIGÉE
/********************ok version 2 ok ok */
/*import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Row, Col, Modal, Badge, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { getFilteredActivities, searchActivities } from '../../JS/actions/ActivityAction';
import './AdvancedFilters.css';

const AdvancedFilters = ({ onFiltersApplied, onCancel }) => {
    const dispatch = useDispatch();
    const activity = useSelector(state => state.activityReducer);
    const [showModal, setShowModal] = useState(false);
    const [localLoading, setLocalLoading] = useState(false);
    
    const [filters, setFilters] = useState({
        search: '',
        startDate: '',
        endDate: '',
        startTime: '',
        endTime: '',
        general_activity: '',
        activity_type: '',
        viewMode: 'all'
    });

    // ✅ TOUTES LES NOUVELLES CATÉGORIES PRINCIPALES
    const generalActivityOptions = [
        { value: 'العمل الإداري', label: 'العمل الإداري', icon: '📋' },
        { value: 'العمل الميداني', label: 'العمل الميداني', icon: '🌐' },
        { value: 'الإجتماعات', label: 'الإجتماعات', icon: '🤝' },
        { value: 'التفقدات', label: 'التفقدات', icon: '🔍' },
        { value: 'التكوين', label: 'التكوين', icon: '🎓' },
        { value: 'الإجازات', label: 'الإجازات', icon: '🎓' },

        { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
    ];

    // ✅ TOUTES LES SOUS-CATÉGORIES DÉTAILLÉES
    const activityTypeOptions = {
        'العمل الإداري': [
            { value: 'عمل اداري', label: 'عمل اداري', icon: '📄' }
        ],
        'العمل الميداني': [
            { value: 'الإشراف على حملات التصدي للبناء الفوضوي', label: 'الإشراف على حملات التصدي للبناء الفوضوي', icon: '🏗️' },
            { value: 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة', label: 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة', icon: '💰' },
            { value: 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية', label: 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية', icon: '🛂' },
            { value: 'الإشراف على الحملات الأمنية', label: 'الإشراف على الحملات الأمنية', icon: '🛡️' },
            { value: 'الإشراف على حملات التمشيط', label: 'الإشراف على حملات التمشيط', icon: '🔎' },
            { value: 'الإشراف على مقابلة رياضية', label: 'الإشراف على مقابلة رياضية', icon: '⚽' },
            { value: 'الإشراف على مهمة أمنية', label: 'الإشراف على مهمة أمنية', icon: '🎯' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'الإجتماعات': [
            { value: 'اجتماع قيادي', label: 'اجتماع قيادي', icon: '👨‍💼' },
            { value: 'اجتماع عرضي', label: 'اجتماع عرضي', icon: '💼' },
            { value: 'اجتماع المجلس الجهوي للأمن', label: 'اجتماع المجلس الجهوي للأمن', icon: '🏛️' },
            { value: 'اجتماع دوري', label: 'اجتماع دوري', icon: '📅' },
            { value: 'اجتماع عن بعد', label: 'اجتماع عن بعد', icon: '💻' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'التفقدات': [
            { value: 'تفقد معمق', label: 'تفقد معمق', icon: '🔍' },
            { value: 'تفقد فجئي', label: 'تفقد فجئي', icon: '⚡' },
            { value: 'تفقد النسيج الأمني', label: 'تفقد النسيج الأمني', icon: '🕸️' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'التكوين': [
            { value: 'تكوين تنشيطي (مكون)', label: 'تكوين تنشيطي (مكون)', icon: '👨‍🏫' },
            { value: 'تكوين تنشيطي (متكون)', label: 'تكوين تنشيطي (متكون)', icon: '👨‍🎓' },
            { value: 'تكوين تنشيطي (مبرمج)', label: 'تكوين تنشيطي (مبرمج)', icon: '📋' },
            { value: 'المشاركة في أيام تكوينية', label: 'المشاركة في أيام تكوينية', icon: '🎪' },
            { value: 'برمجة أيام تكوينية', label: 'برمجة أيام تكوينية', icon: '📝' },
            { value: 'تكوين مشترك مع هياكل أخرى', label: 'تكوين مشترك مع هياكل أخرى', icon: '🤝' },
            { value: 'تكوين خارجي (التعاون الدولي)', label: 'تكوين خارجي (التعاون الدولي)', icon: '🌍' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],

        'الإجازات': [
            { value: 'إجازة سنوية', label: 'إجازة سنوية', icon: '👨‍🏫' },
            { value: 'إجازة طارئة', label: 'إجازة طارئة', icon: '👨‍🎓' },
            { value: 'راحة مرض', label: 'راحة مرض', icon: '📋' }
            
        ],

        'نشاط آخر': [
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ]
    };

    // ✅ CORRECTION : Reset localLoading quand le modal se ferme
    useEffect(() => {
        if (!showModal) {
            setLocalLoading(false);
        }
    }, [showModal]);

    // ✅ CORRECTION : Surveiller le loading global
    useEffect(() => {
        if (localLoading && !activity.loadActivity) {
            console.log('✅ Chargement terminé, reset local loading');
            setLocalLoading(false);
        }
    }, [activity.loadActivity, localLoading]);

    const handleFilterChange = (field, value) => {
        console.log(`🔄 Filter change: ${field} = ${value}`);
        
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));

        // Si on change l'activité générale, réinitialiser le type d'activité
        if (field === 'general_activity') {
            console.log('🔄 General activity changed, resetting activity_type');
            setFilters(prev => ({
                ...prev,
                activity_type: ''
            }));
        }
    };


// ✅ CORRECTION CIBLÉE : Fonction APPLY FILTERS optimisée pour general_activity et activity_type
const handleApplyFilters = async () => {
    console.log('🟢 APPLYING FILTERS STARTED');
    
    if (localLoading) {
        console.log('⏳ Opération déjà en cours, annulation...');
        return;
    }

    setLocalLoading(true);

    try {
        console.log('🟢 FILTRES À APPLIQUER:', filters);
        
        // ✅ STRUCTURE SPÉCIFIQUE pour les filtres d'activité
        const searchParams = {
            // Filtres existants (ne pas modifier)
            search: filters.search || '',
            startDate: filters.startDate || '',
            endDate: filters.endDate || '',
            startTime: filters.startTime || '',
            endTime: filters.endTime || '',
            viewMode: filters.viewMode || 'all',
            
            // ✅ CORRECTION CRITIQUE : Utiliser les noms exacts du modèle
            general_activity: filters.general_activity || '',
            activity_type: filters.activity_type || '',
            
            page: 1,
            limit: 20
        };

        // ✅ NETTOYAGE AGGRESSIF - supprimer tous les paramètres vides
        const cleanedParams = {};
        Object.keys(searchParams).forEach(key => {
            const value = searchParams[key];
            if (value !== '' && value !== null && value !== undefined) {
                cleanedParams[key] = value;
            }
        });

        console.log('🔍 PARAMÈTRES NETTOYÉS POUR BACKEND:', cleanedParams);
        console.log('🎯 Filtres activité spécifiques:', {
            general_activity: cleanedParams.general_activity,
            activity_type: cleanedParams.activity_type
        });

        // ✅ APPEL DIRECT avec les bons paramètres
        await dispatch(searchActivities(cleanedParams));
        
        if (onFiltersApplied) {
            onFiltersApplied(filters);
        }
        
        setTimeout(() => {
            setShowModal(false);
            setLocalLoading(false);
        }, 800);

    } catch (error) {
        console.error('❌ ERREUR APPLICATION FILTRES:', error);
        setLocalLoading(false);
    }
};

    // ✅ CORRECTION : FONCTION RESET COMPLÈTE
    const handleResetFilters = async () => {
        console.log('🟢 RESETTING ALL FILTERS STARTED');
        
        if (localLoading) {
            console.log('⏳ Opération déjà en cours, annulation...');
            return;
        }

        setLocalLoading(true);

        try {
            const resetFilters = {
                search: '',
                startDate: '',
                endDate: '',
                startTime: '',
                endTime: '',
                general_activity: '',
                activity_type: '',
                viewMode: 'all'
            };
            
            setFilters(resetFilters);
            
            console.log('🔄 RESETTING TO DEFAULT VIEW');
            
            // ✅ CORRECTION : Utiliser searchActivities avec paramètres vides
            await dispatch(searchActivities({ viewMode: 'all' }));
            
            if (onFiltersApplied) {
                onFiltersApplied({});
            }
            
            setTimeout(() => {
                setShowModal(false);
                setLocalLoading(false);
            }, 800);

        } catch (error) {
            console.error('❌ ERROR IN RESET FILTERS:', error);
            setLocalLoading(false);
        }
    };

    const handleCloseModal = () => {
        if (!localLoading) {
            setShowModal(false);
            if (onCancel) {
                onCancel();
            }
        }
    };

    const handleOpenModal = () => {
        setShowModal(true);
    };

    // ✅ MISE À JOUR POUR INCLURE LES HEURES
    const isFiltersActive = Object.values(filters).some(value => 
        value !== '' && value !== 'all'
    );

    const getActiveFiltersCount = () => {
        let count = 0;
        if (filters.viewMode !== 'all') count++;
        if (filters.search) count++;
        if (filters.general_activity) count++;
        if (filters.activity_type) count++;
        if (filters.startDate) count++;
        if (filters.endDate) count++;
        if (filters.startTime) count++;
        if (filters.endTime) count++;
        return count;
    };

    const getViewModeLabel = (mode) => {
        const labels = {
            'all': 'جميع الأنشطة',
            'my': 'أنشطتي فقط',
            'identified': 'تم تحديدي فيها',
            'public': 'أنشطة عامة فقط',
            'private': 'الأنشطة الخاصة'

        };
        return labels[mode] || mode;
    };

    // ✅ MISE À JOUR POUR AFFICHER LES HEURES
    const getFiltersCombinationText = () => {
        const activeFilters = [];
        
        if (filters.viewMode !== 'all') {
            activeFilters.push(`العرض: ${getViewModeLabel(filters.viewMode)}`);
        }
        if (filters.search) {
            activeFilters.push(`البحث: "${filters.search}"`);
        }
        if (filters.general_activity) {
            const activityLabel = generalActivityOptions.find(t => t.value === filters.general_activity)?.label;
            activeFilters.push(`النشاط: ${activityLabel}`);
        }
        if (filters.activity_type) {
            const typeOptions = activityTypeOptions[filters.general_activity] || [];
            const typeLabel = typeOptions.find(t => t.value === filters.activity_type)?.label || filters.activity_type;
            activeFilters.push(`النوع: ${typeLabel}`);
        }
        
        // ✅ AFFICHAGE DATE ET HEURE COMBINÉ
        if (filters.startDate && filters.endDate) {
            let timeText = '';
            if (filters.startTime && filters.endTime) {
                timeText = ` (${filters.startTime} - ${filters.endTime})`;
            } else if (filters.startTime) {
                timeText = ` (من ${filters.startTime})`;
            } else if (filters.endTime) {
                timeText = ` (إلى ${filters.endTime})`;
            }
            activeFilters.push(`الفترة: ${filters.startDate} إلى ${filters.endDate}${timeText}`);
        } else if (filters.startDate) {
            let timeText = filters.startTime ? ` الساعة ${filters.startTime}` : '';
            activeFilters.push(`من: ${filters.startDate}${timeText}`);
        } else if (filters.endDate) {
            let timeText = filters.endTime ? ` الساعة ${filters.endTime}` : '';
            activeFilters.push(`إلى: ${filters.endDate}${timeText}`);
        }
        
        // ✅ AFFICHAGE HEURES SEULES SI PAS DE DATE
        if (!filters.startDate && !filters.endDate) {
            if (filters.startTime && filters.endTime) {
                activeFilters.push(`الوقت: ${filters.startTime} - ${filters.endTime}`);
            } else if (filters.startTime) {
                activeFilters.push(`من الساعة: ${filters.startTime}`);
            } else if (filters.endTime) {
                activeFilters.push(`إلى الساعة: ${filters.endTime}`);
            }
        }

        return activeFilters.join(' • ');
    };

    const getCurrentActivityTypeOptions = () => {
        if (!filters.general_activity) {
            return [];
        }
        return activityTypeOptions[filters.general_activity] || [];
    };

    const isLoading = localLoading;

    return (
        <>
            {/* Carte principale *//*}
            <Card className="advanced-filters-card">
                <Card.Header className="filters-card-header">
                    <div className="header-content">
                        <div className="header-icon">🔍</div>
                        <div className="header-text">
                            <h6 className="title">البحث والتصفية المتقدم</h6>
                            <p className="subtitle">استخدم فلتر واحد أو اكثر معاً</p>
                        </div>
                    </div>
                    <Button 
                        variant="primary"
                        size="sm"
                        onClick={handleOpenModal}
                        disabled={isLoading}
                        className="open-filters-modal-btn"
                    >
                        <span className="btn-icon">⚙️</span>
                        فتح خيارات البحث
                        {isFiltersActive && (
                            <Badge bg="danger" className="filters-count-badge">
                                {getActiveFiltersCount()}
                            </Badge>
                        )}
                    </Button>
                </Card.Header>
                
                {isFiltersActive && (
                    <Card.Footer className="active-filters-footer">
                        <div className="filters-status">
                            <Badge bg="warning" className="active-filters-badge">
                                ⚡ فلاتر نشطة ({getActiveFiltersCount()})
                            </Badge>
                            <div className="filters-summary">
                                <span className="filter-combination">
                                    {getFiltersCombinationText()}
                                </span>
                            </div>
                        </div>
                    </Card.Footer>
                )}
            </Card>

            {/* Modal *//*}
            <Modal 
                show={showModal} 
                onHide={handleCloseModal}
                size="lg"
                centered
                className="advanced-filters-modal"
                backdrop={isLoading ? 'static' : true}
                keyboard={!isLoading}
                dir="rtl"
            >
                <Modal.Header closeButton={!isLoading} className="modal-header-custom">
                    <Modal.Title className="modal-title-custom">
                        <div className="title-content">
                            <span className="title-icon">🔍</span>
                            <div>
                                <h5>البحث والتصفية المتقدم</h5>
                                <p className="modal-subtitle">استخدم فلتر واحد أو اكثر معاً للعثور على الأنشطة</p>
                            </div>
                        </div>
                        {isLoading && (
                            <div className="loading-overlay-modal">
                                <Spinner animation="border" variant="primary" size="sm" />
                                <span className="ms-2">جاري المعالجة...</span>
                            </div>
                        )}
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className="modal-body-custom">
                    <div className="filters-container">
                        {/* Section Mode de vue *//*}
                        <div className="filter-section view-mode-section">
                            <div className="section-header">
                                <span className="section-icon">👁️</span>
                                <h6>عرض الأنشطة</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر طريقة عرض الأنشطة</Form.Label>
                                <Form.Select
                                    value={filters.viewMode}
                                    onChange={(e) => handleFilterChange('viewMode', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                >
                                    <option value="all">👁️ جميع الأنشطة</option>
                                    <option value="my">👤 أنشطتي فقط</option>
                                    <option value="identified">🎯 تم تحديدي فيها</option>
                                    <option value="public">🌍 أنشطة عامة فقط</option>
                                    <option value="private">🌍 الأنشطة الخاصة</option>

                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    يمكن استخدام هذا الفلتر وحده أو مع فلاتر أخرى
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* Section Recherche rapide *//*}
                        <div className="filter-section search-section">
                            <div className="section-header">
                                <span className="section-icon">🔎</span>
                                <h6>البحث السريع</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">ابحث في النشاطات</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="ابحث في: عنوان النشاط، اسم المستخدم، التخصص..."
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                    className="search-input-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                />
                                <Form.Text className="input-help-text">
                                    ✅ ابحث في: <strong>عنوان النشاط</strong>، <strong>اسم المستخدم</strong>، <strong>التخصص/المنصب</strong>
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION CORRIGÉE : ACTIVITÉ GÉNÉRALE *//*}
                        <div className="filter-section general-activity-section">
                            <div className="section-header">
                                <span className="section-icon">📋</span>
                                <h6>النشاط العام</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر النشاط العام</Form.Label>
                                <Form.Select
                                    value={filters.general_activity}
                                    onChange={(e) => handleFilterChange('general_activity', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                >
                                    <option value="">📋 جميع الأنشطة العامة</option>
                                    {generalActivityOptions.map(activity => (
                                        <option key={activity.value} value={activity.value}>
                                            {activity.icon} {activity.label}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    اختر فئة النشاط الرئيسية للتصفية
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION CORRIGÉE : TYPE D'ACTIVITÉ SPÉCIFIQUE *//*}
                        <div className="filter-section specific-activity-section">
                            <div className="section-header">
                                <span className="section-icon">🎯</span>
                                <h6>نوع النشاط المحدد</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر نوع النشاط المحدد</Form.Label>
                                <Form.Select
                                    value={filters.activity_type}
                                    onChange={(e) => handleFilterChange('activity_type', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading || !filters.general_activity}
                                >
                                    <option value="">🎯 جميع أنواع الأنشطة</option>
                                    {getCurrentActivityTypeOptions().map(type => (
                                        <option key={type.value} value={type.value}>
                                            {type.icon} {type.label}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    {!filters.general_activity 
                                        ? '⚠️ يرجى اختيار النشاط العام أولاً'
                                        : `💡 ${getCurrentActivityTypeOptions().length} نوع متاح للـ ${generalActivityOptions.find(a => a.value === filters.general_activity)?.label}`
                                    }
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION : PÉRIODE AVEC HEURES *//*}
                        <div className="filter-section date-time-section">
                            <div className="section-header">
                                <span className="section-icon">⏰</span>
                                <h6>الفترة الزمنية والوقت</h6>
                            </div>
                            
                            {/* Dates *//*}
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">📅</span> تاريخ البداية
                                        </Form.Label>
                                        <Form.Control
                                            type="date"
                                            value={filters.startDate}
                                            onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                            className="date-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">📅</span> تاريخ النهاية
                                        </Form.Label>
                                        <Form.Control
                                            type="date"
                                            value={filters.endDate}
                                            onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                            className="date-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            {/* Heures *//*}
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">🕐</span> وقت البداية
                                        </Form.Label>
                                        <Form.Control
                                            type="time"
                                            value={filters.startTime}
                                            onChange={(e) => handleFilterChange('startTime', e.target.value)}
                                            className="time-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                        <Form.Text className="input-help-text">
                                            اختر وقت بداية النشاط
                                        </Form.Text>
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">🕔</span> وقت النهاية
                                        </Form.Label>
                                        <Form.Control
                                            type="time"
                                            value={filters.endTime}
                                            onChange={(e) => handleFilterChange('endTime', e.target.value)}
                                            className="time-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                        <Form.Text className="input-help-text">
                                            اختر وقت نهاية النشاط
                                        </Form.Text>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <div className="time-help-text">
                                <Form.Text className="input-help-text">
                                    💡 <strong>ملاحظة:</strong> يمكنك استخدام:
                                    <br/>• <strong>التواريخ فقط</strong> - للبحث حسب اليوم
                                    <br/>• <strong>الأوقات فقط</strong> - للبحث حسب الوقت بغض النظر عن التاريخ
                                    <br/>• <strong>الجميع معاً</strong> - للبحث الدقيق حسب التاريخ والوقت
                                </Form.Text>
                            </div>
                        </div>

                        {/* Aperçu des filtres actifs *//*}
                        {isFiltersActive && (
                            <div className="active-filters-preview">
                                <div className="section-header">
                                    <span className="section-icon">⚡</span>
                                    <h6>الفلاتر المطبقة</h6>
                                </div>
                                <div className="filters-combination">
                                    <div className="combination-text">
                                        <strong>التصفية النهائية:</strong> {getFiltersCombinationText()}
                                    </div>
                                    <div className="filters-chips">
                                        {filters.viewMode !== 'all' && (
                                            <Badge bg="primary" className="filter-chip view-chip">
                                                👁️ {getViewModeLabel(filters.viewMode)}
                                            </Badge>
                                        )}
                                        {filters.search && (
                                            <Badge bg="success" className="filter-chip search-chip">
                                                🔍 {filters.search}
                                            </Badge>
                                        )}
                                        {filters.general_activity && (
                                            <Badge bg="info" className="filter-chip general-chip">
                                                📋 {generalActivityOptions.find(t => t.value === filters.general_activity)?.label}
                                            </Badge>
                                        )}
                                        {filters.activity_type && (
                                            <Badge bg="warning" className="filter-chip type-chip">
                                                🎯 {getCurrentActivityTypeOptions().find(t => t.value === filters.activity_type)?.label}
                                            </Badge>
                                        )}
                                        {(filters.startDate || filters.endDate) && (
                                            <Badge bg="secondary" className="filter-chip date-chip">
                                                📅 
                                                {filters.startDate && ` من: ${filters.startDate}`}
                                                {filters.endDate && ` إلى: ${filters.endDate}`}
                                            </Badge>
                                        )}
                                        {(filters.startTime || filters.endTime) && (
                                            <Badge bg="dark" className="filter-chip time-chip">
                                                ⏰
                                                {filters.startTime && ` ${filters.startTime}`}
                                                {filters.endTime && ` - ${filters.endTime}`}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </Modal.Body>

                <Modal.Footer className="modal-footer-custom">
                    <div className="footer-actions">
                        <div className="primary-actions">
                            <Button 
                                variant="primary" 
                                onClick={handleApplyFilters}
                                disabled={isLoading}
                                className="action-btn apply-btn"
                                style={{ minWidth: '160px' }}
                            >
                                {isLoading ? (
                                    <>
                                        <Spinner
                                            as="span"
                                            animation="border"
                                            size="sm"
                                            role="status"
                                            aria-hidden="true"
                                            className="me-2"
                                        />
                                        جاري التطبيق...
                                    </>
                                ) : (
                                    <>
                                        <span className="btn-icon">✅</span>
                                        تطبيق الفلاتر
                                        {isFiltersActive && (
                                            <Badge bg="light" text="dark" className="ms-2">
                                                {getActiveFiltersCount()}
                                            </Badge>
                                        )}
                                    </>
                                )}
                            </Button>
                            <Button 
                                variant="outline-secondary" 
                                onClick={handleCloseModal}
                                disabled={isLoading}
                                className="action-btn cancel-btn"
                            >
                                <span className="btn-icon">✖️</span>
                                إلغاء
                            </Button>
                        </div>
                        <Button 
                            variant="outline-danger" 
                            onClick={handleResetFilters}
                            disabled={isLoading}
                            className="action-btn reset-btn"
                        >
                            <span className="btn-icon">🔄</span>
                            إعادة التعيين
                        </Button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AdvancedFilters;
*/


/******************FINIS Derniere version********************************* */

/*
// components/AdvancedFilters/AdvancedFilters.js - VERSION COMPLÈTEMENT CORRIGÉE
import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Row, Col, Modal, Badge, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { getFilteredActivities, searchActivities } from '../../JS/actions/ActivityAction';
import './AdvancedFilters.css';

const AdvancedFilters = ({ onFiltersApplied, onCancel }) => {
    const dispatch = useDispatch();
    const activity = useSelector(state => state.activityReducer);
    const [showModal, setShowModal] = useState(false);
    const [localLoading, setLocalLoading] = useState(false);
    
    const [filters, setFilters] = useState({
        search: '',
        startDate: '',
        endDate: '',
        startTime: '',
        endTime: '',
        general_activity: '',
        activity_type: '',
        viewMode: 'all'
    });

    // ✅ TOUTES LES NOUVELLES CATÉGORIES PRINCIPALES
    const generalActivityOptions = [
        { value: 'العمل الإداري', label: 'العمل الإداري', icon: '📋' },
        { value: 'العمل الميداني', label: 'العمل الميداني', icon: '🌐' },
        { value: 'الإجتماعات', label: 'الإجتماعات', icon: '🤝' },
        { value: 'التفقدات', label: 'التفقدات', icon: '🔍' },
        { value: 'التكوين', label: 'التكوين', icon: '🎓' },
        { value: 'الإجازات', label: 'الإجازات', icon: '🎓' },
        { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
    ];

    // ✅ TOUTES LES SOUS-CATÉGORIES DÉTAILLÉES
    const activityTypeOptions = {
        'العمل الإداري': [
            { value: 'عمل اداري', label: 'عمل اداري', icon: '📄' }
        ],
        'العمل الميداني': [
            { value: 'الإشراف على حملات التصدي للبناء الفوضوي', label: 'الإشراف على حملات التصدي للبناء الفوضوي', icon: '🏗️' },
            { value: 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة', label: 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة', icon: '💰' },
            { value: 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية', label: 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية', icon: '🛂' },
            { value: 'الإشراف على الحملات الأمنية', label: 'الإشراف على الحملات الأمنية', icon: '🛡️' },
            { value: 'الإشراف على حملات التمشيط', label: 'الإشراف على حملات التمشيط', icon: '🔎' },
            { value: 'الإشراف على مقابلة رياضية', label: 'الإشراف على مقابلة رياضية', icon: '⚽' },
            { value: 'الإشراف على مهمة أمنية', label: 'الإشراف على مهمة أمنية', icon: '🎯' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'الإجتماعات': [
            { value: 'اجتماع قيادي', label: 'اجتماع قيادي', icon: '👨‍💼' },
            { value: 'اجتماع عرضي', label: 'اجتماع عرضي', icon: '💼' },
            { value: 'اجتماع المجلس الجهوي للأمن', label: 'اجتماع المجلس الجهوي للأمن', icon: '🏛️' },
            { value: 'اجتماع دوري', label: 'اجتماع دوري', icon: '📅' },
            { value: 'اجتماع عن بعد', label: 'اجتماع عن بعد', icon: '💻' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'التفقدات': [
            { value: 'تفقد معمق', label: 'تفقد معمق', icon: '🔍' },
            { value: 'تفقد فجئي', label: 'تفقد فجئي', icon: '⚡' },
            { value: 'تفقد النسيج الأمني', label: 'تفقد النسيج الأمني', icon: '🕸️' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'التكوين': [
            { value: 'تكوين تنشيطي (مكون)', label: 'تكوين تنشيطي (مكون)', icon: '👨‍🏫' },
            { value: 'تكوين تنشيطي (متكون)', label: 'تكوين تنشيطي (متكون)', icon: '👨‍🎓' },
            { value: 'تكوين تنشيطي (مبرمج)', label: 'تكوين تنشيطي (مبرمج)', icon: '📋' },
            { value: 'المشاركة في أيام تكوينية', label: 'المشاركة في أيام تكوينية', icon: '🎪' },
            { value: 'برمجة أيام تكوينية', label: 'برمجة أيام تكوينية', icon: '📝' },
            { value: 'تكوين مشترك مع هياكل أخرى', label: 'تكوين مشترك مع هياكل أخرى', icon: '🤝' },
            { value: 'تكوين خارجي (التعاون الدولي)', label: 'تكوين خارجي (التعاون الدولي)', icon: '🌍' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'الإجازات': [
            { value: 'إجازة سنوية', label: 'إجازة سنوية', icon: '👨‍🏫' },
            { value: 'إجازة طارئة', label: 'إجازة طارئة', icon: '👨‍🎓' },
            { value: 'راحة مرض', label: 'راحة مرض', icon: '📋' }
        ],
        'نشاط آخر': [
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ]
    };

    // ✅ CORRECTION : Reset localLoading quand le modal se ferme
    useEffect(() => {
        if (!showModal) {
            setLocalLoading(false);
        }
    }, [showModal]);

    // ✅ CORRECTION : Surveiller le loading global
    useEffect(() => {
        if (localLoading && !activity.loadActivity) {
            console.log('✅ Chargement terminé, reset local loading');
            setLocalLoading(false);
        }
    }, [activity.loadActivity, localLoading]);

    const handleFilterChange = (field, value) => {
        console.log(`🔄 Filter change: ${field} = ${value}`);
        
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));

        // Si on change l'activité générale, réinitialiser le type d'activité
        if (field === 'general_activity') {
            console.log('🔄 General activity changed, resetting activity_type');
            setFilters(prev => ({
                ...prev,
                activity_type: ''
            }));
        }
    };

    // ✅ CORRECTION CIBLÉE : Fonction APPLY FILTERS optimisée
    const handleApplyFilters = async () => {
        console.log('🟢 APPLYING FILTERS STARTED');
        
        if (localLoading) {
            console.log('⏳ Opération déjà en cours, annulation...');
            return;
        }

        setLocalLoading(true);

        try {
            console.log('🟢 FILTRES À APPLIQUER:', filters);
            
            // ✅ STRUCTURE SPÉCIFIQUE pour les filtres d'activité
            const searchParams = {
                // Filtres existants
                search: filters.search || '',
                startDate: filters.startDate || '',
                endDate: filters.endDate || '',
                startTime: filters.startTime || '',
                endTime: filters.endTime || '',
                viewMode: filters.viewMode || 'all',
                
                // ✅ CORRECTION CRITIQUE : Utiliser les noms exacts du modèle
                general_activity: filters.general_activity || '',
                activity_type: filters.activity_type || '',
                
                page: 1,
                limit: 20
            };

            // ✅ NETTOYAGE AGGRESSIF - supprimer tous les paramètres vides
            const cleanedParams = {};
            Object.keys(searchParams).forEach(key => {
                const value = searchParams[key];
                if (value !== '' && value !== null && value !== undefined) {
                    cleanedParams[key] = value;
                }
            });

            console.log('🔍 PARAMÈTRES NETTOYÉS POUR BACKEND:', cleanedParams);
            console.log('🎯 Filtres activité spécifiques:', {
                general_activity: cleanedParams.general_activity,
                activity_type: cleanedParams.activity_type,
                viewMode: cleanedParams.viewMode
            });

            // ✅ APPEL DIRECT avec les bons paramètres
            await dispatch(searchActivities(cleanedParams));
            
            if (onFiltersApplied) {
                onFiltersApplied(filters);
            }
            
            setTimeout(() => {
                setShowModal(false);
                setLocalLoading(false);
            }, 800);

        } catch (error) {
            console.error('❌ ERREUR APPLICATION FILTRES:', error);
            setLocalLoading(false);
        }
    };

    // ✅ CORRECTION : FONCTION RESET COMPLÈTE
    const handleResetFilters = async () => {
        console.log('🟢 RESETTING ALL FILTERS STARTED');
        
        if (localLoading) {
            console.log('⏳ Opération déjà en cours, annulation...');
            return;
        }

        setLocalLoading(true);

        try {
            const resetFilters = {
                search: '',
                startDate: '',
                endDate: '',
                startTime: '',
                endTime: '',
                general_activity: '',
                activity_type: '',
                viewMode: 'all'
            };
            
            setFilters(resetFilters);
            
            console.log('🔄 RESETTING TO DEFAULT VIEW');
            
            // ✅ CORRECTION : Utiliser searchActivities avec paramètres vides
            await dispatch(searchActivities({ viewMode: 'all' }));
            
            if (onFiltersApplied) {
                onFiltersApplied({});
            }
            
            setTimeout(() => {
                setShowModal(false);
                setLocalLoading(false);
            }, 800);

        } catch (error) {
            console.error('❌ ERROR IN RESET FILTERS:', error);
            setLocalLoading(false);
        }
    };

    const handleCloseModal = () => {
        if (!localLoading) {
            setShowModal(false);
            if (onCancel) {
                onCancel();
            }
        }
    };

    const handleOpenModal = () => {
        setShowModal(true);
    };

    // ✅ MISE À JOUR POUR INCLURE LES HEURES
    const isFiltersActive = Object.values(filters).some(value => 
        value !== '' && value !== 'all'
    );

    const getActiveFiltersCount = () => {
        let count = 0;
        if (filters.viewMode !== 'all') count++;
        if (filters.search) count++;
        if (filters.general_activity) count++;
        if (filters.activity_type) count++;
        if (filters.startDate) count++;
        if (filters.endDate) count++;
        if (filters.startTime) count++;
        if (filters.endTime) count++;
        return count;
    };

    // ✅ CORRECTION : AJOUT DU LABEL POUR 'private'
    const getViewModeLabel = (mode) => {
        const labels = {
            'all': 'جميع الأنشطة',
            'my': 'أنشطتي فقط',
            'identified': 'تم تحديدي فيها',
            'public': 'أنشطة عامة فقط',
            'private': 'الأنشطة الخاصة'
        };
        return labels[mode] || mode;
    };

    // ✅ MISE À JOUR POUR AFFICHER LES HEURES
    const getFiltersCombinationText = () => {
        const activeFilters = [];
        
        if (filters.viewMode !== 'all') {
            activeFilters.push(`العرض: ${getViewModeLabel(filters.viewMode)}`);
        }
        if (filters.search) {
            activeFilters.push(`البحث: "${filters.search}"`);
        }
        if (filters.general_activity) {
            const activityLabel = generalActivityOptions.find(t => t.value === filters.general_activity)?.label;
            activeFilters.push(`النشاط: ${activityLabel}`);
        }
        if (filters.activity_type) {
            const typeOptions = activityTypeOptions[filters.general_activity] || [];
            const typeLabel = typeOptions.find(t => t.value === filters.activity_type)?.label || filters.activity_type;
            activeFilters.push(`النوع: ${typeLabel}`);
        }
        
        // ✅ AFFICHAGE DATE ET HEURE COMBINÉ
        if (filters.startDate && filters.endDate) {
            let timeText = '';
            if (filters.startTime && filters.endTime) {
                timeText = ` (${filters.startTime} - ${filters.endTime})`;
            } else if (filters.startTime) {
                timeText = ` (من ${filters.startTime})`;
            } else if (filters.endTime) {
                timeText = ` (إلى ${filters.endTime})`;
            }
            activeFilters.push(`الفترة: ${filters.startDate} إلى ${filters.endDate}${timeText}`);
        } else if (filters.startDate) {
            let timeText = filters.startTime ? ` الساعة ${filters.startTime}` : '';
            activeFilters.push(`من: ${filters.startDate}${timeText}`);
        } else if (filters.endDate) {
            let timeText = filters.endTime ? ` الساعة ${filters.endTime}` : '';
            activeFilters.push(`إلى: ${filters.endDate}${timeText}`);
        }
        
        // ✅ AFFICHAGE HEURES SEULES SI PAS DE DATE
        if (!filters.startDate && !filters.endDate) {
            if (filters.startTime && filters.endTime) {
                activeFilters.push(`الوقت: ${filters.startTime} - ${filters.endTime}`);
            } else if (filters.startTime) {
                activeFilters.push(`من الساعة: ${filters.startTime}`);
            } else if (filters.endTime) {
                activeFilters.push(`إلى الساعة: ${filters.endTime}`);
            }
        }

        return activeFilters.join(' • ');
    };

    const getCurrentActivityTypeOptions = () => {
        if (!filters.general_activity) {
            return [];
        }
        return activityTypeOptions[filters.general_activity] || [];
    };

    const isLoading = localLoading;

    return (
        <>
            {/* Carte principale *//*}
            <Card className="advanced-filters-card">
                <Card.Header className="filters-card-header">
                    <div className="header-content">
                        <div className="header-icon">🔍</div>
                        <div className="header-text">
                            <h6 className="title">البحث والتصفية المتقدم</h6>
                            <p className="subtitle">استخدم فلتر واحد أو اكثر معاً</p>
                        </div>
                    </div>
                    <Button 
                        variant="primary"
                        size="sm"
                        onClick={handleOpenModal}
                        disabled={isLoading}
                        className="open-filters-modal-btn"
                    >
                        <span className="btn-icon">⚙️</span>
                        فتح خيارات البحث
                        {isFiltersActive && (
                            <Badge bg="danger" className="filters-count-badge">
                                {getActiveFiltersCount()}
                            </Badge>
                        )}
                    </Button>
                </Card.Header>
                
                {isFiltersActive && (
                    <Card.Footer className="active-filters-footer">
                        <div className="filters-status">
                            <Badge bg="warning" className="active-filters-badge">
                                ⚡ فلاتر نشطة ({getActiveFiltersCount()})
                            </Badge>
                            <div className="filters-summary">
                                <span className="filter-combination">
                                    {getFiltersCombinationText()}
                                </span>
                            </div>
                        </div>
                    </Card.Footer>
                )}
            </Card>

            {/* Modal *//*}
            <Modal 
                show={showModal} 
                onHide={handleCloseModal}
                size="lg"
                centered
                className="advanced-filters-modal"
                backdrop={isLoading ? 'static' : true}
                keyboard={!isLoading}
                dir="rtl"
            >
                <Modal.Header closeButton={!isLoading} className="modal-header-custom">
                    <Modal.Title className="modal-title-custom">
                        <div className="title-content">
                            <span className="title-icon">🔍</span>
                            <div>
                                <h5>البحث والتصفية المتقدم</h5>
                                <p className="modal-subtitle">استخدم فلتر واحد أو اكثر معاً للعثور على الأنشطة</p>
                            </div>
                        </div>
                        {isLoading && (
                            <div className="loading-overlay-modal">
                                <Spinner animation="border" variant="primary" size="sm" />
                                <span className="ms-2">جاري المعالجة...</span>
                            </div>
                        )}
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className="modal-body-custom">
                    <div className="filters-container">
                        {/* Section Mode de vue *//*}
                        <div className="filter-section view-mode-section">
                            <div className="section-header">
                                <span className="section-icon">👁️</span>
                                <h6>عرض الأنشطة</h6>
                            </div>
                           {/* <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر طريقة عرض الأنشطة</Form.Label>
                                <Form.Select
                                    value={filters.viewMode}
                                    onChange={(e) => handleFilterChange('viewMode', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                >
                                    <option value="all">👁️ جميع الأنشطة</option>
                                    <option value="my">👤 أنشطتي فقط</option>
                                    <option value="identified">🎯 تم تحديدي فيها</option>
                                    <option value="public">🌍 أنشطة عامة فقط</option>
                                    <option value="private">🔒 الأنشطة الخاصة</option>
                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    يمكن استخدام هذا الفلتر وحده أو مع فلاتر أخرى
                                </Form.Text>
                            </Form.Group> *//*}
                        </div>

                        {/* Section Recherche rapide *//*}
                        <div className="filter-section search-section">
                            <div className="section-header">
                                <span className="section-icon">🔎</span>
                                <h6>البحث السريع</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">ابحث في النشاطات</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="ابحث في: عنوان النشاط، اسم المستخدم، التخصص..."
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                    className="search-input-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                />
                                <Form.Text className="input-help-text">
                                    ✅ ابحث في: <strong>عنوان النشاط</strong>، <strong>اسم المستخدم</strong>، <strong>التخصص/المنصب</strong>
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION CORRIGÉE : ACTIVITÉ GÉNÉRALE *//*}
                        <div className="filter-section general-activity-section">
                            <div className="section-header">
                                <span className="section-icon">📋</span>
                                <h6>النشاط العام</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر النشاط العام</Form.Label>
                                <Form.Select
                                    value={filters.general_activity}
                                    onChange={(e) => handleFilterChange('general_activity', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                >
                                    <option value="">📋 جميع الأنشطة العامة</option>
                                    {generalActivityOptions.map(activity => (
                                        <option key={activity.value} value={activity.value}>
                                            {activity.icon} {activity.label}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    اختر فئة النشاط الرئيسية للتصفية
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION CORRIGÉE : TYPE D'ACTIVITÉ SPÉCIFIQUE *//*}
                        <div className="filter-section specific-activity-section">
                            <div className="section-header">
                                <span className="section-icon">🎯</span>
                                <h6>نوع النشاط المحدد</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر نوع النشاط المحدد</Form.Label>
                                <Form.Select
                                    value={filters.activity_type}
                                    onChange={(e) => handleFilterChange('activity_type', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading || !filters.general_activity}
                                >
                                    <option value="">🎯 جميع أنواع الأنشطة</option>
                                    {getCurrentActivityTypeOptions().map(type => (
                                        <option key={type.value} value={type.value}>
                                            {type.icon} {type.label}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    {!filters.general_activity 
                                        ? '⚠️ يرجى اختيار النشاط العام أولاً'
                                        : `💡 ${getCurrentActivityTypeOptions().length} نوع متاح للـ ${generalActivityOptions.find(a => a.value === filters.general_activity)?.label}`
                                    }
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION : PÉRIODE AVEC HEURES *//*}
                        <div className="filter-section date-time-section">
                            <div className="section-header">
                                <span className="section-icon">⏰</span>
                                <h6>الفترة الزمنية والوقت</h6>
                            </div>
                            
                            {/* Dates *//*}
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">📅</span> تاريخ البداية
                                        </Form.Label>
                                        <Form.Control
                                            type="date"
                                            value={filters.startDate}
                                            onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                            className="date-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">📅</span> تاريخ النهاية
                                        </Form.Label>
                                        <Form.Control
                                            type="date"
                                            value={filters.endDate}
                                            onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                            className="date-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            {/* Heures *//*}
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">🕐</span> وقت البداية
                                        </Form.Label>
                                        <Form.Control
                                            type="time"
                                            value={filters.startTime}
                                            onChange={(e) => handleFilterChange('startTime', e.target.value)}
                                            className="time-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                        <Form.Text className="input-help-text">
                                            اختر وقت بداية النشاط
                                        </Form.Text>
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">🕔</span> وقت النهاية
                                        </Form.Label>
                                        <Form.Control
                                            type="time"
                                            value={filters.endTime}
                                            onChange={(e) => handleFilterChange('endTime', e.target.value)}
                                            className="time-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                        <Form.Text className="input-help-text">
                                            اختر وقت نهاية النشاط
                                        </Form.Text>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <div className="time-help-text">
                                <Form.Text className="input-help-text">
                                    💡 <strong>ملاحظة:</strong> يمكنك استخدام:
                                    <br/>• <strong>التواريخ فقط</strong> - للبحث حسب اليوم
                                    <br/>• <strong>الأوقات فقط</strong> - للبحث حسب الوقت بغض النظر عن التاريخ
                                    <br/>• <strong>الجميع معاً</strong> - للبحث الدقيق حسب التاريخ والوقت
                                </Form.Text>
                            </div>
                        </div>

                        {/* Aperçu des filtres actifs *//*}
                        {isFiltersActive && (
                            <div className="active-filters-preview">
                                <div className="section-header">
                                    <span className="section-icon">⚡</span>
                                    <h6>الفلاتر المطبقة</h6>
                                </div>
                                <div className="filters-combination">
                                    <div className="combination-text">
                                        <strong>التصفية النهائية:</strong> {getFiltersCombinationText()}
                                    </div>
                                    <div className="filters-chips">
                                        {filters.viewMode !== 'all' && (
                                            <Badge bg="primary" className="filter-chip view-chip">
                                                👁️ {getViewModeLabel(filters.viewMode)}
                                            </Badge>
                                        )}
                                        {filters.search && (
                                            <Badge bg="success" className="filter-chip search-chip">
                                                🔍 {filters.search}
                                            </Badge>
                                        )}
                                        {filters.general_activity && (
                                            <Badge bg="info" className="filter-chip general-chip">
                                                📋 {generalActivityOptions.find(t => t.value === filters.general_activity)?.label}
                                            </Badge>
                                        )}
                                        {filters.activity_type && (
                                            <Badge bg="warning" className="filter-chip type-chip">
                                                🎯 {getCurrentActivityTypeOptions().find(t => t.value === filters.activity_type)?.label}
                                            </Badge>
                                        )}
                                        {(filters.startDate || filters.endDate) && (
                                            <Badge bg="secondary" className="filter-chip date-chip">
                                                📅 
                                                {filters.startDate && ` من: ${filters.startDate}`}
                                                {filters.endDate && ` إلى: ${filters.endDate}`}
                                            </Badge>
                                        )}
                                        {(filters.startTime || filters.endTime) && (
                                            <Badge bg="dark" className="filter-chip time-chip">
                                                ⏰
                                                {filters.startTime && ` ${filters.startTime}`}
                                                {filters.endTime && ` - ${filters.endTime}`}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </Modal.Body>

                <Modal.Footer className="modal-footer-custom">
                    <div className="footer-actions">
                        <div className="primary-actions">
                            <Button 
                                variant="primary" 
                                onClick={handleApplyFilters}
                                disabled={isLoading}
                                className="action-btn apply-btn"
                                style={{ minWidth: '160px' }}
                            >
                                {isLoading ? (
                                    <>
                                        <Spinner
                                            as="span"
                                            animation="border"
                                            size="sm"
                                            role="status"
                                            aria-hidden="true"
                                            className="me-2"
                                        />
                                        جاري التطبيق...
                                    </>
                                ) : (
                                    <>
                                        <span className="btn-icon">✅</span>
                                        تطبيق الفلاتر
                                        {isFiltersActive && (
                                            <Badge bg="light" text="dark" className="ms-2">
                                                {getActiveFiltersCount()}
                                            </Badge>
                                        )}
                                    </>
                                )}
                            </Button>
                            <Button 
                                variant="outline-secondary" 
                                onClick={handleCloseModal}
                                disabled={isLoading}
                                className="action-btn cancel-btn"
                            >
                                <span className="btn-icon">✖️</span>
                                إلغاء
                            </Button>
                        </div>
                        <Button 
                            variant="outline-danger" 
                            onClick={handleResetFilters}
                            disabled={isLoading}
                            className="action-btn reset-btn"
                        >
                            <span className="btn-icon">🔄</span>
                            إعادة التعيين
                        </Button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AdvancedFilters; */



/************************************************* */

// components/AdvancedFilters/AdvancedFilters.js - VERSION SCROLL AMÉLIORÉE
import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, Row, Col, Modal, Badge, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { getFilteredActivities, searchActivities } from '../../JS/actions/ActivityAction';
import './AdvancedFilters.css';

const AdvancedFilters = ({ onFiltersApplied, onCancel }) => {
    const dispatch = useDispatch();
    const activity = useSelector(state => state.activityReducer);
    const [showModal, setShowModal] = useState(false);
    const [localLoading, setLocalLoading] = useState(false);
    const modalBodyRef = useRef(null);
    
    const [filters, setFilters] = useState({
        search: '',
        startDate: '',
        endDate: '',
        startTime: '',
        endTime: '',
        general_activity: '',
        activity_type: '',
        viewMode: 'all'
    });

    // ✅ TOUTES LES NOUVELLES CATÉGORIES PRINCIPALES
    const generalActivityOptions = [
        { value: 'العمل الإداري', label: 'العمل الإداري', icon: '📋' },
        { value: 'العمل الميداني', label: 'العمل الميداني', icon: '🌐' },
        { value: 'الإجتماعات', label: 'الإجتماعات', icon: '🤝' },
        { value: 'التفقدات', label: 'التفقدات', icon: '🔍' },
        { value: 'التكوين', label: 'التكوين', icon: '🎓' },
        { value: 'الإجازات', label: 'الإجازات', icon: '🎓' },
        { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
    ];

    // ✅ TOUTES LES SOUS-CATÉGORIES DÉTAILLÉES
    const activityTypeOptions = {
        'العمل الإداري': [
            { value: 'عمل اداري', label: 'عمل اداري', icon: '📄' }
        ],
        'العمل الميداني': [
            { value: 'الإشراف على حملات التصدي للبناء الفوضوي', label: 'الإشراف على حملات التصدي للبناء الفوضوي', icon: '🏗️' },
            { value: 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة', label: 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة', icon: '💰' },
            { value: 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية', label: 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية', icon: '🛂' },
            { value: 'الإشراف على الحملات الأمنية', label: 'الإشراف على الحملات الأمنية', icon: '🛡️' },
            { value: 'الإشراف على حملات التمشيط', label: 'الإشراف على حملات التمشيط', icon: '🔎' },
            { value: 'الإشراف على مقابلة رياضية', label: 'الإشراف على مقابلة رياضية', icon: '⚽' },
            { value: 'الإشراف على مهمة أمنية', label: 'الإشراف على مهمة أمنية', icon: '🎯' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'الإجتماعات': [
            { value: 'اجتماع قيادي', label: 'اجتماع قيادي', icon: '👨‍💼' },
            { value: 'اجتماع عرضي', label: 'اجتماع عرضي', icon: '💼' },
            { value: 'اجتماع المجلس الجهوي للأمن', label: 'اجتماع المجلس الجهوي للأمن', icon: '🏛️' },
            { value: 'اجتماع دوري', label: 'اجتماع دوري', icon: '📅' },
            { value: 'اجتماع عن بعد', label: 'اجتماع عن بعد', icon: '💻' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'التفقدات': [
            { value: 'تفقد معمق', label: 'تفقد معمق', icon: '🔍' },
            { value: 'تفقد فجئي', label: 'تفقد فجئي', icon: '⚡' },
            { value: 'تفقد النسيج الأمني', label: 'تفقد النسيج الأمني', icon: '🕸️' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'التكوين': [
            { value: 'تكوين تنشيطي (مكون)', label: 'تكوين تنشيطي (مكون)', icon: '👨‍🏫' },
            { value: 'تكوين تنشيطي (متكون)', label: 'تكوين تنشيطي (متكون)', icon: '👨‍🎓' },
            { value: 'تكوين تنشيطي (مبرمج)', label: 'تكوين تنشيطي (مبرمج)', icon: '📋' },
            { value: 'المشاركة في أيام تكوينية', label: 'المشاركة في أيام تكوينية', icon: '🎪' },
            { value: 'برمجة أيام تكوينية', label: 'برمجة أيام تكوينية', icon: '📝' },
            { value: 'تكوين مشترك مع هياكل أخرى', label: 'تكوين مشترك مع هياكل أخرى', icon: '🤝' },
            { value: 'تكوين خارجي (التعاون الدولي)', label: 'تكوين خارجي (التعاون الدولي)', icon: '🌍' },
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ],
        'الإجازات': [
            { value: 'إجازة سنوية', label: 'إجازة سنوية', icon: '👨‍🏫' },
            { value: 'إجازة طارئة', label: 'إجازة طارئة', icon: '👨‍🎓' },
            { value: 'راحة مرض', label: 'راحة مرض', icon: '📋' }
        ],
        'نشاط آخر': [
            { value: 'نشاط آخر', label: 'نشاط آخر', icon: '🔧' }
        ]
    };

    // ✅ CORRECTION : Reset localLoading quand le modal se ferme
    useEffect(() => {
        if (!showModal) {
            setLocalLoading(false);
        }
    }, [showModal]);

    // ✅ CORRECTION : Surveiller le loading global
    useEffect(() => {
        if (localLoading && !activity.loadActivity) {
            console.log('✅ Chargement terminé, reset local loading');
            setLocalLoading(false);
        }
    }, [activity.loadActivity, localLoading]);

    // ✅ NOUVEAU : Gestion du clavier pour le scroll
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!showModal) return;
            
            const modalBody = modalBodyRef.current;
            if (!modalBody) return;

            const scrollAmount = 50; // ✅ Quantité de scroll

            switch(e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    modalBody.scrollBy({ top: scrollAmount, behavior: 'smooth' });
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    modalBody.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
                    break;
                case 'PageDown':
                    e.preventDefault();
                    modalBody.scrollBy({ top: 200, behavior: 'smooth' });
                    break;
                case 'PageUp':
                    e.preventDefault();
                    modalBody.scrollBy({ top: -200, behavior: 'smooth' });
                    break;
                case 'Home':
                    e.preventDefault();
                    modalBody.scrollTo({ top: 0, behavior: 'smooth' });
                    break;
                case 'End':
                    e.preventDefault();
                    modalBody.scrollTo({ top: modalBody.scrollHeight, behavior: 'smooth' });
                    break;
            }
        };

        if (showModal) {
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [showModal]);

    const handleFilterChange = (field, value) => {
        console.log(`🔄 Filter change: ${field} = ${value}`);
        
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));

        // Si on change l'activité générale, réinitialiser le type d'activité
        if (field === 'general_activity') {
            console.log('🔄 General activity changed, resetting activity_type');
            setFilters(prev => ({
                ...prev,
                activity_type: ''
            }));
        }
    };

    // ✅ CORRECTION CIBLÉE : Fonction APPLY FILTERS optimisée
    const handleApplyFilters = async () => {
        console.log('🟢 APPLYING FILTERS STARTED');
        
        if (localLoading) {
            console.log('⏳ Opération déjà en cours, annulation...');
            return;
        }

        setLocalLoading(true);

        try {
            console.log('🟢 FILTRES À APPLIQUER:', filters);
            
            // ✅ STRUCTURE SPÉCIFIQUE pour les filtres d'activité
            const searchParams = {
                // Filtres existants
                search: filters.search || '',
                startDate: filters.startDate || '',
                endDate: filters.endDate || '',
                startTime: filters.startTime || '',
                endTime: filters.endTime || '',
                viewMode: filters.viewMode || 'all',
                
                // ✅ CORRECTION CRITIQUE : Utiliser les noms exacts du modèle
                general_activity: filters.general_activity || '',
                activity_type: filters.activity_type || '',
                
                page: 1,
                limit: 20
            };

            // ✅ NETTOYAGE AGGRESSIF - supprimer tous les paramètres vides
            const cleanedParams = {};
            Object.keys(searchParams).forEach(key => {
                const value = searchParams[key];
                if (value !== '' && value !== null && value !== undefined) {
                    cleanedParams[key] = value;
                }
            });

            console.log('🔍 PARAMÈTRES NETTOYÉS POUR BACKEND:', cleanedParams);
            console.log('🎯 Filtres activité spécifiques:', {
                general_activity: cleanedParams.general_activity,
                activity_type: cleanedParams.activity_type,
                viewMode: cleanedParams.viewMode
            });

            // ✅ APPEL DIRECT avec les bons paramètres
            await dispatch(searchActivities(cleanedParams));
            
            if (onFiltersApplied) {
                onFiltersApplied(filters);
            }
            
            setTimeout(() => {
                setShowModal(false);
                setLocalLoading(false);
            }, 800);

        } catch (error) {
            console.error('❌ ERREUR APPLICATION FILTRES:', error);
            setLocalLoading(false);
        }
    };

    // ✅ CORRECTION : FONCTION RESET COMPLÈTE
    const handleResetFilters = async () => {
        console.log('🟢 RESETTING ALL FILTERS STARTED');
        
        if (localLoading) {
            console.log('⏳ Opération déjà en cours, annulation...');
            return;
        }

        setLocalLoading(true);

        try {
            const resetFilters = {
                search: '',
                startDate: '',
                endDate: '',
                startTime: '',
                endTime: '',
                general_activity: '',
                activity_type: '',
                viewMode: 'all'
            };
            
            setFilters(resetFilters);
            
            console.log('🔄 RESETTING TO DEFAULT VIEW');
            
            // ✅ CORRECTION : Utiliser searchActivities avec paramètres vides
            await dispatch(searchActivities({ viewMode: 'all' }));
            
            if (onFiltersApplied) {
                onFiltersApplied({});
            }
            
            setTimeout(() => {
                setShowModal(false);
                setLocalLoading(false);
            }, 800);

        } catch (error) {
            console.error('❌ ERROR IN RESET FILTERS:', error);
            setLocalLoading(false);
        }
    };

    const handleCloseModal = () => {
        if (!localLoading) {
            setShowModal(false);
            if (onCancel) {
                onCancel();
            }
        }
    };

    const handleOpenModal = () => {
        setShowModal(true);
    };

    // ✅ MISE À JOUR POUR INCLURE LES HEURES
    const isFiltersActive = Object.values(filters).some(value => 
        value !== '' && value !== 'all'
    );

    const getActiveFiltersCount = () => {
        let count = 0;
        if (filters.viewMode !== 'all') count++;
        if (filters.search) count++;
        if (filters.general_activity) count++;
        if (filters.activity_type) count++;
        if (filters.startDate) count++;
        if (filters.endDate) count++;
        if (filters.startTime) count++;
        if (filters.endTime) count++;
        return count;
    };

    // ✅ CORRECTION : AJOUT DU LABEL POUR 'private'
    const getViewModeLabel = (mode) => {
        const labels = {
            'all': 'جميع الأنشطة',
            'my': 'أنشطتي فقط',
            'identified': 'تم تحديدي فيها',
            'public': 'أنشطة عامة فقط',
            'private': 'الأنشطة الخاصة'
        };
        return labels[mode] || mode;
    };

    // ✅ MISE À JOUR POUR AFFICHER LES HEURES
    const getFiltersCombinationText = () => {
        const activeFilters = [];
        
        if (filters.viewMode !== 'all') {
            activeFilters.push(`العرض: ${getViewModeLabel(filters.viewMode)}`);
        }
        if (filters.search) {
            activeFilters.push(`البحث: "${filters.search}"`);
        }
        if (filters.general_activity) {
            const activityLabel = generalActivityOptions.find(t => t.value === filters.general_activity)?.label;
            activeFilters.push(`النشاط: ${activityLabel}`);
        }
        if (filters.activity_type) {
            const typeOptions = activityTypeOptions[filters.general_activity] || [];
            const typeLabel = typeOptions.find(t => t.value === filters.activity_type)?.label || filters.activity_type;
            activeFilters.push(`النوع: ${typeLabel}`);
        }
        
        // ✅ AFFICHAGE DATE ET HEURE COMBINÉ
        if (filters.startDate && filters.endDate) {
            let timeText = '';
            if (filters.startTime && filters.endTime) {
                timeText = ` (${filters.startTime} - ${filters.endTime})`;
            } else if (filters.startTime) {
                timeText = ` (من ${filters.startTime})`;
            } else if (filters.endTime) {
                timeText = ` (إلى ${filters.endTime})`;
            }
            activeFilters.push(`الفترة: ${filters.startDate} إلى ${filters.endDate}${timeText}`);
        } else if (filters.startDate) {
            let timeText = filters.startTime ? ` الساعة ${filters.startTime}` : '';
            activeFilters.push(`من: ${filters.startDate}${timeText}`);
        } else if (filters.endDate) {
            let timeText = filters.endTime ? ` الساعة ${filters.endTime}` : '';
            activeFilters.push(`إلى: ${filters.endDate}${timeText}`);
        }
        
        // ✅ AFFICHAGE HEURES SEULES SI PAS DE DATE
        if (!filters.startDate && !filters.endDate) {
            if (filters.startTime && filters.endTime) {
                activeFilters.push(`الوقت: ${filters.startTime} - ${filters.endTime}`);
            } else if (filters.startTime) {
                activeFilters.push(`من الساعة: ${filters.startTime}`);
            } else if (filters.endTime) {
                activeFilters.push(`إلى الساعة: ${filters.endTime}`);
            }
        }

        return activeFilters.join(' • ');
    };

    const getCurrentActivityTypeOptions = () => {
        if (!filters.general_activity) {
            return [];
        }
        return activityTypeOptions[filters.general_activity] || [];
    };

    const isLoading = localLoading;

    return (
        <>
            {/* Carte principale */}
            <Card className="advanced-filters-card">
                <Card.Header className="filters-card-header">
                    <div className="header-content">
                        <div className="header-icon">🔍</div>
                        <div className="header-text">
                            <h6 className="title">البحث والتصفية المتقدم</h6>
                            <p className="subtitle">استخدم فلتر واحد أو اكثر معاً</p>
                        </div>
                    </div>
                    <Button 
                        variant="primary"
                        size="sm"
                        onClick={handleOpenModal}
                        disabled={isLoading}
                        className="open-filters-modal-btn"
                    >
                        <span className="btn-icon">⚙️</span>
                        فتح خيارات البحث
                        {isFiltersActive && (
                            <Badge bg="danger" className="filters-count-badge">
                                {getActiveFiltersCount()}
                            </Badge>
                        )}
                    </Button>
                </Card.Header>
                
                {isFiltersActive && (
                    <Card.Footer className="active-filters-footer">
                        <div className="filters-status">
                            <Badge bg="warning" className="active-filters-badge">
                                ⚡ فلاتر نشطة ({getActiveFiltersCount()})
                            </Badge>
                            <div className="filters-summary">
                                <span className="filter-combination">
                                    {getFiltersCombinationText()}
                                </span>
                            </div>
                        </div>
                    </Card.Footer>
                )}
            </Card>

            {/* Modal avec scroll amélioré */}
            <Modal 
                show={showModal} 
                onHide={handleCloseModal}
                size="lg"
                centered
                className="advanced-filters-modal"
                backdrop={isLoading ? 'static' : true}
                keyboard={!isLoading}
                dir="rtl"
            >
                <Modal.Header closeButton={!isLoading} className="modal-header-custom">
                    <Modal.Title className="modal-title-custom">
                        <div className="title-content">
                            <span className="title-icon">🔍</span>
                            <div>
                                <h5>البحث والتصفية المتقدم</h5>
                                <p className="modal-subtitle">استخدم فلتر واحد أو اكثر معاً للعثور على الأنشطة</p>
                            </div>
                        </div>
                        {isLoading && (
                            <div className="loading-overlay-modal">
                                <Spinner animation="border" variant="primary" size="sm" />
                                <span className="ms-2">جاري المعالجة...</span>
                            </div>
                        )}
                    </Modal.Title>
                </Modal.Header>

                {/* ✅ CORRECTION : Body avec ref pour le clavier */}
                <Modal.Body 
                    ref={modalBodyRef}
                    className="modal-body-custom scrollable"
                    tabIndex="0" // ✅ Permet le focus pour le scroll clavier
                >
                    <div className="filters-container">
                        {/* Section Recherche rapide */}
                        <div className="filter-section search-section">
                            <div className="section-header">
                                <span className="section-icon">🔎</span>
                                <h6>البحث السريع</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">ابحث في النشاطات</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="ابحث في: عنوان النشاط، اسم المستخدم، التخصص..."
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                    className="search-input-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                    autoFocus // ✅ Focus automatique
                                />
                                <Form.Text className="input-help-text">
                                    ✅ ابحث في: <strong>عنوان النشاط</strong>، <strong>اسم المستخدم</strong>، <strong>التخصص/المنصب</strong>
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION CORRIGÉE : ACTIVITÉ GÉNÉRALE */}
                        <div className="filter-section general-activity-section">
                            <div className="section-header">
                                <span className="section-icon">📋</span>
                                <h6>النشاط العام</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر النشاط العام</Form.Label>
                                <Form.Select
                                    value={filters.general_activity}
                                    onChange={(e) => handleFilterChange('general_activity', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading}
                                >
                                    <option value="">📋 جميع الأنشطة العامة</option>
                                    {generalActivityOptions.map(activity => (
                                        <option key={activity.value} value={activity.value}>
                                            {activity.icon} {activity.label}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    اختر فئة النشاط الرئيسية للتصفية
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION CORRIGÉE : TYPE D'ACTIVITÉ SPÉCIFIQUE */}
                        <div className="filter-section specific-activity-section">
                            <div className="section-header">
                                <span className="section-icon">🎯</span>
                                <h6>نوع النشاط المحدد</h6>
                            </div>
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">اختر نوع النشاط المحدد</Form.Label>
                                <Form.Select
                                    value={filters.activity_type}
                                    onChange={(e) => handleFilterChange('activity_type', e.target.value)}
                                    className="select-custom"
                                    dir="rtl"
                                    disabled={isLoading || !filters.general_activity}
                                >
                                    <option value="">🎯 جميع أنواع الأنشطة</option>
                                    {getCurrentActivityTypeOptions().map(type => (
                                        <option key={type.value} value={type.value}>
                                            {type.icon} {type.label}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Text className="input-help-text">
                                    {!filters.general_activity 
                                        ? '⚠️ يرجى اختيار النشاط العام أولاً'
                                        : `💡 ${getCurrentActivityTypeOptions().length} نوع متاح للـ ${generalActivityOptions.find(a => a.value === filters.general_activity)?.label}`
                                    }
                                </Form.Text>
                            </Form.Group>
                        </div>

                        {/* ✅ SECTION : PÉRIODE AVEC HEURES */}
                        <div className="filter-section date-time-section">
                            <div className="section-header">
                                <span className="section-icon">⏰</span>
                                <h6>الفترة الزمنية والوقت</h6>
                            </div>
                            
                            {/* Dates */}
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">📅</span> تاريخ البداية
                                        </Form.Label>
                                        <Form.Control
                                            type="date"
                                            value={filters.startDate}
                                            onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                            className="date-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">📅</span> تاريخ النهاية
                                        </Form.Label>
                                        <Form.Control
                                            type="date"
                                            value={filters.endDate}
                                            onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                            className="date-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            {/* Heures */}
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">🕐</span> وقت البداية
                                        </Form.Label>
                                        <Form.Control
                                            type="time"
                                            value={filters.startTime}
                                            onChange={(e) => handleFilterChange('startTime', e.target.value)}
                                            className="time-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                        <Form.Text className="input-help-text">
                                            اختر وقت بداية النشاط
                                        </Form.Text>
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <span className="label-icon">🕔</span> وقت النهاية
                                        </Form.Label>
                                        <Form.Control
                                            type="time"
                                            value={filters.endTime}
                                            onChange={(e) => handleFilterChange('endTime', e.target.value)}
                                            className="time-input-custom"
                                            dir="rtl"
                                            disabled={isLoading}
                                        />
                                        <Form.Text className="input-help-text">
                                            اختر وقت نهاية النشاط
                                        </Form.Text>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <div className="time-help-text">
                                <Form.Text className="input-help-text">
                                    💡 <strong>ملاحظة:</strong> يمكنك استخدام:
                                    <br/>• <strong>التواريخ فقط</strong> - للبحث حسب اليوم
                                    <br/>• <strong>الأوقات فقط</strong> - للبحث حسب الوقت بغض النظر عن التاريخ
                                    <br/>• <strong>الجميع معاً</strong> - للبحث الدقيق حسب التاريخ والوقت
                                </Form.Text>
                            </div>
                        </div>

                        {/* Aperçu des filtres actifs */}
                        {isFiltersActive && (
                            <div className="active-filters-preview">
                                <div className="section-header">
                                    <span className="section-icon">⚡</span>
                                    <h6>الفلاتر المطبقة</h6>
                                </div>
                                <div className="filters-combination">
                                    <div className="combination-text">
                                        <strong>التصفية النهائية:</strong> {getFiltersCombinationText()}
                                    </div>
                                    <div className="filters-chips">
                                        {filters.viewMode !== 'all' && (
                                            <Badge bg="primary" className="filter-chip view-chip">
                                                👁️ {getViewModeLabel(filters.viewMode)}
                                            </Badge>
                                        )}
                                        {filters.search && (
                                            <Badge bg="success" className="filter-chip search-chip">
                                                🔍 {filters.search}
                                            </Badge>
                                        )}
                                        {filters.general_activity && (
                                            <Badge bg="info" className="filter-chip general-chip">
                                                📋 {generalActivityOptions.find(t => t.value === filters.general_activity)?.label}
                                            </Badge>
                                        )}
                                        {filters.activity_type && (
                                            <Badge bg="warning" className="filter-chip type-chip">
                                                🎯 {getCurrentActivityTypeOptions().find(t => t.value === filters.activity_type)?.label}
                                            </Badge>
                                        )}
                                        {(filters.startDate || filters.endDate) && (
                                            <Badge bg="secondary" className="filter-chip date-chip">
                                                📅 
                                                {filters.startDate && ` من: ${filters.startDate}`}
                                                {filters.endDate && ` إلى: ${filters.endDate}`}
                                            </Badge>
                                        )}
                                        {(filters.startTime || filters.endTime) && (
                                            <Badge bg="dark" className="filter-chip time-chip">
                                                ⏰
                                                {filters.startTime && ` ${filters.startTime}`}
                                                {filters.endTime && ` - ${filters.endTime}`}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </Modal.Body>

                <Modal.Footer className="modal-footer-custom">
                    <div className="footer-actions">
                        <div className="primary-actions">
                            <Button 
                                variant="primary" 
                                onClick={handleApplyFilters}
                                disabled={isLoading}
                                className="action-btn apply-btn"
                            >
                                {isLoading ? (
                                    <>
                                        <Spinner
                                            as="span"
                                            animation="border"
                                            size="sm"
                                            role="status"
                                            aria-hidden="true"
                                            className="me-2"
                                        />
                                        جاري التطبيق...
                                    </>
                                ) : (
                                    <>
                                        <span className="btn-icon">✅</span>
                                        تطبيق الفلاتر
                                        {isFiltersActive && (
                                            <Badge bg="light" text="dark" className="ms-2">
                                                {getActiveFiltersCount()}
                                            </Badge>
                                        )}
                                    </>
                                )}
                            </Button>
                            <Button 
                                variant="outline-secondary" 
                                onClick={handleCloseModal}
                                disabled={isLoading}
                                className="action-btn cancel-btn"
                            >
                                <span className="btn-icon">✖️</span>
                                إلغاء
                            </Button>
                        </div>
                        <Button 
                            variant="outline-danger" 
                            onClick={handleResetFilters}
                            disabled={isLoading}
                            className="action-btn reset-btn"
                        >
                            <span className="btn-icon">🔄</span>
                            إعادة التعيين
                        </Button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AdvancedFilters;