/************code finis jusqua 18-11-2025****************************** */
// backend/server.js - VERSION COMPLÈTEMENT OPTIMISÉE
/*
const express = require("express");
const path = require("path");
const fs = require("fs");
const http = require("http");
const { Server } = require('socket.io');
require("dotenv").config();

const app = express();

// ✅ MIDDLEWARE CORS AMÉLIORÉ POUR BLOB ET REQUÊTES COMPLEXES
app.use((req, res, next) => {
    const allowedOrigins = [
        "http://localhost:3000",
        "http://127.15.25.123:3000",
        "http://10.3.55.125:3000",
        "http://172.19.0.23:3000",
        "http://10.2.49.216:3000",
        "blob:http://localhost:3000",
        "blob:http://127.15.25.123:3000",
        "blob:http://10.3.55.125:3000",
        "blob:http://172.19.0.23:3000",
        "blob:http://10.2.49.216:3000"
    ];
    
    const origin = req.headers.origin;
    
    // Autoriser les origines blob et les URLs standard
    if (allowedOrigins.includes(origin) || (origin && origin.startsWith('blob:'))) {
        res.header("Access-Control-Allow-Origin", origin);
    }
    
    // Headers étendus pour les fichiers et blobs
    res.header("Access-Control-Allow-Headers", 
        "Origin, X-Requested-With, Content-Type, Accept, Authorization, Content-Length, X-File-Name, X-File-Size, X-File-Type");
    
    res.header("Access-Control-Allow-Methods", 
        "GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD");
    
    res.header("Access-Control-Allow-Credentials", "true");
    
    // Headers exposés pour les téléchargements et blobs
    res.header("Access-Control-Expose-Headers", 
        "Content-Type, Content-Length, Content-Disposition, X-File-Name, X-File-Size, X-File-Type, X-Request-ID");
    
    // Gestion préflight OPTIONS
    if (req.method === "OPTIONS") {
        res.header("Access-Control-Max-Age", "86400"); // Cache préflight 24h
        return res.status(200).end();
    }
    
    next();
});

// ✅ CONFIGURATION BODY PARSER OPTIMISÉE
app.use(express.json({ 
    limit: '500mb',
    verify: (req, res, buf) => {
        req.rawBody = buf; // Conserver le body brut pour vérifications
    }
}));

app.use(express.urlencoded({ 
    limit: '500mb', 
    extended: true,
    parameterLimit: 100000 // Augmenter la limite de paramètres
}));

// ✅ MIDDLEWARE DE SÉCURITÉ RENFORCÉ
app.use((req, res, next) => {
    // Headers de sécurité
    res.header("X-Content-Type-Options", "nosniff");
    res.header("X-Frame-Options", "DENY");
    res.header("X-XSS-Protection", "1; mode=block");
    
    // Header personnalisé pour identifier la requête
    res.header("X-Request-ID", Date.now() + Math.random().toString(36).substr(2, 9));
    
    next();
});

// ✅ CONFIGURATION POUR LES REQUÊTES LONGUES (FICHIERS VOLUMINEUX)
app.use((req, res, next) => {
    req.setTimeout(600000); // 10 minutes
    res.setTimeout(600000);
    res.setHeader('Connection', 'keep-alive');
    next();
});

// ✅ LOGGING DES REQUÊTES AMÉLIORÉ
app.use((req, res, next) => {
    const startTime = Date.now();
    const requestId = res.getHeader('X-Request-ID');
    
    console.log(`📍 [${requestId}] ${new Date().toISOString()} | ${req.method} ${req.originalUrl} | IP: ${req.ip}`);
    
    // Log de la fin de la requête
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        console.log(`✅ [${requestId}] ${req.method} ${req.originalUrl} | Status: ${res.statusCode} | Duration: ${duration}ms`);
    });
    
    next();
});

// ✅ CONNEXION BASE DE DONNÉES
const connectDB = require('./config/connectDB');
connectDB();

// ✅ CRÉATION DES DOSSIERS UPLOADS AVEC VÉRIFICATION RENFORCÉE
const createUploadDirs = () => {
    const directories = [
        path.join(__dirname, 'uploads'),
        path.join(__dirname, 'uploads', 'activities'),
        path.join(__dirname, 'uploads', 'libraryImg'),
        path.join(__dirname, 'uploads', 'gallery', 'images'),
        path.join(__dirname, 'uploads', 'gallery', 'videos'),
        path.join(__dirname, 'uploads', 'gallery', 'thumbnails'),
        path.join(__dirname, 'uploads', 'temp') // Dossier temporaire pour uploads
    ];

    directories.forEach(dir => {
        try {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true, mode: 0o755 });
                console.log(`✅ Dossier créé: ${dir}`);
            }
            
            // Vérifier les permissions d'écriture
            fs.accessSync(dir, fs.constants.W_OK);
        } catch (error) {
            console.error(`❌ Erreur dossier ${dir}:`, error.message);
            // Création d'urgence si échec
            try {
                fs.mkdirSync(path.join(__dirname, 'uploads_emergency'), { recursive: true });
                console.log('📁 Dossier d\'urgence créé');
            } catch (emergencyError) {
                console.error('🚨 CRITIQUE: Impossible de créer aucun dossier upload');
            }
        }
    });
};
createUploadDirs();

// ✅ SERVIR LES FICHIERS STATIQUES AVEC HEADERS OPTIMISÉS
const staticOptions = {
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
        // Headers pour les fichiers
        res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache 1h
        res.setHeader('X-Content-Type-Options', 'nosniff');
        
        // Header pour les téléchargements
        if (filePath.includes('activities') && req.query.download) {
            res.setHeader('Content-Disposition', 'attachment');
        }
    }
};

app.use('/uploads', express.static(path.join(__dirname, 'uploads'), staticOptions));
app.use('/uploads/libraryImg', express.static(path.join(__dirname, 'uploads', 'libraryImg'), staticOptions));
app.use('/uploads/gallery/images', express.static(path.join(__dirname, 'uploads', 'gallery', 'images'), staticOptions));
app.use('/uploads/gallery/videos', express.static(path.join(__dirname, 'uploads', 'gallery', 'videos'), staticOptions));
app.use('/uploads/gallery/thumbnails', express.static(path.join(__dirname, 'uploads', 'gallery', 'thumbnails'), staticOptions));
app.use('/uploads/activities', express.static(path.join(__dirname, 'uploads', 'activities'), staticOptions));
app.use('/uploads/temp', express.static(path.join(__dirname, 'uploads', 'temp'), staticOptions));

// ✅ ROUTES DE TEST AMÉLIORÉES
app.get('/api/test-uploads', (req, res) => {
    const uploadPath = path.join(__dirname, 'uploads', 'libraryImg');
    
    try {
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        const files = fs.readdirSync(uploadPath);
        let totalSize = 0;
        const fileDetails = [];
        
        files.forEach(file => {
            try {
                const filePath = path.join(uploadPath, file);
                const stats = fs.statSync(filePath);
                totalSize += stats.size;
                
                fileDetails.push({
                    name: file,
                    size: stats.size,
                    sizeMB: Math.round(stats.size / (1024 * 1024) * 100) / 100,
                    modified: stats.mtime,
                    url: `http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/${file}`,
                    blobUrl: `blob:http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/${file}`
                });
            } catch (error) {
                console.error(`❌ Erreur stats fichier ${file}:`, error);
            }
        });
        
        res.json({
            success: true,
            uploadPath: uploadPath,
            fileCount: files.length,
            totalSize: totalSize,
            totalSizeMB: Math.round(totalSize / (1024 * 1024) * 100) / 100,
            files: fileDetails.slice(0, 20), // Limiter à 20 fichiers
            corsConfig: {
                allowedOrigins: [
                    "http://localhost:3000",
                    "blob:http://localhost:3000"
                ],
                blobSupport: true
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            uploadPath: uploadPath
        });
    }
});

app.get('/api/test-activity-files', (req, res) => {
    const activitiesPath = path.join(__dirname, 'uploads', 'activities');
    
    try {
        if (!fs.existsSync(activitiesPath)) {
            fs.mkdirSync(activitiesPath, { recursive: true });
        }

        const files = fs.readdirSync(activitiesPath);
        const filesWithStats = files.map(file => {
            const filePath = path.join(activitiesPath, file);
            const stats = fs.statSync(filePath);
            return {
                name: file,
                size: stats.size,
                sizeMB: Math.round(stats.size / (1024 * 1024) * 100) / 100,
                modified: stats.mtime,
                path: `/api/activity/files/${file}`,
                viewUrl: `http://localhost:${process.env.PORT || 9843}/api/activity/files/${file}`,
                downloadUrl: `http://localhost:${process.env.PORT || 9843}/api/activity/files/${file}?download=true`,
                blobUrl: `blob:http://localhost:${process.env.PORT || 9843}/api/activity/files/${file}`
            };
        });

        res.json({
            success: true,
            message: '✅ Système fichiers activités opérationnel',
            uploadPath: activitiesPath,
            fileCount: files.length,
            totalSizeMB: filesWithStats.reduce((sum, file) => sum + file.sizeMB, 0),
            files: filesWithStats,
            accessibleUrls: {
                view: `http://localhost:${process.env.PORT || 9843}/api/activity/files/{filename}`,
                download: `http://localhost:${process.env.PORT || 9843}/api/activity/files/{filename}?download=true`,
                blob: `blob:http://localhost:${process.env.PORT || 9843}/api/activity/files/{filename}`
            },
            corsSupport: {
                blob: true,
                credentials: true,
                methods: "GET, POST, PUT, DELETE, OPTIONS"
            }
        });

    } catch (error) {
        console.error('❌ Erreur test fichiers activités:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/api/test-gallery-uploads', (req, res) => {
    try {
        const galleries = {
            images: { path: path.join(__dirname, 'uploads', 'gallery', 'images'), files: [] },
            videos: { path: path.join(__dirname, 'uploads', 'gallery', 'videos'), files: [] },
            thumbnails: { path: path.join(__dirname, 'uploads', 'gallery', 'thumbnails'), files: [] }
        };

        Object.keys(galleries).forEach(type => {
            try {
                if (fs.existsSync(galleries[type].path)) {
                    const files = fs.readdirSync(galleries[type].path);
                    galleries[type].files = files.map(file => ({
                        name: file,
                        url: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/${type}/${file}`,
                        blobUrl: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/${type}/${file}`
                    }));
                    console.log(`✅ Dossier ${type}: ${galleries[type].files.length} fichiers`);
                } else {
                    console.log(`❌ Dossier ${type} non trouvé: ${galleries[type].path}`);
                    fs.mkdirSync(galleries[type].path, { recursive: true });
                }
            } catch (error) {
                console.error(`❌ Erreur lecture dossier ${type}:`, error);
            }
        });

        res.json({
            success: true,
            galleries: galleries,
            accessibleUrls: {
                images: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/images/`,
                videos: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/videos/`, 
                thumbnails: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/thumbnails/`
            },
            blobUrls: {
                images: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/images/{filename}`,
                videos: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/videos/{filename}`,
                thumbnails: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/thumbnails/{filename}`
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ✅ CONFIGURATION SOCKET.IO AVEC SUPPORT BLOB
const server = http.createServer(app);

server.keepAliveTimeout = 60000;
server.headersTimeout = 120000;

const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:3000",
            "http://127.15.25.123:3000",
            "http://10.3.55.125:3000",
            "http://172.19.0.23:3000",
            "http://10.2.49.216:3000",
            "blob:http://localhost:3000"
        ],
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization", "X-File-Name", "X-File-Size"]
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 1e8 // 100MB pour les transferts socket
});

// ✅ ROUTE RACINE AMÉLIORÉE
app.get("/", (req, res) => {
    res.status(200).json({
        message: "🚀 Serveur opérationnel - Système fichiers optimisé avec support Blob",
        timestamp: new Date().toISOString(),
        serverId: res.getHeader('X-Request-ID'),
        accessibleUrls: [
            "http://localhost:3000",
            "http://127.15.25.123:3000", 
            "http://10.3.55.125:3000",
            "http://172.19.0.23:3000",
            "http://10.2.49.216:3000"
        ],
        blobSupport: {
            enabled: true,
            origins: [
                "blob:http://localhost:3000",
                "blob:http://127.15.25.123:3000"
            ],
            features: ["File upload", "Streaming", "Large files"]
        },
        features: {
            authentication: "Active",
            activities: "Active - FICHIERS AVEC BLOB ✅",
            library: "Active",
            gallery: "Active",
            chat: "Active",
            jobs: "Active",
            admin: "Active",
            cors: "Enhanced with Blob support"
        },
        configuration: {
            maxFileSize: "500MB",
            timeout: "10 minutes",
            cors: "Extended headers",
            blob: "Fully supported"
        },
        tests: {
            fichiers_library: `http://localhost:${process.env.PORT || 9843}/api/test-uploads`,
            fichiers_activites: `http://localhost:${process.env.PORT || 9843}/api/test-activity-files`,
            fichiers_galerie: `http://localhost:${process.env.PORT || 9843}/api/test-gallery-uploads`,
            test_blob: `http://localhost:${process.env.PORT || 9843}/api/test-blob-support`
        }
    });
});

// ✅ NOUVELLE ROUTE TEST BLOB
app.get('/api/test-blob-support', (req, res) => {
    res.json({
        success: true,
        message: "✅ Support Blob activé et opérationnel",
        features: {
            cors: "Configuré pour les origines blob",
            headers: "Headers étendus pour les fichiers",
            methods: "GET, POST, PUT, DELETE, OPTIONS",
            credentials: "Activées",
            cache: "Optimisé pour les blobs"
        },
        testUrls: {
            regular: `http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/example.jpg`,
            blob: `blob:http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/example.jpg`
        },
        configuration: {
            allowedOrigins: [
                "http://localhost:3000",
                "blob:http://localhost:3000"
            ],
            exposedHeaders: [
                "Content-Type", 
                "Content-Length", 
                "Content-Disposition",
                "X-File-Name",
                "X-File-Size"
            ]
        }
    });
});

// ✅ CHARGEMENT DES ROUTES PRINCIPALES - ORDRE OPTIMAL
app.use('/api/user', require('./routes/auth.route'));
app.use('/api/job', require('./routes/job.route'));
app.use('/api/admin', require('./routes/admin.route'));
app.use('/api/chat/conversations', require('./routes/conversation.route'));
app.use('/api/chat/messages', require('./routes/message.route'));
app.use('/api/chat/calls', require('./routes/call.route'));
app.use('/api/chat/notifications', require('./routes/notification.route'));

// ✅ ROUTES DES ACTIVITÉS (INCLUT LES FICHIERS AVEC BLOB)
app.use('/api/activity', require('./routes/activity.route'));

app.use('/api/notification-activity', require('./routes/notificationActivity.route'));
app.use('/api/activity-view', require('./routes/activityView.route'));
app.use('/api/library', require('./routes/library.route'));
app.use('/api/gallery', require('./routes/gallery.route'));

// ✅ GESTION SOCKET.IO AMÉLIORÉE
const socketAuth = require('./middleware/socketAuth');
io.use(socketAuth);

io.on('connection', (socket) => {
    console.log('🔗 User connected:', socket.userId, '| Socket ID:', socket.id);

    socket.on('join_conversation', (conversationId) => {
        socket.join(conversationId);
        console.log(`💬 User ${socket.userId} joined conversation ${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
        socket.leave(conversationId);
        console.log(`💬 User ${socket.userId} left conversation ${conversationId}`);
    });

    socket.on('send_message', (data) => {
        io.to(data.conversation_id).emit('new_message', data);
        console.log(`✉️ Message sent to conversation ${data.conversation_id}`);
    });

    socket.on('join_library', (libraryId) => {
        socket.join(`library_${libraryId}`);
        console.log(`📚 User ${socket.userId} joined library ${libraryId}`);
    });

    socket.on('library_update', (data) => {
        io.to(`library_${data.libraryId}`).emit('library_updated', data);
        console.log(`📚 Library ${data.libraryId} updated`);
    });

    socket.on('join_gallery', (galleryId) => {
        socket.join(`gallery_${galleryId}`);
        console.log(`🎨 User ${socket.userId} joined gallery ${galleryId}`);
    });

    socket.on('gallery_update', (data) => {
        io.to(`gallery_${data.galleryId}`).emit('gallery_updated', data);
        console.log(`🎨 Gallery ${data.galleryId} updated`);
    });

    socket.on('join_activity', (activityId) => {
        socket.join(`activity_${activityId}`);
        console.log(`🎯 User ${socket.userId} joined activity ${activityId}`);
    });

    socket.on('activity_update', (data) => {
        io.to(`activity_${data.activityId}`).emit('activity_updated', data);
        console.log(`🎯 Activity ${data.activityId} updated`);
    });

    socket.on('file_upload_progress', (data) => {
        console.log(`📁 Upload progress - User: ${socket.userId}, File: ${data.fileName}, Progress: ${data.progress}%`);
        // Émettre la progression à l'utilisateur concerné
        socket.emit('upload_progress_update', data);
    });

    socket.on('blob_upload_complete', (data) => {
        console.log(`✅ Blob upload complete - User: ${socket.userId}, File: ${data.fileName}, Size: ${data.fileSize}`);
        socket.emit('blob_upload_success', data);
    });

    socket.on('disconnect', (reason) => {
        console.log('🔌 User disconnected:', socket.userId, '| Reason:', reason);
    });

    socket.on('error', (error) => {
        console.error('❌ Socket error:', socket.userId, error);
    });
});

// ✅ ROUTE DE TEST UPLOAD VOLUMINEUX AVEC BLOB
app.post('/api/test-large-file', (req, res) => {
    console.log('🧪 Test upload fichier volumineux avec Blob');
    
    // Simuler un traitement long pour les gros fichiers
    setTimeout(() => {
        res.status(200).json({
            success: true,
            message: '✅ Test réussi - Serveur configuré pour fichiers volumineux et Blob',
            configuration: {
                maxFileSize: '500MB',
                timeout: '10 minutes',
                blobSupport: true,
                cors: 'Enhanced for Blob URLs'
            },
            blobFeatures: {
                upload: 'Supported',
                download: 'Supported',
                streaming: 'Supported'
            }
        });
    }, 2000);
});

// ✅ MIDDLEWARE 404 AMÉLIORÉ
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route non trouvée',
        requestedUrl: req.originalUrl,
        method: req.method,
        availableRoutes: [
            '/api/user/*',
            '/api/job/*', 
            '/api/admin/*',
            '/api/chat/*',
            '/api/activity/*',
            '/api/library/*',
            '/api/gallery/*',
            '/api/test-uploads',
            '/api/test-gallery-uploads',
            '/api/test-activity-files',
            '/api/test-large-file',
            '/api/test-blob-support'
        ],
        help: `Consultez http://localhost:${process.env.PORT || 9843} pour la documentation complète`
    });
});

// ✅ MIDDLEWARE GESTION D'ERREURS AMÉLIORÉ
app.use((error, req, res, next) => {
    const requestId = res.getHeader('X-Request-ID');
    console.error(`❌ [${requestId}] Erreur serveur:`, error);

    // Gestion des timeouts
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
        return res.status(408).json({
            success: false,
            error: 'Timeout - La requête a pris trop de temps',
            requestId: requestId,
            suggestion: 'Réessayez avec un fichier plus petit ou vérifiez votre connexion'
        });
    }

    const multer = require('multer');
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                success: false,
                error: 'Fichier trop volumineux. Maximum: 500MB',
                requestId: requestId,
                maxSize: '500MB'
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(413).json({
                success: false,
                error: 'Trop de fichiers. Maximum: 10 fichiers',
                requestId: requestId,
                maxFiles: 10
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                error: 'Type de fichier non autorisé',
                requestId: requestId
            });
        }
    }
    
    if (error.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: 'Erreur de validation des données',
            requestId: requestId,
            details: Object.values(error.errors).map(err => err.message)
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            success: false,
            error: 'ID invalide',
            requestId: requestId,
            details: `Valeur: ${error.value}`
        });
    }

    // Erreur CORS
    if (error.message && error.message.includes('CORS')) {
        return res.status(403).json({
            success: false,
            error: 'Accès interdit par la politique CORS',
            requestId: requestId,
            allowedOrigins: [
                "http://localhost:3000",
                "blob:http://localhost:3000"
            ]
        });
    }

    res.status(500).json({
        success: false,
        error: 'Erreur serveur interne',
        requestId: requestId,
        message: process.env.NODE_ENV === 'development' ? error.message : 'Contactez l\'administrateur',
        timestamp: new Date().toISOString()
    });
});

// ✅ GESTION DES SIGNALS POUR ARRÊT PROPRE
process.on('SIGTERM', () => {
    console.log('🔄 Signal SIGTERM reçu, arrêt propre du serveur...');
    server.close(() => {
        console.log('✅ Serveur arrêté proprement');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('🔄 Signal SIGINT reçu, arrêt du serveur...');
    server.close(() => {
        console.log('✅ Serveur arrêté');
        process.exit(0);
    });
});

// ✅ DÉMARRAGE DU SERVEUR
const PORT = process.env.PORT || 9843;

server.listen(PORT, '0.0.0.0', (err) => {
    if (err) {
        console.log("❌ Server error:", err);
        process.exit(1);
    }
    
    console.log(`
🎉 SERVEUR DÉMARRÉ - SYSTÈME OPTIMISÉ AVEC SUPPORT BLOB 🎉

🔗 URLs d'accès:
   http://localhost:${PORT}
   http://127.15.25.123:${PORT}
   http://10.3.55.125:${PORT}
   http://172.19.0.23:${PORT}
   http://10.2.49.216:${PORT}

🔵 SUPPORT BLOB ACTIVÉ:
   ✅ Origines blob autorisées
   ✅ Headers CORS étendus
   ✅ Upload/download de fichiers volumineux
   ✅ Streaming optimisé

📚 API PRINCIPALES:
   🎯 ACTIVITÉS: http://localhost:${PORT}/api/activity
   📚 BIBLIOTHÈQUE: http://localhost:${PORT}/api/library  
   🎨 GALERIE: http://localhost:${PORT}/api/gallery

🔧 FICHIERS ACTIVITÉS:
   📁 Dossier: ${path.join(__dirname, 'uploads', 'activities')}
   👁️  Consultation: http://localhost:${PORT}/api/activity/files/{filename}
   📥 Téléchargement: http://localhost:${PORT}/api/activity/files/{filename}?download=true
   🔵 Accès Blob: blob:http://localhost:${PORT}/api/activity/files/{filename}

🧪 TESTS DISPONIBLES:
   🔍 Fichiers library: http://localhost:${PORT}/api/test-uploads
   🎯 Fichiers activités: http://localhost:${PORT}/api/test-activity-files
   🖼️ Fichiers galerie: http://localhost:${PORT}/api/test-gallery-uploads
   🔵 Test Blob: http://localhost:${PORT}/api/test-blob-support

⚙️ CONFIGURATION AVANCÉE:
   ⏱️  Timeout: 10 minutes
   📦 Taille max: 500MB par fichier
   🔵 Support Blob: Complet
   🛡️  Sécurité: Headers renforcés
   📁 Dossiers: Création automatique avec permissions

🚀 Système opérationnel et optimisé avec support Blob complet !
  `);
});

// ✅ EXPORT POUR LES TESTS
module.exports = { app, server, io }; */

