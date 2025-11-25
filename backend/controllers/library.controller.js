
// controllers/library.controller.js - VERSION COMPLÈTEMENT CORRIGÉE
/*
const Library = require("../models/Library");
const LibraryStats = require("../models/LibraryStats");
const { incrementUploads, updateTotalDocuments, getStats } = require("../middleware/libraryStats");
const fs = require('fs');
const path = require('path');

// ✅ CRÉER UN DOCUMENT - CORRECTION COMPLÈTE UPLOADS
exports.createLibrary = async (req, res) => {
    try {
        console.log('🟢 CREATE LIBRARY - User:', req.user._id);
        console.log('📥 Données reçues:', req.body);
        console.log('📁 Fichiers reçus:', req.files);

        const { document_category, document_title, document_description, Number_Document, Date_document, organisme, status } = req.body;

        // Validation
        if (!document_category || !document_title || !Number_Document || !Date_document || !organisme) {
            if (req.files && req.files.length > 0) {
                req.files.forEach(file => {
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                });
            }
            return res.status(400).json({
                success: false,
                errors: [{msg: "التصنيف، العنوان، رقم الوثيقة، تاريخ الوثيقة والهيئة إلزامية"}]
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                errors: [{msg: "المرجو إرفاق ملف واحد على الأقل"}]
            });
        }

        // Préparer les fichiers
        const files = req.files.map(file => ({
            filename: file.filename,
            originalName: file.originalname,
            filePath: file.path,
            fileSize: file.size,
            fileType: file.mimetype,
            uploadDate: new Date()
        }));

        // Créer le document
        const newLibrary = new Library({
            user: req.user._id,
            document_category,
            document_title,
            document_description: document_description || '',
            Number_Document,
            Date_document,
            organisme,
            files,
            status: status || 'ساري المفعول'
        });

        await newLibrary.save();

        // ✅ CORRECTION CRITIQUE: INCRÉMENTATION ROBUSTE DES UPLOADS
        console.log(`🔄 Début incrémentation de ${req.files.length} upload(s)...`);
        
        try {
            // Méthode 1: Via le middleware
            await incrementUploads(req.files.length);
            console.log('✅ Uploads incrémentés via middleware');
        } catch (middlewareError) {
            console.error('❌ Erreur middleware, tentative via modèle direct:', middlewareError);
            
            // Méthode 2: Via le modèle directement (backup)
            try {
                await LibraryStats.incrementUploads(req.files.length);
                console.log('✅ Uploads incrémentés via modèle direct');
            } catch (modelError) {
                console.error('❌ Erreur modèle direct, tentative manuelle:', modelError);
                
                // Méthode 3: Incrémentation manuelle
                try {
                    const stats = await LibraryStats.getSingleton();
                    stats.totalUploads += req.files.length;
                    stats.lastUpdated = new Date();
                    await stats.save();
                    console.log('✅ Uploads incrémentés manuellement');
                } catch (manualError) {
                    console.error('❌ Toutes les méthodes ont échoué:', manualError);
                }
            }
        }
        
        // Mettre à jour le total des documents
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        await newLibrary.populate('user', 'name email profile_picture');

        console.log('✅ Document créé avec succès:', newLibrary._id);

        res.status(201).json({
            success: true,
            message: 'تم إنشاء الوثيقة بنجاح',
            library: newLibrary
        });

    } catch (error) {
        console.error('❌ Erreur création document:', error);
        
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });
        }

        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في إنشاء الوثيقة: " + error.message}]
        });
    }
};

// ✅ OBTENIR TOUS LES DOCUMENTS - AVEC STATISTIQUES AUTOMATIQUES
exports.getAllLibraries = async (req, res) => {
    try {
        const libraries = await Library.find({})
            .populate('user', 'name email profile_picture')
            .sort({ createdAt: -1 });

        console.log('✅ Documents récupérés:', libraries.length);

        res.json({
            success: true,
            libraries: libraries,
            count: libraries.length
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الوثائق"}]
        });
    }
};

// ✅ OBTENIR UN DOCUMENT PAR ID - AVEC STATISTIQUES AUTOMATIQUES
exports.getLibraryById = async (req, res) => {
    try {
        const library = await Library.findById(req.params.id)
            .populate('user', 'name email profile_picture');

        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        res.json({
            success: true,
            library: library
        });

    } catch (error) {
        console.error('❌ Erreur récupération document:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الوثيقة"}]
        });
    }
};

// controllers/library.controller.js - CORRECTION DU TÉLÉCHARGEMENT
exports.downloadFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        if (!fs.existsSync(file.filePath)) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر على الخادم"}]
            });
        }

        // ✅ CORRECTION: INCRÉMENTER LES UPLOADS AVANT LE TÉLÉCHARGEMENT
        try {
            console.log('⬆️ Incrémentation uploads pour téléchargement...');
            await LibraryStats.incrementUploads(1);
            console.log('✅ Uploads incrémentés pour téléchargement');
        } catch (uploadError) {
            console.error('❌ Erreur incrémentation uploads téléchargement:', uploadError);
            // Continuer le téléchargement même si l'incrémentation échoue
        }

        res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
        res.setHeader('Content-Type', 'application/octet-stream');

        const fileStream = fs.createReadStream(file.filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في التحميل"}]
            });
        });

    } catch (error) {
        console.error('❌ Erreur téléchargement:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحميل"}]
        });
    }
};

// ✅ VISUALISER UN FICHIER - AVEC STATISTIQUES AUTOMATIQUES
exports.viewFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        if (!fs.existsSync(file.filePath)) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر"}]
            });
        }

        const mimeType = file.fileType || 'application/octet-stream';
        
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${file.originalName}"`);

        const fileStream = fs.createReadStream(file.filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur visualisation:', error);
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في المعاينة"}]
            });
        });

    } catch (error) {
        console.error('❌ Erreur visualisation:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في المعاينة"}]
        });
    }
};

// ✅ METTRE À JOUR UN DOCUMENT - CORRECTION COMPLÈTE UPLOADS
exports.updateLibrary = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const canEdit = 
            req.user.role === 'admin' || req.user.isAdmin ||
            library.user.toString() === req.user._id.toString();

        if (!canEdit) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه الوثيقة"}]
            });
        }

        let newFilesCount = 0;

        if (req.files && req.files.length > 0) {
            const newFiles = req.files.map(file => ({
                filename: file.filename,
                originalName: file.originalname,
                filePath: file.path,
                fileSize: file.size,
                fileType: file.mimetype,
                uploadDate: new Date()
            }));

            library.files.push(...newFiles);
            newFilesCount = req.files.length;
            
            // ✅ CORRECTION: INCRÉMENTATION ROBUSTE DES UPLOADS
            if (newFilesCount > 0) {
                console.log(`🔄 Incrémentation de ${newFilesCount} upload(s) lors de la mise à jour...`);
                
                try {
                    // Méthode 1: Via le middleware
                    await incrementUploads(newFilesCount);
                    console.log('✅ Uploads mise à jour incrémentés via middleware');
                } catch (middlewareError) {
                    console.error('❌ Erreur middleware mise à jour, tentative modèle direct:', middlewareError);
                    
                    // Méthode 2: Via le modèle directement
                    try {
                        await LibraryStats.incrementUploads(newFilesCount);
                        console.log('✅ Uploads mise à jour incrémentés via modèle direct');
                    } catch (modelError) {
                        console.error('❌ Erreur modèle direct mise à jour:', modelError);
                    }
                }
            }
        }

        Object.keys(updateData).forEach(key => {
            if (key !== 'files') {
                library[key] = updateData[key];
            }
        });

        await library.save();
        
        // Mettre à jour le total des documents
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après modification');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }
        
        await library.populate('user', 'name email profile_picture');

        console.log('✅ Document mis à jour:', library._id);

        res.json({
            success: true,
            message: 'تم تحديث الوثيقة بنجاح',
            library: library
        });

    } catch (error) {
        console.error('❌ Erreur mise à jour:', error);
        
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });
        }
        
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحديث"}]
        });
    }
};

// ✅ SUPPRIMER UN DOCUMENT
exports.deleteLibrary = async (req, res) => {
    try {
        const { id } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const canDelete = 
            req.user.role === 'admin' || req.user.isAdmin ||
            library.user.toString() === req.user._id.toString();

        if (!canDelete) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بحذف هذه الوثيقة"}]
            });
        }

        // Supprimer les fichiers physiques
        library.files.forEach(file => {
            if (fs.existsSync(file.filePath)) {
                fs.unlinkSync(file.filePath);
            }
        });

        await Library.findByIdAndDelete(id);

        // ✅ METTRE À JOUR LE NOMBRE TOTAL DE DOCUMENTS
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après suppression');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        console.log('✅ Document supprimé:', id);

        res.json({
            success: true,
            message: 'تم حذف الوثيقة بنجاح'
        });

    } catch (error) {
        console.error('❌ Erreur suppression:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في الحذف"}]
        });
    }
};

// ✅ SUPPRIMER UN FICHIER SPÉCIFIQUE
exports.deleteFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const canEdit = 
            req.user.role === 'admin' || req.user.isAdmin ||
            library.user.toString() === req.user._id.toString();

        if (!canEdit) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه الوثيقة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        // Supprimer le fichier physique
        if (fs.existsSync(file.filePath)) {
            fs.unlinkSync(file.filePath);
        }

        library.files.pull(fileId);
        await library.save();

        // ✅ METTRE À JOUR LE NOMBRE TOTAL DE DOCUMENTS
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après suppression fichier');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        console.log('✅ Fichier supprimé:', fileId);

        res.json({
            success: true,
            message: 'تم حذف الملف بنجاح'
        });

    } catch (error) {
        console.error('❌ Erreur suppression fichier:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في حذف الملف"}]
        });
    }
};

// ✅ RECHERCHER DES DOCUMENTS
exports.searchLibraries = async (req, res) => {
    try {
        const { q, category, organisme, status, page = 1, limit = 12 } = req.query;

        let query = {};

        if (q) {
            query.$or = [
                { document_title: { $regex: q, $options: 'i' } },
                { document_description: { $regex: q, $options: 'i' } },
                { document_category: { $regex: q, $options: 'i' } },
                { Number_Document: { $regex: q, $options: 'i' } },
                { organisme: { $regex: q, $options: 'i' } }
            ];
        }

        if (category) {
            query.document_category = category;
        }

        if (organisme) {
            query.organisme = organisme;
        }

        if (status) {
            query.status = status;
        }

        const libraries = await Library.find(query)
            .populate('user', 'name email profile_picture')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await Library.countDocuments(query);

        console.log('✅ Recherche effectuée:', libraries.length, 'résultats');

        res.json({
            success: true,
            libraries: libraries,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total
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

// ✅ OBTENIR LES STATISTIQUES - VERSION CORRIGÉE
exports.getLibraryStats = async (req, res) => {
    try {
        console.log('📊 Récupération des statistiques...');
        
        // Utiliser la méthode corrigée
        const stats = await getStats();
        
        if (!stats) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الإحصائيات غير متوفرة"}]
            });
        }

        console.log('✅ Statistiques récupérées:', {
            documents: stats.totalDocuments,
            vuesLibrary: stats.totalLibraryViews,
            vuesFichiers: stats.totalFileViews,
            uploads: stats.totalUploads
        });

        res.json({
            success: true,
            stats: {
                totalDocuments: stats.totalDocuments,
                totalLibraryViews: stats.totalLibraryViews,
                totalFileViews: stats.totalFileViews,
                totalUploads: stats.totalUploads,
                lastUpdated: stats.lastUpdated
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

// ✅ STATISTIQUES ADMIN AVEC TRAFIC
exports.getAdminStats = async (req, res) => {
    try {
        // Statistiques de base
        const stats = await Library.aggregate([
            {
                $group: {
                    _id: null,
                    totalLibraries: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalFiles: { $sum: { $size: "$files" } },
                    totalFileSize: { $sum: { $sum: "$files.fileSize" } }
                }
            }
        ]);

        const categoryStats = await Library.aggregate([
            {
                $group: {
                    _id: "$document_category",
                    count: { $sum: 1 }
                }
            }
        ]);

        const organismeStats = await Library.aggregate([
            {
                $group: {
                    _id: "$organisme",
                    count: { $sum: 1 }
                }
            }
        ]);

        // ✅ RÉCUPÉRER LES STATISTIQUES DE TRAFIC CORRECTES
        const trafficStats = await getStats();

        const result = {
            general: stats[0] || {
                totalLibraries: 0,
                totalUsers: 0,
                totalFiles: 0,
                totalFileSize: 0
            },
            byCategory: categoryStats,
            byOrganisme: organismeStats,
            trafficStats: {
                totalLibraryViews: trafficStats.totalLibraryViews,
                totalFileViews: trafficStats.totalFileViews,
                totalUploads: trafficStats.totalUploads,
                totalDocuments: trafficStats.totalDocuments
            }
        };

        res.json({
            success: true,
            stats: result
        });

    } catch (error) {
        console.error('❌ Erreur statistiques admin:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الإحصائيات"}]
        });
    }
};

// ✅ SUPPRESSION ADMIN
exports.adminDeleteLibrary = async (req, res) => {
    try {
        const { id } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        // Supprimer les fichiers physiques
        library.files.forEach(file => {
            if (fs.existsSync(file.filePath)) {
                fs.unlinkSync(file.filePath);
            }
        });

        await Library.findByIdAndDelete(id);

        // ✅ METTRE À JOUR LE NOMBRE TOTAL DE DOCUMENTS
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après suppression admin');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        console.log('✅ Document supprimé par admin:', id);

        res.json({
            success: true,
            message: 'تم حذف الوثيقة بنجاح من قبل المسؤول'
        });

    } catch (error) {
        console.error('❌ Erreur suppression admin:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في الحذف"}]
        });
    }
};

// ✅ RÉINITIALISER LES STATISTIQUES (ADMIN ONLY)
exports.resetStats = async (req, res) => {
    try {
        // Vérifier que c'est un admin
        if (req.user.role !== 'admin' && !req.user.isAdmin) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بإعادة تعيين الإحصائيات"}]
            });
        }

        await LibraryStats.deleteMany({});
        
        // Créer de nouvelles statistiques
        const newStats = new LibraryStats({
            totalDocuments: 0,
            totalLibraryViews: 0,
            totalFileViews: 0,
            totalUploads: 0,
            lastUpdated: new Date()
        });
        await newStats.save();

        // Mettre à jour le total des documents
        await updateTotalDocuments();

        console.log('🔄 Statistiques réinitialisées par admin:', req.user._id);

        res.json({
            success: true,
            message: 'تم إعادة تعيين الإحصائيات بنجاح',
            stats: newStats
        });

    } catch (error) {
        console.error('❌ Erreur réinitialisation statistiques:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في إعادة تعيين الإحصائيات"}]
        });
    }
};

// ✅ INCRÉMENTER LES VUES DE DOCUMENT
exports.incrementLibraryViews = async (req, res) => {
    try {
        const { id } = req.params;
        
        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        // Incrémenter les vues du document
        library.views = (library.views || 0) + 1;
        await library.save();

        // Incrémenter les statistiques globales
        const stats = await LibraryStats.getSingleton();
        stats.totalLibraryViews += 1;
        await stats.save();

        res.json({
            success: true,
            views: library.views
        });

    } catch (error) {
        console.error('❌ Erreur incrémentation vues:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في تحديث عدد المشاهدات"}]
        });
    }
};

// ✅ INCRÉMENTER LES VUES DE FICHIER
exports.incrementFileViews = async (req, res) => {
    try {
        const { id, fileId } = req.params;
        
        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        // Incrémenter les vues du fichier
        file.views = (file.views || 0) + 1;
        await library.save();

        // Incrémenter les statistiques globales
        const stats = await LibraryStats.getSingleton();
        stats.totalFileViews += 1;
        await stats.save();

        res.json({
            success: true,
            views: file.views
        });

    } catch (error) {
        console.error('❌ Erreur incrémentation vues fichier:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في تحديث عدد مشاهدات الملف"}]
        });
    }
};

// ✅ ROUTE DE TEST POUR DIAGNOSTIC DES UPLOADS
exports.testIncrementUploads = async (req, res) => {
    try {
        const { count = 1 } = req.body;
        
        console.log(`🧪 TEST: Tentative d'incrémentation de ${count} upload(s)`);
        
        // Test via middleware
        const result1 = await incrementUploads(count);
        console.log('✅ Test middleware - Uploads:', result1.totalUploads);
        
        // Test direct via modèle
        const result2 = await LibraryStats.incrementUploads(count);
        console.log('✅ Test modèle direct - Uploads:', result2.totalUploads);
        
        // Récupérer les stats finales
        const stats = await getStats();
        
        res.json({
            success: true,
            message: `Test d'incrémentation réussi - Total uploads: ${stats.totalUploads}`,
            stats: {
                totalUploads: stats.totalUploads,
                totalDocuments: stats.totalDocuments,
                totalLibraryViews: stats.totalLibraryViews,
                totalFileViews: stats.totalFileViews
            }
        });
        
    } catch (error) {
        console.error('❌ Test échoué:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ✅ INCRÉMENTATION MANUELLE DES VUES DE FICHIERS
exports.incrementFileViewsManual = async (req, res) => {
    try {
        const { libraryId, fileId } = req.body;
        
        console.log('👁️ Incrémentation manuelle vue fichier:', { libraryId, fileId });
        
        const stats = await LibraryStats.getSingleton();
        stats.totalFileViews += 1;
        stats.lastUpdated = new Date();
        await stats.save();
        
        console.log('✅ Vue fichier incrémentée manuellement:', stats.totalFileViews);
        
        res.json({
            success: true,
            message: 'تم تحديث مشاهدات الملف',
            totalFileViews: stats.totalFileViews
        });
        
    } catch (error) {
        console.error('❌ Erreur incrémentation manuelle vues:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ✅ INCRÉMENTATION MANUELLE DES UPLOADS
exports.incrementUploadsManual = async (req, res) => {
    try {
        const { count = 1, libraryId, fileId } = req.body;
        
        console.log('⬆️ Incrémentation manuelle uploads:', { count, libraryId, fileId });
        
        const stats = await LibraryStats.getSingleton();
        stats.totalUploads += count;
        stats.lastUpdated = new Date();
        await stats.save();
        
        console.log('✅ Uploads incrémentés manuellement:', stats.totalUploads);
        
        res.json({
            success: true,
            message: 'تم تحديث عمليات الرفع',
            totalUploads: stats.totalUploads
        });
        
    } catch (error) {
        console.error('❌ Erreur incrémentation manuelle uploads:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ✅ SYNCHRONISER LES STATISTIQUES MANUELLEMENT

exports.syncStats = async (req, res) => {
    try {
        console.log('🔄 Synchronisation manuelle des statistiques...');
        
        // Vérifier les droits admin
        if (req.user.role !== 'admin' && !req.user.isAdmin) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بمزامنة الإحصائيات"}]
            });
        }

        // Compter le nombre réel de documents
        const totalDocs = await Library.countDocuments();
        
        // Compter le nombre réel de fichiers
        const filesStats = await Library.aggregate([
            {
                $group: {
                    _id: null,
                    totalFiles: { $sum: { $size: "$files" } }
                }
            }
        ]);
        
        const totalFiles = filesStats[0]?.totalFiles || 0;

        // Récupérer ou créer les statistiques
        let stats = await LibraryStats.findOne({});
        if (!stats) {
            stats = new LibraryStats();
        }

        // Mettre à jour avec les vraies valeurs
        stats.totalDocuments = totalDocs;
        stats.lastUpdated = new Date();
        
        await stats.save();

        console.log('✅ Synchronisation terminée:', {
            documents: totalDocs,
            fichiers: totalFiles,
            uploads: stats.totalUploads,
            vuesLibrary: stats.totalLibraryViews,
            vuesFichiers: stats.totalFileViews
        });

        res.json({
            success: true,
            message: 'تمت مزامنة الإحصائيات بنجاح',
            stats: {
                totalDocuments: stats.totalDocuments,
                totalLibraryViews: stats.totalLibraryViews,
                totalFileViews: stats.totalFileViews,
                totalUploads: stats.totalUploads,
                calculatedFiles: totalFiles,
                lastUpdated: stats.lastUpdated
            }
        });

    } catch (error) {
        console.error('❌ Erreur synchronisation:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في مزامنة الإحصائيات"}]
        });
    }
};

module.exports = exports; */



