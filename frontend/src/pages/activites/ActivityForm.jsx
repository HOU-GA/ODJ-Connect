
// pages/activities/ActivityForm.jsx - VERSION COMPLÈTE AVEC AMÉLIORATIONS UPLOAD MULTIPLE
/*
import React, { useState, useEffect, useRef } from 'react'
import { Form, Button, Row, Col, Spinner, Alert, Modal, InputGroup } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { createActivity, updateActivity, getUsersForMention } from '../../JS/actions/ActivityAction'
import Avatar from '../../components/Avatar/Avatar'
import './ActivityForm.css'

const ActivityForm = ({ show, onHide, activityToEdit = null, onSuccess }) => {
    const dispatch = useDispatch()
    const activityState = useSelector(state => state.activityReducer)
    const auth = useSelector(state => state.authReducer)
    
    // ✅ ÉTATS POUR LA GESTION DES UTILISATEURS
    const [usersForMention, setUsersForMention] = useState([])
    const [filteredUsers, setFilteredUsers] = useState([])
    const [showUserSelector, setShowUserSelector] = useState(false)
    const [selectedUsers, setSelectedUsers] = useState([])
    const [loadingUsers, setLoadingUsers] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    
    // ✅ ÉTATS POUR LES FICHIERS
    const [uploadedFiles, setUploadedFiles] = useState([])
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef(null)

    // ✅ ÉTAT PRINCIPAL DU FORMULAIRE
    const [formData, setFormData] = useState({
        activity_subject: '',
        general_activity: '',
        activity_type: '',
        description: '',
        notes: '',
        visibility: 'خاص',
        start_date: '',
        end_date: '',
        start_time: '',
        end_time: '',
        identified_users_ids: []
    })

    const [errors, setErrors] = useState({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isInitialized, setIsInitialized] = useState(false)

    // ✅ FONCTION DE RÉINITIALISATION
    const resetForm = () => {
        setFormData({
            activity_subject: '',
            general_activity: '',
            activity_type: '',
            description: '',
            notes: '',
            visibility: 'خاص',
            start_date: '',
            end_date: '',
            start_time: '',
            end_time: '',
            identified_users_ids: []
        })
        setSelectedUsers([])
        setUploadedFiles([])
        setSearchTerm('')
        setErrors({})
    }

    // ✅ CORRECTION CRITIQUE : Reset et remplissage COMPLET du formulaire
    useEffect(() => {
        console.log('🔄 ActivityForm useEffect déclenché')
        console.log('📋 show:', show)
        console.log('📋 activityToEdit:', activityToEdit)
        console.log('📋 activityToEdit ID:', activityToEdit?._id)
        console.log('📋 activityToEdit COMPLET:', JSON.stringify(activityToEdit, null, 2))
        
        if (show) {
            // ✅ Réinitialiser l'état d'initialisation
            setIsInitialized(false)
            
            if (activityToEdit && activityToEdit._id) {
                // ✅ MODE ÉDITION - REMPLIR AVEC TOUTES LES DONNÉES EXISTANTES
                console.log('🎯 MODE ÉDITION - Remplissage COMPLET du formulaire')
                
                // ✅ FORMATER LES DATES POUR LES INPUTS HTML
                const formatDateForInput = (dateString) => {
                    if (!dateString) return ""
                    try {
                        // Si c'est déjà au bon format
                        if (typeof dateString === 'string' && dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
                            return dateString
                        }
                        // Convertir depuis un objet Date ou ISO string
                        const date = new Date(dateString)
                        if (isNaN(date.getTime())) {
                            console.warn('❌ Date invalide:', dateString)
                            return ""
                        }
                        const year = date.getFullYear()
                        const month = String(date.getMonth() + 1).padStart(2, '0')
                        const day = String(date.getDate()).padStart(2, '0')
                        return `${year}-${month}-${day}`
                    } catch (error) {
                        console.error('❌ Erreur formatage date:', error, 'dateString:', dateString)
                        return ""
                    }
                }

                // ✅ PRÉPARER TOUTES LES DONNÉES POUR LE FORMULAIRE
                const preparedData = {
                    activity_subject: activityToEdit.activity_subject || "",
                    general_activity: activityToEdit.general_activity || "",
                    activity_type: activityToEdit.activity_type || "",
                    description: activityToEdit.description || "",
                    notes: activityToEdit.notes || "",
                    visibility: activityToEdit.visibility || "خاص",
                    
                    // ✅ FORMATAGE CRITIQUE DES DATES
                    start_date: formatDateForInput(activityToEdit.start_date),
                    end_date: formatDateForInput(activityToEdit.end_date),
                    
                    start_time: activityToEdit.start_time || "",
                    end_time: activityToEdit.end_time || "",
                    identified_users_ids: activityToEdit.identified_users?.map(u => u.user?._id || u.user) || []
                }

                console.log('✅ Données préparées pour formulaire:', preparedData)
                console.log('📅 Dates formatées - début:', preparedData.start_date, 'fin:', preparedData.end_date)
                console.log('⏰ Heures - début:', preparedData.start_time, 'fin:', preparedData.end_time)
                
                // Mettre à jour le state du formulaire
                setFormData(preparedData)
                
                // ✅ FORMATER LES UTILISATEURS SÉLECTIONNÉS
                const formattedSelectedUsers = activityToEdit.identified_users?.map(user => {
                    // Gérer les différents formats d'utilisateurs
                    const userData = user.user || user
                    return {
                        _id: userData._id || userData.user?._id,
                        name: userData.name || userData.user?.name || 'Utilisateur inconnu',
                        profile_picture: userData.profile_picture || userData.user?.profile_picture,
                        current_career_plan: userData.current_career_plan || userData.user?.current_career_plan,
                        email: userData.email || userData.user?.email_address,
                        current: userData.current || userData.user?.current_career_plan
                    }
                }).filter(user => user._id) || [] // Filtrer les utilisateurs sans ID
                
                console.log('👥 Utilisateurs sélectionnés formatés:', formattedSelectedUsers)
                setSelectedUsers(formattedSelectedUsers)

                // ✅ GESTION DES FICHIERS UPLOADÉS
                const existingUploads = activityToEdit.uploads || []
                console.log('📁 Fichiers existants:', existingUploads)
                setUploadedFiles(existingUploads)

                setIsInitialized(true)
                
                // ✅ LOG DE CONFIRMATION DÉTAILLÉ
                console.log('📋 Formulaire COMPLÈTEMENT REMPLI avec:')
                console.log('   📌 Sujet:', preparedData.activity_subject)
                console.log('   📌 Activité générale:', preparedData.general_activity)
                console.log('   📌 Type:', preparedData.activity_type)
                console.log('   📌 Description:', preparedData.description)
                console.log('   📌 Notes:', preparedData.notes)
                console.log('   📌 Visibilité:', preparedData.visibility)
                console.log('   📌 Date début:', preparedData.start_date)
                console.log('   📌 Date fin:', preparedData.end_date)
                console.log('   📌 Heure début:', preparedData.start_time)
                console.log('   📌 Heure fin:', preparedData.end_time)
                console.log('   👥 Utilisateurs:', formattedSelectedUsers.length)
                console.log('   📁 Fichiers:', existingUploads.length)
                
            } else {
                // ✅ MODE CRÉATION - FORMULAIRE VIDE
                console.log('🆕 MODE CRÉATION - Formulaire vide')
                resetForm()
                setIsInitialized(true)
            }
            
            // Réinitialiser les erreurs
            setErrors({})
        } else {
            // Quand le modal se ferme, réinitialiser
            setIsInitialized(false)
        }
    }, [show, activityToEdit])

    // ✅ CHARGER LES UTILISATEURS POUR MENTION
    useEffect(() => {
        const loadUsers = async () => {
            if (!show) return
            
            setLoadingUsers(true)
            try {
                console.log('🟢 ActivityForm - Chargement des utilisateurs...')
                const users = await dispatch(getUsersForMention())
                
                console.log('👥 Utilisateurs chargés:', users?.length)
                
                setUsersForMention(users || [])
                setFilteredUsers(users || [])
            } catch (error) {
                console.error('❌ Erreur chargement utilisateurs:', error)
                setUsersForMention([])
                setFilteredUsers([])
            } finally {
                setLoadingUsers(false)
            }
        }
        
        if (show) {
            loadUsers()
        }
    }, [show, dispatch])

    // ✅ FILTRER LES UTILISATEURS
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredUsers(usersForMention)
        } else {
            const searchLower = searchTerm.toLowerCase()
            const filtered = usersForMention.filter(user => {
                const nameMatch = user.name?.toLowerCase().includes(searchLower)
                const currentMatch = user.current?.toLowerCase().includes(searchLower)
                const emailMatch = user.email?.toLowerCase().includes(searchLower)
                const careerMatch = user.current_career_plan?.toLowerCase().includes(searchLower)
                
                return nameMatch || currentMatch || emailMatch || careerMatch
            })
            setFilteredUsers(filtered)
        }
    }, [searchTerm, usersForMention])

    // ✅ GESTION DES CHANGEMENTS DE CHAMPS
    const handleChange = (e) => {
        const { name, value } = e.target
        console.log(`📝 Changement champ ${name}:`, value)
        
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
        
        // Effacer l'erreur du champ quand l'utilisateur tape
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }))
        }
    }

    // ✅ GESTION DU CHANGEMENT D'ACTIVITÉ GÉNÉRALE
    const handleGeneralActivityChange = (e) => {
        const generalActivity = e.target.value
        setFormData({
            ...formData,
            general_activity: generalActivity,
            activity_type: ""
        })
    }

    // ✅ VALIDATION DU FORMULAIRE
    const validateForm = () => {
        const newErrors = {}
        
        if (!formData.activity_subject.trim()) {
            newErrors.activity_subject = 'الموضوع مطلوب'
        }
        if (!formData.general_activity) {
            newErrors.general_activity = 'النشاط العام مطلوب'
        }
        if (!formData.activity_type) {
            newErrors.activity_type = 'نوع النشاط مطلوب'
        }
        if (!formData.start_date) {
            newErrors.start_date = 'تاريخ البداية مطلوب'
        }
        if (!formData.end_date) {
            newErrors.end_date = 'تاريخ النهاية مطلوب'
        }
        if (!formData.start_time) {
            newErrors.start_time = 'وقت البداية مطلوب'
        }
        if (!formData.end_time) {
            newErrors.end_time = 'وقت النهاية مطلوب'
        }

        // Validation des dates
        if (formData.start_date && formData.end_date) {
            const startDate = new Date(formData.start_date)
            const endDate = new Date(formData.end_date)
            if (endDate < startDate) {
                newErrors.end_date = 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية'
            }
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // ✅ FONCTIONS POUR LA GESTION DES UTILISATEURS
    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value)
    }

    const resetSearch = () => {
        setSearchTerm('')
        setFilteredUsers(usersForMention)
    }

    const handleUserSelection = (user) => {
        const isSelected = selectedUsers.find(u => u._id === user._id)
        if (isSelected) {
            setSelectedUsers(selectedUsers.filter(u => u._id !== user._id))
        } else {
            setSelectedUsers([...selectedUsers, user])
        }
    }

    const removeSelectedUser = (userId) => {
        setSelectedUsers(selectedUsers.filter(u => u._id !== userId))
    }

    const getUserPosition = (user) => {
        return user.current || user.current_career_plan || 'المنصب غير محدد'
    }

    // ✅ AMÉLIORATION : GESTION UPLOAD MULTIPLE AVEC LIMITE
    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) return;

        console.log(`📁 ${files.length} fichier(s) sélectionné(s)`);
        
        // ✅ VÉRIFIER LA LIMITE DE 20 FICHIERS
        const totalFiles = uploadedFiles.length + files.length;
        if (totalFiles > 20) {
            alert('❌ الحد الأقصى المسموح به هو 20 ملف. لديك بالفعل ' + uploadedFiles.length + ' ملف(ملفات)');
            return;
        }

        setIsUploading(true);
        
        try {
            const newFiles = files.map(file => {
                // ✅ CRÉER UN OBJET FICHIER COMPLET
                const fileObject = {
                    filename: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.name}`,
                    originalName: file.name,
                    file_url: URL.createObjectURL(file),
                    file_type: getFileType(file.type),
                    file_size: file.size,
                    upload_date: new Date().toISOString(),
                    file_object: file, // Pour l'upload réel
                    mime_type: file.type
                };
                
                console.log('✅ Fichier préparé:', {
                    nom: fileObject.originalName,
                    type: fileObject.file_type,
                    taille: fileObject.file_size
                });
                
                return fileObject;
            });
            
            setUploadedFiles(prev => [...prev, ...newFiles]);
            console.log(`🎉 ${newFiles.length} fichier(s) ajouté(s). Total: ${uploadedFiles.length + newFiles.length}`);
            
        } catch (error) {
            console.error('❌ Erreur préparation fichiers:', error);
            alert('❌ خطأ في تحضير الملفات');
        } finally {
            setIsUploading(false);
            // ✅ RÉINITIALISER L'INPUT POUR PERMETTRE LES MÊMES FICHIERS
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleViewFile = (file) => {
        if (file.file_url) {
            const newWindow = window.open()
            if (file.file_type === 'image') {
                newWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>${file.filename}</title>
                        <style>
                            body { margin: 0; padding: 20px; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f5f5f5; }
                            img { max-width: 100%; max-height: 90vh; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
                        </style>
                    </head>
                    <body>
                        <img src="${file.file_url}" alt="${file.filename}" />
                    </body>
                    </html>
                `)
            } else if (file.file_type === 'pdf') {
                newWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>${file.filename}</title>
                        <style>
                            body, html { margin: 0; padding: 0; height: 100%; }
                            embed { width: 100%; height: 100vh; }
                        </style>
                    </head>
                    <body>
                        <embed src="${file.file_url}" type="application/pdf" />
                    </body>
                    </html>
                `)
            } else {
                newWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>${file.filename}</title>
                        <style>
                            body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
                            button { padding: 10px 20px; margin: 10px; cursor: pointer; }
                        </style>
                    </head>
                    <body>
                        <h3>${file.filename}</h3>
                        <p>هذا النوع من الملفات لا يمكن معاينته مباشرة</p>
                        <button onclick="window.location.href='${file.file_url}'" download="${file.filename}">
                            تحميل الملف
                        </button>
                    </body>
                    </html>
                `)
            }
        }
    }

    const handleDownloadFile = (file) => {
        if (file.file_url) {
            const link = document.createElement('a')
            link.href = file.file_url
            link.download = file.filename
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
        }
    }

    const canPreviewFile = (fileType) => {
        return ['image', 'pdf'].includes(fileType)
    }

    const getFileType = (mimeType) => {
        if (mimeType.startsWith('image/')) return 'image'
        if (mimeType === 'application/pdf') return 'pdf'
        if (mimeType.startsWith('video/')) return 'video'
        if (mimeType.startsWith('audio/')) return 'audio'
        if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation'
        if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur'
        if (mimeType.includes('document') || mimeType.includes('word')) return 'document'
        if (mimeType.includes('text/')) return 'document'
        if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive'
        return 'autre'
    }

    const removeFile = (index) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index))
    }

    const getFileIcon = (fileType) => {
        const icons = {
            document: '📄',
            image: '🖼️',
            présentation: '📊',
            tableur: '📈',
            pdf: '📑',
            video: '🎬',
            audio: '🎵',
            archive: '📦',
            autre: '📎'
        }
        return icons[fileType] || '📎'
    }

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Bytes'
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(1024))
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
    }

    // ✅ SOUMISSION DU FORMULAIRE CORRIGÉE
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('🚀 Soumission du formulaire - DEBUG COMPLET');
        console.log('📋 Données formulaire:', formData);
        console.log('📁 Fichiers uploadés:', uploadedFiles);
        console.log('✏️ Mode:', activityToEdit ? 'ÉDITION' : 'CRÉATION');
        console.log('🎯 Activity ID à modifier:', activityToEdit?._id);

        if (!validateForm()) {
            alert('يرجى تصحيح الأخطاء في النموذج');
            return;
        }

        setIsSubmitting(true);

        try {
            const formDataToSend = new FormData();
            
            // ✅ AJOUTER LES CHAMPS AVEC VALEURS SIMPLES
            formDataToSend.append('activity_subject', formData.activity_subject || '');
            formDataToSend.append('general_activity', formData.general_activity || '');
            formDataToSend.append('activity_type', formData.activity_type || '');
            formDataToSend.append('description', formData.description || '');
            formDataToSend.append('notes', formData.notes || '');
            formDataToSend.append('visibility', formData.visibility || 'خاص');
            formDataToSend.append('start_date', formData.start_date || '');
            formDataToSend.append('start_time', formData.start_time || '');
            formDataToSend.append('end_date', formData.end_date || '');
            formDataToSend.append('end_time', formData.end_time || '');
            
            // ✅ CORRECTION CRITIQUE : Gestion des utilisateurs identifiés
            if (formData.visibility === 'مستخدمين محددين' && selectedUsers.length > 0) {
                selectedUsers.forEach((user) => {
                    formDataToSend.append('identified_users_ids', user._id);
                });
                console.log('👥 Utilisateurs identifiés ajoutés:', selectedUsers.length);
            } else {
                // Pour un tableau vide
                formDataToSend.append('identified_users_ids', '[]');
            }

            // ✅ AJOUTER LES FICHIERS - seulement les nouveaux fichiers
            uploadedFiles.forEach((file) => {
                if (file.file_object) {
                    formDataToSend.append('files', file.file_object);
                    console.log(`✅ Nouveau fichier ajouté:`, file.file_object.name);
                }
            });

            // ✅ DEBUG COMPLET DU FormData
            console.log('🔍 DEBUG FormData - Contenu:');
            for (let [key, value] of formDataToSend.entries()) {
                console.log(`   ${key}:`, value);
            }

            let result;
            if (activityToEdit && activityToEdit._id) {
                console.log('✏️ Mise à jour activité:', activityToEdit._id);
                result = await dispatch(updateActivity(activityToEdit._id, formDataToSend));
            } else {
                console.log('🆕 Création nouvelle activité');
                result = await dispatch(createActivity(formDataToSend));
            }

            if (result) {
                console.log('✅ Succès de l\'opération');
                onHide();
                resetForm();
                if (onSuccess) onSuccess();
            }
        } catch (error) {
            console.error('❌ Erreur détaillée:', error);
            
            // ✅ AFFICHER LES ERREURS SPÉCIFIQUES
            if (error.response?.data?.errors) {
                console.error('🚨 Erreurs backend:', error.response.data.errors);
                const errorMessages = error.response.data.errors.map(err => err.msg || err).join('\n');
                alert(`❌ Erreurs de validation:\n${errorMessages}`);
            } else if (error.message) {
                alert('❌ حدث خطأ أثناء حفظ النشاط: ' + error.message);
            } else {
                alert('❌ حدث خطأ غير متوقع أثناء حفظ النشاط');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // ✅ FONCTION POUR FERMER ET RÉINITIALISER
    const handleClose = () => {
        resetForm()
        onHide()
    }

    // ✅ NOUVELLES OPTIONS POUR LES TYPES D'ACTIVITÉS
    const generalActivityOptions = [
        'العمل الإداري',
        'العمل الميداني', 
        'الإجتماعات',
        'التفقدات',
        'التكوين',
        'الإجازات',

        'نشاط آخر'
    ]

    const activityTypeOptions = {
        'العمل الإداري': ['عمل اداري'],
        'العمل الميداني': [
            'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية',
            'نشاط آخر'
        ],
        'الإجتماعات': [
            'اجتماع قيادي',
            'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري',
            'اجتماع عن بعد',
            'نشاط آخر'
        ],
        'التفقدات': [
            'تفقد معمق',
            'تفقد فجئي',
            'تفقد النسيج الأمني',
            'نشاط آخر'
        ],
        'التكوين': [
            'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)',
            'نشاط آخر'
        ],

        'الإجازات': [
            'إجازة سنوية',
            'إجازة طارئة',
            'راحة مرض'
           
        ],


        'نشاط آخر': ['نشاط آخر']
    }

    const getActivityTypeOptions = () => {
        return activityTypeOptions[formData.general_activity] || []
    }

    // ✅ FONCTIONS DE TRADUCTION POUR LES NOUVELLES CATÉGORIES
    const getActivityTypeLabel = (type) => {
        const labels = {
            'عمل اداري': 'عمل اداري',
            'الإشراف على حملات التصدي للبناء الفوضوي': 'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة': 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية': 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية': 'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط': 'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية': 'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية': 'الإشراف على مهمة أمنية',
            'اجتماع قيادي': 'اجتماع قيادي',
            'اجتماع عرضي': 'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن': 'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري': 'اجتماع دوري',
            'اجتماع عن بعد': 'اجتماع عن بعد',
            'تفقد معمق': 'تفقد معمق',
            'تفقد فجئي': 'تفقد فجئي',
            'تفقد النسيج الأمني': 'تفقد النسيج الأمني',
            'تكوين تنشيطي (مكون)': 'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)': 'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)': 'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية': 'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية': 'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى': 'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)': 'تكوين خارجي (التعاون الدولي)',
            'إجازة سنوية': 'إجازة سنوية',
            'إجازة طارئة': 'إجازة طارئة',
            'راحة مرض': 'راحة مرض',

            'نشاط آخر': 'نشاط آخر'
        }
        return labels[type] || type
    }

    const getGeneralActivityLabel = (activity) => {
        const labels = {
            'العمل الإداري': 'العمل الإداري',
            'العمل الميداني': 'العمل الميداني',
            'الإجتماعات': 'الإجتماعات',
            'التفقدات': 'التفقدات',
            'التكوين': 'التكوين',
            'الإجازات': 'الإجازات',

            'نشاط آخر': 'نشاط آخر'
        }
        return labels[activity] || activity
    }

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static" dir="rtl">
            <Modal.Header closeButton className="activity-modal-header">
                <Modal.Title>
                    {activityToEdit ? '✏️ تعديل النشاط' : '➕ نشاط جديد'}
                    {activityToEdit && formData.activity_subject && (
                        <span className="ms-2">: {formData.activity_subject}</span>
                    )}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                    {activityState.error && (
                        <Alert variant="danger" className="mb-3">
                            {activityState.error}
                        </Alert>
                    )}

                    
                    {activityToEdit && (
                        <Alert variant={isInitialized ? "success" : "warning"} className="mb-3">
                            <small>
                                <strong>وضع التعديل:</strong> 
                                <br />- ✅ النشاط: {formData.general_activity || 'غير محدد'}
                                <br />- ✅ النوع: {formData.activity_type || 'غير محدد'}
                                <br />- ✅ الموضوع: {formData.activity_subject || 'غير محدد'}
                                <br />- ✅ التاريخ: {formData.start_date || 'غير محدد'} إلى {formData.end_date || 'غير محدد'}
                                <br />- ✅ الوقت: {formData.start_time || 'غير محدد'} - {formData.end_time || 'غير محدد'}
                                <br />- ✅ المستخدمون: {selectedUsers.length}
                                <br />- ✅ الملفات: {uploadedFiles.length}
                                <br />- 🔧 الحالة: {isInitialized ? 'تم التهيئة' : 'جاري التهيئة...'}
                            </small>
                        </Alert>
                    )}

                    {/* Section 1: Type d'activité *//*}
                    <div className="form-section">
                        <h5 className="classTitre_Form">نوع النشاط</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>النشاط العام *</Form.Label>
                                    <Form.Select
                                        name="general_activity"
                                        value={formData.general_activity}
                                        onChange={handleGeneralActivityChange}
                                        isInvalid={!!errors.general_activity}
                                    >
                                        <option value="">اختر النشاط العام</option>
                                        {generalActivityOptions.map(activity => (
                                            <option key={activity} value={activity}>
                                                {getGeneralActivityLabel(activity)}
                                            </option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.general_activity}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>نوع النشاط *</Form.Label>
                                    <Form.Select
                                        name="activity_type"
                                        value={formData.activity_type}
                                        onChange={handleChange}
                                        isInvalid={!!errors.activity_type}
                                        disabled={!formData.general_activity}
                                    >
                                        <option value="">اختر نوع النشاط</option>
                                        {getActivityTypeOptions().map(type => (
                                            <option key={type} value={type}>
                                                {getActivityTypeLabel(type)}
                                            </option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.activity_type}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 2: Dates et heures *//*}
                    <div className="form-section">
                        <h5 className="classTitre_Form">التواريخ والأوقات</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>تاريخ البداية *</Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="start_date"
                                        value={formData.start_date}
                                        onChange={handleChange}
                                        isInvalid={!!errors.start_date}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.start_date}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>وقت البداية *</Form.Label>
                                    <Form.Control
                                        type="time"
                                        name="start_time"
                                        value={formData.start_time}
                                        onChange={handleChange}
                                        isInvalid={!!errors.start_time}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.start_time}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>تاريخ النهاية *</Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="end_date"
                                        value={formData.end_date}
                                        onChange={handleChange}
                                        isInvalid={!!errors.end_date}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.end_date}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>وقت النهاية *</Form.Label>
                                    <Form.Control
                                        type="time"
                                        name="end_time"
                                        value={formData.end_time}
                                        onChange={handleChange}
                                        isInvalid={!!errors.end_time}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.end_time}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 3: Détails de l'activité *//*}
                    <div className="form-section">
                        <h5 className="classTitre_Form">تفاصيل النشاط</h5>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>موضوع النشاط *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="activity_subject"
                                        value={formData.activity_subject}
                                        onChange={handleChange}
                                        isInvalid={!!errors.activity_subject}
                                        placeholder="أدخل موضوع النشاط"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.activity_subject}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>وصف مفصل</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="أدخل وصف النشاط"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ملاحظات إضافية</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        placeholder="أدخل أي ملاحظات إضافية"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 4: Upload de fichiers - AMÉLIORÉ *//*}
                    <div className="form-section">
                        <h5 className="classTitre_Form">الملفات المرفقة</h5>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>إضافة ملفات ({uploadedFiles.length}/20)</Form.Label>
                                    <div className="file-upload-area">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileUpload}
                                            multiple*/
                                            //accept="*/*"
                                            /*className="file-input"
                                            id="file-upload"
                                            disabled={uploadedFiles.length >= 20}
                                        />
                                        <label htmlFor="file-upload" className="file-upload-label">
                                            <div className="upload-icon">📎</div>
                                            <div className="upload-text">
                                                <div>انقر لاختيار الملفات</div>
                                                <small className="text-muted">
                                                    {uploadedFiles.length >= 20 
                                                        ? '✅ الحد الأقصى (20 ملف) تم الوصول إليه' 
                                                        : 'جميع أنواع الملفات مسموحة - الحد الأقصى 20 ملف'
                                                    }
                                                </small>
                                            </div>
                                        </label>
                                    </div>
                                    
                                    {isUploading && (
                                        <div className="uploading-files">
                                            <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                                            جاري تحضير الملفات...
                                        </div>
                                    )}

                                    {/* ✅ AMÉLIORATION : AFFICHAGE DES FICHIERS AVEC LIMITE *//*}
                                    {uploadedFiles.length > 0 && (
                                        <div className="uploaded-files mt-3">
                                            <h6>📁 الملفات المرفقة ({uploadedFiles.length}/20):</h6>
                                            <div className="files-list">
                                                {uploadedFiles.map((file, index) => (
                                                    <div key={index} className={`file-item ${file.file_type}`}>
                                                        <div className="file-info">
                                                            <span className="file-icon">{getFileIcon(file.file_type)}</span>
                                                            <div className="file-details">
                                                                <div className="file-name">{file.originalName}</div>
                                                                <div className="file-meta">
                                                                    {formatFileSize(file.file_size)} • {file.file_type}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="file-actions">
                                                            {canPreviewFile(file.file_type) && (
                                                                <Button
                                                                    variant="outline-info"
                                                                    size="sm"
                                                                    onClick={() => handleViewFile(file)}
                                                                    className="view-file-btn"
                                                                    title="استعراض الملف"
                                                                >
                                                                    👁️
                                                                </Button>
                                                            )}
                                                            
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                onClick={() => handleDownloadFile(file)}
                                                                className="download-btn"
                                                                title="تحميل الملف"
                                                            >
                                                                ⬇️
                                                            </Button>
                                                            
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                onClick={() => removeFile(index)}
                                                                className="remove-file-btn"
                                                                title="حذف الملف"
                                                            >
                                                                ✕
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 5: Paramètres de confidentialité *//*}
                    <div className="form-section">
                        <h5 className="classTitre_Form">إعدادات الخصوصية</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>مستوى الخصوصية</Form.Label>
                                    <Form.Select 
                                        name="visibility"
                                        value={formData.visibility}
                                        onChange={handleChange}
                                    >
                                        <option value="خاص">خاص</option>
                                        <option value="عام">عام</option>
                                        <option value="مستخدمين محددين">مستخدمين محددين</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        {formData.visibility === 'مستخدمين محددين' && (
                            <Row>
                                <Col md={12}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>المستخدمون المحددون</Form.Label>
                                        <div className="mb-2">
                                            <Button 
                                                variant="outline-primary" 
                                                onClick={() => setShowUserSelector(true)}
                                                size="sm"
                                                type="button"
                                                disabled={loadingUsers}
                                            >
                                                {loadingUsers ? 'جاري التحميل...' : '+ تحديد المستخدمين'}
                                            </Button>
                                        </div>
                                        
                                        {selectedUsers.length > 0 && (
                                            <div className="selected-users">
                                                <h6>المستخدمون المحددون ({selectedUsers.length}):</h6>
                                                <div className="users-list">
                                                    {selectedUsers.map(user => (
                                                        <div key={user._id} className="user-tag">
                                                            <Avatar 
                                                                src={user.profile_picture} 
                                                                alt={user.name}
                                                                className="user-avatar-tag"
                                                                size="sm"
                                                            />
                                                            <div className="user-info-tag">
                                                                <div className="user-name-tag">{user.name}</div>
                                                                <div className="user-career-tag">
                                                                    {getUserPosition(user)}
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                variant="outline-danger" 
                                                                size="sm"
                                                                onClick={() => removeSelectedUser(user._id)}
                                                                className="ms-2 remove-user-btn"
                                                                type="button"
                                                            >
                                                                ✕
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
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
                                {activityToEdit ? 'جاري التحديث...' : 'جاري الإنشاء...'}
                            </>
                        ) : (
                            activityToEdit ? '💾 حفظ التغييرات' : '🆕 إنشاء النشاط'
                        )}
                    </Button>
                </Modal.Footer>
            </Form>

            {/* Modal pour sélection des utilisateurs *//*}
            <Modal show={showUserSelector} onHide={() => setShowUserSelector(false)} size="xl" dir="rtl">
                <Modal.Header closeButton>
                    <Modal.Title>
                        تحديد المستخدمين المعنيين
                        <small className="text-muted ms-2">({filteredUsers.length} مستخدم)</small>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="users-selection">
                        <div className="search-section mb-3">
                            <InputGroup>
                                <Form.Control
                                    type="text"
                                    placeholder="البحث بالاسم أو المنصب..."
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                />
                                <InputGroup.Text>🔍</InputGroup.Text>
                                {searchTerm && (
                                    <Button variant="outline-secondary" onClick={resetSearch}>
                                        ✕
                                    </Button>
                                )}
                            </InputGroup>
                            {searchTerm && (
                                <div className="search-info mt-2">
                                    <small className="text-muted">
                                        {filteredUsers.length} نتيجة وجدت لـ "{searchTerm}"
                                    </small>
                                </div>
                            )}
                        </div>

                        {loadingUsers ? (
                            <div className="text-center py-3">
                                <div className="spinner-border" role="status"></div>
                                <div>جاري تحميل المستخدمين...</div>
                            </div>
                        ) : filteredUsers && filteredUsers.length > 0 ? (
                            <div className="users-grid">
                                {filteredUsers.map(user => (
                                    <div key={user._id} className="user-selection-item">
                                        <Form.Check
                                            type="checkbox"
                                            id={`user-${user._id}`}
                                            checked={selectedUsers.some(u => u._id === user._id)}
                                            onChange={() => handleUserSelection(user)}
                                            label={
                                                <div className="user-info-display">
                                                    <Avatar 
                                                        src={user.profile_picture} 
                                                        alt={user.name}
                                                        className="user-avatar-selection"
                                                        size="sm"
                                                    />
                                                    <div className="user-details-selection">
                                                        <div className="user-name-selection">{user.name}</div>
                                                        <div className="user-career-selection">
                                                            {getUserPosition(user)}
                                                        </div>
                                                        {user.email && (
                                                            <div className="user-email-selection">
                                                                <small>{user.email}</small>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-3 text-muted">
                                {searchTerm ? 'لم يتم العثور على مستخدمين لبحثك' : 'لا يوجد مستخدمون متاحون'}
                            </div>
                        )}
                    </div>
                </Modal.Body>
                <Modal.Footer className="d-flex justify-content-between">
                    <div>
                        <strong>{selectedUsers.length}</strong> مستخدم محدد
                    </div>
                    <div>
                        <Button variant="outline-secondary" onClick={resetSearch} className="me-2">
                            إعادة تعيين
                        </Button>
                        <Button variant="primary" onClick={() => setShowUserSelector(false)}>
                            تأكيد الاختيار
                        </Button>
                    </div>
                </Modal.Footer>
            </Modal>
        </Modal>
    )
}

export default ActivityForm */