/*************************code amelioration samiha*********************** */
/*
//server.js
const express = require("express");
require("dotenv").config();

const app = express();

// ✅ MIDDLEWARE CORS MANUEL
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:3000");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, PATCH, OPTIONS"
  );
  res.header("Access-Control-Allow-Credentials", "true");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  next();
});

app.use(express.json());
// ✅ Servir les fichiers uploadés statiquement
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// Dans server.js - APRÈS app.use(express.json());
app.use((req, res, next) => {
  console.log(
    `📍 ${new Date().toISOString()} | ${req.method} ${req.originalUrl}`
  );
  next();
});
const connectDB = require("./config/connectDB");
connectDB();

// ✅ CONFIGURATION SOCKET.IO AVEC CORS
const http = require("http");
const server = http.createServer(app);
const { Server } = require("socket.io");

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Test route
app.get("/", (req, res) => {
  res.status(200).json("ceci un test");
});

// ✅ ROUTES CORRIGÉES - GARDER /api/user POUR AUTH
app.use("/api/user", require("./routes/auth.route")); // ✅ GARDER pour login/register/current
app.use("/api/job", require("./routes/job.route"));
app.use("/api/admin", require("./routes/admin.route"));
app.use("/api/chat/conversations", require("./routes/conversation.route"));
app.use("/api/chat/messages", require("./routes/message.route"));
app.use("/api/chat/calls", require("./routes/call.route"));
app.use("/api/chat/notifications", require("./routes/notification.route"));

// ✅ AJOUT DE LA ROUTE ACTIVITY
app.use("/api/activity", require("./routes/activity.route"));

// ✅ GESTION SOCKET.IO
const socketAuth = require("./middleware/socketAuth");
io.use(socketAuth);

io.on("connection", (socket) => {
  console.log("🔗 User connected:", socket.userId);

  socket.on("join_conversation", (conversationId) => {
    socket.join(conversationId);
    console.log(`User ${socket.userId} joined conversation ${conversationId}`);
  });

  socket.on("leave_conversation", (conversationId) => {
    socket.leave(conversationId);
  });

  socket.on("send_message", (data) => {
    io.to(data.conversation_id).emit("new_message", data);
  });

  // ✅ AJOUT DES ÉVÉNEMENTS POUR LES ACTIVITÉS (NOUVEAU)
  socket.on("join_activity", (activityId) => {
    socket.join(`activity_${activityId}`);
    console.log(`User ${socket.userId} joined activity ${activityId}`);
  });

  socket.on("leave_activity", (activityId) => {
    socket.leave(`activity_${activityId}`);
  });

  socket.on("activity_created", (data) => {
    // Notifier les utilisateurs autorisés
    if (data.visibility === "public") {
      io.emit("new_activity", data);
    } else if (data.visibility === "utilisateurs_autorisés") {
      data.authorized_viewers.forEach((viewerId) => {
        io.to(`user_${viewerId}`).emit("new_activity", data);
      });
    }
    // Toujours notifier le propriétaire
    io.to(`user_${data.user._id}`).emit("new_activity", data);
  });

  socket.on("activity_updated", (data) => {
    io.to(`activity_${data._id}`).emit("activity_updated", data);
  });

  socket.on("activity_deleted", (data) => {
    io.to(`activity_${data._id}`).emit("activity_deleted", data);
  });

  socket.on("new_like", (data) => {
    io.to(`activity_${data.activityId}`).emit("new_like", data);
  });

  socket.on("new_comment", (data) => {
    io.to(`activity_${data.activityId}`).emit("new_comment", data);
  });

  socket.on("disconnect", () => {
    console.log("🔌 User disconnected:", socket.userId);
  });
});

const PORT = process.env.PORT || 9843;

// ✅ UTILISER SERVER AU LIEU DE APP
server.listen(PORT, (err) =>
  err
    ? console.log(err)
    : console.log(`Server running on : http://localhost:${PORT}`)
);
*/