/**********************Teste*********************************** */


// controllers/library.controller.js - VERSION COMPLÈTEMENT CORRIGÉE

const Library = require("../models/Library");
const LibraryStats = require("../models/LibraryStats");
const { incrementUploads, updateTotalDocuments, getStats } = require("../middleware/libraryStats");
const fs = require('fs');
const path = require('path');


// controllers/library.controller.js - CORRECTION CRÉATION DOCUMENT
exports.createLibrary = async (req, res) => {
    try {
        console.log('🟢 CREATE LIBRARY - User:', req.user._id);
        console.log('📥 Données reçues:', req.body);
        console.log('📁 Fichiers reçus:', req.files);

        const { document_category, document_title, document_description, Number_Document, Date_document, organisme, status } = req.body;

        // Validation
        if (!document_category || !document_title || !Number_Document || !Date_document || !organisme) {
            if (req.files && req.files.length > 0) {
                req.files.forEach(file => {
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                });
            }
            return res.status(400).json({
                success: false,
                errors: [{msg: "التصنيف، العنوان، رقم الوثيقة، تاريخ الوثيقة والهيئة إلزامية"}]
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                errors: [{msg: "المرجو إرفاق ملف واحد على الأقل"}]
            });
        }

        // Préparer les fichiers
        const files = req.files.map(file => ({
            filename: file.filename,
            originalName: file.originalname,
            filePath: file.path,
            fileSize: file.size,
            fileType: file.mimetype,
            uploadDate: new Date()
        }));

        // Créer le document
        const newLibrary = new Library({
            user: req.user._id,
            document_category,
            document_title,
            document_description: document_description || '',
            Number_Document,
            Date_document,
            organisme,
            files,
            status: status || 'ساري المفعول'
        });

        await newLibrary.save();
        console.log('✅ Document créé avec succès:', newLibrary._id);

        // ✅ CORRECTION: SEULEMENT METTRE À JOUR LE TOTAL DES DOCUMENTS
        try {
            console.log('📚 Mise à jour du total des documents après création...');
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après création');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        // ❌ SUPPRIMER L'INCRÉMENTATION DES UPLOADS ICI
        // Les uploads sont seulement pour les téléchargements, pas pour la création

        await newLibrary.populate('user', 'name email profile_picture');

        console.log('✅ Document créé avec succès:', newLibrary._id);

        res.status(201).json({
            success: true,
            message: 'تم إنشاء الوثيقة بنجاح',
            library: newLibrary
        });

    } catch (error) {
        console.error('❌ Erreur création document:', error);
        
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });
        }

        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في إنشاء الوثيقة: " + error.message}]
        });
    }
};


