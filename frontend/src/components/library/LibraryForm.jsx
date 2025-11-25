// components/library/DocumentForm.jsx - VERSION COMPLÈTEMENT CORRIGÉE
/*import React, { useState, useEffect, useRef } from 'react';
import { Form, Button, Row, Col, Spinner, Alert, Modal, InputGroup, Badge } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { uploadDocument, updateDocument, getUsersForMention } from '../../JS/actions/LibraryAction';
import Avatar from '../../components/Avatar/Avatar';
import './DocumentForm.css';

const DocumentForm = ({ show, onHide, documentToEdit = null, onSuccess }) => {
    const dispatch = useDispatch();
    const library = useSelector(state => state.libraryReducer);
    const auth = useSelector(state => state.authReducer);
    
    // États similaires à ActivityForm
    const [usersForMention, setUsersForMention] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    
    // ✅ CORRECTION : États pour les fichiers MULTIPLES
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    // État principal du formulaire - ADAPTÉ AU MODÈLE LIBRARY
    const [formData, setFormData] = useState({
        document_title: '',
        document_type: '',
        document_category: '',
        document_description: '',
        document_summary: '',
        status: 'مسودة',
        metadata: {
            version: '1.0',
            language: 'ar',
            publisher: '',
            publication_date: '',
            isbn: '',
            keywords: [],
            security_level: 'عادي'
        },
        access_control: {
            visibility: 'خاص',
            download_permission: 'مسموح',
            can_comment: true,
            authorized_viewers: []
        },
        tags: []
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);

    // ✅ RÉINITIALISATION - Même pattern que ActivityForm
    const resetForm = () => {
        setFormData({
            document_title: '',
            document_type: '',
            document_category: '',
            document_description: '',
            document_summary: '',
            status: 'مسودة',
            metadata: {
                version: '1.0',
                language: 'ar',
                publisher: '',
                publication_date: '',
                isbn: '',
                keywords: [],
                security_level: 'عادي'
            },
            access_control: {
                visibility: 'خاص',
                download_permission: 'مسموح',
                can_comment: true,
                authorized_viewers: []
            },
            tags: []
        });
        setSelectedUsers([]);
        setSelectedFiles([]);
        setError('');
        setErrors({});
        
        // Réinitialiser l'input file
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // ✅ INITIALISATION - Même pattern que ActivityForm
    useEffect(() => {
        console.log('🔄 DocumentForm useEffect - documentToEdit:', documentToEdit);
        
        if (show) {
            setIsInitialized(false);
            
            if (documentToEdit && documentToEdit._id) {
                // ✅ MODE ÉDITION
                console.log('🎯 MODE ÉDITION DOCUMENT');
                
                const preparedData = {
                    document_title: documentToEdit.document_title || "",
                    document_type: documentToEdit.document_type || "",
                    document_category: documentToEdit.document_category || "",
                    document_description: documentToEdit.document_description || "",
                    document_summary: documentToEdit.document_summary || "",
                    status: documentToEdit.status || 'مسودة',
                    metadata: {
                        version: documentToEdit.metadata?.version || '1.0',
                        language: documentToEdit.metadata?.language || 'ar',
                        publisher: documentToEdit.metadata?.publisher || '',
                        publication_date: documentToEdit.metadata?.publication_date || '',
                        isbn: documentToEdit.metadata?.isbn || '',
                        keywords: documentToEdit.metadata?.keywords || [],
                        security_level: documentToEdit.metadata?.security_level || 'عادي'
                    },
                    access_control: {
                        visibility: documentToEdit.access_control?.visibility || 'خاص',
                        download_permission: documentToEdit.access_control?.download_permission || 'مسموح',
                        can_comment: documentToEdit.access_control?.can_comment !== undefined ? 
                            documentToEdit.access_control.can_comment : true,
                        authorized_viewers: documentToEdit.access_control?.authorized_viewers || []
                    },
                    tags: documentToEdit.tags || []
                };

                console.log('✅ Données document préparées:', preparedData);
                setFormData(preparedData);

                // Gestion des utilisateurs autorisés
                if (documentToEdit.access_control?.authorized_viewers && 
                    documentToEdit.access_control.authorized_viewers.length > 0) {
                    // Formatage similaire à ActivityForm
                    const formattedUsers = documentToEdit.access_control.authorized_viewers.map(user => ({
                        _id: user._id || user,
                        name: user.name || 'مستخدم',
                        profile_picture: user.profile_picture,
                        current_career_plan: user.current_career_plan
                    }));
                    setSelectedUsers(formattedUsers);
                }

                setIsInitialized(true);
                
            } else {
                // ✅ MODE CRÉATION
                console.log('🆕 MODE CRÉATION DOCUMENT');
                resetForm();
                setIsInitialized(true);
            }
            
            setError('');
            setErrors({});
        } else {
            setIsInitialized(false);
        }
    }, [show, documentToEdit]);

    // ✅ CHARGEMENT DES UTILISATEURS - Même pattern
    useEffect(() => {
        const loadUsers = async () => {
            if (!show) return;
            
            setLoadingUsers(true);
            try {
                const users = await dispatch(getUsersForMention());
                setUsersForMention(users || []);
            } catch (error) {
                console.error('❌ Erreur chargement utilisateurs:', error);
                setUsersForMention([]);
            } finally {
                setLoadingUsers(false);
            }
        };
        
        if (show) {
            loadUsers();
        }
    }, [show, dispatch]);

    // ✅ GESTION DES CHANGEMENTS - Même pattern
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        if (name.startsWith('metadata.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                metadata: {
                    ...prev.metadata,
                    [field]: value
                }
            }));
        } else if (name.startsWith('access_control.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                access_control: {
                    ...prev.access_control,
                    [field]: type === 'checkbox' ? checked : value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
        
        // Effacer l'erreur du champ
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
        
        // Effacer l'erreur globale
        if (error) {
            setError('');
        }
    };

    // ✅ GESTION DES FICHIERS MULTIPLES - CORRIGÉE
    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) {
            setSelectedFiles([]);
            return;
        }

        // Validation de la taille
        const oversizedFiles = files.filter(file => file.size > 50 * 1024 * 1024);
        if (oversizedFiles.length > 0) {
            setError('بعض الملفات تجاوزت الحجم المسموح به (50 ميجابايت)');
            setSelectedFiles([]);
            return;
        }

        setSelectedFiles(files);
        setError('');
        setErrors(prev => ({ ...prev, file: '' }));
        
        console.log('📁 Fichiers sélectionnés:', files.map(f => ({
            name: f.name,
            type: f.type,
            size: f.size
        })));
    };

    const getFileType = (mimeType) => {
        if (mimeType === 'application/pdf') return 'pdf';
        if (mimeType.includes('word') || mimeType.includes('document')) return 'word';
        if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'excel';
        if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'powerpoint';
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
        return 'autre';
    };

    // ✅ VALIDATION - Adaptée aux documents
    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.document_title.trim()) {
            newErrors.document_title = 'عنوان الوثيقة مطلوب';
        }
        if (!formData.document_type) {
            newErrors.document_type = 'نوع الوثيقة مطلوب';
        }
        if (!formData.document_category) {
            newErrors.document_category = 'تصنيف الوثيقة مطلوب';
        }
        if (selectedFiles.length === 0 && !documentToEdit) {
            newErrors.file = 'الملف مطلوب';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // ✅ SOUMISSION - VERSION COMPLÈTEMENT CORRIGÉE
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('🚀 Soumission formulaire document:', formData);
        console.log('📁 Fichiers sélectionnés:', selectedFiles);

        // Validation
        if (!validateForm()) {
            setError('يرجى تصحيح الأخطاء في النموذج');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            // ✅ CORRECTION : Créer FormData correctement
            const submitData = new FormData();
            
            // Ajouter les champs texte
            submitData.append('document_title', formData.document_title);
            submitData.append('document_type', formData.document_type);
            submitData.append('document_category', formData.document_category);
            submitData.append('document_description', formData.document_description || '');
            submitData.append('document_summary', formData.document_summary || '');
            submitData.append('status', formData.status || 'مسودة');
            
            // Ajouter les métadonnées
            submitData.append('metadata', JSON.stringify(formData.metadata || {}));
            
            // Ajouter le contrôle d'accès
            submitData.append('access_control', JSON.stringify({
                ...formData.access_control,
                authorized_viewers: selectedUsers.map(user => user._id)
            }));
            
            // Ajouter les tags
            if (formData.tags && formData.tags.length > 0) {
                submitData.append('tags', JSON.stringify(formData.tags));
            }
            
            // Ajouter les utilisateurs autorisés
            if (selectedUsers.length > 0) {
                submitData.append('authorized_viewers_ids', JSON.stringify(selectedUsers.map(user => user._id)));
            }
            
            // ✅ CORRECTION : Ajouter les fichiers MULTIPLES
            selectedFiles.forEach((file, index) => {
                submitData.append('uploads', file);
                console.log(`📤 Ajout fichier ${index + 1}:`, file.name, file.size);
            });

            console.log('📦 DONNÉES PRÊTES POUR ENVOI:', {
                document_title: formData.document_title,
                document_type: formData.document_type,
                files_count: selectedFiles.length,
                selected_users: selectedUsers.length
            });

            let result;
            if (documentToEdit) {
                // Mode modification
                console.log('✏️ Modification document:', documentToEdit._id);
                result = await dispatch(updateDocument(documentToEdit._id, submitData));
            } else {
                // Mode création
                console.log('🆕 Création nouveau document');
                result = await dispatch(uploadDocument(submitData));
            }

            if (result) {
                console.log('✅ Succès opération document:', result);
                onHide();
                resetForm();
                if (onSuccess) {
                    onSuccess();
                }
            }
        } catch (error) {
            console.error('❌ Erreur sauvegarde document:', error);
            const errorMsg = error.response?.data?.errors?.[0]?.msg || 
                            error.response?.data?.message || 
                            error.message || 
                            'حدث خطأ أثناء حفظ الوثيقة';
            setError(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    // ✅ FERMETURE - Même pattern
    const handleClose = () => {
        resetForm();
        onHide();
    };

    // ✅ GESTION DES UTILISATEURS SÉLECTIONNÉS
    const handleAddUser = (user) => {
        if (!selectedUsers.find(u => u._id === user._id)) {
            setSelectedUsers(prev => [...prev, user]);
        }
    };

    const handleRemoveUser = (userId) => {
        setSelectedUsers(prev => prev.filter(user => user._id !== userId));
    };

    // ✅ OPTIONS DES LISTES - Adaptées aux documents
    const documentTypeOptions = [
        'وثيقة رسمية',
        'تقرير إداري',
        'مذكرة داخلية', 
        'عرض تقديمي',
        'دليل تشغيلي',
        'نموذج معياري',
        'دراسة ميدانية',
        'مرجع قانوني',
        'وثيقة تدريبية',
        'نوع آخر'
    ];

    const documentCategoryOptions = {
        'وثيقة رسمية': ['مرسوم', 'قرار', 'تعميم', 'منشور'],
        'تقرير إداري': ['تقرير شهري', 'تقرير ربع سنوي', 'تقرير سنوي', 'تقرير خاص'],
        'مذكرة داخلية': ['مذكرة تنظيمية', 'مذكرة تنسيقية', 'مذكرة متابعة'],
        'عرض تقديمي': ['عرض استراتيجي', 'عرض تشغيلي', 'عرض تدريبي'],
        'دليل تشغيلي': ['دليل إجراءات', 'دليل استخدام', 'دليل صيانة'],
        'نموذج معياري': ['نموذج طلب', 'نموذج تقرير', 'نموذج متابعة'],
        'دراسة ميدانية': ['دراسة احتياجات', 'دراسة جدوى', 'تحليل ميداني'],
        'مرجع قانوني': ['قانون', 'مرسوم تنفيذي', 'قرار وزاري'],
        'وثيقة تدريبية': ['محاضرة', 'تمرين عملي', 'دليل تدريبي'],
        'نوع آخر': ['نوع آخر']
    };

    const getCurrentCategories = () => {
        return documentCategoryOptions[formData.document_type] || [];
    };

    const getFileIcon = (fileType) => {
        const icons = {
            'pdf': '📑',
            'word': '📄',
            'excel': '📈',
            'powerpoint': '📊',
            'image': '🖼️',
            'archive': '📦',
            'autre': '📎'
        };
        return icons[fileType] || '📎';
    };

    // ✅ FORMATAGE TAILLE FICHIER
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Bytes';
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static" dir="rtl">
            <Modal.Header closeButton={!isSubmitting}>
                <Modal.Title>
                    {documentToEdit ? '✏️ تعديل الوثيقة' : '📤 رفع وثيقة جديدة'}
                    {documentToEdit && formData.document_title && (
                        <span className="ms-2">: {formData.document_title}</span>
                    )}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                    {/* Messages d'erreur globaux *//*}
                    {error && (
                        <Alert variant="danger" className="mb-3">
                            {error}
                        </Alert>
                    )}

                    {library.error && (
                        <Alert variant="danger" className="mb-3">
                            {library.error}
                        </Alert>
                    )}

                  
                    {documentToEdit && (
                        <Alert variant={isInitialized ? "success" : "warning"} className="mb-3">
                            <small>
                                <strong>وضع التعديل:</strong> 
                                <br />- ✅ النوع: {formData.document_type || 'غير محدد'}
                                <br />- ✅ التصنيف: {formData.document_category || 'غير محدد'}
                                <br />- ✅ العنوان: {formData.document_title || 'غير محدد'}
                                <br />- 🔧 الحالة: {isInitialized ? 'تم التهيئة' : 'جاري التهيئة...'}
                            </small>
                        </Alert>
                    )}

                    {/* Section 1: Informations de base - Même structure que ActivityForm *//*}
                    <div className="form-section">
                        <h5 className="section-title">المعلومات الأساسية</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>نوع الوثيقة *</Form.Label>
                                    <Form.Select
                                        name="document_type"
                                        value={formData.document_type}
                                        onChange={handleChange}
                                        isInvalid={!!errors.document_type}
                                    >
                                        <option value="">اختر نوع الوثيقة</option>
                                        {documentTypeOptions.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.document_type}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>التصنيف *</Form.Label>
                                    <Form.Select
                                        name="document_category"
                                        value={formData.document_category}
                                        onChange={handleChange}
                                        isInvalid={!!errors.document_category}
                                        disabled={!formData.document_type}
                                    >
                                        <option value="">اختر التصنيف</option>
                                        {getCurrentCategories().map(category => (
                                            <option key={category} value={category}>{category}</option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.document_category}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>عنوان الوثيقة *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="document_title"
                                        value={formData.document_title}
                                        onChange={handleChange}
                                        isInvalid={!!errors.document_title}
                                        placeholder="أدخل عنوان الوثيقة"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.document_title}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>حالة الوثيقة</Form.Label>
                                    <Form.Select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="مسودة">مسودة</option>
                                        <option value="منشور">منشور</option>
                                        <option value="مراجعة">مراجعة</option>
                                        <option value="مؤرشف">مؤرشف</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 2: Fichier - Adapté aux documents *//*}
                    <div className="form-section">
                        <h5 className="section-title">الملف</h5>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        {documentToEdit ? 'تغيير الملف (اختياري)' : 'رفع الملف *'}
                                    </Form.Label>
                                    <div className="file-upload-area">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileSelect}
                                            className="file-input"
                                            id="file-upload"*/
                                            //accept="*/*"
                                            /*multiple
                                        />
                                        <label htmlFor="file-upload" className="file-upload-label">
                                            <div className="upload-icon">📎</div>
                                            <div className="upload-text">
                                                <div>
                                                    {selectedFiles.length > 0 
                                                        ? `${selectedFiles.length} ملف مرفوع` 
                                                        : 'انقر لاختيار الملف'
                                                    }
                                                </div>
                                                <small className="text-muted">
                                                    {selectedFiles.length > 0 
                                                        ? `إجمالي الحجم: ${formatFileSize(selectedFiles.reduce((acc, file) => acc + file.size, 0))}`
                                                        : 'جميع أنواع الملفات مسموحة (50MB كحد أقصى)'
                                                    }
                                                </small>
                                            </div>
                                        </label>
                                    </div>
                                    
                                    {/* Liste des fichiers sélectionnés *//*}
                                    {selectedFiles.length > 0 && (
                                        <div className="selected-files mt-2">
                                            {selectedFiles.map((file, index) => (
                                                <Badge key={index} bg="info" className="me-2 mb-2 file-badge">
                                                    {getFileIcon(getFileType(file.type))} 
                                                    {file.name} 
                                                    <small> ({formatFileSize(file.size)})</small>
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                    
                                    {errors.file && (
                                        <div className="text-danger small mt-1">{errors.file}</div>
                                    )}
                                    
                                    {/* Fichier actuel en mode édition *//*}
                                    {documentToEdit?.uploads && documentToEdit.uploads.length > 0 && selectedFiles.length === 0 && (
                                        <div className="current-files mt-2">
                                            <h6>الملفات الحالية:</h6>
                                            {documentToEdit.uploads.map((upload, index) => (
                                                <Badge key={index} bg="secondary" className="me-2 mb-2">
                                                    {getFileIcon(upload.file_type)}
                                                    {upload.filename}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 3: Métadonnées - Adapté aux documents *//*}
                    <div className="form-section">
                        <h5 className="section-title">المعلومات الوصفية</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>اللغة</Form.Label>
                                    <Form.Select
                                        name="metadata.language"
                                        value={formData.metadata.language}
                                        onChange={handleChange}
                                    >
                                        <option value="ar">العربية</option>
                                        <option value="fr">الفرنسية</option>
                                        <option value="en">الإنجليزية</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>مستوى الأمان</Form.Label>
                                    <Form.Select
                                        name="metadata.security_level"
                                        value={formData.metadata.security_level}
                                        onChange={handleChange}
                                    >
                                        <option value="عادي">عادي</option>
                                        <option value="سري">سري</option>
                                        <option value="سري جداً">سري جداً</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>الوصف</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="document_description"
                                        value={formData.document_description}
                                        onChange={handleChange}
                                        placeholder="أدخل وصفاً للوثيقة"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ملخص</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        name="document_summary"
                                        value={formData.document_summary}
                                        onChange={handleChange}
                                        placeholder="أدخل ملخصاً مختصراً"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 4: Contrôle d'accès - Même pattern que ActivityForm *//*}
                    <div className="form-section">
                        <h5 className="section-title">إعدادات الوصول</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>مستوى الظهور</Form.Label>
                                    <Form.Select 
                                        name="access_control.visibility"
                                        value={formData.access_control.visibility}
                                        onChange={handleChange}
                                    >
                                        <option value="خاص">خاص</option>
                                        <option value="عام">عام</option>
                                        <option value="مستخدمين محددين">مستخدمين محددين</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>صلاحية التحميل</Form.Label>
                                    <Form.Select 
                                        name="access_control.download_permission"
                                        value={formData.access_control.download_permission}
                                        onChange={handleChange}
                                    >
                                        <option value="مسموح">مسموح</option>
                                        <option value="ممنوع">ممنوع</option>
                                        <option value="بطلب إذن">بطلب إذن</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Check
                                        type="checkbox"
                                        name="access_control.can_comment"
                                        checked={formData.access_control.can_comment}
                                        onChange={handleChange}
                                        label="السماح بالتعليقات"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* Sélection des utilisateurs pour "مستخدمين محددين" *//*}
                        {formData.access_control.visibility === 'مستخدمين محددين' && (
                            <Row>
                                <Col md={12}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>المستخدمون المصرح لهم</Form.Label>
                                        
                                        {/* Liste des utilisateurs sélectionnés *//*}
                                        {selectedUsers.length > 0 && (
                                            <div className="selected-users mb-3">
                                                <h6>المستخدمون المختارون:</h6>
                                                <div className="users-list">
                                                    {selectedUsers.map(user => (
                                                        <Badge key={user._id} bg="primary" className="me-2 mb-2 user-badge">
                                                            {user.name}
                                                            <span 
                                                                className="remove-user ms-2"
                                                                onClick={() => handleRemoveUser(user._id)}
                                                                style={{ cursor: 'pointer' }}
                                                            >
                                                                ×
                                                            </span>
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Sélection d'utilisateurs *//*}
                                        <Form.Select
                                            onChange={(e) => {
                                                const userId = e.target.value;
                                                if (userId) {
                                                    const user = usersForMention.find(u => u._id === userId);
                                                    if (user) handleAddUser(user);
                                                    e.target.value = '';
                                                }
                                            }}
                                            disabled={loadingUsers}
                                        >
                                            <option value="">اختر مستخدمًا للإضافة</option>
                                            {usersForMention
                                                .filter(user => !selectedUsers.find(u => u._id === user._id))
                                                .map(user => (
                                                    <option key={user._id} value={user._id}>
                                                        {user.name} - {user.current_career_plan}
                                                    </option>
                                                ))
                                            }
                                        </Form.Select>
                                        {loadingUsers && <small className="text-muted">جاري تحميل المستخدمين...</small>}
                                    </Form.Group>
                                </Col>
                            </Row>
                        )}
                    </div>
                </Modal.Body>

                <Modal.Footer>
                    <Button 
                        variant="secondary" 
                        onClick={handleClose}
                        disabled={isSubmitting}
                    >
                        إلغاء
                    </Button>
                    <Button 
                        variant="primary" 
                        type="submit"
                        disabled={isSubmitting || !isInitialized}
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner animation="border" size="sm" className="me-2" />
                                {documentToEdit ? 'جاري التحديث...' : 'جاري الرفع...'}
                            </>
                        ) : (
                            documentToEdit ? '💾 حفظ التغييرات' : '📤 رفع الوثيقة'
                        )}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default DocumentForm; */