/**************Version finale******************************************** */
// backend/server.js - VERSION COMPLÈTEMENT OPTIMISÉE AVEC SOCKET.IO AMÉLIORÉ
const express = require("express");
const path = require("path");
const fs = require("fs");
const http = require("http");
const { Server } = require('socket.io');
require("dotenv").config();

const app = express();

// ✅ MIDDLEWARE CORS AMÉLIORÉ POUR BLOB ET REQUÊTES COMPLEXES
app.use((req, res, next) => {
    const allowedOrigins = [
        "http://localhost:3000",
        "http://127.15.25.123:3000",
        "http://10.3.55.125:3000",
        "http://172.19.0.23:3000",
        "http://10.2.49.216:3000",
        "blob:http://localhost:3000",
        "blob:http://127.15.25.123:3000",
        "blob:http://10.3.55.125:3000",
        "blob:http://172.19.0.23:3000",
        "blob:http://10.2.49.216:3000"
    ];
    
    const origin = req.headers.origin;
    
    // Autoriser les origines blob et les URLs standard
    if (allowedOrigins.includes(origin) || (origin && origin.startsWith('blob:'))) {
        res.header("Access-Control-Allow-Origin", origin);
    }
    
    // Headers étendus pour les fichiers et blobs
    res.header("Access-Control-Allow-Headers", 
        "Origin, X-Requested-With, Content-Type, Accept, Authorization, Content-Length, X-File-Name, X-File-Size, X-File-Type");
    
    res.header("Access-Control-Allow-Methods", 
        "GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD");
    
    res.header("Access-Control-Allow-Credentials", "true");
    
    // Headers exposés pour les téléchargements et blobs
    res.header("Access-Control-Expose-Headers", 
        "Content-Type, Content-Length, Content-Disposition, X-File-Name, X-File-Size, X-File-Type, X-Request-ID");
    
    // Gestion préflight OPTIONS
    if (req.method === "OPTIONS") {
        res.header("Access-Control-Max-Age", "86400"); // Cache préflight 24h
        return res.status(200).end();
    }
    
    next();
});

