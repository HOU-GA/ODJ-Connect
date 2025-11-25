
// controllers/gallery.controller.js - VERSION COMPLÈTE AMÉLIORÉE

const Gallery = require("../models/Gallery");
const fs = require('fs');
const path = require('path');

// ✅ CONFIGURATION AMÉLIORÉE : Création des dossiers avec vérification
const createGalleryDirs = () => {
    const baseDir = path.join(__dirname, '..', 'uploads', 'gallery');
    const dirs = ['images', 'videos', 'thumbnails'];
    
    dirs.forEach(dir => {
        const fullPath = path.join(baseDir, dir);
        if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
            console.log('✅ Dossier créé:', fullPath);
        }
    });
};

// ✅ INITIALISATION : Créer les dossiers au démarrage
createGalleryDirs();

// ✅ FONCTIONS UTILITAIRES AMÉLIORÉES
const getMimeType = (filename, mediaType = null) => {
    const ext = path.extname(filename).toLowerCase();
    
    const mimeTypes = {
        // Images
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        
        // Vidéos
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.3gp': 'video/3gpp'
    };

    return mimeTypes[ext] || 
           (mediaType === 'image' ? 'image/jpeg' : 
            mediaType === 'video' ? 'video/mp4' : 'application/octet-stream');
};

const validateEventData = (data, files = []) => {
    const errors = [];
    
    if (!data.event_title || data.event_title.trim().length < 2) {
        errors.push({msg: "عنوان المناسبة إلزامي ويجب أن يكون على الأقل حرفين"});
    }
    
    if (!data.event_date) {
        errors.push({msg: "تاريخ المناسبة إلزامي"});
    }
    
    if (!data.event_location || data.event_location.trim().length < 2) {
        errors.push({msg: "موقع المناسبة إلزامي ويجب أن يكون على الأقل حرفين"});
    }
    
    if (!data.event_type) {
        errors.push({msg: "نوع المناسبة إلزامي"});
    }
    
    if (!files || files.length === 0) {
        errors.push({msg: "المرجو إرفاق ملف وسائط واحد على الأقل"});
    }

    return errors;
};

const cleanupFiles = (files) => {
    if (files && files.length > 0) {
        files.forEach(file => {
            if (fs.existsSync(file.path)) {
                try {
                    fs.unlinkSync(file.path);
                    console.log('🗑️ Fichier nettoyé:', file.path);
                } catch (error) {
                    console.error('❌ Erreur nettoyage fichier:', error.message);
                }
            }
        });
    }
};

// ✅ ROUTES PRINCIPALES AMÉLIORÉES

// Obtenir tous les événements avec pagination et filtres
exports.getAllGalleryEvents = async (req, res) => {
    try {
        console.log('🟢 GET ALL GALLERY EVENTS - User:', req.user._id);
        
        const { 
            page = 1, 
            limit = 12, 
            type, 
            location, 
            featured,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Construction de la requête
        let query = {};
        
        if (type) query.event_type = type;
        if (location) query.event_location = { $regex: location, $options: 'i' };
        if (featured !== undefined) query.featured = featured === 'true';

        // Options de tri
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const events = await Gallery.find(query)
            .populate('user', 'name email profile_picture')
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .sort(sortOptions);

        const total = await Gallery.countDocuments(query);
        const totalPages = Math.ceil(total / parseInt(limit));

        console.log('✅ Événements récupérés:', events.length);

        res.json({
            success: true,
            events: events,
            pagination: {
                current: parseInt(page),
                pages: totalPages,
                total,
                hasNext: parseInt(page) < totalPages,
                hasPrev: parseInt(page) > 1
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération événements:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب المناسبات"}]
        });
    }
};

// Obtenir les événements de l'utilisateur connecté
exports.getMyGalleryEvents = async (req, res) => {
    try {
        console.log('🟢 GET MY GALLERY EVENTS - User:', req.user._id);
        
        const { page = 1, limit = 12 } = req.query;

        const events = await Gallery.find({ user: req.user._id })
            .populate('user', 'name email profile_picture')
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .sort({ createdAt: -1 });

        const total = await Gallery.countDocuments({ user: req.user._id });
        const totalPages = Math.ceil(total / parseInt(limit));

        console.log('✅ Mes événements récupérés:', events.length);

        res.json({
            success: true,
            events: events,
            pagination: {
                current: parseInt(page),
                pages: totalPages,
                total,
                hasNext: parseInt(page) < totalPages,
                hasPrev: parseInt(page) > 1
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération mes événements:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب مناسباتي"}]
        });
    }
};

// ✅ CRÉATION D'ÉVÉNEMENT AMÉLIORÉE
exports.createGalleryEvent = async (req, res) => {
    try {
        console.log('🟢 CREATE GALLERY EVENT - User:', req.user._id);
        
        const { event_title, event_date, event_location, event_description, event_type, tags } = req.body;

        // Validation améliorée
        const validationErrors = validateEventData(req.body, req.files);
        if (validationErrors.length > 0) {
            cleanupFiles(req.files);
            return res.status(400).json({
                success: false,
                errors: validationErrors
            });
        }

        // ✅ TRAITEMENT AMÉLIORÉ DES FICHIERS
        const mediaFiles = req.files.map(file => {
            const mediaType = file.mimetype.startsWith('image/') ? 'image' : 'video';
            const folder = mediaType === 'image' ? 'images' : 'videos';
            const relativePath = `uploads/gallery/${folder}/${file.filename}`;
            
            return {
                filename: file.filename,
                originalName: file.originalname,
                filePath: relativePath, // Chemin relatif cohérent
                absolutePath: path.join(__dirname, '..', relativePath), // Chemin absolu pour accès
                fileSize: file.size,
                fileType: file.mimetype,
                media_type: mediaType,
                uploadDate: new Date(),
                mimeType: getMimeType(file.originalname, mediaType)
            };
        });

        // Créer l'événement
        const newGallery = new Gallery({
            user: req.user._id,
            event_title: event_title.trim(),
            event_date,
            event_location: event_location.trim(),
            event_description: (event_description || '').trim(),
            event_type,
            media_files: mediaFiles,
            tags: tags ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : []
        });

        await newGallery.save();
        await newGallery.populate('user', 'name email profile_picture');

        console.log('✅ Événement galerie créé avec succès:', newGallery._id);
        console.log('📁 Fichiers associés:', mediaFiles.length);

        res.status(201).json({
            success: true,
            message: 'تم إنشاء المناسبة بنجاح',
            gallery: newGallery
        });

    } catch (error) {
        console.error('❌ Erreur création événement:', error);
        
        // Nettoyage des fichiers en cas d'erreur
        cleanupFiles(req.files);

        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في إنشاء المناسبة: " + error.message}]
        });
    }
};

// Obtenir un événement spécifique avec statistiques
exports.getGalleryEventById = async (req, res) => {
    try {
        const event = await Gallery.findById(req.params.id)
            .populate('user', 'name email profile_picture');

        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Ajouter des statistiques
        const stats = {
            total_files: event.media_files.length,
            images_count: event.media_files.filter(f => f.media_type === 'image').length,
            videos_count: event.media_files.filter(f => f.media_type === 'video').length,
            total_size: event.media_files.reduce((sum, file) => sum + file.fileSize, 0)
        };

        res.json({
            success: true,
            event: event,
            stats: stats
        });

    } catch (error) {
        console.error('❌ Erreur récupération événement:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب المناسبة"}]
        });
    }
};