/*************************Teste 30************************************* */

// components/library/DocumentForm.jsx - VERSION COMPLÈTEMENT CORRIGÉE
/*import React, { useState, useEffect, useRef } from 'react';
import { Form, Button, Row, Col, Spinner, Alert, Modal, InputGroup, Badge } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { uploadDocument, updateDocument, getUsersForMention } from '../../JS/actions/LibraryAction';
import Avatar from '../../components/Avatar/Avatar';
import './DocumentForm.css';

const DocumentForm = ({ show, onHide, documentToEdit = null, onSuccess }) => {
    const dispatch = useDispatch();
    const library = useSelector(state => state.libraryReducer);
    const auth = useSelector(state => state.authReducer);
    
    // États similaires à ActivityForm
    const [usersForMention, setUsersForMention] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    
    // ✅ CORRECTION : États pour les fichiers MULTIPLES
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    // État principal du formulaire - ADAPTÉ AU MODÈLE LIBRARY
    const [formData, setFormData] = useState({
        document_title: '',
        document_type: '',
        document_category: '',
        document_description: '',
        document_summary: '',
        status: 'مسودة',
        metadata: {
            version: '1.0',
            language: 'ar',
            publisher: '',
            publication_date: '',
            isbn: '',
            keywords: [],
            security_level: 'عادي'
        },
        access_control: {
            visibility: 'خاص',
            download_permission: 'مسموح',
            can_comment: true,
            authorized_viewers: []
        },
        tags: []
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);

    // ✅ RÉINITIALISATION - Même pattern que ActivityForm
    const resetForm = () => {
        setFormData({
            document_title: '',
            document_type: '',
            document_category: '',
            document_description: '',
            document_summary: '',
            status: 'مسودة',
            metadata: {
                version: '1.0',
                language: 'ar',
                publisher: '',
                publication_date: '',
                isbn: '',
                keywords: [],
                security_level: 'عادي'
            },
            access_control: {
                visibility: 'خاص',
                download_permission: 'مسموح',
                can_comment: true,
                authorized_viewers: []
            },
            tags: []
        });
        setSelectedUsers([]);
        setSelectedFiles([]);
        setError('');
        setErrors({});
        
        // Réinitialiser l'input file
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // ✅ INITIALISATION - Même pattern que ActivityForm
    useEffect(() => {
        console.log('🔄 DocumentForm useEffect - documentToEdit:', documentToEdit);
        
        if (show) {
            setIsInitialized(false);
            
            if (documentToEdit && documentToEdit._id) {
                // ✅ MODE ÉDITION
                console.log('🎯 MODE ÉDITION DOCUMENT');
                
                const preparedData = {
                    document_title: documentToEdit.document_title || "",
                    document_type: documentToEdit.document_type || "",
                    document_category: documentToEdit.document_category || "",
                    document_description: documentToEdit.document_description || "",
                    document_summary: documentToEdit.document_summary || "",
                    status: documentToEdit.status || 'مسودة',
                    metadata: {
                        version: documentToEdit.metadata?.version || '1.0',
                        language: documentToEdit.metadata?.language || 'ar',
                        publisher: documentToEdit.metadata?.publisher || '',
                        publication_date: documentToEdit.metadata?.publication_date || '',
                        isbn: documentToEdit.metadata?.isbn || '',
                        keywords: documentToEdit.metadata?.keywords || [],
                        security_level: documentToEdit.metadata?.security_level || 'عادي'
                    },
                    access_control: {
                        visibility: documentToEdit.access_control?.visibility || 'خاص',
                        download_permission: documentToEdit.access_control?.download_permission || 'مسموح',
                        can_comment: documentToEdit.access_control?.can_comment !== undefined ? 
                            documentToEdit.access_control.can_comment : true,
                        authorized_viewers: documentToEdit.access_control?.authorized_viewers || []
                    },
                    tags: documentToEdit.tags || []
                };

                console.log('✅ Données document préparées:', preparedData);
                setFormData(preparedData);

                // Gestion des utilisateurs autorisés
                if (documentToEdit.access_control?.authorized_viewers && 
                    documentToEdit.access_control.authorized_viewers.length > 0) {
                    // Formatage similaire à ActivityForm
                    const formattedUsers = documentToEdit.access_control.authorized_viewers.map(user => ({
                        _id: user._id || user,
                        name: user.name || 'مستخدم',
                        profile_picture: user.profile_picture,
                        current_career_plan: user.current_career_plan
                    }));
                    setSelectedUsers(formattedUsers);
                }

                setIsInitialized(true);
                
            } else {
                // ✅ MODE CRÉATION
                console.log('🆕 MODE CRÉATION DOCUMENT');
                resetForm();
                setIsInitialized(true);
            }
            
            setError('');
            setErrors({});
        } else {
            setIsInitialized(false);
        }
    }, [show, documentToEdit]);

    // ✅ CHARGEMENT DES UTILISATEURS - Même pattern
    useEffect(() => {
        const loadUsers = async () => {
            if (!show) return;
            
            setLoadingUsers(true);
            try {
                const users = await dispatch(getUsersForMention());
                setUsersForMention(users || []);
            } catch (error) {
                console.error('❌ Erreur chargement utilisateurs:', error);
                setUsersForMention([]);
            } finally {
                setLoadingUsers(false);
            }
        };
        
        if (show) {
            loadUsers();
        }
    }, [show, dispatch]);

    // ✅ GESTION DES CHANGEMENTS - Même pattern
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        if (name.startsWith('metadata.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                metadata: {
                    ...prev.metadata,
                    [field]: value
                }
            }));
        } else if (name.startsWith('access_control.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                access_control: {
                    ...prev.access_control,
                    [field]: type === 'checkbox' ? checked : value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
        
        // Effacer l'erreur du champ
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
        
        // Effacer l'erreur globale
        if (error) {
            setError('');
        }
    };

    // ✅ GESTION DES FICHIERS MULTIPLES - CORRIGÉE
    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) {
            setSelectedFiles([]);
            return;
        }

        // Validation de la taille
        const oversizedFiles = files.filter(file => file.size > 50 * 1024 * 1024);
        if (oversizedFiles.length > 0) {
            setError('بعض الملفات تجاوزت الحجم المسموح به (50 ميجابايت)');
            setSelectedFiles([]);
            return;
        }

        setSelectedFiles(files);
        setError('');
        setErrors(prev => ({ ...prev, file: '' }));
        
        console.log('📁 Fichiers sélectionnés:', files.map(f => ({
            name: f.name,
            type: f.type,
            size: f.size
        })));
    };

    const getFileType = (mimeType) => {
        if (mimeType === 'application/pdf') return 'pdf';
        if (mimeType.includes('word') || mimeType.includes('document')) return 'word';
        if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'excel';
        if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'powerpoint';
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
        return 'autre';
    };

    // ✅ VALIDATION - Adaptée aux documents
    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.document_title.trim()) {
            newErrors.document_title = 'عنوان الوثيقة مطلوب';
        }
        if (!formData.document_type) {
            newErrors.document_type = 'نوع الوثيقة مطلوب';
        }
        if (!formData.document_category) {
            newErrors.document_category = 'تصنيف الوثيقة مطلوب';
        }
        if (selectedFiles.length === 0 && !documentToEdit) {
            newErrors.file = 'الملف مطلوب';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // ✅ SOUMISSION - VERSION COMPLÈTEMENT CORRIGÉE
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('🚀 Soumission formulaire document:', formData);
        console.log('📁 Fichiers sélectionnés:', selectedFiles);

        // Validation
        if (!validateForm()) {
            setError('يرجى تصحيح الأخطاء في النموذج');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            // ✅ CORRECTION : Créer FormData correctement
            const submitData = new FormData();
            
            // Ajouter les champs texte
            submitData.append('document_title', formData.document_title);
            submitData.append('document_type', formData.document_type);
            submitData.append('document_category', formData.document_category);
            submitData.append('document_description', formData.document_description || '');
            submitData.append('document_summary', formData.document_summary || '');
            submitData.append('status', formData.status || 'مسودة');
            
            // Ajouter les métadonnées
            submitData.append('metadata', JSON.stringify(formData.metadata || {}));
            
            // Ajouter le contrôle d'accès
            submitData.append('access_control', JSON.stringify({
                ...formData.access_control,
                authorized_viewers: selectedUsers.map(user => user._id)
            }));
            
            // Ajouter les tags
            if (formData.tags && formData.tags.length > 0) {
                submitData.append('tags', JSON.stringify(formData.tags));
            }
            
            // Ajouter les utilisateurs autorisés
            if (selectedUsers.length > 0) {
                submitData.append('authorized_viewers_ids', JSON.stringify(selectedUsers.map(user => user._id)));
            }
            
            // ✅ CORRECTION : Ajouter les fichiers MULTIPLES
            selectedFiles.forEach((file, index) => {
                submitData.append('uploads', file);
                console.log(`📤 Ajout fichier ${index + 1}:`, file.name, file.size);
            });

            console.log('📦 DONNÉES PRÊTES POUR ENVOI:', {
                document_title: formData.document_title,
                document_type: formData.document_type,
                files_count: selectedFiles.length,
                selected_users: selectedUsers.length
            });

            let result;
            if (documentToEdit) {
                // Mode modification
                console.log('✏️ Modification document:', documentToEdit._id);
                result = await dispatch(updateDocument(documentToEdit._id, submitData));
            } else {
                // Mode création
                console.log('🆕 Création nouveau document');
                result = await dispatch(uploadDocument(submitData));
            }

            if (result) {
                console.log('✅ Succès opération document:', result);
                onHide();
                resetForm();
                if (onSuccess) {
                    onSuccess();
                }
            }
        } catch (error) {
            console.error('❌ Erreur sauvegarde document:', error);
            const errorMsg = error.response?.data?.errors?.[0]?.msg || 
                            error.response?.data?.message || 
                            error.message || 
                            'حدث خطأ أثناء حفظ الوثيقة';
            setError(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    // ✅ FERMETURE - Même pattern
    const handleClose = () => {
        resetForm();
        onHide();
    };

    // ✅ GESTION DES UTILISATEURS SÉLECTIONNÉS
    const handleAddUser = (user) => {
        if (!selectedUsers.find(u => u._id === user._id)) {
            setSelectedUsers(prev => [...prev, user]);
        }
    };

    const handleRemoveUser = (userId) => {
        setSelectedUsers(prev => prev.filter(user => user._id !== userId));
    };

    // ✅ OPTIONS DES LISTES - Adaptées aux documents
    const documentTypeOptions = [
        'وثيقة رسمية',
        'تقرير إداري',
        'مذكرة داخلية', 
        'عرض تقديمي',
        'دليل تشغيلي',
        'نموذج معياري',
        'دراسة ميدانية',
        'مرجع قانوني',
        'وثيقة تدريبية',
        'نوع آخر'
    ];

    const documentCategoryOptions = {
        'وثيقة رسمية': ['مرسوم', 'قرار', 'تعميم', 'منشور'],
        'تقرير إداري': ['تقرير شهري', 'تقرير ربع سنوي', 'تقرير سنوي', 'تقرير خاص'],
        'مذكرة داخلية': ['مذكرة تنظيمية', 'مذكرة تنسيقية', 'مذكرة متابعة'],
        'عرض تقديمي': ['عرض استراتيجي', 'عرض تشغيلي', 'عرض تدريبي'],
        'دليل تشغيلي': ['دليل إجراءات', 'دليل استخدام', 'دليل صيانة'],
        'نموذج معياري': ['نموذج طلب', 'نموذج تقرير', 'نموذج متابعة'],
        'دراسة ميدانية': ['دراسة احتياجات', 'دراسة جدوى', 'تحليل ميداني'],
        'مرجع قانوني': ['قانون', 'مرسوم تنفيذي', 'قرار وزاري'],
        'وثيقة تدريبية': ['محاضرة', 'تمرين عملي', 'دليل تدريبي'],
        'نوع آخر': ['نوع آخر']
    };

    const getCurrentCategories = () => {
        return documentCategoryOptions[formData.document_type] || [];
    };

    const getFileIcon = (fileType) => {
        const icons = {
            'pdf': '📑',
            'word': '📄',
            'excel': '📈',
            'powerpoint': '📊',
            'image': '🖼️',
            'archive': '📦',
            'autre': '📎'
        };
        return icons[fileType] || '📎';
    };

    // ✅ FORMATAGE TAILLE FICHIER
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Bytes';
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static" dir="rtl">
            <Modal.Header closeButton={!isSubmitting}>
                <Modal.Title>
                    {documentToEdit ? '✏️ تعديل الوثيقة' : '📤 رفع وثيقة جديدة'}
                    {documentToEdit && formData.document_title && (
                        <span className="ms-2">: {formData.document_title}</span>
                    )}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                    {/* Messages d'erreur globaux *//*}
                    {error && (
                        <Alert variant="danger" className="mb-3">
                            {error}
                        </Alert>
                    )}

                    {library.error && (
                        <Alert variant="danger" className="mb-3">
                            {library.error}
                        </Alert>
                    )}

                    {documentToEdit && (
                        <Alert variant={isInitialized ? "success" : "warning"} className="mb-3">
                            <small>
                                <strong>وضع التعديل:</strong> 
                                <br />- ✅ النوع: {formData.document_type || 'غير محدد'}
                                <br />- ✅ التصنيف: {formData.document_category || 'غير محدد'}
                                <br />- ✅ العنوان: {formData.document_title || 'غير محدد'}
                                <br />- 🔧 الحالة: {isInitialized ? 'تم التهيئة' : 'جاري التهيئة...'}
                            </small>
                        </Alert>
                    )}

                    {/* Section 1: Informations de base - Même structure que ActivityForm *//*}
                    <div className="form-section">
                        <h5 className="section-title">المعلومات الأساسية</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>نوع الوثيقة *</Form.Label>
                                    <Form.Select
                                        name="document_type"
                                        value={formData.document_type}
                                        onChange={handleChange}
                                        isInvalid={!!errors.document_type}
                                    >
                                        <option value="">اختر نوع الوثيقة</option>
                                        {documentTypeOptions.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.document_type}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>التصنيف *</Form.Label>
                                    <Form.Select
                                        name="document_category"
                                        value={formData.document_category}
                                        onChange={handleChange}
                                        isInvalid={!!errors.document_category}
                                        disabled={!formData.document_type}
                                    >
                                        <option value="">اختر التصنيف</option>
                                        {getCurrentCategories().map(category => (
                                            <option key={category} value={category}>{category}</option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.document_category}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>عنوان الوثيقة *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="document_title"
                                        value={formData.document_title}
                                        onChange={handleChange}
                                        isInvalid={!!errors.document_title}
                                        placeholder="أدخل عنوان الوثيقة"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.document_title}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>حالة الوثيقة</Form.Label>
                                    <Form.Select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="مسودة">مسودة</option>
                                        <option value="منشور">منشور</option>
                                        <option value="مراجعة">مراجعة</option>
                                        <option value="مؤرشف">مؤرشف</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 2: Fichier - Adapté aux documents *//*}
                    <div className="form-section">
                        <h5 className="section-title">الملف</h5>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        {documentToEdit ? 'تغيير الملف (اختياري)' : 'رفع الملف *'}
                                    </Form.Label>
                                    <div className="file-upload-area">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileSelect}
                                            className="file-input"
                                            id="file-upload"*/
                                            //accept="*/*"
                                            /*multiple
                                        />
                                        <label htmlFor="file-upload" className="file-upload-label">
                                            <div className="upload-icon">📎</div>
                                            <div className="upload-text">
                                                <div>
                                                    {selectedFiles.length > 0 
                                                        ? `${selectedFiles.length} ملف مرفوع` 
                                                        : 'انقر لاختيار الملف'
                                                    }
                                                </div>
                                                <small className="text-muted">
                                                    {selectedFiles.length > 0 
                                                        ? `إجمالي الحجم: ${formatFileSize(selectedFiles.reduce((acc, file) => acc + file.size, 0))}`
                                                        : 'جميع أنواع الملفات مسموحة (50MB كحد أقصى)'
                                                    }
                                                </small>
                                            </div>
                                        </label>
                                    </div>
                                    
                                    {/* Liste des fichiers sélectionnés *//*}
                                    {selectedFiles.length > 0 && (
                                        <div className="selected-files mt-2">
                                            {selectedFiles.map((file, index) => (
                                                <Badge key={index} bg="info" className="me-2 mb-2 file-badge">
                                                    {getFileIcon(getFileType(file.type))} 
                                                    {file.name} 
                                                    <small> ({formatFileSize(file.size)})</small>
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                    
                                    {errors.file && (
                                        <div className="text-danger small mt-1">{errors.file}</div>
                                    )}
                                    
                                    {/* Fichier actuel en mode édition *//*}
                                    {documentToEdit?.uploads && documentToEdit.uploads.length > 0 && selectedFiles.length === 0 && (
                                        <div className="current-files mt-2">
                                            <h6>الملفات الحالية:</h6>
                                            {documentToEdit.uploads.map((upload, index) => (
                                                <Badge key={index} bg="secondary" className="me-2 mb-2">
                                                    {getFileIcon(upload.file_type)}
                                                    {upload.filename}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 3: Métadonnées - Adapté aux documents *//*}
                    <div className="form-section">
                        <h5 className="section-title">المعلومات الوصفية</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>اللغة</Form.Label>
                                    <Form.Select
                                        name="metadata.language"
                                        value={formData.metadata.language}
                                        onChange={handleChange}
                                    >
                                        <option value="ar">العربية</option>
                                        <option value="fr">الفرنسية</option>
                                        <option value="en">الإنجليزية</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>مستوى الأمان</Form.Label>
                                    <Form.Select
                                        name="metadata.security_level"
                                        value={formData.metadata.security_level}
                                        onChange={handleChange}
                                    >
                                        <option value="عادي">عادي</option>
                                        <option value="سري">سري</option>
                                        <option value="سري جداً">سري جداً</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>الوصف</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="document_description"
                                        value={formData.document_description}
                                        onChange={handleChange}
                                        placeholder="أدخل وصفاً للوثيقة"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ملخص</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        name="document_summary"
                                        value={formData.document_summary}
                                        onChange={handleChange}
                                        placeholder="أدخل ملخصاً مختصراً"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 4: Contrôle d'accès - Même pattern que ActivityForm *//*}
                    <div className="form-section">
                        <h5 className="section-title">إعدادات الوصول</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>مستوى الظهور</Form.Label>
                                    <Form.Select 
                                        name="access_control.visibility"
                                        value={formData.access_control.visibility}
                                        onChange={handleChange}
                                    >
                                        <option value="خاص">خاص</option>
                                        <option value="عام">عام</option>
                                        <option value="مستخدمين محددين">مستخدمين محددين</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>صلاحية التحميل</Form.Label>
                                    <Form.Select 
                                        name="access_control.download_permission"
                                        value={formData.access_control.download_permission}
                                        onChange={handleChange}
                                    >
                                        <option value="مسموح">مسموح</option>
                                        <option value="ممنوع">ممنوع</option>
                                        <option value="بطلب إذن">بطلب إذن</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Check
                                        type="checkbox"
                                        name="access_control.can_comment"
                                        checked={formData.access_control.can_comment}
                                        onChange={handleChange}
                                        label="السماح بالتعليقات"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* Sélection des utilisateurs pour "مستخدمين محددين" *//*}
                        {formData.access_control.visibility === 'مستخدمين محددين' && (
                            <Row>
                                <Col md={12}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>المستخدمون المصرح لهم</Form.Label>
                                        
                                        {/* Liste des utilisateurs sélectionnés *//*}
                                        {selectedUsers.length > 0 && (
                                            <div className="selected-users mb-3">
                                                <h6>المستخدمون المختارون:</h6>
                                                <div className="users-list">
                                                    {selectedUsers.map(user => (
                                                        <Badge key={user._id} bg="primary" className="me-2 mb-2 user-badge">
                                                            {user.name}
                                                            <span 
                                                                className="remove-user ms-2"
                                                                onClick={() => handleRemoveUser(user._id)}
                                                                style={{ cursor: 'pointer' }}
                                                            >
                                                                ×
                                                            </span>
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Sélection d'utilisateurs *//*}
                                        <Form.Select
                                            onChange={(e) => {
                                                const userId = e.target.value;
                                                if (userId) {
                                                    const user = usersForMention.find(u => u._id === userId);
                                                    if (user) handleAddUser(user);
                                                    e.target.value = '';
                                                }
                                            }}
                                            disabled={loadingUsers}
                                        >
                                            <option value="">اختر مستخدمًا للإضافة</option>
                                            {usersForMention
                                                .filter(user => !selectedUsers.find(u => u._id === user._id))
                                                .map(user => (
                                                    <option key={user._id} value={user._id}>
                                                        {user.name} - {user.current_career_plan}
                                                    </option>
                                                ))
                                            }
                                        </Form.Select>
                                        {loadingUsers && <small className="text-muted">جاري تحميل المستخدمين...</small>}
                                    </Form.Group>
                                </Col>
                            </Row>
                        )}
                    </div>
                </Modal.Body>

                <Modal.Footer>
                    <Button 
                        variant="secondary" 
                        onClick={handleClose}
                        disabled={isSubmitting}
                    >
                        إلغاء
                    </Button>
                    <Button 
                        variant="primary" 
                        type="submit"
                        disabled={isSubmitting || !isInitialized}
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner animation="border" size="sm" className="me-2" />
                                {documentToEdit ? 'جاري التحديث...' : 'جاري الرفع...'}
                            </>
                        ) : (
                            documentToEdit ? '💾 حفظ التغييرات' : '📤 رفع الوثيقة'
                        )}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default DocumentForm; */