// ✅ OBTENIR TOUS LES DOCUMENTS - AVEC STATISTIQUES AUTOMATIQUES
exports.getAllLibraries = async (req, res) => {
    try {
        const libraries = await Library.find({})
            .populate('user', 'name email profile_picture')
            .sort({ createdAt: -1 });

        console.log('✅ Documents récupérés:', libraries.length);

        res.json({
            success: true,
            libraries: libraries,
            count: libraries.length
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الوثائق"}]
        });
    }
};

// ✅ OBTENIR UN DOCUMENT PAR ID - AVEC STATISTIQUES AUTOMATIQUES
exports.getLibraryById = async (req, res) => {
    try {
        const library = await Library.findById(req.params.id)
            .populate('user', 'name email profile_picture');

        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        res.json({
            success: true,
            library: library
        });

    } catch (error) {
        console.error('❌ Erreur récupération document:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الوثيقة"}]
        });
    }
};

// Annuler controllers/library.controller.js - CORRECTION DU TÉLÉCHARGEMENT
/*exports.downloadFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        if (!fs.existsSync(file.filePath)) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر على الخادم"}]
            });
        }

        // ✅ CORRECTION: INCRÉMENTER LES UPLOADS AVANT LE TÉLÉCHARGEMENT
        try {
            console.log('⬆️ Incrémentation uploads pour téléchargement...');
            await LibraryStats.incrementUploads(1);
            console.log('✅ Uploads incrémentés pour téléchargement');
        } catch (uploadError) {
            console.error('❌ Erreur incrémentation uploads téléchargement:', uploadError);
            // Continuer le téléchargement même si l'incrémentation échoue
        }

        res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
        res.setHeader('Content-Type', 'application/octet-stream');

        const fileStream = fs.createReadStream(file.filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في التحميل"}]
            });
        });

    } catch (error) {
        console.error('❌ Erreur téléchargement:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحميل"}]
        });
    }
};*/