// controllers/gallery.controller.js - VERSION AVEC AUTH
exports.viewMedia = async (req, res) => {
    try {
        const { id, fileId } = req.params;
        console.log('🟢 VIEW MEDIA - Event:', id, 'File:', fileId, 'User:', req.user?._id);

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        const file = event.media_files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        // ✅ Vérifier que le fichier existe physiquement
        const filePath = path.join(__dirname, '..', file.filePath);
        
        if (!fs.existsSync(filePath)) {
            console.error('❌ Fichier non trouvé:', filePath);
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر على الخادم"}]
            });
        }

        console.log('✅ Fichier trouvé:', filePath);

        // Déterminer le type MIME
        let mimeType = 'application/octet-stream';
        if (file.media_type === 'image') {
            const ext = path.extname(file.originalName).toLowerCase();
            const mimeTypes = {
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.png': 'image/png',
                '.gif': 'image/gif',
                '.webp': 'image/webp'
            };
            mimeType = mimeTypes[ext] || 'image/jpeg';
        } else if (file.media_type === 'video') {
            const ext = path.extname(file.originalName).toLowerCase();
            const mimeTypes = {
                '.mp4': 'video/mp4',
                '.mkv': 'video/x-matroska',
                '.avi': 'video/x-msvideo',
                '.mov': 'video/quicktime',
                '.wmv': 'video/x-ms-wmv'
            };
            mimeType = mimeTypes[ext] || 'video/mp4';
        }

        // Stream le fichier
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${file.originalName}"`);
        
        // ✅ Cache pour améliorer les performances
        res.setHeader('Cache-Control', 'public, max-age=3600'); // 1 heure de cache

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur streaming fichier:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{msg: "خطأ في المعاينة"}]
                });
            }
        });

    } catch (error) {
        console.error('❌ Erreur visualisation média:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في المعاينة"}]
            });
        }
    }
};


// ✅ NOUVELLE FONCTION : Route directe pour les fichiers (alternative)
exports.getMediaDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        
        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                error: 'اسم ملف غير صالح'
            });
        }

        // Chercher dans les dossiers images et vidéos
        const possiblePaths = [
            path.join(__dirname, '..', 'uploads', 'gallery', 'images', filename),
            path.join(__dirname, '..', 'uploads', 'gallery', 'videos', filename)
        ];

        let filePath = null;
        for (const possiblePath of possiblePaths) {
            if (fs.existsSync(possiblePath)) {
                filePath = possiblePath;
                break;
            }
        }

        if (!filePath) {
            return res.status(404).json({
                success: false,
                error: 'الملف غير موجود'
            });
        }

        const mimeType = getMimeType(filename);
        const stats = fs.statSync(filePath);

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(filename)}"`);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'public, max-age=86400');

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur fichier direct:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    error: 'خطأ في المعاينة'
                });
            }
        });

    } catch (error) {
        console.error('❌ Erreur fichier direct:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                error: 'خطأ في المعاينة'
            });
        }
    }
};

// Télécharger un média
exports.downloadMedia = async (req, res) => {
    try {
        const { id, fileId } = req.params;
        console.log('⬇️ DOWNLOAD MEDIA - Event:', id, 'File:', fileId);

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        const file = event.media_files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        const filePath = file.absolutePath || path.join(__dirname, '..', file.filePath);
        
        if (!fs.existsSync(filePath)) {
            console.error('❌ Fichier non trouvé pour téléchargement:', filePath);
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر على الخادم"}]
            });
        }

        const stats = fs.statSync(filePath);

        // Forcer le téléchargement
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur téléchargement:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{msg: "خطأ في التحميل"}]
                });
            }
        });

    } catch (error) {
        console.error('❌ Erreur téléchargement:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في التحميل"}]
            });
        }
    }
};