/**********************Teste 100**************************************** */
/*
// components/library/LibraryForm.jsx - VERSION SIMPLIFIÉE
import React, { useState } from 'react';
import { Modal, Form, Button, Alert, Spinner } from 'react-bootstrap';

const LibraryForm = ({ show, onHide, documentToEdit = null, onSuccess }) => {
    const [formData, setFormData] = useState({
        document_title: '',
        document_type: '',
        document_category: '',
        document_description: '',
        visibility: 'private'
    });
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // ✅ RÉINITIALISATION
    const resetForm = () => {
        setFormData({
            document_title: '',
            document_type: '',
            document_category: '',
            document_description: '',
            visibility: 'private'
        });
        setFiles([]);
        setError('');
    };

    // ✅ INITIALISATION ÉDITION
    React.useEffect(() => {
        if (show && documentToEdit) {
            setFormData({
                document_title: documentToEdit.document_title || '',
                document_type: documentToEdit.document_type || '',
                document_category: documentToEdit.document_category || '',
                document_description: documentToEdit.document_description || '',
                visibility: documentToEdit.visibility || 'private'
            });
        } else if (show) {
            resetForm();
        }
    }, [show, documentToEdit]);

    // ✅ GESTION CHANGEMENTS
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFiles(Array.from(e.target.files));
    };

    // ✅ SOUMISSION
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const formDataToSend = new FormData();
            
            // Ajouter les données
            Object.keys(formData).forEach(key => {
                formDataToSend.append(key, formData[key]);
            });

            // Ajouter les fichiers
            files.forEach(file => {
                formDataToSend.append('files', file);
            });

            const url = documentToEdit 
                ? `/api/library/${documentToEdit._id}`
                : '/api/library';
            
            const method = documentToEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formDataToSend
            });

            const result = await response.json();

            if (result.success) {
                onSuccess();
                onHide();
                resetForm();
            } else {
                setError(result.errors?.[0]?.msg || 'حدث خطأ');
            }

        } catch (err) {
            setError('حدث خطأ في الإتصال');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        resetForm();
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>
                    {documentToEdit ? 'تعديل الوثيقة' : 'إضافة وثيقة جديدة'}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body>
                    {error && <Alert variant="danger">{error}</Alert>}

                    <Form.Group className="mb-3">
                        <Form.Label>عنوان الوثيقة *</Form.Label>
                        <Form.Control
                            type="text"
                            name="document_title"
                            value={formData.document_title}
                            onChange={handleChange}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>نوع الوثيقة *</Form.Label>
                        <Form.Control
                            type="text"
                            name="document_type"
                            value={formData.document_type}
                            onChange={handleChange}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>التصنيف *</Form.Label>
                        <Form.Control
                            type="text"
                            name="document_category"
                            value={formData.document_category}
                            onChange={handleChange}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>الوصف</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="document_description"
                            value={formData.document_description}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>مستوى الظهور</Form.Label>
                        <Form.Select
                            name="visibility"
                            value={formData.visibility}
                            onChange={handleChange}
                        >
                            <option value="private">خاص</option>
                            <option value="public">عام</option>
                            <option value="restricted">مقيد</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>
                            {documentToEdit ? 'إضافة ملفات (اختياري)' : 'الملفات *'}
                        </Form.Label>
                        <Form.Control
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            required={!documentToEdit}
                        />
                        <Form.Text className="text-muted">
                            يمكنك اختيار عدة ملفات. لا يوجد حد أقصى للحجم.
                        </Form.Text>
                        
                        {files.length > 0 && (
                            <div className="mt-2">
                                <small>
                                    {files.length} ملف محدد
                                </small>
                            </div>
                        )}
                    </Form.Group>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        إلغاء
                    </Button>
                    <Button variant="primary" type="submit" disabled={loading}>
                        {loading ? (
                            <>
                                <Spinner size="sm" className="me-2" />
                                {documentToEdit ? 'جاري التحديث...' : 'جاري الإضافة...'}
                            </>
                        ) : (
                            documentToEdit ? 'تحديث' : 'إضافة'
                        )}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default LibraryForm; */