/******************************************************* */
// pages/activities/ActivityForm.jsx - VERSION COMPLÈTE AVEC DÉFILEMENT CLAVIER

import React, { useState, useEffect, useRef } from 'react'
import { Form, Button, Row, Col, Spinner, Alert, Modal, InputGroup } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { createActivity, updateActivity, getUsersForMention } from '../../JS/actions/ActivityAction'
import Avatar from '../../components/Avatar/Avatar'
import './ActivityForm.css'

const ActivityForm = ({ show, onHide, activityToEdit = null, onSuccess }) => {
    const dispatch = useDispatch()
    const activityState = useSelector(state => state.activityReducer)
    const auth = useSelector(state => state.authReducer)
    
    // ✅ ÉTATS POUR LA GESTION DES UTILISATEURS
    const [usersForMention, setUsersForMention] = useState([])
    const [filteredUsers, setFilteredUsers] = useState([])
    const [showUserSelector, setShowUserSelector] = useState(false)
    const [selectedUsers, setSelectedUsers] = useState([])
    const [loadingUsers, setLoadingUsers] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    
    // ✅ ÉTATS POUR LES FICHIERS
    const [uploadedFiles, setUploadedFiles] = useState([])
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef(null)

    // ✅ RÉFÉRENCE POUR LE DÉFILEMENT CLAVIER
    const modalBodyRef = useRef(null)

    // ✅ ÉTAT PRINCIPAL DU FORMULAIRE
    const [formData, setFormData] = useState({
        activity_subject: '',
        general_activity: '',
        activity_type: '',
        description: '',
        notes: '',
        visibility: 'خاص',
        start_date: '',
        end_date: '',
        start_time: '',
        end_time: '',
        identified_users_ids: []
    })

    const [errors, setErrors] = useState({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isInitialized, setIsInitialized] = useState(false)

    // ✅ GESTIONNAIRE D'ÉVÉNEMENTS CLAVIER POUR LE DÉFILEMENT
    const handleKeyDown = (e) => {
        // Ne traiter les événements clavier que si le modal est ouvert
        if (!show) return

        const modalBody = modalBodyRef.current
        if (!modalBody) return

        // Navigation par clavier uniquement si on n'est pas dans un champ de saisie
        const isInputField = 
            e.target.tagName === 'INPUT' || 
            e.target.tagName === 'TEXTAREA' || 
            e.target.tagName === 'SELECT' ||
            e.target.isContentEditable

        if (isInputField) return

        // Défilement avec les flèches uniquement
        switch(e.key) {
            case 'ArrowDown':
                e.preventDefault()
                modalBody.scrollBy({
                    top: 100,
                    behavior: 'smooth'
                })
                break
                
            case 'ArrowUp':
                e.preventDefault()
                modalBody.scrollBy({
                    top: -100,
                    behavior: 'smooth'
                })
                break
                
            default:
                break
        }
    }

    // ✅ AJOUT DES ÉCOUTEURS D'ÉVÉNEMENTS CLAVIER
    useEffect(() => {
        if (show) {
            // Ajouter l'écouteur d'événements au document
            document.addEventListener('keydown', handleKeyDown)
        }

        // Nettoyer l'écouteur quand le modal se ferme
        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [show])

    // ✅ FONCTION DE RÉINITIALISATION
    const resetForm = () => {
        setFormData({
            activity_subject: '',
            general_activity: '',
            activity_type: '',
            description: '',
            notes: '',
            visibility: 'خاص',
            start_date: '',
            end_date: '',
            start_time: '',
            end_time: '',
            identified_users_ids: []
        })
        setSelectedUsers([])
        setUploadedFiles([])
        setSearchTerm('')
        setErrors({})
    }

    // ✅ CORRECTION CRITIQUE : Reset et remplissage COMPLET du formulaire
    useEffect(() => {
        console.log('🔄 ActivityForm useEffect déclenché')
        console.log('📋 show:', show)
        console.log('📋 activityToEdit:', activityToEdit)
        console.log('📋 activityToEdit ID:', activityToEdit?._id)
        console.log('📋 activityToEdit COMPLET:', JSON.stringify(activityToEdit, null, 2))
        
        if (show) {
            // ✅ Réinitialiser l'état d'initialisation
            setIsInitialized(false)
            
            if (activityToEdit && activityToEdit._id) {
                // ✅ MODE ÉDITION - REMPLIR AVEC TOUTES LES DONNÉES EXISTANTES
                console.log('🎯 MODE ÉDITION - Remplissage COMPLET du formulaire')
                
                // ✅ FORMATER LES DATES POUR LES INPUTS HTML
                const formatDateForInput = (dateString) => {
                    if (!dateString) return ""
                    try {
                        // Si c'est déjà au bon format
                        if (typeof dateString === 'string' && dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
                            return dateString
                        }
                        // Convertir depuis un objet Date ou ISO string
                        const date = new Date(dateString)
                        if (isNaN(date.getTime())) {
                            console.warn('❌ Date invalide:', dateString)
                            return ""
                        }
                        const year = date.getFullYear()
                        const month = String(date.getMonth() + 1).padStart(2, '0')
                        const day = String(date.getDate()).padStart(2, '0')
                        return `${year}-${month}-${day}`
                    } catch (error) {
                        console.error('❌ Erreur formatage date:', error, 'dateString:', dateString)
                        return ""
                    }
                }

                // ✅ PRÉPARER TOUTES LES DONNÉES POUR LE FORMULAIRE
                const preparedData = {
                    activity_subject: activityToEdit.activity_subject || "",
                    general_activity: activityToEdit.general_activity || "",
                    activity_type: activityToEdit.activity_type || "",
                    description: activityToEdit.description || "",
                    notes: activityToEdit.notes || "",
                    visibility: activityToEdit.visibility || "خاص",
                    
                    // ✅ FORMATAGE CRITIQUE DES DATES
                    start_date: formatDateForInput(activityToEdit.start_date),
                    end_date: formatDateForInput(activityToEdit.end_date),
                    
                    start_time: activityToEdit.start_time || "",
                    end_time: activityToEdit.end_time || "",
                    identified_users_ids: activityToEdit.identified_users?.map(u => u.user?._id || u.user) || []
                }

                console.log('✅ Données préparées pour formulaire:', preparedData)
                console.log('📅 Dates formatées - début:', preparedData.start_date, 'fin:', preparedData.end_date)
                console.log('⏰ Heures - début:', preparedData.start_time, 'fin:', preparedData.end_time)
                
                // Mettre à jour le state du formulaire
                setFormData(preparedData)
                
                // ✅ FORMATER LES UTILISATEURS SÉLECTIONNÉS
                const formattedSelectedUsers = activityToEdit.identified_users?.map(user => {
                    // Gérer les différents formats d'utilisateurs
                    const userData = user.user || user
                    return {
                        _id: userData._id || userData.user?._id,
                        name: userData.name || userData.user?.name || 'Utilisateur inconnu',
                        profile_picture: userData.profile_picture || userData.user?.profile_picture,
                        current_career_plan: userData.current_career_plan || userData.user?.current_career_plan,
                        email: userData.email || userData.user?.email_address,
                        current: userData.current || userData.user?.current_career_plan
                    }
                }).filter(user => user._id) || [] // Filtrer les utilisateurs sans ID
                
                console.log('👥 Utilisateurs sélectionnés formatés:', formattedSelectedUsers)
                setSelectedUsers(formattedSelectedUsers)

                // ✅ GESTION DES FICHIERS UPLOADÉS
                const existingUploads = activityToEdit.uploads || []
                console.log('📁 Fichiers existants:', existingUploads)
                setUploadedFiles(existingUploads)

                setIsInitialized(true)
                
                // ✅ LOG DE CONFIRMATION DÉTAILLÉ
                console.log('📋 Formulaire COMPLÈTEMENT REMPLI avec:')
                console.log('   📌 Sujet:', preparedData.activity_subject)
                console.log('   📌 Activité générale:', preparedData.general_activity)
                console.log('   📌 Type:', preparedData.activity_type)
                console.log('   📌 Description:', preparedData.description)
                console.log('   📌 Notes:', preparedData.notes)
                console.log('   📌 Visibilité:', preparedData.visibility)
                console.log('   📌 Date début:', preparedData.start_date)
                console.log('   📌 Date fin:', preparedData.end_date)
                console.log('   📌 Heure début:', preparedData.start_time)
                console.log('   📌 Heure fin:', preparedData.end_time)
                console.log('   👥 Utilisateurs:', formattedSelectedUsers.length)
                console.log('   📁 Fichiers:', existingUploads.length)
                
            } else {
                // ✅ MODE CRÉATION - FORMULAIRE VIDE
                console.log('🆕 MODE CRÉATION - Formulaire vide')
                resetForm()
                setIsInitialized(true)
            }
            
            // Réinitialiser les erreurs
            setErrors({})
        } else {
            // Quand le modal se ferme, réinitialiser
            setIsInitialized(false)
        }
    }, [show, activityToEdit])

    // ✅ CHARGER LES UTILISATEURS POUR MENTION
    useEffect(() => {
        const loadUsers = async () => {
            if (!show) return
            
            setLoadingUsers(true)
            try {
                console.log('🟢 ActivityForm - Chargement des utilisateurs...')
                const users = await dispatch(getUsersForMention())
                
                console.log('👥 Utilisateurs chargés:', users?.length)
                
                setUsersForMention(users || [])
                setFilteredUsers(users || [])
            } catch (error) {
                console.error('❌ Erreur chargement utilisateurs:', error)
                setUsersForMention([])
                setFilteredUsers([])
            } finally {
                setLoadingUsers(false)
            }
        }
        
        if (show) {
            loadUsers()
        }
    }, [show, dispatch])

    // ✅ FILTRER LES UTILISATEURS
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredUsers(usersForMention)
        } else {
            const searchLower = searchTerm.toLowerCase()
            const filtered = usersForMention.filter(user => {
                const nameMatch = user.name?.toLowerCase().includes(searchLower)
                const currentMatch = user.current?.toLowerCase().includes(searchLower)
                const emailMatch = user.email?.toLowerCase().includes(searchLower)
                const careerMatch = user.current_career_plan?.toLowerCase().includes(searchLower)
                
                return nameMatch || currentMatch || emailMatch || careerMatch
            })
            setFilteredUsers(filtered)
        }
    }, [searchTerm, usersForMention])

    // ✅ GESTION DES CHANGEMENTS DE CHAMPS
    const handleChange = (e) => {
        const { name, value } = e.target
        console.log(`📝 Changement champ ${name}:`, value)
        
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
        
        // Effacer l'erreur du champ quand l'utilisateur tape
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }))
        }
    }

    // ✅ GESTION DU CHANGEMENT D'ACTIVITÉ GÉNÉRALE
    const handleGeneralActivityChange = (e) => {
        const generalActivity = e.target.value
        setFormData({
            ...formData,
            general_activity: generalActivity,
            activity_type: ""
        })
    }

    // ✅ VALIDATION DU FORMULAIRE
    const validateForm = () => {
        const newErrors = {}
        
        if (!formData.activity_subject.trim()) {
            newErrors.activity_subject = 'الموضوع مطلوب'
        }
        if (!formData.general_activity) {
            newErrors.general_activity = 'النشاط العام مطلوب'
        }
        if (!formData.activity_type) {
            newErrors.activity_type = 'نوع النشاط مطلوب'
        }
        if (!formData.start_date) {
            newErrors.start_date = 'تاريخ البداية مطلوب'
        }
        if (!formData.end_date) {
            newErrors.end_date = 'تاريخ النهاية مطلوب'
        }
        if (!formData.start_time) {
            newErrors.start_time = 'وقت البداية مطلوب'
        }
        if (!formData.end_time) {
            newErrors.end_time = 'وقت النهاية مطلوب'
        }

        // Validation des dates
        if (formData.start_date && formData.end_date) {
            const startDate = new Date(formData.start_date)
            const endDate = new Date(formData.end_date)
            if (endDate < startDate) {
                newErrors.end_date = 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية'
            }
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // ✅ FONCTIONS POUR LA GESTION DES UTILISATEURS
    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value)
    }

    const resetSearch = () => {
        setSearchTerm('')
        setFilteredUsers(usersForMention)
    }

    const handleUserSelection = (user) => {
        const isSelected = selectedUsers.find(u => u._id === user._id)
        if (isSelected) {
            setSelectedUsers(selectedUsers.filter(u => u._id !== user._id))
        } else {
            setSelectedUsers([...selectedUsers, user])
        }
    }

    const removeSelectedUser = (userId) => {
        setSelectedUsers(selectedUsers.filter(u => u._id !== userId))
    }

    const getUserPosition = (user) => {
        return user.current || user.current_career_plan || 'المنصب غير محدد'
    }

    // ✅ AMÉLIORATION : GESTION UPLOAD MULTIPLE AVEC LIMITE
    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) return;

        console.log(`📁 ${files.length} fichier(s) sélectionné(s)`);
        
        // ✅ VÉRIFIER LA LIMITE DE 20 FICHIERS
        const totalFiles = uploadedFiles.length + files.length;
        if (totalFiles > 20) {
            alert('❌ الحد الأقصى المسموح به هو 20 ملف. لديك بالفعل ' + uploadedFiles.length + ' ملف(ملفات)');
            return;
        }

        setIsUploading(true);
        
        try {
            const newFiles = files.map(file => {
                // ✅ CRÉER UN OBJET FICHIER COMPLET
                const fileObject = {
                    filename: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.name}`,
                    originalName: file.name,
                    file_url: URL.createObjectURL(file),
                    file_type: getFileType(file.type),
                    file_size: file.size,
                    upload_date: new Date().toISOString(),
                    file_object: file, // Pour l'upload réel
                    mime_type: file.type
                };
                
                console.log('✅ Fichier préparé:', {
                    nom: fileObject.originalName,
                    type: fileObject.file_type,
                    taille: fileObject.file_size
                });
                
                return fileObject;
            });
            
            setUploadedFiles(prev => [...prev, ...newFiles]);
            console.log(`🎉 ${newFiles.length} fichier(s) ajouté(s). Total: ${uploadedFiles.length + newFiles.length}`);
            
        } catch (error) {
            console.error('❌ Erreur préparation fichiers:', error);
            alert('❌ خطأ في تحضير الملفات');
        } finally {
            setIsUploading(false);
            // ✅ RÉINITIALISER L'INPUT POUR PERMETTRE LES MÊMES FICHIERS
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleViewFile = (file) => {
        if (file.file_url) {
            const newWindow = window.open()
            if (file.file_type === 'image') {
                newWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>${file.filename}</title>
                        <style>
                            body { margin: 0; padding: 20px; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f5f5f5; }
                            img { max-width: 100%; max-height: 90vh; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
                        </style>
                    </head>
                    <body>
                        <img src="${file.file_url}" alt="${file.filename}" />
                    </body>
                    </html>
                `)
            } else if (file.file_type === 'pdf') {
                newWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>${file.filename}</title>
                        <style>
                            body, html { margin: 0; padding: 0; height: 100%; }
                            embed { width: 100%; height: 100vh; }
                        </style>
                    </head>
                    <body>
                        <embed src="${file.file_url}" type="application/pdf" />
                    </body>
                    </html>
                `)
            } else {
                newWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>${file.filename}</title>
                        <style>
                            body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
                            button { padding: 10px 20px; margin: 10px; cursor: pointer; }
                        </style>
                    </head>
                    <body>
                        <h3>${file.filename}</h3>
                        <p>هذا النوع من الملفات لا يمكن معاينته مباشرة</p>
                        <button onclick="window.location.href='${file.file_url}'" download="${file.filename}">
                            تحميل الملف
                        </button>
                    </body>
                    </html>
                `)
            }
        }
    }

    const handleDownloadFile = (file) => {
        if (file.file_url) {
            const link = document.createElement('a')
            link.href = file.file_url
            link.download = file.filename
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
        }
    }

    const canPreviewFile = (fileType) => {
        return ['image', 'pdf'].includes(fileType)
    }

    const getFileType = (mimeType) => {
        if (mimeType.startsWith('image/')) return 'image'
        if (mimeType === 'application/pdf') return 'pdf'
        if (mimeType.startsWith('video/')) return 'video'
        if (mimeType.startsWith('audio/')) return 'audio'
        if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'présentation'
        if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'tableur'
        if (mimeType.includes('document') || mimeType.includes('word')) return 'document'
        if (mimeType.includes('text/')) return 'document'
        if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive'
        return 'autre'
    }

    const removeFile = (index) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index))
    }

    const getFileIcon = (fileType) => {
        const icons = {
            document: '📄',
            image: '🖼️',
            présentation: '📊',
            tableur: '📈',
            pdf: '📑',
            video: '🎬',
            audio: '🎵',
            archive: '📦',
            autre: '📎'
        }
        return icons[fileType] || '📎'
    }

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Bytes'
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(1024))
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
    }

    // ✅ SOUMISSION DU FORMULAIRE CORRIGÉE
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('🚀 Soumission du formulaire - DEBUG COMPLET');
        console.log('📋 Données formulaire:', formData);
        console.log('📁 Fichiers uploadés:', uploadedFiles);
        console.log('✏️ Mode:', activityToEdit ? 'ÉDITION' : 'CRÉATION');
        console.log('🎯 Activity ID à modifier:', activityToEdit?._id);

        if (!validateForm()) {
            alert('يرجى تصحيح الأخطاء في النموذج');
            return;
        }

        setIsSubmitting(true);

        try {
            const formDataToSend = new FormData();
            
            // ✅ AJOUTER LES CHAMPS AVEC VALEURS SIMPLES
            formDataToSend.append('activity_subject', formData.activity_subject || '');
            formDataToSend.append('general_activity', formData.general_activity || '');
            formDataToSend.append('activity_type', formData.activity_type || '');
            formDataToSend.append('description', formData.description || '');
            formDataToSend.append('notes', formData.notes || '');
            formDataToSend.append('visibility', formData.visibility || 'خاص');
            formDataToSend.append('start_date', formData.start_date || '');
            formDataToSend.append('start_time', formData.start_time || '');
            formDataToSend.append('end_date', formData.end_date || '');
            formDataToSend.append('end_time', formData.end_time || '');
            
            // ✅ CORRECTION CRITIQUE : Gestion des utilisateurs identifiés
            if (formData.visibility === 'مستخدمين محددين' && selectedUsers.length > 0) {
                selectedUsers.forEach((user) => {
                    formDataToSend.append('identified_users_ids', user._id);
                });
                console.log('👥 Utilisateurs identifiés ajoutés:', selectedUsers.length);
            } else {
                // Pour un tableau vide
                formDataToSend.append('identified_users_ids', '[]');
            }

            // ✅ AJOUTER LES FICHIERS - seulement les nouveaux fichiers
            uploadedFiles.forEach((file) => {
                if (file.file_object) {
                    formDataToSend.append('files', file.file_object);
                    console.log(`✅ Nouveau fichier ajouté:`, file.file_object.name);
                }
            });

            // ✅ DEBUG COMPLET DU FormData
            console.log('🔍 DEBUG FormData - Contenu:');
            for (let [key, value] of formDataToSend.entries()) {
                console.log(`   ${key}:`, value);
            }

            let result;
            if (activityToEdit && activityToEdit._id) {
                console.log('✏️ Mise à jour activité:', activityToEdit._id);
                result = await dispatch(updateActivity(activityToEdit._id, formDataToSend));
            } else {
                console.log('🆕 Création nouvelle activité');
                result = await dispatch(createActivity(formDataToSend));
            }

            if (result) {
                console.log('✅ Succès de l\'opération');
                onHide();
                resetForm();
                if (onSuccess) onSuccess();
            }
        } catch (error) {
            console.error('❌ Erreur détaillée:', error);
            
            // ✅ AFFICHER LES ERREURS SPÉCIFIQUES
            if (error.response?.data?.errors) {
                console.error('🚨 Erreurs backend:', error.response.data.errors);
                const errorMessages = error.response.data.errors.map(err => err.msg || err).join('\n');
                alert(`❌ Erreurs de validation:\n${errorMessages}`);
            } else if (error.message) {
                alert('❌ حدث خطأ أثناء حفظ النشاط: ' + error.message);
            } else {
                alert('❌ حدث خطأ غير متوقع أثناء حفظ النشاط');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // ✅ FONCTION POUR FERMER ET RÉINITIALISER
    const handleClose = () => {
        resetForm()
        onHide()
    }

    // ✅ NOUVELLES OPTIONS POUR LES TYPES D'ACTIVITÉS
    const generalActivityOptions = [
        'العمل الإداري',
        'العمل الميداني', 
        'الإجتماعات',
        'التفقدات',
        'التكوين',
        'الإجازات',
        'نشاط آخر'
    ]

    const activityTypeOptions = {
        'العمل الإداري': ['عمل اداري'],
        'العمل الميداني': [
            'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية',
            'نشاط آخر'
        ],
        'الإجتماعات': [
            'اجتماع قيادي',
            'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري',
            'اجتماع عن بعد',
            'نشاط آخر'
        ],
        'التفقدات': [
            'تفقد معمق',
            'تفقد فجئي',
            'تفقد النسيج الأمني',
            'نشاط آخر'
        ],
        'التكوين': [
            'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)',
            'نشاط آخر'
        ],
        'الإجازات': [
            'إجازة سنوية',
            'إجازة طارئة',
            'راحة مرض'
        ],
        'نشاط آخر': ['نشاط آخر']
    }

    const getActivityTypeOptions = () => {
        return activityTypeOptions[formData.general_activity] || []
    }

    // ✅ FONCTIONS DE TRADUCTION POUR LES NOUVELLES CATÉGORIES
    const getActivityTypeLabel = (type) => {
        const labels = {
            'عمل اداري': 'عمل اداري',
            'الإشراف على حملات التصدي للبناء الفوضوي': 'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة': 'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية': 'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية': 'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط': 'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية': 'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية': 'الإشراف على مهمة أمنية',
            'اجتماع قيادي': 'اجتماع قيادي',
            'اجتماع عرضي': 'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن': 'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري': 'اجتماع دوري',
            'اجتماع عن بعد': 'اجتماع عن بعد',
            'تفقد معمق': 'تفقد معمق',
            'تفقد فجئي': 'تفقد فجئي',
            'تفقد النسيج الأمني': 'تفقد النسيج الأمني',
            'تكوين تنشيطي (مكون)': 'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)': 'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)': 'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية': 'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية': 'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى': 'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)': 'تكوين خارجي (التعاون الدولي)',
            'إجازة سنوية': 'إجازة سنوية',
            'إجازة طارئة': 'إجازة طارئة',
            'راحة مرض': 'راحة مرض',
            'نشاط آخر': 'نشاط آخر'
        }
        return labels[type] || type
    }

    const getGeneralActivityLabel = (activity) => {
        const labels = {
            'العمل الإداري': 'العمل الإداري',
            'العمل الميداني': 'العمل الميداني',
            'الإجتماعات': 'الإجتماعات',
            'التفقدات': 'التفقدات',
            'التكوين': 'التكوين',
            'الإجازات': 'الإجازات',
            'نشاط آخر': 'نشاط آخر'
        }
        return labels[activity] || activity
    }

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static" dir="rtl">
            <Modal.Header closeButton className="activity-modal-header">
                <Modal.Title>
                    {activityToEdit ? '✏️ تعديل النشاط' : '➕ نشاط جديد'}
                    {activityToEdit && formData.activity_subject && (
                        <span className="ms-2">: {formData.activity_subject}</span>
                    )}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body 
                    ref={modalBodyRef}
                    style={{ maxHeight: '70vh', overflowY: 'auto' }}
                >
                    {activityState.error && (
                        <Alert variant="danger" className="mb-3">
                            {activityState.error}
                        </Alert>
                    )}

                    
                    {activityToEdit && (
                        <Alert variant={isInitialized ? "success" : "warning"} className="mb-3">
                            <small>
                                <strong>وضع التعديل:</strong> 
                                <br />- ✅ النشاط: {formData.general_activity || 'غير محدد'}
                                <br />- ✅ النوع: {formData.activity_type || 'غير محدد'}
                                <br />- ✅ الموضوع: {formData.activity_subject || 'غير محدد'}
                                <br />- ✅ التاريخ: {formData.start_date || 'غير محدد'} إلى {formData.end_date || 'غير محدد'}
                                <br />- ✅ الوقت: {formData.start_time || 'غير محدد'} - {formData.end_time || 'غير محدد'}
                                <br />- ✅ المستخدمون: {selectedUsers.length}
                                <br />- ✅ الملفات: {uploadedFiles.length}
                                <br />- 🔧 الحالة: {isInitialized ? 'تم التهيئة' : 'جاري التهيئة...'}
                            </small>
                        </Alert>
                    )}

                    {/* Section 1: Type d'activité */}
                    <div className="form-section">
                        <h5 className="classTitre_Form">نوع النشاط</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>النشاط العام *</Form.Label>
                                    <Form.Select
                                        name="general_activity"
                                        value={formData.general_activity}
                                        onChange={handleGeneralActivityChange}
                                        isInvalid={!!errors.general_activity}
                                    >
                                        <option value="">اختر النشاط العام</option>
                                        {generalActivityOptions.map(activity => (
                                            <option key={activity} value={activity}>
                                                {getGeneralActivityLabel(activity)}
                                            </option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.general_activity}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>نوع النشاط *</Form.Label>
                                    <Form.Select
                                        name="activity_type"
                                        value={formData.activity_type}
                                        onChange={handleChange}
                                        isInvalid={!!errors.activity_type}
                                        disabled={!formData.general_activity}
                                    >
                                        <option value="">اختر نوع النشاط</option>
                                        {getActivityTypeOptions().map(type => (
                                            <option key={type} value={type}>
                                                {getActivityTypeLabel(type)}
                                            </option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.activity_type}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 2: Dates et heures */}
                    <div className="form-section">
                        <h5 className="classTitre_Form">التواريخ والأوقات</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>تاريخ البداية *</Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="start_date"
                                        value={formData.start_date}
                                        onChange={handleChange}
                                        isInvalid={!!errors.start_date}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.start_date}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>وقت البداية *</Form.Label>
                                    <Form.Control
                                        type="time"
                                        name="start_time"
                                        value={formData.start_time}
                                        onChange={handleChange}
                                        isInvalid={!!errors.start_time}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.start_time}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>تاريخ النهاية *</Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="end_date"
                                        value={formData.end_date}
                                        onChange={handleChange}
                                        isInvalid={!!errors.end_date}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.end_date}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>وقت النهاية *</Form.Label>
                                    <Form.Control
                                        type="time"
                                        name="end_time"
                                        value={formData.end_time}
                                        onChange={handleChange}
                                        isInvalid={!!errors.end_time}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.end_time}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 3: Détails de l'activité */}
                    <div className="form-section">
                        <h5 className="classTitre_Form">تفاصيل النشاط</h5>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>موضوع النشاط *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="activity_subject"
                                        value={formData.activity_subject}
                                        onChange={handleChange}
                                        isInvalid={!!errors.activity_subject}
                                        placeholder="أدخل موضوع النشاط"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.activity_subject}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>وصف مفصل</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="أدخل وصف النشاط"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ملاحظات إضافية</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        placeholder="أدخل أي ملاحظات إضافية"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 4: Upload de fichiers - AMÉLIORÉ */}
                    <div className="form-section">
                        <h5 className="classTitre_Form">الملفات المرفقة</h5>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>إضافة ملفات ({uploadedFiles.length}/20)</Form.Label>
                                    <div className="file-upload-area">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileUpload}
                                            multiple
                                            accept="*/*"
                                            className="file-input"
                                            id="file-upload"
                                            disabled={uploadedFiles.length >= 20}
                                        />
                                        <label htmlFor="file-upload" className="file-upload-label">
                                            <div className="upload-icon">📎</div>
                                            <div className="upload-text">
                                                <div>انقر لاختيار الملفات</div>
                                                <small className="text-muted">
                                                    {uploadedFiles.length >= 20 
                                                        ? '✅ الحد الأقصى (20 ملف) تم الوصول إليه' 
                                                        : 'جميع أنواع الملفات مسموحة - الحد الأقصى 20 ملف'
                                                    }
                                                </small>
                                            </div>
                                        </label>
                                    </div>
                                    
                                    {isUploading && (
                                        <div className="uploading-files">
                                            <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                                            جاري تحضير الملفات...
                                        </div>
                                    )}

                                    {/* ✅ AMÉLIORATION : AFFICHAGE DES FICHIERS AVEC LIMITE */}
                                    {uploadedFiles.length > 0 && (
                                        <div className="uploaded-files mt-3">
                                            <h6>📁 الملفات المرفقة ({uploadedFiles.length}/20):</h6>
                                            <div className="files-list">
                                                {uploadedFiles.map((file, index) => (
                                                    <div key={index} className={`file-item ${file.file_type}`}>
                                                        <div className="file-info">
                                                            <span className="file-icon">{getFileIcon(file.file_type)}</span>
                                                            <div className="file-details">
                                                                <div className="file-name">{file.originalName}</div>
                                                                <div className="file-meta">
                                                                    {formatFileSize(file.file_size)} • {file.file_type}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="file-actions">
                                                            {canPreviewFile(file.file_type) && (
                                                                <Button
                                                                    variant="outline-info"
                                                                    size="sm"
                                                                    onClick={() => handleViewFile(file)}
                                                                    className="view-file-btn"
                                                                    title="استعراض الملف"
                                                                >
                                                                    👁️
                                                                </Button>
                                                            )}
                                                            
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                onClick={() => handleDownloadFile(file)}
                                                                className="download-btn"
                                                                title="تحميل الملف"
                                                            >
                                                                ⬇️
                                                            </Button>
                                                            
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                onClick={() => removeFile(index)}
                                                                className="remove-file-btn"
                                                                title="حذف الملف"
                                                            >
                                                                ✕
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>
                    </div>

                    {/* Section 5: Paramètres de confidentialité */}
                    <div className="form-section">
                        <h5 className="classTitre_Form">إعدادات الخصوصية</h5>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>مستوى الخصوصية</Form.Label>
                                    <Form.Select 
                                        name="visibility"
                                        value={formData.visibility}
                                        onChange={handleChange}
                                    >
                                        <option value="خاص">خاص</option>
                                        <option value="عام">عام</option>
                                        <option value="مستخدمين محددين">مستخدمين محددين</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        {formData.visibility === 'مستخدمين محددين' && (
                            <Row>
                                <Col md={12}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>المستخدمون المحددون</Form.Label>
                                        <div className="mb-2">
                                            <Button 
                                                variant="outline-primary" 
                                                onClick={() => setShowUserSelector(true)}
                                                size="sm"
                                                type="button"
                                                disabled={loadingUsers}
                                            >
                                                {loadingUsers ? 'جاري التحميل...' : '+ تحديد المستخدمين'}
                                            </Button>
                                        </div>
                                        
                                        {selectedUsers.length > 0 && (
                                            <div className="selected-users">
                                                <h6>المستخدمون المحددون ({selectedUsers.length}):</h6>
                                                <div className="users-list">
                                                    {selectedUsers.map(user => (
                                                        <div key={user._id} className="user-tag">
                                                            <Avatar 
                                                                src={user.profile_picture} 
                                                                alt={user.name}
                                                                className="user-avatar-tag"
                                                                size="sm"
                                                            />
                                                            <div className="user-info-tag">
                                                                <div className="user-name-tag">{user.name}</div>
                                                                <div className="user-career-tag">
                                                                    {getUserPosition(user)}
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                variant="outline-danger" 
                                                                size="sm"
                                                                onClick={() => removeSelectedUser(user._id)}
                                                                className="ms-2 remove-user-btn"
                                                                type="button"
                                                            >
                                                                ✕
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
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
                                {activityToEdit ? 'جاري التحديث...' : 'جاري الإنشاء...'}
                            </>
                        ) : (
                            activityToEdit ? '💾 حفظ التغييرات' : '🆕 إنشاء النشاط'
                        )}
                    </Button>
                </Modal.Footer>
            </Form>

            {/* Modal pour sélection des utilisateurs */}
            <Modal show={showUserSelector} onHide={() => setShowUserSelector(false)} size="xl" dir="rtl">
                <Modal.Header closeButton>
                    <Modal.Title>
                        تحديد المستخدمين المعنيين
                        <small className="text-muted ms-2">({filteredUsers.length} مستخدم)</small>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="users-selection">
                        <div className="search-section mb-3">
                            <InputGroup>
                                <Form.Control
                                    type="text"
                                    placeholder="البحث بالاسم أو المنصب..."
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                />
                                <InputGroup.Text>🔍</InputGroup.Text>
                                {searchTerm && (
                                    <Button variant="outline-secondary" onClick={resetSearch}>
                                        ✕
                                    </Button>
                                )}
                            </InputGroup>
                            {searchTerm && (
                                <div className="search-info mt-2">
                                    <small className="text-muted">
                                        {filteredUsers.length} نتيجة وجدت لـ "{searchTerm}"
                                    </small>
                                </div>
                            )}
                        </div>

                        {loadingUsers ? (
                            <div className="text-center py-3">
                                <div className="spinner-border" role="status"></div>
                                <div>جاري تحميل المستخدمين...</div>
                            </div>
                        ) : filteredUsers && filteredUsers.length > 0 ? (
                            <div className="users-grid">
                                {filteredUsers.map(user => (
                                    <div key={user._id} className="user-selection-item">
                                        <Form.Check
                                            type="checkbox"
                                            id={`user-${user._id}`}
                                            checked={selectedUsers.some(u => u._id === user._id)}
                                            onChange={() => handleUserSelection(user)}
                                            label={
                                                <div className="user-info-display">
                                                    <Avatar 
                                                        src={user.profile_picture} 
                                                        alt={user.name}
                                                        className="user-avatar-selection"
                                                        size="sm"
                                                    />
                                                    <div className="user-details-selection">
                                                        <div className="user-name-selection">{user.name}</div>
                                                        <div className="user-career-selection">
                                                            {getUserPosition(user)}
                                                        </div>
                                                        {user.email && (
                                                            <div className="user-email-selection">
                                                                <small>{user.email}</small>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-3 text-muted">
                                {searchTerm ? 'لم يتم العثور على مستخدمين لبحثك' : 'لا يوجد مستخدمون متاحون'}
                            </div>
                        )}
                    </div>
                </Modal.Body>
                <Modal.Footer className="d-flex justify-content-between">
                    <div>
                        <strong>{selectedUsers.length}</strong> مستخدم محدد
                    </div>
                    <div>
                        <Button variant="outline-secondary" onClick={resetSearch} className="me-2">
                            إعادة تعيين
                        </Button>
                        <Button variant="primary" onClick={() => setShowUserSelector(false)}>
                            تأكيد الاختيار
                        </Button>
                    </div>
                </Modal.Footer>
            </Modal>
        </Modal>
    )
}

export default ActivityForm