// controllers/library.controller.js - CORRECTION CRITIQUE DU TÉLÉCHARGEMENT
exports.downloadFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        if (!fs.existsSync(file.filePath)) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر على الخادم"}]
            });
        }

        // ✅ CORRECTION: SUPPRIMER L'INCRÉMENTATION MANUELLE
        // ❌ SUPPRIMER CE BLOC COMPLET:
        // try {
        //     console.log('⬆️ Incrémentation uploads pour téléchargement...');
        //     await LibraryStats.incrementUploads(1);
        //     console.log('✅ Uploads incrémentés pour téléchargement');
        // } catch (uploadError) {
        //     console.error('❌ Erreur incrémentation uploads téléchargement:', uploadError);
        // }

        console.log('⬇️ Début du téléchargement (incrémentation gérée par middleware)...');

        res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
        res.setHeader('Content-Type', 'application/octet-stream');

        const fileStream = fs.createReadStream(file.filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur streaming fichier:', error);
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في التحميل"}]
            });
        });

    } catch (error) {
        console.error('❌ Erreur téléchargement:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحميل"}]
        });
    }
};


// ✅ VISUALISER UN FICHIER - AVEC STATISTIQUES AUTOMATIQUES
exports.viewFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        if (!fs.existsSync(file.filePath)) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير متوفر"}]
            });
        }

        const mimeType = file.fileType || 'application/octet-stream';
        
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${file.originalName}"`);

        const fileStream = fs.createReadStream(file.filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('❌ Erreur visualisation:', error);
            res.status(500).json({
                success: false,
                errors: [{msg: "خطأ في المعاينة"}]
            });
        });

    } catch (error) {
        console.error('❌ Erreur visualisation:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في المعاينة"}]
        });
    }
};