// Mettre à jour un événement - VERSION AMÉLIORÉE
exports.updateGalleryEvent = async (req, res) => {
    let newFiles = [];
    
    try {
        const { id } = req.params;
        const updateData = req.body;

        const event = await Gallery.findById(id);
        if (!event) {
            cleanupFiles(req.files);
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier les permissions
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            cleanupFiles(req.files);
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه المناسبة"}]
            });
        }

        // Ajouter de nouveaux fichiers
        if (req.files && req.files.length > 0) {
            newFiles = req.files.map(file => {
                const mediaType = file.mimetype.startsWith('image/') ? 'image' : 'video';
                const folder = mediaType === 'image' ? 'images' : 'videos';
                const relativePath = `uploads/gallery/${folder}/${file.filename}`;
                
                return {
                    filename: file.filename,
                    originalName: file.originalname,
                    filePath: relativePath,
                    absolutePath: path.join(__dirname, '..', relativePath),
                    fileSize: file.size,
                    fileType: file.mimetype,
                    media_type: mediaType,
                    uploadDate: new Date(),
                    mimeType: getMimeType(file.originalname, mediaType)
                };
            });

            event.media_files.push(...newFiles);
        }

        // Mettre à jour les autres champs
        if (updateData.event_title) event.event_title = updateData.event_title.trim();
        if (updateData.event_location) event.event_location = updateData.event_location.trim();
        if (updateData.event_description) event.event_description = updateData.event_description.trim();
        if (updateData.event_date) event.event_date = updateData.event_date;
        if (updateData.event_type) event.event_type = updateData.event_type;
        
        if (updateData.tags) {
            event.tags = updateData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
        }

        await event.save();
        await event.populate('user', 'name email profile_picture');

        console.log('✅ Événement mis à jour:', event._id);
        if (newFiles.length > 0) {
            console.log('📁 Nouveaux fichiers ajoutés:', newFiles.length);
        }

        res.json({
            success: true,
            message: 'تم تحديث المناسبة بنجاح',
            event: event,
            newFilesCount: newFiles.length
        });

    } catch (error) {
        console.error('❌ Erreur mise à jour:', error);
        
        // Nettoyer seulement les nouveaux fichiers en cas d'erreur
        cleanupFiles(newFiles);
        
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحديث: " + error.message}]
        });
    }
};

// Supprimer un événement
exports.deleteGalleryEvent = async (req, res) => {
    try {
        const { id } = req.params;

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier les permissions
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بحذف هذه المناسبة"}]
            });
        }

        // Supprimer les fichiers physiques
        let deletedFiles = 0;
        event.media_files.forEach(file => {
            const filePath = file.absolutePath || path.join(__dirname, '..', file.filePath);
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    deletedFiles++;
                } catch (error) {
                    console.error('❌ Erreur suppression fichier:', filePath, error.message);
                }
            }
        });

        await Gallery.findByIdAndDelete(id);

        console.log('✅ Événement supprimé:', id, 'Fichiers supprimés:', deletedFiles);

        res.json({
            success: true,
            message: 'تم حذف المناسبة بنجاح',
            deletedFiles: deletedFiles
        });

    } catch (error) {
        console.error('❌ Erreur suppression:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في الحذف"}]
        });
    }
};

// Supprimer un fichier spécifique
exports.deleteMediaFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier les permissions
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بحذف هذا الملف"}]
            });
        }

        const file = event.media_files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        // Supprimer le fichier physique
        let fileDeleted = false;
        const filePath = file.absolutePath || path.join(__dirname, '..', file.filePath);
        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                fileDeleted = true;
            } catch (error) {
                console.error('❌ Erreur suppression fichier physique:', error.message);
            }
        }

        event.media_files.pull(fileId);
        await event.save();

        console.log('✅ Fichier supprimé:', fileId, 'Physique:', fileDeleted);

        res.json({
            success: true,
            message: 'تم حذف الملف بنجاح',
            fileDeleted: fileDeleted
        });

    } catch (error) {
        console.error('❌ Erreur suppression fichier:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في حذف الملف"}]
        });
    }
};

// ✅ RECHERCHE AMÉLIORÉE
exports.searchGalleryEvents = async (req, res) => {
    try {
        const { 
            q, 
            type, 
            location, 
            tags, 
            dateFrom, 
            dateTo,
            page = 1, 
            limit = 12,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        let query = {};

        // Recherche texte
        if (q) {
            query.$or = [
                { event_title: { $regex: q, $options: 'i' } },
                { event_description: { $regex: q, $options: 'i' } },
                { event_location: { $regex: q, $options: 'i' } },
                { tags: { $in: [new RegExp(q, 'i')] } }
            ];
        }

        // Filtres
        if (type) query.event_type = type;
        if (location) query.event_location = { $regex: location, $options: 'i' };
        
        if (tags) {
            const tagArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
            query.tags = { $in: tagArray };
        }

        // Filtre par date
        if (dateFrom || dateTo) {
            query.event_date = {};
            if (dateFrom) query.event_date.$gte = new Date(dateFrom);
            if (dateTo) query.event_date.$lte = new Date(dateTo);
        }

        // Options de tri
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const events = await Gallery.find(query)
            .populate('user', 'name email profile_picture')
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .sort(sortOptions);

        const total = await Gallery.countDocuments(query);
        const totalPages = Math.ceil(total / parseInt(limit));

        // Statistiques de recherche
        const stats = {
            total,
            images: await Gallery.aggregate([
                { $match: query },
                { $unwind: '$media_files' },
                { $match: { 'media_files.media_type': 'image' } },
                { $count: 'count' }
            ]).then(result => result[0]?.count || 0),
            videos: await Gallery.aggregate([
                { $match: query },
                { $unwind: '$media_files' },
                { $match: { 'media_files.media_type': 'video' } },
                { $count: 'count' }
            ]).then(result => result[0]?.count || 0)
        };

        res.json({
            success: true,
            events: events,
            stats: stats,
            pagination: {
                current: parseInt(page),
                pages: totalPages,
                total,
                hasNext: parseInt(page) < totalPages,
                hasPrev: parseInt(page) > 1
            }
        });

    } catch (error) {
        console.error('❌ Erreur recherche:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في البحث"}]
        });
    }
};