/**************************OK finis************************************ */
// components/library/LibraryForm.jsx - VERSION CORRIGÉE
/*import React, { useState } from 'react';
import { Modal, Form, Button, Alert, Spinner, Row, Col } from 'react-bootstrap';
import './LibraryForm.css';

const LibraryForm = ({ show, onHide, documentToEdit = null, onSuccess }) => {
    const [formData, setFormData] = useState({
        document_title: '',
        document_category: '',
        document_description: '',
        Number_Document: '',
        Date_document: '',
        organisme: '',
        status: 'ساري المفعول'
    });
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // ✅ LISTES DÉROULANTES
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

    const statusOptions = [
        'ساري المفعول',
        'انتهى به العمل', 
        'ملغى'
    ];

    // ✅ RÉINITIALISATION
    const resetForm = () => {
        setFormData({
            document_title: '',
            document_category: '',
            document_description: '',
            Number_Document: '',
            Date_document: '',
            organisme: '',
            status: 'ساري المفعول'
        });
        setFiles([]);
        setError('');
    };

    // ✅ INITIALISATION ÉDITION
    React.useEffect(() => {
        if (show && documentToEdit) {
            setFormData({
                document_title: documentToEdit.document_title || '',
                document_category: documentToEdit.document_category || '',
                document_description: documentToEdit.document_description || '',
                Number_Document: documentToEdit.Number_Document || '',
                Date_document: documentToEdit.Date_document ? 
                    new Date(documentToEdit.Date_document).toISOString().split('T')[0] : '',
                organisme: documentToEdit.organisme || '',
                status: documentToEdit.status || 'ساري المفعول'
            });
        } else if (show) {
            resetForm();
        }
    }, [show, documentToEdit]);

    // ✅ GESTION CHANGEMENTS
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFiles(Array.from(e.target.files));
    };

    // ✅ SOUMISSION
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const formDataToSend = new FormData();
            
            // Ajouter les données
            Object.keys(formData).forEach(key => {
                formDataToSend.append(key, formData[key]);
            });

            // Ajouter les fichiers
            files.forEach(file => {
                formDataToSend.append('files', file);
            });

            const url = documentToEdit 
                ? `/api/library/${documentToEdit._id}`
                : '/api/library';
            
            const method = documentToEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formDataToSend
            });

            const result = await response.json();

            if (result.success) {
                onSuccess();
                onHide();
                resetForm();
            } else {
                setError(result.errors?.[0]?.msg || 'حدث خطأ');
            }

        } catch (err) {
            setError('حدث خطأ في الإتصال');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        resetForm();
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>
                    {documentToEdit ? 'تعديل الوثيقة' : 'إضافة وثيقة جديدة'}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body>
                    {error && <Alert variant="danger">{error}</Alert>}

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>عنوان الوثيقة *</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="document_title"
                                    value={formData.document_title}
                                    onChange={handleChange}
                                    required
                                />
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>رقم الوثيقة *</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="Number_Document"
                                    value={formData.Number_Document}
                                    onChange={handleChange}
                                    required
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>تصنيف الوثيقة *</Form.Label>
                                <Form.Select
                                    name="document_category"
                                    value={formData.document_category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">اختر التصنيف</option>
                                    {documentCategories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>الهيئة *</Form.Label>
                                <Form.Select
                                    name="organisme"
                                    value={formData.organisme}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">اختر الهيئة</option>
                                    {organismes.map(org => (
                                        <option key={org} value={org}>{org}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>تاريخ الوثيقة *</Form.Label>
                                <Form.Control
                                    type="date"
                                    name="Date_document"
                                    value={formData.Date_document}
                                    onChange={handleChange}
                                    required
                                />
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>الحالة</Form.Label>
                                <Form.Select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    {statusOptions.map(status => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Form.Group className="mb-3">
                        <Form.Label>الوصف</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="document_description"
                            value={formData.document_description}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>
                            {documentToEdit ? 'إضافة ملفات (اختياري)' : 'الملفات *'}
                        </Form.Label>
                        <Form.Control
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            required={!documentToEdit}
                        />
                        <Form.Text className="text-muted">
                            يمكنك اختيار عدة ملفات. لا يوجد حد أقصى للحجم.
                        </Form.Text>
                        
                        {files.length > 0 && (
                            <div className="mt-2">
                                <small>
                                    {files.length} ملف محدد
                                </small>
                            </div>
                        )}
                    </Form.Group>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        إلغاء
                    </Button>
                    <Button variant="primary" type="submit" disabled={loading}>
                        {loading ? (
                            <>
                                <Spinner size="sm" className="me-2" />
                                {documentToEdit ? 'جاري التحديث...' : 'جاري الإضافة...'}
                            </>
                        ) : (
                            documentToEdit ? 'تحديث' : 'إضافة'
                        )}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default LibraryForm; */

