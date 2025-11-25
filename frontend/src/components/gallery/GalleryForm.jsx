import React, { useState } from 'react';
import { Modal, Form, Button, Alert, Spinner, Row, Col, Badge } from 'react-bootstrap';
import './GalleryForm.css';

const GalleryForm = ({ show, onHide, eventToEdit = null, onSuccess }) => {
    const [formData, setFormData] = useState({
        event_title: '',
        event_date: '',
        event_location: '',
        event_description: '',
        event_type: '',
        tags: ''
    });
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [filePreviews, setFilePreviews] = useState([]);

    const eventTypes = [
        'أيام تكوينية',
        'أيام دراسية',
        'ندوات',
        'زيارات ميدانية',
        
        'أخرى'
    ];

    const resetForm = () => {
        setFormData({
            event_title: '',
            event_date: '',
            event_location: '',
            event_description: '',
            event_type: '',
            tags: ''
        });
        setFiles([]);
        setFilePreviews([]);
        setError('');
    };

    React.useEffect(() => {
        if (show && eventToEdit) {
            setFormData({
                event_title: eventToEdit.event_title || '',
                event_date: eventToEdit.event_date ? 
                    new Date(eventToEdit.event_date).toISOString().split('T')[0] : '',
                event_location: eventToEdit.event_location || '',
                event_description: eventToEdit.event_description || '',
                event_type: eventToEdit.event_type || '',
                tags: eventToEdit.tags?.join(', ') || ''
            });
            setFilePreviews(eventToEdit.media_files || []);
        } else if (show) {
            resetForm();
        }
    }, [show, eventToEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles(selectedFiles);

        const newPreviews = selectedFiles.map(file => ({
            originalName: file.name,
            fileSize: file.size,
            fileType: file.type,
            media_type: file.type.startsWith('image/') ? 'image' : 'video',
            isNew: true
        }));

        setFilePreviews(prev => [...prev, ...newPreviews]);
    };

    const removeFile = (index) => {
        const updatedFiles = [...files];
        const updatedPreviews = [...filePreviews];

        if (updatedPreviews[index].isNew) {
            updatedFiles.splice(index - (filePreviews.length - files.length), 1);
        }

        updatedPreviews.splice(index, 1);
        setFiles(updatedFiles);
        setFilePreviews(updatedPreviews);
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const validateForm = () => {
        if (!formData.event_title.trim()) {
            setError('عنوان المناسبة مطلوب');
            return false;
        }
        if (!formData.event_date) {
            setError('تاريخ المناسبة مطلوب');
            return false;
        }
        if (!formData.event_location.trim()) {
            setError('موقع المناسبة مطلوب');
            return false;
        }
        if (!formData.event_type) {
            setError('نوع المناسبة مطلوب');
            return false;
        }
        if (!eventToEdit && files.length === 0) {
            setError('المرجو إرفاق ملف وسائط واحد على الأقل');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!validateForm()) {
            setLoading(false);
            return;
        }

        try {
            const formDataToSend = new FormData();
            
            Object.keys(formData).forEach(key => {
                if (formData[key]) {
                    formDataToSend.append(key, formData[key]);
                }
            });

            files.forEach(file => {
                formDataToSend.append('media_files', file);
            });

            const url = eventToEdit 
                ? `/api/gallery/${eventToEdit._id}`
                : '/api/gallery';
            
            const method = eventToEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formDataToSend
            });

            const result = await response.json();

            if (result.success) {
                onSuccess(result.gallery || result.event);
                onHide();
                resetForm();
            } else {
                const errorMsg = result.errors?.[0]?.msg || 'حدث خطأ غير متوقع';
                setError(errorMsg);
            }

        } catch (err) {
            console.error('❌ Erreur soumission:', err);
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
        <Modal show={show} onHide={handleClose} size="lg" centered className="cinema-form-modal">
            <Modal.Header closeButton className="cinema-modal-header">
                <Modal.Title className="fw-bold">
                    {eventToEdit ? '✏️ تعديل المناسبة' : '🎬 إضافة مناسبة جديدة'}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                    {error && (
                        <Alert variant="danger" className="d-flex align-items-center">
                            <span className="alert-icon">⚠️</span>
                            {error}
                        </Alert>
                    )}

                    <div className="form-section">
                        <h6 className="section-title">📝 المعلومات الأساسية</h6>
                        
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        عنوان المناسبة *
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="event_title"
                                        value={formData.event_title}
                                        onChange={handleChange}
                                        required
                                        placeholder="أدخل عنوان المناسبة..."
                                        className="cinema-input"
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        نوع المناسبة *
                                    </Form.Label>
                                    <Form.Select
                                        name="event_type"
                                        value={formData.event_type}
                                        onChange={handleChange}
                                        required
                                        className="cinema-select"
                                    >
                                        <option value="">اختر نوع المناسبة...</option>
                                        {eventTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        تاريخ المناسبة *
                                    </Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="event_date"
                                        value={formData.event_date}
                                        onChange={handleChange}
                                        required
                                        className="cinema-input"
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold">
                                        موقع المناسبة *
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="event_location"
                                        value={formData.event_location}
                                        onChange={handleChange}
                                        required
                                        placeholder="أدخل موقع المناسبة..."
                                        className="cinema-input"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">
                                وصف المناسبة
                            </Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="event_description"
                                value={formData.event_description}
                                onChange={handleChange}
                                placeholder="أدخل وصفاً للمناسبة (اختياري)..."
                                className="cinema-textarea"
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">
                                الوسوم
                            </Form.Label>
                            <Form.Control
                                type="text"
                                name="tags"
                                value={formData.tags}
                                onChange={handleChange}
                                placeholder="أدخل الوسوم مفصولة بفاصلة (اختياري)..."
                                className="cinema-input"
                            />
                        </Form.Group>
                    </div>

                    <div className="form-section">
                        <h6 className="section-title">📁 الوسائط المتعددة</h6>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">
                                {eventToEdit ? 'إضافة وسائط جديدة' : 'الوسائط *'}
                            </Form.Label>
                            <Form.Control
                                type="file"
                                multiple
                                onChange={handleFileChange}
                                required={!eventToEdit && files.length === 0}
                                accept=".jpg,.jpeg,.png,.gif,.webp,.mp4,.mkv,.avi,.mov,.wmv"
                                className="cinema-file-input"
                            />
                            <Form.Text className="text-muted">
                                يمكنك اختيار عدة ملفات. الصور: JPEG, PNG, GIF, WebP. الفيديوهات: MP4, MKV, AVI, MOV, WMV
                            </Form.Text>
                        </Form.Group>

                        {filePreviews.length > 0 && (
                            <div className="file-previews-section">
                                <h6 className="fw-semibold mb-2">الملفات المحددة:</h6>
                                <div className="file-previews">
                                    {filePreviews.map((file, index) => (
                                        <div key={index} className="file-preview-item">
                                            <div className="file-info">
                                                <span className={`file-icon ${
                                                    file.media_type === 'video' ? 'video' : 'image'
                                                }`}>
                                                    {file.media_type === 'video' ? '🎥' : '🖼️'}
                                                </span>
                                                <div className="file-details">
                                                    <div className="file-name">{file.originalName}</div>
                                                    <small className="file-meta">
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
                                                className="remove-btn"
                                            >
                                                ✕
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </Modal.Body>

                <Modal.Footer className="cinema-modal-footer">
                    <Button 
                        variant="outline-secondary" 
                        onClick={handleClose} 
                        disabled={loading}
                        className="cinema-btn"
                    >
                        إلغاء
                    </Button>
                    <Button 
                        variant="primary" 
                        type="submit" 
                        disabled={loading}
                        className="cinema-btn submit-btn"
                    >
                        {loading ? (
                            <>
                                <Spinner size="sm" className="me-2" />
                                {eventToEdit ? 'جاري التحديث...' : 'جاري الإضافة...'}
                            </>
                        ) : (
                            <>
                                <span className="btn-icon">
                                    {eventToEdit ? '💾' : '➕'}
                                </span>
                                {eventToEdit ? 'تحديث' : 'إضافة'}
                            </>
                        )}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default GalleryForm;