// controllers/library.controller.js - CORRECTION MISE À JOUR
exports.updateLibrary = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const canEdit = 
            req.user.role === 'admin' || req.user.isAdmin ||
            library.user.toString() === req.user._id.toString();

        if (!canEdit) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه الوثيقة"}]
            });
        }

        if (req.files && req.files.length > 0) {
            const newFiles = req.files.map(file => ({
                filename: file.filename,
                originalName: file.originalname,
                filePath: file.path,
                fileSize: file.size,
                fileType: file.mimetype,
                uploadDate: new Date()
            }));

            library.files.push(...newFiles);
            
            // ✅ CORRECTION: PAS D'INCRÉMENTATION D'UPLOADS POUR L'AJOUT DE FICHIERS
            console.log(`📁 ${req.files.length} fichier(s) ajouté(s) au document`);
            // Les uploads sont seulement pour les téléchargements utilisateur
        }

        Object.keys(updateData).forEach(key => {
            if (key !== 'files') {
                library[key] = updateData[key];
            }
        });

        await library.save();
        
        // ✅ SEULEMENT METTRE À JOUR LE TOTAL DES DOCUMENTS
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après modification');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }
        
        await library.populate('user', 'name email profile_picture');

        console.log('✅ Document mis à jour:', library._id);

        res.json({
            success: true,
            message: 'تم تحديث الوثيقة بنجاح',
            library: library
        });

    } catch (error) {
        console.error('❌ Erreur mise à jour:', error);
        
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });
        }
        
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في التحديث"}]
        });
    }
};