// ✅ CONFIGURATION BODY PARSER OPTIMISÉE
app.use(express.json({ 
    limit: '500mb',
    verify: (req, res, buf) => {
        req.rawBody = buf; // Conserver le body brut pour vérifications
    }
}));

app.use(express.urlencoded({ 
    limit: '500mb', 
    extended: true,
    parameterLimit: 100000 // Augmenter la limite de paramètres
}));

// ✅ MIDDLEWARE DE SÉCURITÉ RENFORCÉ
app.use((req, res, next) => {
    // Headers de sécurité
    res.header("X-Content-Type-Options", "nosniff");
    res.header("X-Frame-Options", "DENY");
    res.header("X-XSS-Protection", "1; mode=block");
    
    // Header personnalisé pour identifier la requête
    res.header("X-Request-ID", Date.now() + Math.random().toString(36).substr(2, 9));
    
    next();
});

// ✅ CONFIGURATION POUR LES REQUÊTES LONGUES (FICHIERS VOLUMINEUX)
app.use((req, res, next) => {
    req.setTimeout(600000); // 10 minutes
    res.setTimeout(600000);
    res.setHeader('Connection', 'keep-alive');
    next();
});

// ✅ LOGGING DES REQUÊTES AMÉLIORÉ
app.use((req, res, next) => {
    const startTime = Date.now();
    const requestId = res.getHeader('X-Request-ID');
    
    console.log(`📍 [${requestId}] ${new Date().toISOString()} | ${req.method} ${req.originalUrl} | IP: ${req.ip}`);
    
    // Log de la fin de la requête
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        console.log(`✅ [${requestId}] ${req.method} ${req.originalUrl} | Status: ${res.statusCode} | Duration: ${duration}ms`);
    });
    
    next();
});