// Marquer/démarquer comme favori
exports.toggleFeatured = async (req, res) => {
    try {
        const { id } = req.params;

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier que l'utilisateur est le propriétaire ou admin
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه المناسبة"}]
            });
        }

        event.featured = !event.featured;
        await event.save();

        console.log('✅ Statut favori mis à jour:', event._id, '->', event.featured);

        res.json({
            success: true,
            message: event.featured ? 'تم تمييز المناسبة كمميزة' : 'تم إلغاء التمييز',
            featured: event.featured
        });

    } catch (error) {
        console.error('❌ Erreur toggle featured:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحديث"}]
        });
    }
};

// ✅ NOUVELLE FONCTION : Obtenir les statistiques globales
exports.getGalleryStats = async (req, res) => {
    try {
        const stats = await Gallery.aggregate([
            {
                $facet: {
                    totalEvents: [{ $count: "count" }],
                    eventsByType: [
                        { $group: { _id: "$event_type", count: { $sum: 1 } } }
                    ],
                    totalMedia: [
                        { $unwind: "$media_files" },
                        { 
                            $group: { 
                                _id: "$media_files.media_type", 
                                count: { $sum: 1 },
                                totalSize: { $sum: "$media_files.fileSize" }
                            } 
                        }
                    ],
                    recentEvents: [
                        { $sort: { createdAt: -1 } },
                        { $limit: 5 },
                        { 
                            $project: { 
                                event_title: 1, 
                                event_date: 1, 
                                media_count: { $size: "$media_files" } 
                            } 
                        }
                    ]
                }
            }
        ]);

        res.json({
            success: true,
            stats: {
                totalEvents: stats[0].totalEvents[0]?.count || 0,
                eventsByType: stats[0].eventsByType,
                mediaStats: stats[0].totalMedia,
                recentEvents: stats[0].recentEvents
            }
        });

    } catch (error) {
        console.error('❌ Erreur statistiques:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الإحصائيات"}]
        });
    }
}; 


/**********************anuuler******************* */