/*******************Avec Mise a jour en temps reel pour stat**************************************** */

// components/library/LibraryForm.jsx - VERSION COMPLÈTEMENT AMÉLIORÉE
import React, { useState } from 'react';
import { Modal, Form, Button, Alert, Spinner, Row, Col, Badge } from 'react-bootstrap';
import './LibraryForm.css';

const LibraryForm = ({ show, onHide, documentToEdit = null, onSuccess }) => {
    const [formData, setFormData] = useState({
        document_title: '',
        document_category: '',
        document_description: '',
        Number_Document: '',
        Date_document: '',
        organisme: '',
        status: 'ساري المفعول'
    });
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [filePreviews, setFilePreviews] = useState([]);

    // ✅ LISTES DÉROULANTES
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

    const statusOptions = [
        'ساري المفعول',
        'انتهى به العمل', 
        'ملغى'
    ];

    // ✅ RÉINITIALISATION
    const resetForm = () => {
        setFormData({
            document_title: '',
            document_category: '',
            document_description: '',
            Number_Document: '',
            Date_document: '',
            organisme: '',
            status: 'ساري المفعول'
        });
        setFiles([]);
        setFilePreviews([]);
        setError('');
    };

    // ✅ INITIALISATION ÉDITION
    React.useEffect(() => {
        if (show && documentToEdit) {
            setFormData({
                document_title: documentToEdit.document_title || '',
                document_category: documentToEdit.document_category || '',
                document_description: documentToEdit.document_description || '',
                Number_Document: documentToEdit.Number_Document || '',
                Date_document: documentToEdit.Date_document ? 
                    new Date(documentToEdit.Date_document).toISOString().split('T')[0] : '',
                organisme: documentToEdit.organisme || '',
                status: documentToEdit.status || 'ساري المفعول'
            });
            setFilePreviews(documentToEdit.files || []);
        } else if (show) {
            resetForm();
        }
    }, [show, documentToEdit]);

    // ✅ GESTION CHANGEMENTS
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // ✅ GESTION FICHIERS AVEC PRÉVISUALISATION
    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles(selectedFiles);

        // Créer des prévisualisations pour les nouveaux fichiers
        const newPreviews = selectedFiles.map(file => ({
            originalName: file.name,
            fileSize: file.size,
            fileType: file.type,
            isNew: true
        }));

        setFilePreviews(prev => [...prev, ...newPreviews]);
    };

    // ✅ SUPPRIMER UN FICHIER DE LA PRÉVISUALISATION
    const removeFile = (index) => {
        const updatedFiles = [...files];
        const updatedPreviews = [...filePreviews];

        // Si c'est un nouveau fichier, le supprimer du tableau files
        if (updatedPreviews[index].isNew) {
            updatedFiles.splice(index - (filePreviews.length - files.length), 1);
        }

        updatedPreviews.splice(index, 1);
        setFiles(updatedFiles);
        setFilePreviews(updatedPreviews);
    };

    // ✅ FORMATER LA TAILLE DU FICHIER
    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // ✅ VALIDATION DU FORMULAIRE
    const validateForm = () => {
        if (!formData.document_title.trim()) {
            setError('عنوان الوثيقة مطلوب');
            return false;
        }
        if (!formData.document_category) {
            setError('تصنيف الوثيقة مطلوب');
            return false;
        }
        if (!formData.Number_Document.trim()) {
            setError('رقم الوثيقة مطلوب');
            return false;
        }
        if (!formData.Date_document) {
            setError('تاريخ الوثيقة مطلوب');
            return false;
        }
        if (!formData.organisme) {
            setError('الهيئة مطلوبة');
            return false;
        }
        if (!documentToEdit && files.length === 0) {
            setError('المرجو إرفاق ملف واحد على الأقل');
            return false;
        }
        return true;
    };

    // ✅ SOUMISSION AMÉLIORÉE AVEC ÉVÉNEMENTS
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Validation
        if (!validateForm()) {
            setLoading(false);
            return;
        }

        try {
            const formDataToSend = new FormData();
            
            // Ajouter les données
            Object.keys(formData).forEach(key => {
                if (formData[key]) {
                    formDataToSend.append(key, formData[key]);
                }
            });

            // Ajouter les fichiers
            files.forEach(file => {
                formDataToSend.append('files', file);
            });

            const url = documentToEdit 
                ? `/api/library/${documentToEdit._id}`
                : '/api/library';
            
            const method = documentToEdit ? 'PUT' : 'POST';

            console.log('🟢 Envoi du formulaire...', {
                url,
                method,
                data: Object.fromEntries(formDataToSend.entries())
            });

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formDataToSend
            });

            const result = await response.json();

            if (result.success) {
                console.log('✅ Formulaire soumis avec succès');

                // ✅ DÉCLENCHER LES ÉVÉNEMENTS POUR METTRE À JOUR LES STATS
                window.dispatchEvent(new CustomEvent('libraryFormSubmitted', {
                    detail: {
                        action: documentToEdit ? 'updated' : 'created',
                        document: result.library
                    }
                }));

                window.dispatchEvent(new CustomEvent('libraryUpdated'));
                window.dispatchEvent(new CustomEvent('statsShouldUpdate'));

                // Notifier le parent
                onSuccess(result.library);
                onHide();
                resetForm();

                // Afficher un message de succès
                if (typeof window.showSuccessMessage === 'function') {
                    window.showSuccessMessage(
                        documentToEdit ? 'تم تحديث الوثيقة بنجاح' : 'تم إنشاء الوثيقة بنجاح'
                    );
                }

            } else {
                const errorMsg = result.errors?.[0]?.msg || 'حدث خطأ غير متوقع';
                setError(errorMsg);
                console.error('❌ Erreur soumission:', errorMsg);
            }

        } catch (err) {
            console.error('❌ Erreur réseau:', err);
            setError('حدث خطأ في الإتصال بالخادم');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        resetForm();
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered>
            <Modal.Header closeButton className="bg-light">
                <Modal.Title className="fw-bold text-primary">
                    {documentToEdit ? '✏️ تعديل الوثيقة' : '📄 إضافة وثيقة جديدة'}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                    {error && (
                        <Alert variant="danger" className="d-flex align-items-center">
                            <i className="fas fa-exclamation-triangle me-2"></i>
                            {error}
                        </Alert>
                    )}

                    <div className="border-bottom pb-3 mb-3">
                        <h6 className="text-muted mb-3">
                            <i className="fas fa-info-circle me-2"></i>
                            المعلومات الأساسية
                        </h6>
                        
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        عنوان الوثيقة *
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="document_title"
                                        value={formData.document_title}
                                        onChange={handleChange}
                                        required
                                        placeholder="أدخل عنوان الوثيقة..."
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        رقم الوثيقة *
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="Number_Document"
                                        value={formData.Number_Document}
                                        onChange={handleChange}
                                        required
                                        placeholder="أدخل رقم الوثيقة..."
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        تصنيف الوثيقة *
                                    </Form.Label>
                                    <Form.Select
                                        name="document_category"
                                        value={formData.document_category}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">اختر التصنيف...</option>
                                        {documentCategories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        الهيئة *
                                    </Form.Label>
                                    <Form.Select
                                        name="organisme"
                                        value={formData.organisme}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">اختر الهيئة...</option>
                                        {organismes.map(org => (
                                            <option key={org} value={org}>{org}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        تاريخ الوثيقة *
                                    </Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="Date_document"
                                        value={formData.Date_document}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        الحالة
                                    </Form.Label>
                                    <Form.Select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        {statusOptions.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">
                                الوصف
                            </Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="document_description"
                                value={formData.document_description}
                                onChange={handleChange}
                                placeholder="أدخل وصفاً للوثيقة (اختياري)..."
                            />
                        </Form.Group>
                    </div>

                    <div className="border-bottom pb-3 mb-3">
                        <h6 className="text-muted mb-3">
                            <i className="fas fa-paperclip me-2"></i>
                            الملفات المرفقة
                        </h6>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">
                                {documentToEdit ? 'إضافة ملفات جديدة' : 'الملفات *'}
                            </Form.Label>
                            <Form.Control
                                type="file"
                                multiple
                                onChange={handleFileChange}
                                required={!documentToEdit && files.length === 0}
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                            />
                            <Form.Text className="text-muted">
                                يمكنك اختيار عدة ملفات. الأنواع المسموحة: PDF, Word, Excel, PowerPoint, صور، نصوص
                            </Form.Text>
                        </Form.Group>

                        {/* PRÉVISUALISATION DES FICHIERS */}
                        {filePreviews.length > 0 && (
                            <div className="mt-3">
                                <h6 className="fw-semibold mb-2">الملفات المحددة:</h6>
                                <div className="file-previews">
                                    {filePreviews.map((file, index) => (
                                        <div key={index} className="file-preview-item d-flex justify-content-between align-items-center p-2 border rounded mb-2">
                                            <div className="d-flex align-items-center">
                                                <i className={`fas ${
                                                    file.fileType?.includes('pdf') ? 'fa-file-pdf text-danger' :
                                                    file.fileType?.includes('word') || file.fileType?.includes('document') ? 'fa-file-word text-primary' :
                                                    file.fileType?.includes('excel') || file.fileType?.includes('spreadsheet') ? 'fa-file-excel text-success' :
                                                    file.fileType?.includes('powerpoint') || file.fileType?.includes('presentation') ? 'fa-file-powerpoint text-warning' :
                                                    file.fileType?.includes('image') ? 'fa-file-image text-info' :
                                                    'fa-file text-secondary'
                                                } me-2`}></i>
                                                <div>
                                                    <div className="fw-medium">{file.originalName}</div>
                                                    <small className="text-muted">
                                                        {formatFileSize(file.fileSize)}
                                                        {file.isNew && (
                                                            <Badge bg="success" className="ms-2">جديد</Badge>
                                                        )}
                                                    </small>
                                                </div>
                                            </div>
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() => removeFile(index)}
                                            >
                                                <i className="fas fa-times"></i>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <Alert variant="info" className="mb-0">
                        <i className="fas fa-info-circle me-2"></i>
                        الحقول marked with * are required
                    </Alert>
                </Modal.Body>

                <Modal.Footer className="bg-light">
                    <Button variant="outline-secondary" onClick={handleClose} disabled={loading}>
                        <i className="fas fa-times me-2"></i>
                        إلغاء
                    </Button>
                    <Button 
                        variant="primary" 
                        type="submit" 
                        disabled={loading}
                        className="px-4"
                    >
                        {loading ? (
                            <>
                                <Spinner size="sm" className="me-2" />
                                {documentToEdit ? 'جاري التحديث...' : 'جاري الإضافة...'}
                            </>
                        ) : (
                            <>
                                <i className={`fas ${documentToEdit ? 'fa-save' : 'fa-plus'} me-2`}></i>
                                {documentToEdit ? 'تحديث' : 'إضافة'}
                            </>
                        )}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default LibraryForm;