// ✅ SUPPRIMER UN DOCUMENT
exports.deleteLibrary = async (req, res) => {
    try {
        const { id } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const canDelete = 
            req.user.role === 'admin' || req.user.isAdmin ||
            library.user.toString() === req.user._id.toString();

        if (!canDelete) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بحذف هذه الوثيقة"}]
            });
        }

        // Supprimer les fichiers physiques
        library.files.forEach(file => {
            if (fs.existsSync(file.filePath)) {
                fs.unlinkSync(file.filePath);
            }
        });

        await Library.findByIdAndDelete(id);

        // ✅ METTRE À JOUR LE NOMBRE TOTAL DE DOCUMENTS
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après suppression');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        console.log('✅ Document supprimé:', id);

        res.json({
            success: true,
            message: 'تم حذف الوثيقة بنجاح'
        });

    } catch (error) {
        console.error('❌ Erreur suppression:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في الحذف"}]
        });
    }
};

// ✅ SUPPRIMER UN FICHIER SPÉCIFIQUE
exports.deleteFile = async (req, res) => {
    try {
        const { id, fileId } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const canEdit = 
            req.user.role === 'admin' || req.user.isAdmin ||
            library.user.toString() === req.user._id.toString();

        if (!canEdit) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بتعديل هذه الوثيقة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        // Supprimer le fichier physique
        if (fs.existsSync(file.filePath)) {
            fs.unlinkSync(file.filePath);
        }

        library.files.pull(fileId);
        await library.save();

        // ✅ METTRE À JOUR LE NOMBRE TOTAL DE DOCUMENTS
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après suppression fichier');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        console.log('✅ Fichier supprimé:', fileId);

        res.json({
            success: true,
            message: 'تم حذف الملف بنجاح'
        });

    } catch (error) {
        console.error('❌ Erreur suppression fichier:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في حذف الملف"}]
        });
    }
};