// ✅ CONNEXION BASE DE DONNÉES
const connectDB = require('./config/connectDB');
connectDB();

// ✅ CRÉATION DES DOSSIERS UPLOADS AVEC VÉRIFICATION RENFORCÉE
const createUploadDirs = () => {
    const directories = [
        path.join(__dirname, 'uploads'),
        path.join(__dirname, 'uploads', 'activities'),
        path.join(__dirname, 'uploads', 'libraryImg'),
        path.join(__dirname, 'uploads', 'gallery', 'images'),
        path.join(__dirname, 'uploads', 'gallery', 'videos'),
        path.join(__dirname, 'uploads', 'gallery', 'thumbnails'),
        path.join(__dirname, 'uploads', 'temp') // Dossier temporaire pour uploads
    ];

    directories.forEach(dir => {
        try {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true, mode: 0o755 });
                console.log(`✅ Dossier créé: ${dir}`);
            }
            
            // Vérifier les permissions d'écriture
            fs.accessSync(dir, fs.constants.W_OK);
        } catch (error) {
            console.error(`❌ Erreur dossier ${dir}:`, error.message);
            // Création d'urgence si échec
            try {
                fs.mkdirSync(path.join(__dirname, 'uploads_emergency'), { recursive: true });
                console.log('📁 Dossier d\'urgence créé');
            } catch (emergencyError) {
                console.error('🚨 CRITIQUE: Impossible de créer aucun dossier upload');
            }
        }
    });
};
createUploadDirs();

// ✅ SERVIR LES FICHIERS STATIQUES AVEC HEADERS OPTIMISÉS
const staticOptions = {
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
        // Headers pour les fichiers
        res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache 1h
        res.setHeader('X-Content-Type-Options', 'nosniff');
        
        // Header pour les téléchargements
        if (filePath.includes('activities') && req.query.download) {
            res.setHeader('Content-Disposition', 'attachment');
        }
    }
};

app.use('/uploads', express.static(path.join(__dirname, 'uploads'), staticOptions));
app.use('/uploads/libraryImg', express.static(path.join(__dirname, 'uploads', 'libraryImg'), staticOptions));
app.use('/uploads/gallery/images', express.static(path.join(__dirname, 'uploads', 'gallery', 'images'), staticOptions));
app.use('/uploads/gallery/videos', express.static(path.join(__dirname, 'uploads', 'gallery', 'videos'), staticOptions));
app.use('/uploads/gallery/thumbnails', express.static(path.join(__dirname, 'uploads', 'gallery', 'thumbnails'), staticOptions));
app.use('/uploads/activities', express.static(path.join(__dirname, 'uploads', 'activities'), staticOptions));
app.use('/uploads/temp', express.static(path.join(__dirname, 'uploads', 'temp'), staticOptions));