/*
// controllers/gallery.controller.js - VERSION COMPLÈTE AMÉLIORÉE
const Gallery = require("../models/Gallery");
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

// ✅ CONFIGURATION AMÉLIORÉE : Création des dossiers avec vérification
const createGalleryDirs = () => {
    const baseDir = path.join(__dirname, '..', 'uploads', 'gallery');
    const dirs = ['images', 'videos', 'thumbnails'];
    
    dirs.forEach(dir => {
        const fullPath = path.join(baseDir, dir);
        if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
            console.log('✅ Dossier créé:', fullPath);
        }
    });
};

// ✅ INITIALISATION : Créer les dossiers au démarrage
createGalleryDirs();

// ✅ FONCTIONS UTILITAIRES AMÉLIORÉES
const getMimeType = (filename, mediaType = null) => {
    const ext = path.extname(filename).toLowerCase();
    
    const mimeTypes = {
        // Images
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.bmp': 'image/bmp',
        '.svg': 'image/svg+xml',
        
        // Vidéos
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.wmv': 'video/x-ms-wmv',
        '.flv': 'video/x-flv',
        '.webm': 'video/webm',
        '.3gp': 'video/3gpp',
        
        // Audio
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.m4a': 'audio/mp4'
    };

    return mimeTypes[ext] || 
           (mediaType === 'image' ? 'image/jpeg' : 
            mediaType === 'video' ? 'video/mp4' : 'application/octet-stream');
};

const validateEventData = (data, files = []) => {
    const errors = [];
    
    if (!data.event_title || data.event_title.trim().length < 2) {
        errors.push({msg: "عنوان المناسبة إلزامي ويجب أن يكون على الأقل حرفين"});
    }
    
    if (!data.event_date) {
        errors.push({msg: "تاريخ المناسبة إلزامي"});
    }
    
    if (!data.event_location || data.event_location.trim().length < 2) {
        errors.push({msg: "موقع المناسبة إلزامي ويجب أن يكون على الأقل حرفين"});
    }
    
    if (!data.event_type) {
        errors.push({msg: "نوع المناسبة إلزامي"});
    }
    
    if (!files || files.length === 0) {
        errors.push({msg: "المرجو إرفاق ملف وسائط واحد على الأقل"});
    }

    return errors;
};

const cleanupFiles = (files) => {
    if (files && files.length > 0) {
        files.forEach(file => {
            if (fs.existsSync(file.path)) {
                try {
                    fs.unlinkSync(file.path);
                    console.log('🗑️ Fichier nettoyé:', file.path);
                } catch (error) {
                    console.error('❌ Erreur nettoyage fichier:', error.message);
                }
            }
        });
    }
};

// ✅ ROUTES PRINCIPALES AMÉLIORÉES

// Obtenir tous les événements avec pagination et filtres
exports.getAllGalleryEvents = async (req, res) => {
    try {
        console.log('🟢 GET ALL GALLERY EVENTS - User:', req.user._id);
        
        const { 
            page = 1, 
            limit = 12, 
            type, 
            location, 
            featured,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Construction de la requête
        let query = {};
        
        if (type) query.event_type = type;
        if (location) query.event_location = { $regex: location, $options: 'i' };
        if (featured !== undefined) query.featured = featured === 'true';

        // Options de tri
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const events = await Gallery.find(query)
            .populate('user', 'name email profile_picture')
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .sort(sortOptions);

        const total = await Gallery.countDocuments(query);
        const totalPages = Math.ceil(total / parseInt(limit));

        console.log('✅ Événements récupérés:', events.length);

        res.json({
            success: true,
            events: events,
            pagination: {
                current: parseInt(page),
                pages: totalPages,
                total,
                hasNext: parseInt(page) < totalPages,
                hasPrev: parseInt(page) > 1
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération événements:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب المناسبات"}]
        });
    }
};

// Obtenir les événements de l'utilisateur connecté
exports.getMyGalleryEvents = async (req, res) => {
    try {
        console.log('🟢 GET MY GALLERY EVENTS - User:', req.user._id);
        
        const { page = 1, limit = 12 } = req.query;

        const events = await Gallery.find({ user: req.user._id })
            .populate('user', 'name email profile_picture')
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .sort({ createdAt: -1 });

        const total = await Gallery.countDocuments({ user: req.user._id });
        const totalPages = Math.ceil(total / parseInt(limit));

        console.log('✅ Mes événements récupérés:', events.length);

        res.json({
            success: true,
            events: events,
            pagination: {
                current: parseInt(page),
                pages: totalPages,
                total,
                hasNext: parseInt(page) < totalPages,
                hasPrev: parseInt(page) > 1
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération mes événements:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب مناسباتي"}]
        });
    }
};

// ✅ CRÉATION D'ÉVÉNEMENT AMÉLIORÉE
exports.createGalleryEvent = async (req, res) => {
    try {
        console.log('🟢 CREATE GALLERY EVENT - User:', req.user._id);
        
        const { event_title, event_date, event_location, event_description, event_type, tags } = req.body;

        // Validation améliorée
        const validationErrors = validateEventData(req.body, req.files);
        if (validationErrors.length > 0) {
            cleanupFiles(req.files);
            return res.status(400).json({
                success: false,
                errors: validationErrors
            });
        }

        // ✅ TRAITEMENT AMÉLIORÉ DES FICHIERS
        const mediaFiles = req.files.map(file => {
            const mediaType = file.mimetype.startsWith('image/') ? 'image' : 'video';
            const folder = mediaType === 'image' ? 'images' : 'videos';
            const relativePath = `uploads/gallery/${folder}/${file.filename}`;
            
            return {
                filename: file.filename,
                originalName: file.originalname,
                filePath: relativePath, // Chemin relatif cohérent
                absolutePath: path.join(__dirname, '..', relativePath), // Chemin absolu pour accès
                fileSize: file.size,
                fileType: file.mimetype,
                media_type: mediaType,
                uploadDate: new Date(),
                mimeType: getMimeType(file.originalname, mediaType)
            };
        });

        // Créer l'événement
        const newGallery = new Gallery({
            user: req.user._id,
            event_title: event_title.trim(),
            event_date,
            event_location: event_location.trim(),
            event_description: (event_description || '').trim(),
            event_type,
            media_files: mediaFiles,
            tags: tags ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : []
        });

        await newGallery.save();
        await newGallery.populate('user', 'name email profile_picture');

        console.log('✅ Événement galerie créé avec succès:', newGallery._id);
        console.log('📁 Fichiers associés:', mediaFiles.length);

        res.status(201).json({
            success: true,
            message: 'تم إنشاء المناسبة بنجاح',
            gallery: newGallery
        });

    } catch (error) {
        console.error('❌ Erreur création événement:', error);
        
        // Nettoyage des fichiers en cas d'erreur
        cleanupFiles(req.files);

        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في إنشاء المناسبة: " + error.message}]
        });
    }
};

// Obtenir un événement spécifique avec statistiques
exports.getGalleryEventById = async (req, res) => {
    try {
        const event = await Gallery.findById(req.params.id)
            .populate('user', 'name email profile_picture');

        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Ajouter des statistiques
        const stats = {
            total_files: event.media_files.length,
            images_count: event.media_files.filter(f => f.media_type === 'image').length,
            videos_count: event.media_files.filter(f => f.media_type === 'video').length,
            total_size: event.media_files.reduce((sum, file) => sum + file.fileSize, 0)
        };

        res.json({
            success: true,
            event: event,
            stats: stats
        });

    } catch (error) {
        console.error('❌ Erreur récupération événement:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب المناسبة"}]
        });
    }
};

// ✅ FONCTION COMPLÈTE AMÉLIORÉE viewMedia
exports.viewMedia = async (req, res) => {
    try {
        const { id, fileId } = req.params;
        const { token: tokenParam } = req.query; // Token depuis les paramètres
        
        console.log('🟢 VIEW MEDIA - Event:', id, 'File:', fileId);
        console.log('📋 Token header:', !!req.headers.authorization);
        console.log('📋 Token param:', !!tokenParam);

        // ✅ VÉRIFICATION AUTHENTIFICATION - Support multiple
        let userAuthenticated = false;
        let userData = null;

        // 1. Vérifier le token dans le header
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const tokenFromHeader = authHeader.slice(7);
            try {
                const decoded = jwt.verify(tokenFromHeader, process.env.JWT_SECRET);
                userData = decoded;
                userAuthenticated = true;
                console.log('✅ Authentifié via header - User:', decoded._id);
            } catch (error) {
                console.log('❌ Token header invalide:', error.message);
            }
        }

        // 2. Vérifier le token dans les paramètres (pour les balises vidéo)
        if (!userAuthenticated && tokenParam) {
            try {
                const decoded = jwt.verify(tokenParam, process.env.JWT_SECRET);
                userData = decoded;
                userAuthenticated = true;
                console.log('✅ Authentifié via param - User:', decoded._id);
            } catch (error) {
                console.log('❌ Token param invalide:', error.message);
            }
        }

        // 3. Vérifier l'authentification
        if (!userAuthenticated) {
            console.log('❌ Accès non autorisé - Aucun token valide');
            return res.status(401).json({
                success: false,
                errors: [{msg: "غير مصرح لك بالوصول - يرجى تسجيل الدخول"}]
            });
        }

        // ✅ VÉRIFICATION DE L'ÉVÉNEMENT
        const event = await Gallery.findById(id).populate('user', 'name email');
        if (!event) {
            console.log('❌ Événement non trouvé:', id);
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        console.log('✅ Événement trouvé:', event.event_title);

        // ✅ VÉRIFICATION DU FICHIER
        const file = event.media_files.id(fileId);
        if (!file) {
            console.log('❌ Fichier non trouvé dans la base:', fileId);
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود في المناسبة"}]
            });
        }

        console.log('✅ Fichier trouvé en base:', file.originalName);

        // ✅ VÉRIFICATION DU FICHIER PHYSIQUE
        const filePath = file.absolutePath || path.join(__dirname, '..', file.filePath);
        console.log('📁 Chemin du fichier:', filePath);
        
        if (!fs.existsSync(filePath)) {
            console.error('❌ Fichier physique non trouvé:', filePath);
            
            // Vérifier les chemins alternatifs
            const possiblePaths = [
                filePath,
                path.join(__dirname, '..', 'uploads', 'gallery', 'images', file.filename),
                path.join(__dirname, '..', 'uploads', 'gallery', 'videos', file.filename),
                path.join(__dirname, '..', file.filename)
            ];
            
            let foundPath = null;
            for (const testPath of possiblePaths) {
                if (fs.existsSync(testPath)) {
                    foundPath = testPath;
                    console.log('✅ Fichier trouvé à:', testPath);
                    break;
                }
            }
            
            if (!foundPath) {
                return res.status(404).json({
                    success: false,
                    errors: [{msg: "الملف غير متوفر على الخادم - تم حذفه أو نقلها"}]
                });
            }
        }

        console.log('✅ Fichier physique trouvé');

        // ✅ DÉTERMINATION DU TYPE MIME
        const mimeType = getMimeType(file.originalName, file.media_type);
        console.log('📄 Type MIME détecté:', mimeType);

        // ✅ CONFIGURATION DES HEADERS
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Cache-Control', 'public, max-age=86400'); // 24 heures de cache
        res.setHeader('Accept-Ranges', 'bytes'); // Support pour le streaming vidéo
        
        // Headers spécifiques pour les vidéos
        if (mimeType.startsWith('video/')) {
            const stats = fs.statSync(filePath);
            res.setHeader('Content-Length', stats.size);
            
            // Support pour les requêtes range (streaming)
            const range = req.headers.range;
            if (range) {
                console.log('🎬 Streaming vidéo - Range:', range);
                
                const fileSize = stats.size;
                const parts = range.replace(/bytes=/, "").split("-");
                const start = parseInt(parts[0], 10);
                const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
                const chunksize = (end - start) + 1;
                
                const fileStream = fs.createReadStream(filePath, { start, end });
                const head = {
                    'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                    'Accept-Ranges': 'bytes',
                    'Content-Length': chunksize,
                    'Content-Type': mimeType,
                };
                
                res.writeHead(206, head);
                fileStream.pipe(res);
                
                fileStream.on('error', (error) => {
                    console.error('❌ Erreur streaming vidéo:', error);
                });
                
                return;
            }
        }

        // ✅ STREAMING DU FICHIER
        console.log('📤 Envoi du fichier...');
        const fileStream = fs.createReadStream(filePath);
        
        fileStream.pipe(res);

        // ✅ GESTION DES ÉVÉNEMENTS DU STREAM
        fileStream.on('open', () => {
            console.log('✅ Stream ouvert pour:', file.originalName);
        });

        fileStream.on('end', () => {
            console.log('✅ Stream terminé pour:', file.originalName);
        });

        fileStream.on('error', (error) => {
            console.error('❌ Erreur streaming fichier:', error);
            
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{msg: "خطأ في معاينة الملف - يرجى المحاولة لاحقا"}]
                });
            }
        });

        // ✅ GESTION DE LA FERMETURE DE LA CONNEXION
        req.on('close', () => {
            console.log('🔌 Connexion fermée par le client pour:', file.originalName);
            if (fileStream && !fileStream.destroyed) {
                fileStream.destroy();
            }
        });

    } catch (error) {
        console.error('❌ ERREUR CRITIQUE viewMedia:', error);
        
        if (!res.headersSent) {
            // Erreurs spécifiques
            if (error.name === 'CastError') {
                return res.status(400).json({
                    success: false,
                    errors: [{msg: "معرف غير صحيح للمناسبة أو الملف"}]
                });
            }
            
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    errors: [{msg: "رمز الدخول غير صحيح"}]
                });
            }
            
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    errors: [{msg: "انتهت صلاحية الجلسة - يرجى تسجيل الدخول مرة أخرى"}]
                });
            }
            
            // Erreur générique
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ داخلي في الخادم: " + error.message}]
            });
        }
    }
};

// ✅ FONCTION downloadMedia (pour complétude)
exports.downloadMedia = async (req, res) => {
    try {
        const { id, fileId } = req.params;
        console.log('⬇️ DOWNLOAD MEDIA - Event:', id, 'File:', fileId, 'User:', req.user?._id);

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        const file = event.media_files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        const filePath = file.absolutePath || path.join(__dirname, '..', file.filePath);
        if (!fs.existsSync(filePath)) {
            console.error('❌ Fichier non trouvé pour téléchargement:', filePath);
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر على الخادم"}]
            });
        }

        const stats = fs.statSync(filePath);

        // Headers pour le téléchargement
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur téléchargement:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    errors: [{msg: "خطأ في التحميل"}]
                });
            }
        });

    } catch (error) {
        console.error('❌ Erreur téléchargement:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في التحميل"}]
            });
        }
    }
};

// ✅ FONCTION getMediaDirect (alternative simple)
exports.getMediaDirect = async (req, res) => {
    try {
        const { filename } = req.params;
        console.log('🟢 GET MEDIA DIRECT - File:', filename);

        if (!filename || filename.includes('..')) {
            return res.status(400).json({
                success: false,
                error: 'اسم ملف غير صالح'
            });
        }

        // Chercher dans tous les dossiers possibles
        const possiblePaths = [
            path.join(__dirname, '..', 'uploads', 'gallery', 'images', filename),
            path.join(__dirname, '..', 'uploads', 'gallery', 'videos', filename),
            path.join(__dirname, '..', 'uploads', filename)
        ];

        let filePath = null;
        for (const testPath of possiblePaths) {
            if (fs.existsSync(testPath)) {
                filePath = testPath;
                break;
            }
        }

        if (!filePath) {
            return res.status(404).json({
                success: false,
                error: 'Fichier non trouvé'
            });
        }

        // Déterminer le type MIME
        const mimeType = getMimeType(filename);
        const stats = fs.statSync(filePath);

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(filename)}"`);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'public, max-age=86400');

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur fichier direct:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    error: 'Erreur serveur'
                });
            }
        });

    } catch (error) {
        console.error('❌ Erreur getMediaDirect:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
};

// Mettre à jour un événement - VERSION AMÉLIORÉE
exports.updateGalleryEvent = async (req, res) => {
    let newFiles = [];
    
    try {
        const { id } = req.params;
        const updateData = req.body;

        const event = await Gallery.findById(id);
        if (!event) {
            cleanupFiles(req.files);
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier les permissions
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            cleanupFiles(req.files);
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه المناسبة"}]
            });
        }

        // Ajouter de nouveaux fichiers
        if (req.files && req.files.length > 0) {
            newFiles = req.files.map(file => {
                const mediaType = file.mimetype.startsWith('image/') ? 'image' : 'video';
                const folder = mediaType === 'image' ? 'images' : 'videos';
                const relativePath = `uploads/gallery/${folder}/${file.filename}`;
                
                return {
                    filename: file.filename,
                    originalName: file.originalname,
                    filePath: relativePath,
                    absolutePath: path.join(__dirname, '..', relativePath),
                    fileSize: file.size,
                    fileType: file.mimetype,
                    media_type: mediaType,
                    uploadDate: new Date(),
                    mimeType: getMimeType(file.originalname, mediaType)
                };
            });

            event.media_files.push(...newFiles);
        }

        // Mettre à jour les autres champs
        if (updateData.event_title) event.event_title = updateData.event_title.trim();
        if (updateData.event_location) event.event_location = updateData.event_location.trim();
        if (updateData.event_description) event.event_description = updateData.event_description.trim();
        if (updateData.event_date) event.event_date = updateData.event_date;
        if (updateData.event_type) event.event_type = updateData.event_type;
        
        if (updateData.tags) {
            event.tags = updateData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
        }

        await event.save();
        await event.populate('user', 'name email profile_picture');

        console.log('✅ Événement mis à jour:', event._id);
        if (newFiles.length > 0) {
            console.log('📁 Nouveaux fichiers ajoutés:', newFiles.length);
        }

        res.json({
            success: true,
            message: 'تم تحديث المناسبة بنجاح',
            event: event,
            newFilesCount: newFiles.length
        });

    } catch (error) {
        console.error('❌ Erreur mise à jour:', error);
        
        // Nettoyer seulement les nouveaux fichiers en cas d'erreur
        cleanupFiles(newFiles);
        
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحديث: " + error.message}]
        });
    }
};

// Supprimer un événement
exports.deleteGalleryEvent = async (req, res) => {
    try {
        const { id } = req.params;

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier les permissions
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بحذف هذه المناسبة"}]
            });
        }

        // Supprimer les fichiers physiques
        let deletedFiles = 0;
        event.media_files.forEach(file => {
            const filePath = file.absolutePath || path.join(__dirname, '..', file.filePath);
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    deletedFiles++;
                } catch (error) {
                    console.error('❌ Erreur suppression fichier:', filePath, error.message);
                }
            }
        });

        await Gallery.findByIdAndDelete(id);

        console.log('✅ Événement supprimé:', id, 'Fichiers supprimés:', deletedFiles);

        res.json({
            success: true,
            message: 'تم حذف المناسبة بنجاح',
            deletedFiles: deletedFiles
        });

    } catch (error) {
        console.error('❌ Erreur suppression:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في الحذف"}]
        });
    }
};

// Supprimer un fichier spécifique
exports.deleteMediaFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier les permissions
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بحذف هذا الملف"}]
            });
        }

        const file = event.media_files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        // Supprimer le fichier physique
        let fileDeleted = false;
        const filePath = file.absolutePath || path.join(__dirname, '..', file.filePath);
        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                fileDeleted = true;
            } catch (error) {
                console.error('❌ Erreur suppression fichier physique:', error.message);
            }
        }

        event.media_files.pull(fileId);
        await event.save();

        console.log('✅ Fichier supprimé:', fileId, 'Physique:', fileDeleted);

        res.json({
            success: true,
            message: 'تم حذف الملف بنجاح',
            fileDeleted: fileDeleted
        });

    } catch (error) {
        console.error('❌ Erreur suppression fichier:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في حذف الملف"}]
        });
    }
};

// ✅ RECHERCHE AMÉLIORÉE
exports.searchGalleryEvents = async (req, res) => {
    try {
        const { 
            q, 
            type, 
            location, 
            tags, 
            dateFrom, 
            dateTo,
            page = 1, 
            limit = 12,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        let query = {};

        // Recherche texte
        if (q) {
            query.$or = [
                { event_title: { $regex: q, $options: 'i' } },
                { event_description: { $regex: q, $options: 'i' } },
                { event_location: { $regex: q, $options: 'i' } },
                { tags: { $in: [new RegExp(q, 'i')] } }
            ];
        }

        // Filtres
        if (type) query.event_type = type;
        if (location) query.event_location = { $regex: location, $options: 'i' };
        
        if (tags) {
            const tagArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
            query.tags = { $in: tagArray };
        }

        // Filtre par date
        if (dateFrom || dateTo) {
            query.event_date = {};
            if (dateFrom) query.event_date.$gte = new Date(dateFrom);
            if (dateTo) query.event_date.$lte = new Date(dateTo);
        }

        // Options de tri
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const events = await Gallery.find(query)
            .populate('user', 'name email profile_picture')
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .sort(sortOptions);

        const total = await Gallery.countDocuments(query);
        const totalPages = Math.ceil(total / parseInt(limit));

        // Statistiques de recherche
        const stats = {
            total,
            images: await Gallery.aggregate([
                { $match: query },
                { $unwind: '$media_files' },
                { $match: { 'media_files.media_type': 'image' } },
                { $count: 'count' }
            ]).then(result => result[0]?.count || 0),
            videos: await Gallery.aggregate([
                { $match: query },
                { $unwind: '$media_files' },
                { $match: { 'media_files.media_type': 'video' } },
                { $count: 'count' }
            ]).then(result => result[0]?.count || 0)
        };

        res.json({
            success: true,
            events: events,
            stats: stats,
            pagination: {
                current: parseInt(page),
                pages: totalPages,
                total,
                hasNext: parseInt(page) < totalPages,
                hasPrev: parseInt(page) > 1
            }
        });

    } catch (error) {
        console.error('❌ Erreur recherche:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في البحث"}]
        });
    }
};

// Marquer/démarquer comme favori
exports.toggleFeatured = async (req, res) => {
    try {
        const { id } = req.params;

        const event = await Gallery.findById(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "المناسبة غير موجودة"}]
            });
        }

        // Vérifier que l'utilisateur est le propriétaire ou admin
        if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه المناسبة"}]
            });
        }

        event.featured = !event.featured;
        await event.save();

        console.log('✅ Statut favori mis à jour:', event._id, '->', event.featured);

        res.json({
            success: true,
            message: event.featured ? 'تم تمييز المناسبة كمميزة' : 'تم إلغاء التمييز',
            featured: event.featured
        });

    } catch (error) {
        console.error('❌ Erreur toggle featured:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحديث"}]
        });
    }
};

// ✅ NOUVELLE FONCTION : Obtenir les statistiques globales
exports.getGalleryStats = async (req, res) => {
    try {
        const stats = await Gallery.aggregate([
            {
                $facet: {
                    totalEvents: [{ $count: "count" }],
                    eventsByType: [
                        { $group: { _id: "$event_type", count: { $sum: 1 } } }
                    ],
                    totalMedia: [
                        { $unwind: "$media_files" },
                        { 
                            $group: { 
                                _id: "$media_files.media_type", 
                                count: { $sum: 1 },
                                totalSize: { $sum: "$media_files.fileSize" }
                            } 
                        }
                    ],
                    recentEvents: [
                        { $sort: { createdAt: -1 } },
                        { $limit: 5 },
                        { 
                            $project: { 
                                event_title: 1, 
                                event_date: 1, 
                                media_count: { $size: "$media_files" } 
                            } 
                        }
                    ]
                }
            }
        ]);

        res.json({
            success: true,
            stats: {
                totalEvents: stats[0].totalEvents[0]?.count || 0,
                eventsByType: stats[0].eventsByType,
                mediaStats: stats[0].totalMedia,
                recentEvents: stats[0].recentEvents
            }
        });

    } catch (error) {
        console.error('❌ Erreur statistiques:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الإحصائيات"}]
        });
    }
};*/