// ✅ RECHERCHER DES DOCUMENTS
exports.searchLibraries = async (req, res) => {
    try {
        const { q, category, organisme, status, page = 1, limit = 12 } = req.query;

        let query = {};

        if (q) {
            query.$or = [
                { document_title: { $regex: q, $options: 'i' } },
                { document_description: { $regex: q, $options: 'i' } },
                { document_category: { $regex: q, $options: 'i' } },
                { Number_Document: { $regex: q, $options: 'i' } },
                { organisme: { $regex: q, $options: 'i' } }
            ];
        }

        if (category) {
            query.document_category = category;
        }

        if (organisme) {
            query.organisme = organisme;
        }

        if (status) {
            query.status = status;
        }

        const libraries = await Library.find(query)
            .populate('user', 'name email profile_picture')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await Library.countDocuments(query);

        console.log('✅ Recherche effectuée:', libraries.length, 'résultats');

        res.json({
            success: true,
            libraries: libraries,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total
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

// ✅ OBTENIR LES STATISTIQUES - VERSION CORRIGÉE
exports.getLibraryStats = async (req, res) => {
    try {
        console.log('📊 Récupération des statistiques...');
        
        // Utiliser la méthode corrigée
        const stats = await getStats();
        
        if (!stats) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الإحصائيات غير متوفرة"}]
            });
        }

        console.log('✅ Statistiques récupérées:', {
            documents: stats.totalDocuments,
            vuesLibrary: stats.totalLibraryViews,
            vuesFichiers: stats.totalFileViews,
            uploads: stats.totalUploads
        });

        res.json({
            success: true,
            stats: {
                totalDocuments: stats.totalDocuments,
                totalLibraryViews: stats.totalLibraryViews,
                totalFileViews: stats.totalFileViews,
                totalUploads: stats.totalUploads,
                lastUpdated: stats.lastUpdated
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

// ✅ STATISTIQUES ADMIN AVEC TRAFIC
exports.getAdminStats = async (req, res) => {
    try {
        // Statistiques de base
        const stats = await Library.aggregate([
            {
                $group: {
                    _id: null,
                    totalLibraries: { $sum: 1 },
                    totalUsers: { $addToSet: "$user" },
                    totalFiles: { $sum: { $size: "$files" } },
                    totalFileSize: { $sum: { $sum: "$files.fileSize" } }
                }
            }
        ]);

        const categoryStats = await Library.aggregate([
            {
                $group: {
                    _id: "$document_category",
                    count: { $sum: 1 }
                }
            }
        ]);

        const organismeStats = await Library.aggregate([
            {
                $group: {
                    _id: "$organisme",
                    count: { $sum: 1 }
                }
            }
        ]);

        // ✅ RÉCUPÉRER LES STATISTIQUES DE TRAFIC CORRECTES
        const trafficStats = await getStats();

        const result = {
            general: stats[0] || {
                totalLibraries: 0,
                totalUsers: 0,
                totalFiles: 0,
                totalFileSize: 0
            },
            byCategory: categoryStats,
            byOrganisme: organismeStats,
            trafficStats: {
                totalLibraryViews: trafficStats.totalLibraryViews,
                totalFileViews: trafficStats.totalFileViews,
                totalUploads: trafficStats.totalUploads,
                totalDocuments: trafficStats.totalDocuments
            }
        };

        res.json({
            success: true,
            stats: result
        });

    } catch (error) {
        console.error('❌ Erreur statistiques admin:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في جلب الإحصائيات"}]
        });
    }
};

// ✅ SUPPRESSION ADMIN
exports.adminDeleteLibrary = async (req, res) => {
    try {
        const { id } = req.params;

        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        // Supprimer les fichiers physiques
        library.files.forEach(file => {
            if (fs.existsSync(file.filePath)) {
                fs.unlinkSync(file.filePath);
            }
        });

        await Library.findByIdAndDelete(id);

        // ✅ METTRE À JOUR LE NOMBRE TOTAL DE DOCUMENTS
        try {
            await updateTotalDocuments();
            console.log('✅ Total documents mis à jour après suppression admin');
        } catch (docError) {
            console.error('❌ Erreur mise à jour total documents:', docError);
        }

        console.log('✅ Document supprimé par admin:', id);

        res.json({
            success: true,
            message: 'تم حذف الوثيقة بنجاح من قبل المسؤول'
        });

    } catch (error) {
        console.error('❌ Erreur suppression admin:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في الحذف"}]
        });
    }
};

// ✅ RÉINITIALISER LES STATISTIQUES (ADMIN ONLY)
exports.resetStats = async (req, res) => {
    try {
        // Vérifier que c'est un admin
        if (req.user.role !== 'admin' && !req.user.isAdmin) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بإعادة تعيين الإحصائيات"}]
            });
        }

        await LibraryStats.deleteMany({});
        
        // Créer de nouvelles statistiques
        const newStats = new LibraryStats({
            totalDocuments: 0,
            totalLibraryViews: 0,
            totalFileViews: 0,
            totalUploads: 0,
            lastUpdated: new Date()
        });
        await newStats.save();

        // Mettre à jour le total des documents
        await updateTotalDocuments();

        console.log('🔄 Statistiques réinitialisées par admin:', req.user._id);

        res.json({
            success: true,
            message: 'تم إعادة تعيين الإحصائيات بنجاح',
            stats: newStats
        });

    } catch (error) {
        console.error('❌ Erreur réinitialisation statistiques:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في إعادة تعيين الإحصائيات"}]
        });
    }
};

// ✅ INCRÉMENTER LES VUES DE DOCUMENT
exports.incrementLibraryViews = async (req, res) => {
    try {
        const { id } = req.params;
        
        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        // Incrémenter les vues du document
        library.views = (library.views || 0) + 1;
        await library.save();

        // Incrémenter les statistiques globales
        const stats = await LibraryStats.getSingleton();
        stats.totalLibraryViews += 1;
        await stats.save();

        res.json({
            success: true,
            views: library.views
        });

    } catch (error) {
        console.error('❌ Erreur incrémentation vues:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في تحديث عدد المشاهدات"}]
        });
    }
};