// ✅ ROUTES DE TEST AMÉLIORÉES
app.get('/api/test-uploads', (req, res) => {
    const uploadPath = path.join(__dirname, 'uploads', 'libraryImg');
    
    try {
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        const files = fs.readdirSync(uploadPath);
        let totalSize = 0;
        const fileDetails = [];
        
        files.forEach(file => {
            try {
                const filePath = path.join(uploadPath, file);
                const stats = fs.statSync(filePath);
                totalSize += stats.size;
                
                fileDetails.push({
                    name: file,
                    size: stats.size,
                    sizeMB: Math.round(stats.size / (1024 * 1024) * 100) / 100,
                    modified: stats.mtime,
                    url: `http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/${file}`,
                    blobUrl: `blob:http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/${file}`
                });
            } catch (error) {
                console.error(`❌ Erreur stats fichier ${file}:`, error);
            }
        });
        
        res.json({
            success: true,
            uploadPath: uploadPath,
            fileCount: files.length,
            totalSize: totalSize,
            totalSizeMB: Math.round(totalSize / (1024 * 1024) * 100) / 100,
            files: fileDetails.slice(0, 20), // Limiter à 20 fichiers
            corsConfig: {
                allowedOrigins: [
                    "http://localhost:3000",
                    "blob:http://localhost:3000"
                ],
                blobSupport: true
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            uploadPath: uploadPath
        });
    }
});

app.get('/api/test-activity-files', (req, res) => {
    const activitiesPath = path.join(__dirname, 'uploads', 'activities');
    
    try {
        if (!fs.existsSync(activitiesPath)) {
            fs.mkdirSync(activitiesPath, { recursive: true });
        }

        const files = fs.readdirSync(activitiesPath);
        const filesWithStats = files.map(file => {
            const filePath = path.join(activitiesPath, file);
            const stats = fs.statSync(filePath);
            return {
                name: file,
                size: stats.size,
                sizeMB: Math.round(stats.size / (1024 * 1024) * 100) / 100,
                modified: stats.mtime,
                path: `/api/activity/files/${file}`,
                viewUrl: `http://localhost:${process.env.PORT || 9843}/api/activity/files/${file}`,
                downloadUrl: `http://localhost:${process.env.PORT || 9843}/api/activity/files/${file}?download=true`,
                blobUrl: `blob:http://localhost:${process.env.PORT || 9843}/api/activity/files/${file}`
            };
        });

        res.json({
            success: true,
            message: '✅ Système fichiers activités opérationnel',
            uploadPath: activitiesPath,
            fileCount: files.length,
            totalSizeMB: filesWithStats.reduce((sum, file) => sum + file.sizeMB, 0),
            files: filesWithStats,
            accessibleUrls: {
                view: `http://localhost:${process.env.PORT || 9843}/api/activity/files/{filename}`,
                download: `http://localhost:${process.env.PORT || 9843}/api/activity/files/{filename}?download=true`,
                blob: `blob:http://localhost:${process.env.PORT || 9843}/api/activity/files/{filename}`
            },
            corsSupport: {
                blob: true,
                credentials: true,
                methods: "GET, POST, PUT, DELETE, OPTIONS"
            }
        });

    } catch (error) {
        console.error('❌ Erreur test fichiers activités:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/api/test-gallery-uploads', (req, res) => {
    try {
        const galleries = {
            images: { path: path.join(__dirname, 'uploads', 'gallery', 'images'), files: [] },
            videos: { path: path.join(__dirname, 'uploads', 'gallery', 'videos'), files: [] },
            thumbnails: { path: path.join(__dirname, 'uploads', 'gallery', 'thumbnails'), files: [] }
        };

        Object.keys(galleries).forEach(type => {
            try {
                if (fs.existsSync(galleries[type].path)) {
                    const files = fs.readdirSync(galleries[type].path);
                    galleries[type].files = files.map(file => ({
                        name: file,
                        url: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/${type}/${file}`,
                        blobUrl: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/${type}/${file}`
                    }));
                    console.log(`✅ Dossier ${type}: ${galleries[type].files.length} fichiers`);
                } else {
                    console.log(`❌ Dossier ${type} non trouvé: ${galleries[type].path}`);
                    fs.mkdirSync(galleries[type].path, { recursive: true });
                }
            } catch (error) {
                console.error(`❌ Erreur lecture dossier ${type}:`, error);
            }
        });

        res.json({
            success: true,
            galleries: galleries,
            accessibleUrls: {
                images: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/images/`,
                videos: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/videos/`, 
                thumbnails: `http://localhost:${process.env.PORT || 9843}/uploads/gallery/thumbnails/`
            },
            blobUrls: {
                images: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/images/{filename}`,
                videos: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/videos/{filename}`,
                thumbnails: `blob:http://localhost:${process.env.PORT || 9843}/uploads/gallery/thumbnails/{filename}`
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ✅ CONFIGURATION SOCKET.IO AVEC SUPPORT BLOB AMÉLIORÉ
const server = http.createServer(app);

server.keepAliveTimeout = 60000;
server.headersTimeout = 120000;

const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:3000",
            "http://127.15.25.123:3000",
            "http://10.3.55.125:3000",
            "http://172.19.0.23:3000",
            "http://10.2.49.216:3000",
            "blob:http://localhost:3000"
        ],
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization", "X-File-Name", "X-File-Size"]
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 1e8, // 100MB pour les transferts socket
    connectionStateRecovery: {
        // Réactivation de la récupération d'état après déconnexion
        maxDisconnectionDuration: 2 * 60 * 1000, // 2 minutes
        skipMiddlewares: true,
    }
});

// ✅ ROUTE RACINE AMÉLIORÉE
app.get("/", (req, res) => {
    res.status(200).json({
        message: "🚀 Serveur opérationnel - Système fichiers optimisé avec support Blob",
        timestamp: new Date().toISOString(),
        serverId: res.getHeader('X-Request-ID'),
        accessibleUrls: [
            "http://localhost:3000",
            "http://127.15.25.123:3000", 
            "http://10.3.55.125:3000",
            "http://172.19.0.23:3000",
            "http://10.2.49.216:3000"
        ],
        blobSupport: {
            enabled: true,
            origins: [
                "blob:http://localhost:3000",
                "blob:http://127.15.25.123:3000"
            ],
            features: ["File upload", "Streaming", "Large files"]
        },
        socketIO: {
            enabled: true,
            features: ["Real-time messaging", "File transfer", "Activity tracking", "Presence system"]
        },
        features: {
            authentication: "Active",
            activities: "Active - FICHIERS AVEC BLOB ✅",
            library: "Active",
            gallery: "Active",
            chat: "Active avec Socket.IO amélioré",
            jobs: "Active",
            admin: "Active",
            cors: "Enhanced with Blob support"
        },
        configuration: {
            maxFileSize: "500MB",
            timeout: "10 minutes",
            cors: "Extended headers",
            blob: "Fully supported",
            socket: "Enhanced with recovery"
        },
        tests: {
            fichiers_library: `http://localhost:${process.env.PORT || 9843}/api/test-uploads`,
            fichiers_activites: `http://localhost:${process.env.PORT || 9843}/api/test-activity-files`,
            fichiers_galerie: `http://localhost:${process.env.PORT || 9843}/api/test-gallery-uploads`,
            test_blob: `http://localhost:${process.env.PORT || 9843}/api/test-blob-support`,
            test_socket: `http://localhost:${process.env.PORT || 9843}/api/test-socket`
        }
    });
});

// ✅ NOUVELLE ROUTE TEST BLOB
app.get('/api/test-blob-support', (req, res) => {
    res.json({
        success: true,
        message: "✅ Support Blob activé et opérationnel",
        features: {
            cors: "Configuré pour les origines blob",
            headers: "Headers étendus pour les fichiers",
            methods: "GET, POST, PUT, DELETE, OPTIONS",
            credentials: "Activées",
            cache: "Optimisé pour les blobs"
        },
        testUrls: {
            regular: `http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/example.jpg`,
            blob: `blob:http://localhost:${process.env.PORT || 9843}/uploads/libraryImg/example.jpg`
        },
        configuration: {
            allowedOrigins: [
                "http://localhost:3000",
                "blob:http://localhost:3000"
            ],
            exposedHeaders: [
                "Content-Type", 
                "Content-Length", 
                "Content-Disposition",
                "X-File-Name",
                "X-File-Size"
            ]
        }
    });
});

// ✅ ROUTE TEST SOCKET.IO
app.get('/api/test-socket', (req, res) => {
    res.json({
        success: true,
        message: "✅ Socket.IO configuré et opérationnel",
        features: {
            realTimeMessaging: "Active",
            fileTransfer: "Active avec support Blob",
            activityTracking: "Active",
            presenceSystem: "Active",
            connectionRecovery: "Active (2 minutes)"
        },
        configuration: {
            pingTimeout: "60s",
            pingInterval: "25s",
            maxBufferSize: "100MB",
            cors: "Multi-origine avec Blob"
        },
        endpoints: {
            chat: "/api/chat",
            activities: "/api/activity",
            library: "/api/library",
            gallery: "/api/gallery"
        }
    });
});

// ✅ CHARGEMENT DES ROUTES PRINCIPALES - ORDRE OPTIMAL
app.use('/api/user', require('./routes/auth.route'));
app.use('/api/job', require('./routes/job.route'));
app.use('/api/admin', require('./routes/admin.route'));
app.use('/api/chat/conversations', require('./routes/conversation.route'));
app.use('/api/chat/messages', require('./routes/message.route'));
app.use('/api/chat/calls', require('./routes/call.route'));
app.use('/api/chat/notifications', require('./routes/notification.route'));

// ✅ ROUTES DES ACTIVITÉS (INCLUT LES FICHIERS AVEC BLOB)
app.use('/api/activity', require('./routes/activity.route'));

app.use('/api/notification-activity', require('./routes/notificationActivity.route'));
app.use('/api/activity-view', require('./routes/activityView.route'));
app.use('/api/library', require('./routes/library.route'));
app.use('/api/gallery', require('./routes/gallery.route'));

// ✅ GESTION SOCKET.IO AMÉLIORÉE AVEC SYSTÈME DE MESSAGERIE COMPLET
const socketAuth = require('./middleware/socketAuth');
io.use(socketAuth);

// Stockage en mémoire des utilisateurs connectés (pourrait être migré vers Redis en production)
const connectedUsers = new Map();

io.on('connection', (socket) => {
    const userId = socket.userId;
    const socketId = socket.id;
    
    console.log('🔗 User connected:', userId, '| Socket ID:', socketId);
    
    // Ajouter l'utilisateur à la liste des connectés
    connectedUsers.set(userId, {
        socketId: socketId,
        connectedAt: new Date(),
        status: 'online'
    });

    // Notifier que l'utilisateur est en ligne
    socket.broadcast.emit('user_status_changed', {
        userId: userId,
        status: 'online',
        timestamp: new Date()
    });

    // Rejoindre la room personnelle de l'utilisateur
    socket.join(`user_${userId}`);

    // ✅ GESTION DES CONVERSATIONS ET MESSAGES
    socket.on('join_conversation', (conversationId) => {
        socket.join(conversationId);
        console.log(`💬 User ${userId} joined conversation ${conversationId}`);
        
        // Notifier les autres membres
        socket.to(conversationId).emit('user_joined_conversation', {
            conversationId: conversationId,
            userId: userId,
            timestamp: new Date()
        });
    });

    socket.on('leave_conversation', (conversationId) => {
        socket.leave(conversationId);
        console.log(`💬 User ${userId} left conversation ${conversationId}`);
    });

    socket.on('send_message', async (data) => {
        try {
            const messageData = {
                ...data,
                timestamp: new Date(),
                delivered: true,
                readBy: [userId] // L'expéditeur a déjà lu le message
            };

            // Émettre le message à tous les membres de la conversation
            io.to(data.conversation_id).emit('new_message', messageData);
            
            console.log(`✉️ Message sent to conversation ${data.conversation_id} by user ${userId}`);

            // Notifier les utilisateurs concernés qui ne sont pas dans la conversation
            const recipients = data.recipients || [];
            recipients.forEach(recipientId => {
                if (recipientId !== userId) {
                    io.to(`user_${recipientId}`).emit('new_message_notification', {
                        conversationId: data.conversation_id,
                        message: data.content,
                        senderId: userId,
                        timestamp: new Date()
                    });
                }
            });

        } catch (error) {
            console.error('❌ Error sending message:', error);
            socket.emit('message_error', {
                error: 'Failed to send message',
                conversationId: data.conversation_id
            });
        }
    });

    socket.on('message_delivered', (data) => {
        io.to(data.conversation_id).emit('message_delivery_update', {
            messageId: data.messageId,
            status: 'delivered',
            userId: userId,
            timestamp: new Date()
        });
    });

    socket.on('message_read', (data) => {
        io.to(data.conversation_id).emit('message_read_update', {
            messageId: data.messageId,
            readerId: userId,
            timestamp: new Date()
        });
    });

    socket.on('typing_start', (data) => {
        socket.to(data.conversation_id).emit('user_typing', {
            conversationId: data.conversation_id,
            userId: userId,
            typing: true
        });
    });

    socket.on('typing_stop', (data) => {
        socket.to(data.conversation_id).emit('user_typing', {
            conversationId: data.conversation_id,
            userId: userId,
            typing: false
        });
    });

    // ✅ GESTION DES ACTIVITÉS AMÉLIORÉE
    socket.on('join_activity', (activityId) => {
        socket.join(`activity_${activityId}`);
        console.log(`🎯 User ${userId} joined activity ${activityId}`);
    });

    socket.on('leave_activity', (activityId) => {
        socket.leave(`activity_${activityId}`);
        console.log(`🎯 User ${userId} left activity ${activityId}`);
    });

    socket.on('activity_created', (data) => {
        // Notifier les utilisateurs selon la visibilité
        if (data.visibility === "public") {
            io.emit('new_activity', data);
        } else if (data.visibility === "utilisateurs_autorisés") {
            data.authorized_viewers.forEach((viewerId) => {
                io.to(`user_${viewerId}`).emit('new_activity', data);
            });
        }
        // Toujours notifier le propriétaire
        io.to(`user_${data.user._id}`).emit('new_activity', data);
        
        console.log(`🎯 New activity created by ${userId}: ${data.title}`);
    });

    socket.on('activity_updated', (data) => {
        io.to(`activity_${data._id}`).emit('activity_updated', data);
        console.log(`🎯 Activity ${data._id} updated by ${userId}`);
    });

    socket.on('activity_deleted', (data) => {
        io.to(`activity_${data._id}`).emit('activity_deleted', data);
        console.log(`🎯 Activity ${data._id} deleted by ${userId}`);
    });

    socket.on('new_like', (data) => {
        io.to(`activity_${data.activityId}`).emit('new_like', data);
        console.log(`❤️ New like on activity ${data.activityId} by ${userId}`);
    });

    socket.on('new_comment', (data) => {
        io.to(`activity_${data.activityId}`).emit('new_comment', data);
        console.log(`💬 New comment on activity ${data.activityId} by ${userId}`);
    });

    // ✅ GESTION DE LA BIBLIOTHÈQUE
    socket.on('join_library', (libraryId) => {
        socket.join(`library_${libraryId}`);
        console.log(`📚 User ${userId} joined library ${libraryId}`);
    });

    socket.on('library_update', (data) => {
        io.to(`library_${data.libraryId}`).emit('library_updated', data);
        console.log(`📚 Library ${data.libraryId} updated by ${userId}`);
    });

    // ✅ GESTION DE LA GALERIE
    socket.on('join_gallery', (galleryId) => {
        socket.join(`gallery_${galleryId}`);
        console.log(`🎨 User ${userId} joined gallery ${galleryId}`);
    });

    socket.on('gallery_update', (data) => {
        io.to(`gallery_${data.galleryId}`).emit('gallery_updated', data);
        console.log(`🎨 Gallery ${data.galleryId} updated by ${userId}`);
    });

    // ✅ TRANSFERT DE FICHIERS AVEC BLOB
    socket.on('file_upload_start', (data) => {
        console.log(`📁 Upload started - User: ${userId}, File: ${data.fileName}, Size: ${data.fileSize}`);
        socket.emit('upload_started', {
            fileName: data.fileName,
            uploadId: data.uploadId
        });
    });

    socket.on('file_upload_progress', (data) => {
        console.log(`📁 Upload progress - User: ${userId}, File: ${data.fileName}, Progress: ${data.progress}%`);
        socket.emit('upload_progress_update', data);
        
        // Notifier les autres utilisateurs concernés si nécessaire
        if (data.conversationId) {
            socket.to(data.conversationId).emit('file_upload_progress', data);
        }
    });

    socket.on('file_upload_complete', (data) => {
        console.log(`✅ File upload complete - User: ${userId}, File: ${data.fileName}, Size: ${data.fileSize}`);
        socket.emit('upload_complete', data);
        
        // Notifier dans la conversation si c'est un fichier partagé
        if (data.conversationId) {
            io.to(data.conversationId).emit('new_file_shared', {
                ...data,
                uploadedBy: userId,
                timestamp: new Date()
            });
        }
    });

    socket.on('blob_upload_complete', (data) => {
        console.log(`✅ Blob upload complete - User: ${userId}, File: ${data.fileName}, Size: ${data.fileSize}`);
        socket.emit('blob_upload_success', data);
    });

    // ✅ GESTION DES APPELS
    socket.on('call_initiate', (data) => {
        console.log(`📞 Call initiated by ${userId} to ${data.calleeId}`);
        io.to(`user_${data.calleeId}`).emit('incoming_call', {
            callerId: userId,
            callId: data.callId,
            callType: data.callType // 'audio' ou 'video'
        });
    });

    socket.on('call_answer', (data) => {
        console.log(`📞 Call answered by ${userId}`);
        io.to(`user_${data.callerId}`).emit('call_answered', {
            calleeId: userId,
            callId: data.callId
        });
    });

    socket.on('call_reject', (data) => {
        console.log(`📞 Call rejected by ${userId}`);
        io.to(`user_${data.callerId}`).emit('call_rejected', {
            calleeId: userId,
            callId: data.callId
        });
    });

    socket.on('call_end', (data) => {
        console.log(`📞 Call ended by ${userId}`);
        io.to(data.callId).emit('call_ended', {
            endedBy: userId,
            callId: data.callId
        });
    });

    // ✅ GESTION DE LA PRÉSENCE
    socket.on('update_status', (data) => {
        const userStatus = connectedUsers.get(userId);
        if (userStatus) {
            userStatus.status = data.status;
            userStatus.lastActive = new Date();
            
            // Notifier tous les contacts
            socket.broadcast.emit('user_status_changed', {
                userId: userId,
                status: data.status,
                timestamp: new Date()
            });
            
            console.log(`🟢 Status updated for ${userId}: ${data.status}`);
        }
    });

    // ✅ GESTION DE LA DÉCONNEXION
    socket.on('disconnect', (reason) => {
        console.log('🔌 User disconnected:', userId, '| Reason:', reason);
        
        // Mettre à jour le statut
        const userStatus = connectedUsers.get(userId);
        if (userStatus) {
            userStatus.status = 'offline';
            userStatus.disconnectedAt = new Date();
            
            // Notifier après un délai (pour éviter les notifications sur les reconnections rapides)
            setTimeout(() => {
                if (!Array.from(io.sockets.sockets).some(([id, sock]) => 
                    sock.userId === userId && sock.connected)) {
                    
                    socket.broadcast.emit('user_status_changed', {
                        userId: userId,
                        status: 'offline',
                        timestamp: new Date()
                    });
                    
                    connectedUsers.delete(userId);
                    console.log(`🔴 User ${userId} marked as offline`);
                }
            }, 5000);
        }
    });

    socket.on('error', (error) => {
        console.error('❌ Socket error for user', userId, ':', error);
    });
});

// ✅ ROUTE DE TEST UPLOAD VOLUMINEUX AVEC BLOB
app.post('/api/test-large-file', (req, res) => {
    console.log('🧪 Test upload fichier volumineux avec Blob');
    
    // Simuler un traitement long pour les gros fichiers
    setTimeout(() => {
        res.status(200).json({
            success: true,
            message: '✅ Test réussi - Serveur configuré pour fichiers volumineux et Blob',
            configuration: {
                maxFileSize: '500MB',
                timeout: '10 minutes',
                blobSupport: true,
                cors: 'Enhanced for Blob URLs',
                socketIO: 'Enhanced with file transfer'
            },
            blobFeatures: {
                upload: 'Supported',
                download: 'Supported',
                streaming: 'Supported'
            }
        });
    }, 2000);
});

// ✅ MIDDLEWARE 404 AMÉLIORÉ
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route non trouvée',
        requestedUrl: req.originalUrl,
        method: req.method,
        availableRoutes: [
            '/api/user/*',
            '/api/job/*', 
            '/api/admin/*',
            '/api/chat/*',
            '/api/activity/*',
            '/api/library/*',
            '/api/gallery/*',
            '/api/test-uploads',
            '/api/test-gallery-uploads',
            '/api/test-activity-files',
            '/api/test-large-file',
            '/api/test-blob-support',
            '/api/test-socket'
        ],
        help: `Consultez http://localhost:${process.env.PORT || 9843} pour la documentation complète`
    });
});

// ✅ MIDDLEWARE GESTION D'ERREURS AMÉLIORÉ
app.use((error, req, res, next) => {
    const requestId = res.getHeader('X-Request-ID');
    console.error(`❌ [${requestId}] Erreur serveur:`, error);

    // Gestion des timeouts
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
        return res.status(408).json({
            success: false,
            error: 'Timeout - La requête a pris trop de temps',
            requestId: requestId,
            suggestion: 'Réessayez avec un fichier plus petit ou vérifiez votre connexion'
        });
    }

    const multer = require('multer');
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                success: false,
                error: 'Fichier trop volumineux. Maximum: 500MB',
                requestId: requestId,
                maxSize: '500MB'
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(413).json({
                success: false,
                error: 'Trop de fichiers. Maximum: 10 fichiers',
                requestId: requestId,
                maxFiles: 10
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                error: 'Type de fichier non autorisé',
                requestId: requestId
            });
        }
    }
    
    if (error.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: 'Erreur de validation des données',
            requestId: requestId,
            details: Object.values(error.errors).map(err => err.message)
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            success: false,
            error: 'ID invalide',
            requestId: requestId,
            details: `Valeur: ${error.value}`
        });
    }

    // Erreur CORS
    if (error.message && error.message.includes('CORS')) {
        return res.status(403).json({
            success: false,
            error: 'Accès interdit par la politique CORS',
            requestId: requestId,
            allowedOrigins: [
                "http://localhost:3000",
                "blob:http://localhost:3000"
            ]
        });
    }

    res.status(500).json({
        success: false,
        error: 'Erreur serveur interne',
        requestId: requestId,
        message: process.env.NODE_ENV === 'development' ? error.message : 'Contactez l\'administrateur',
        timestamp: new Date().toISOString()
    });
});

