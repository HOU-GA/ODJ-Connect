/*const path = require('path');
const fs = require('fs');
const Library = require('../models/Library');

// ✅ SERVICE FIABLE POUR L'ACCÈS AUX FICHIERS
class FileAccessService {
  static getFilePath(filename) {
    return path.join(__dirname, '..', 'uploads', 'libraryImg', filename);
  }

  static async serveFile(res, filePath, filename, disposition = 'inline') {
    try {
      // Vérifier que le fichier existe
      if (!fs.existsSync(filePath)) {
        throw new Error('Fichier non trouvé sur le serveur');
      }

      // Obtenir les stats du fichier
      const stat = fs.statSync(filePath);
      
      // Déterminer le type MIME
      const mimeTypes = {
        '.pdf': 'application/pdf',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.txt': 'text/plain',
        '.zip': 'application/zip'
      };

      const ext = path.extname(filename).toLowerCase();
      const mimeType = mimeTypes[ext] || 'application/octet-stream';

      // Configurer les headers
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Length', stat.size);
      res.setHeader('Content-Disposition', `${disposition}; filename="${encodeURIComponent(filename)}"`);
      
      // Stream le fichier
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);

      fileStream.on('error', (error) => {
        console.error('❌ Erreur streaming fichier:', error);
        if (!res.headersSent) {
          res.status(500).json({ 
            success: false, 
            error: 'Erreur lors de la lecture du fichier' 
          });
        }
      });

      return new Promise((resolve, reject) => {
        fileStream.on('end', resolve);
        fileStream.on('error', reject);
      });

    } catch (error) {
      console.error('❌ Erreur service fichier:', error);
      throw error;
    }
  }
}

// ✅ CONTRÔLEUR POUR TÉLÉCHARGEMENT FIABLE
const downloadFile = async (req, res) => {
  try {
    const { id, fileIndex } = req.params;
    
    // Gérer le paramètre fileIndex optionnel
    const index = fileIndex !== undefined ? parseInt(fileIndex) : 0;

    console.log('📥 TÉLÉCHARGEMENT - Document:', id, 'Fichier:', index);

    // Trouver le document
    const library = await Library.findById(id);
    if (!library) {
      return res.status(404).json({ 
        success: false, 
        error: 'Document non trouvé' 
      });
    }

    // Vérifier les permissions
    const currentUserId = req.user.id.toString();
    const isAdminUser = req.user.role === 'admin';
    
    const canAccess = isAdminUser ||
      library.visibility === 'عام' ||
      library.user._id.toString() === currentUserId ||
      (library.identified_users && library.identified_users.some(identifiedUser => 
        identifiedUser.user && identifiedUser.user.toString() === currentUserId
      ));

    if (!canAccess) {
      return res.status(403).json({ 
        success: false, 
        error: 'Accès non autorisé à ce document' 
      });
    }

    // Vérifier les fichiers
    if (!library.uploads || library.uploads.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Aucun fichier disponible pour ce document' 
      });
    }

    if (index < 0 || index >= library.uploads.length) {
      return res.status(404).json({ 
        success: false, 
        error: `Index de fichier invalide. Disponible: 0-${library.uploads.length - 1}` 
      });
    }

    const file = library.uploads[index];
    if (!file) {
      return res.status(404).json({ 
        success: false, 
        error: 'Fichier non trouvé' 
      });
    }

    // ✅ CORRECTION : Obtenir le nom stocké du fichier
    const filename = file.filename; // Le nom original
    let storedFilename;
    
    // Gérer différents formats de file_url
    if (file.file_url) {
      storedFilename = file.file_url.split('/').pop();
    } else if (file.filename) {
      // Si file_url n'existe pas, utiliser le filename
      storedFilename = file.filename;
    } else {
      throw new Error('Informations de fichier manquantes');
    }
    
    console.log('📁 Fichier demandé:', {
      original: filename,
      stored: storedFilename,
      file_url: file.file_url,
      index: index
    });

    // Chemin physique du fichier
    const filePath = FileAccessService.getFilePath(storedFilename);
    
    console.log('🔍 Recherche fichier à:', filePath);

    // Vérifier l'existence physique
    if (!fs.existsSync(filePath)) {
      console.error('❌ Fichier non trouvé physiquement:', filePath);
      
      // Lister les fichiers disponibles pour debug
      const uploadDir = path.join(__dirname, '..', 'uploads', 'libraryImg');
      let files = [];
      try {
        if (fs.existsSync(uploadDir)) {
          files = fs.readdirSync(uploadDir);
        }
      } catch (dirError) {
        console.error('❌ Erreur lecture répertoire:', dirError);
      }
      
      return res.status(404).json({ 
        success: false, 
        error: 'Fichier non disponible sur le serveur',
        debug: {
          searchedPath: filePath,
          uploadDir: uploadDir,
          availableFiles: files.slice(0, 10),
          totalFiles: files.length
        }
      });
    }

    // Incrémenter le compteur de téléchargements
    if (library.engagement_metrics) {
      library.engagement_metrics.downloads_count = (library.engagement_metrics.downloads_count || 0) + 1;
    } else {
      library.engagement_metrics = { downloads_count: 1 };
    }
    
    await library.save();

    console.log('✅ Servir fichier pour téléchargement:', filename);
    
    // Servir le fichier pour téléchargement (attachment)
    await FileAccessService.serveFile(res, filePath, filename, 'attachment');
    
    console.log('✅ Téléchargement réussi:', filename);

  } catch (error) {
    console.error('❌ Erreur téléchargement:', error);
    
    // Vérifier si les headers ont déjà été envoyés
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Erreur lors du téléchargement: ' + error.message 
      });
    }
  }
};

// ✅ CONTRÔLEUR POUR VISUALISATION DANS LE NAVIGATEUR
const viewFile = async (req, res) => {
  try {
    const { id, fileIndex } = req.params;
    
    // Gérer le paramètre fileIndex optionnel
    const index = fileIndex !== undefined ? parseInt(fileIndex) : 0;

    console.log('👁️ VISUALISATION - Document:', id, 'Fichier:', index);

    const library = await Library.findById(id);
    if (!library) {
      return res.status(404).json({ 
        success: false, 
        error: 'Document non trouvé' 
      });
    }

    // Vérifier les permissions
    const currentUserId = req.user.id.toString();
    const isAdminUser = req.user.role === 'admin';
    
    const canAccess = isAdminUser ||
      library.visibility === 'عام' ||
      library.user._id.toString() === currentUserId ||
      (library.identified_users && library.identified_users.some(identifiedUser => 
        identifiedUser.user && identifiedUser.user.toString() === currentUserId
      ));

    if (!canAccess) {
      return res.status(403).json({ 
        success: false, 
        error: 'Accès non autorisé à ce document' 
      });
    }

    if (!library.uploads || library.uploads.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Aucun fichier disponible' 
      });
    }

    if (index < 0 || index >= library.uploads.length) {
      return res.status(404).json({ 
        success: false, 
        error: `Index de fichier invalide. Disponible: 0-${library.uploads.length - 1}` 
      });
    }

    const file = library.uploads[index];
    if (!file) {
      return res.status(404).json({ 
        success: false, 
        error: 'Fichier non trouvé' 
      });
    }

    const filename = file.filename;
    let storedFilename;
    
    // Gérer différents formats de file_url
    if (file.file_url) {
      storedFilename = file.file_url.split('/').pop();
    } else if (file.filename) {
      storedFilename = file.filename;
    } else {
      throw new Error('Informations de fichier manquantes');
    }
    
    const filePath = FileAccessService.getFilePath(storedFilename);

    console.log('🔍 Visualisation fichier:', filePath);

    if (!fs.existsSync(filePath)) {
      console.error('❌ Fichier non trouvé pour visualisation:', filePath);
      return res.status(404).json({ 
        success: false, 
        error: 'Fichier non disponible pour visualisation' 
      });
    }

    // Incrémenter les vues
    if (library.engagement_metrics) {
      library.engagement_metrics.views_count = (library.engagement_metrics.views_count || 0) + 1;
    } else {
      library.engagement_metrics = { views_count: 1 };
    }
    
    await library.save();

    console.log('✅ Servir fichier pour visualisation:', filename);
    
    // Servir pour visualisation inline
    await FileAccessService.serveFile(res, filePath, filename, 'inline');
    
    console.log('✅ Visualisation réussie:', filename);

  } catch (error) {
    console.error('❌ Erreur visualisation:', error);
    
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Erreur lors de la visualisation: ' + error.message 
      });
    }
  }
};

// ✅ ROUTE DE TEST POUR VÉRIFIER L'ACCÈS AUX FICHIERS
const testFileAccess = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🔍 TEST ACCÈS FICHIERS - Document:', id);

    const library = await Library.findById(id);
    if (!library) {
      return res.status(404).json({ 
        success: false, 
        error: 'Document non trouvé' 
      });
    }

    const uploadDir = path.join(__dirname, '..', 'uploads', 'libraryImg');
    const uploadDirExists = fs.existsSync(uploadDir);
    
    let allFiles = [];
    if (uploadDirExists) {
      try {
        allFiles = fs.readdirSync(uploadDir);
      } catch (dirError) {
        console.error('❌ Erreur lecture répertoire uploads:', dirError);
      }
    }

    const fileAccessReport = await Promise.all(
      library.uploads.map(async (file, index) => {
        let storedFilename = '';
        
        if (file.file_url) {
          storedFilename = file.file_url.split('/').pop();
        } else if (file.filename) {
          storedFilename = file.filename;
        }
        
        const filePath = FileAccessService.getFilePath(storedFilename);
        const exists = fs.existsSync(filePath);
        let size = 0;
        let error = null;
        
        if (exists) {
          try {
            const stats = fs.statSync(filePath);
            size = stats.size;
          } catch (statError) {
            error = statError.message;
          }
        }
        
        return {
          index,
          originalName: file.filename,
          storedName: storedFilename,
          file_url: file.file_url,
          filePath: filePath,
          exists: exists,
          size: size,
          error: error
        };
      })
    );

    const existingFiles = fileAccessReport.filter(file => file.exists);
    const missingFiles = fileAccessReport.filter(file => !file.exists);

    res.json({
      success: true,
      libraryId: id,
      documentTitle: library.document_title,
      fileCount: library.uploads.length,
      existingFiles: existingFiles.length,
      missingFiles: missingFiles.length,
      fileAccess: fileAccessReport,
      uploadDirectory: {
        path: uploadDir,
        exists: uploadDirExists,
        totalFiles: allFiles.length,
        files: allFiles.slice(0, 20) // Premier 20 fichiers
      },
      summary: {
        total: library.uploads.length,
        accessible: existingFiles.length,
        missing: missingFiles.length,
        accessibilityRate: Math.round((existingFiles.length / library.uploads.length) * 100)
      }
    });

  } catch (error) {
    console.error('❌ Erreur test accès fichiers:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// ✅ FONCTION UTILITAIRE : Vérifier l'état du système de fichiers
const checkFileSystem = async (req, res) => {
  try {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'libraryImg');
    const uploadDirExists = fs.existsSync(uploadDir);
    
    let files = [];
    let totalSize = 0;
    
    if (uploadDirExists) {
      try {
        files = fs.readdirSync(uploadDir);
        
        // Calculer la taille totale
        files.forEach(file => {
          try {
            const filePath = path.join(uploadDir, file);
            const stats = fs.statSync(filePath);
            totalSize += stats.size;
          } catch (error) {
            console.error(`❌ Erreur stats fichier ${file}:`, error);
          }
        });
      } catch (dirError) {
        console.error('❌ Erreur lecture répertoire:', dirError);
      }
    }

    res.json({
      success: true,
      fileSystem: {
        uploadDirectory: uploadDir,
        exists: uploadDirExists,
        totalFiles: files.length,
        totalSize: totalSize,
        totalSizeMB: Math.round(totalSize / (1024 * 1024) * 100) / 100,
        files: files.slice(0, 50) // Premier 50 fichiers
      },
      server: {
        nodeVersion: process.version,
        platform: process.platform,
        memory: process.memoryUsage()
      }
    });

  } catch (error) {
    console.error('❌ Erreur vérification système fichiers:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

module.exports = {
  downloadFile,
  viewFile,
  testFileAccess,
  checkFileSystem,
  FileAccessService
};*/