// ✅ INCRÉMENTER LES VUES DE FICHIER
exports.incrementFileViews = async (req, res) => {
    try {
        const { id, fileId } = req.params;
        
        const library = await Library.findById(id);
        if (!library) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الوثيقة غير موجودة"}]
            });
        }

        const file = library.files.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                errors: [{msg: "الملف غير موجود"}]
            });
        }

        // Incrémenter les vues du fichier
        file.views = (file.views || 0) + 1;
        await library.save();

        // Incrémenter les statistiques globales
        const stats = await LibraryStats.getSingleton();
        stats.totalFileViews += 1;
        await stats.save();

        res.json({
            success: true,
            views: file.views
        });

    } catch (error) {
        console.error('❌ Erreur incrémentation vues fichier:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في تحديث عدد مشاهدات الملف"}]
        });
    }
};

// ✅ ROUTE DE TEST POUR DIAGNOSTIC DES UPLOADS
exports.testIncrementUploads = async (req, res) => {
    try {
        const { count = 1 } = req.body;
        
        console.log(`🧪 TEST: Tentative d'incrémentation de ${count} upload(s)`);
        
        // Test via middleware
        const result1 = await incrementUploads(count);
        console.log('✅ Test middleware - Uploads:', result1.totalUploads);
        
        // Test direct via modèle
        const result2 = await LibraryStats.incrementUploads(count);
        console.log('✅ Test modèle direct - Uploads:', result2.totalUploads);
        
        // Récupérer les stats finales
        const stats = await getStats();
        
        res.json({
            success: true,
            message: `Test d'incrémentation réussi - Total uploads: ${stats.totalUploads}`,
            stats: {
                totalUploads: stats.totalUploads,
                totalDocuments: stats.totalDocuments,
                totalLibraryViews: stats.totalLibraryViews,
                totalFileViews: stats.totalFileViews
            }
        });
        
    } catch (error) {
        console.error('❌ Test échoué:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/*************************************** */

// controllers/library.controller.js - AJOUTER CES MÉTHODES

// ✅ INCRÉMENTATION MANUELLE DES VUES DE FICHIERS
exports.incrementFileViewsManual = async (req, res) => {
    try {
        const { libraryId, fileId } = req.body;
        
        console.log('👁️ Incrémentation manuelle vue fichier:', { libraryId, fileId });
        
        const stats = await LibraryStats.getSingleton();
        stats.totalFileViews += 1;
        stats.lastUpdated = new Date();
        await stats.save();
        
        console.log('✅ Vue fichier incrémentée manuellement:', stats.totalFileViews);
        
        res.json({
            success: true,
            message: 'تم تحديث مشاهدات الملف',
            totalFileViews: stats.totalFileViews
        });
        
    } catch (error) {
        console.error('❌ Erreur incrémentation manuelle vues:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ✅ INCRÉMENTATION MANUELLE DES UPLOADS
exports.incrementUploadsManual = async (req, res) => {
    try {
        const { count = 1, libraryId, fileId } = req.body;
        
        console.log('⬆️ Incrémentation manuelle uploads:', { count, libraryId, fileId });
        
        const stats = await LibraryStats.getSingleton();
        stats.totalUploads += count;
        stats.lastUpdated = new Date();
        await stats.save();
        
        console.log('✅ Uploads incrémentés manuellement:', stats.totalUploads);
        
        res.json({
            success: true,
            message: 'تم تحديث عمليات الرفع',
            totalUploads: stats.totalUploads
        });
        
    } catch (error) {
        console.error('❌ Erreur incrémentation manuelle uploads:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
/************************************* */
// ✅ SYNCHRONISER LES STATISTIQUES MANUELLEMENT
exports.syncStats = async (req, res) => {
    try {
        console.log('🔄 Synchronisation manuelle des statistiques...');
        
        // Vérifier les droits admin
        if (req.user.role !== 'admin' && !req.user.isAdmin) {
            return res.status(403).json({
                success: false,
                errors: [{msg: "غير مصرح لك بمزامنة الإحصائيات"}]
            });
        }

        // Compter le nombre réel de documents
        const totalDocs = await Library.countDocuments();
        
        // Compter le nombre réel de fichiers
        const filesStats = await Library.aggregate([
            {
                $group: {
                    _id: null,
                    totalFiles: { $sum: { $size: "$files" } }
                }
            }
        ]);
        
        const totalFiles = filesStats[0]?.totalFiles || 0;

        // Récupérer ou créer les statistiques
        let stats = await LibraryStats.findOne({});
        if (!stats) {
            stats = new LibraryStats();
        }

        // Mettre à jour avec les vraies valeurs
        stats.totalDocuments = totalDocs;
        stats.lastUpdated = new Date();
        
        await stats.save();

        console.log('✅ Synchronisation terminée:', {
            documents: totalDocs,
            fichiers: totalFiles,
            uploads: stats.totalUploads,
            vuesLibrary: stats.totalLibraryViews,
            vuesFichiers: stats.totalFileViews
        });

        res.json({
            success: true,
            message: 'تمت مزامنة الإحصائيات بنجاح',
            stats: {
                totalDocuments: stats.totalDocuments,
                totalLibraryViews: stats.totalLibraryViews,
                totalFileViews: stats.totalFileViews,
                totalUploads: stats.totalUploads,
                calculatedFiles: totalFiles,
                lastUpdated: stats.lastUpdated
            }
        });

    } catch (error) {
        console.error('❌ Erreur synchronisation:', error);
        res.status(500).json({
            success: false,
            errors: [{msg: "خطأ في مزامنة الإحصائيات"}]
        });
    }
};

module.exports = exports;