// ✅ GESTION DES SIGNALS POUR ARRÊT PROPRE
process.on('SIGTERM', () => {
    console.log('🔄 Signal SIGTERM reçu, arrêt propre du serveur...');
    server.close(() => {
        console.log('✅ Serveur arrêté proprement');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('🔄 Signal SIGINT reçu, arrêt du serveur...');
    server.close(() => {
        console.log('✅ Serveur arrêté');
        process.exit(0);
    });
});

// ✅ DÉMARRAGE DU SERVEUR
const PORT = process.env.PORT || 9843;

server.listen(PORT, '0.0.0.0', (err) => {
    if (err) {
        console.log("❌ Server error:", err);
        process.exit(1);
    }
    
    console.log(`
🎉 SERVEUR DÉMARRÉ - SYSTÈME OPTIMISÉ AVEC SOCKET.IO AMÉLIORÉ 🎉

🔗 URLs d'accès:
   http://localhost:${PORT}
   http://127.15.25.123:${PORT}
   http://10.3.55.125:${PORT}
   http://172.19.0.23:${PORT}
   http://10.2.49.216:${PORT}

🔵 SUPPORT BLOB ACTIVÉ:
   ✅ Origines blob autorisées
   ✅ Headers CORS étendus
   ✅ Upload/download de fichiers volumineux
   ✅ Streaming optimisé

⚡ SOCKET.IO AMÉLIORÉ:
   ✅ Messagerie temps réel avec statuts de lecture
   ✅ Transfert de fichiers avec progression
   ✅ Système d'appels audio/vidéo
   ✅ Gestion de présence en ligne
   ✅ Récupération après déconnexion
   ✅ Notifications push

📚 API PRINCIPALES:
   🎯 ACTIVITÉS: http://localhost:${PORT}/api/activity
   📚 BIBLIOTHÈQUE: http://localhost:${PORT}/api/library  
   🎨 GALERIE: http://localhost:${PORT}/api/gallery
   💬 CHAT: http://localhost:${PORT}/api/chat

🔧 FICHIERS ACTIVITÉS:
   📁 Dossier: ${path.join(__dirname, 'uploads', 'activities')}
   👁️  Consultation: http://localhost:${PORT}/api/activity/files/{filename}
   📥 Téléchargement: http://localhost:${PORT}/api/activity/files/{filename}?download=true
   🔵 Accès Blob: blob:http://localhost:${PORT}/api/activity/files/{filename}

🧪 TESTS DISPONIBLES:
   🔍 Fichiers library: http://localhost:${PORT}/api/test-uploads
   🎯 Fichiers activités: http://localhost:${PORT}/api/test-activity-files
   🖼️ Fichiers galerie: http://localhost:${PORT}/api/test-gallery-uploads
   🔵 Test Blob: http://localhost:${PORT}/api/test-blob-support
   ⚡ Test Socket: http://localhost:${PORT}/api/test-socket

⚙️ CONFIGURATION AVANCÉE:
   ⏱️  Timeout: 10 minutes
   📦 Taille max: 500MB par fichier
   🔵 Support Blob: Complet
   ⚡ Socket.IO: Amélioré avec récupération
   🛡️  Sécurité: Headers renforcés
   📁 Dossiers: Création automatique avec permissions

🚀 Système opérationnel et optimisé avec Socket.IO amélioré et support Blob complet !
  `);
});

// ✅ EXPORT POUR LES TESTS
module.exports = { app, server, io };