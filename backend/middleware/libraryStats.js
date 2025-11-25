
// middleware/libraryStats.js - VERSION AMÉLIORÉE AVEC GESTION DE SESSION
/*
const LibraryStats = require("../models/LibraryStats");
const Library = require("../models/Library");

// ✅ STOCKAGE TEMPORAIRE POUR ÉVITER LES DOUBLES INCRÉMENTATIONS
const recentIncrements = new Map();
const INCREMENT_TIMEOUT = 5000; // 5 secondes

// ✅ FONCTION POUR VÉRIFIER SI UNE INCRÉMENTATION EST RÉCENTE
const isRecentIncrement = (type, identifier) => {
  const key = `${type}_${identifier}`;
  const lastIncrement = recentIncrements.get(key);
  
  if (lastIncrement && (Date.now() - lastIncrement) < INCREMENT_TIMEOUT) {
    console.log(`⏰ Incrementation récente détectée pour ${type}, ignorée`);
    return true;
  }
  
  recentIncrements.set(key, Date.now());
  return false;
};

// ✅ NETTOYAGE PERIODIQUE DU CACHE
setInterval(() => {
  const now = Date.now();
  let cleanedCount = 0;
  
  for (const [key, timestamp] of recentIncrements.entries()) {
    if (now - timestamp > INCREMENT_TIMEOUT) {
      recentIncrements.delete(key);
      cleanedCount++;
    }
  }
  
  if (cleanedCount > 0) {
    console.log(`🧹 Nettoyage cache: ${cleanedCount} entrées supprimées`);
  }
}, INCREMENT_TIMEOUT);

// ✅ MIDDLEWARE POUR LES VUES DE BIBLIOTHÈQUE - CORRIGÉ
exports.incrementLibraryViews = async (req, res, next) => {
  try {
    const sessionId = req.sessionID || req.ip || 'unknown';
    const libraryId = req.params.id || 'global';
    const identifier = `${libraryId}_${sessionId}`;
    
    if (isRecentIncrement('library_views', identifier)) {
      return next();
    }
    
    console.log('👥 Middleware: Incrémentation vue bibliothèque');
    await LibraryStats.incrementLibraryViews();
    console.log('✅ Vue bibliothèque incrémentée avec succès');
  } catch (error) {
    console.error('❌ Erreur middleware vues bibliothèque:', error);
  } finally {
    next();
  }
};

// ✅ MIDDLEWARE POUR LES VUES DE FICHIERS - CORRIGÉ
exports.incrementFileViews = async (req, res, next) => {
  try {
    const { id, fileId } = req.params;
    const sessionId = req.sessionID || req.ip || 'unknown';
    const identifier = `${id}_${fileId}_${sessionId}`;
    
    if (isRecentIncrement('file_views', identifier)) {
      return next();
    }
    
    console.log('👁️ Middleware: Incrémentation vue fichier');
    const result = await LibraryStats.incrementFileViews();
    console.log('✅ Vue fichier incrémentée avec succès:', result.totalFileViews);
  } catch (error) {
    console.error('❌ Erreur middleware vues fichiers:', error);
  } finally {
    next();
  }
};

// ✅ MIDDLEWARE POUR LES UPLOADS (TÉLÉCHARGEMENTS) - CORRIGÉ
exports.incrementUploadsMiddleware = async (req, res, next) => {
  try {
    const { id, fileId } = req.params;
    const sessionId = req.sessionID || req.ip || 'unknown';
    const identifier = `${id}_${fileId}_${sessionId}`;
    
    if (isRecentIncrement('uploads', identifier)) {
      return next();
    }
    
    console.log('⬇️ Middleware: Incrémentation téléchargements');
    const result = await LibraryStats.incrementUploads(1);
    console.log('✅ Téléchargements incrémentés:', result.totalUploads);
  } catch (error) {
    console.error('❌ Erreur middleware téléchargements:', error);
  } finally {
    next();
  }
};

// ✅ FONCTIONS UTILITAIRES POUR LES UPLOADS
exports.incrementUploads = async (count = 1) => {
  try {
    console.log(`⬇️ Utilitaire: Incrémentation de ${count} téléchargement(s)`);
    const result = await LibraryStats.incrementUploads(count);
    console.log('✅ Téléchargements incrémentés avec succès:', result.totalUploads);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation téléchargements:', error);
    throw error;
  }
};

// ✅ FONCTION UTILITAIRE POUR METTRE À JOUR LE TOTAL DES DOCUMENTS
exports.updateTotalDocuments = async () => {
  try {
    console.log('📚 Utilitaire: Mise à jour total documents');
    const result = await LibraryStats.updateTotalDocuments();
    console.log('✅ Total documents mis à jour:', result.totalDocuments);
    return result;
  } catch (error) {
    console.error('❌ Erreur mise à jour total documents:', error);
    throw error;
  }
};

// ✅ FONCTION UTILITAIRE POUR RÉCUPÉRER LES STATISTIQUES
exports.getStats = async () => {
  try {
    console.log('📊 Utilitaire: Récupération statistiques');
    const stats = await LibraryStats.getStats();
    console.log('✅ Statistiques récupérées avec succès');
    return stats;
  } catch (error) {
    console.error('❌ Erreur récupération statistiques:', error);
    throw error;
  }
};

// ✅ FONCTION POUR INCRÉMENTER LES UPLOADS MANUELLEMENT
exports.incrementUploadsManual = async (count = 1) => {
  try {
    console.log(`⬇️ Utilitaire manuel: Incrémentation de ${count} téléchargement(s)`);
    const result = await LibraryStats.incrementUploads(count);
    console.log('✅ Téléchargements manuels incrémentés:', result.totalUploads);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation téléchargements manuels:', error);
    throw error;
  }
};

// ✅ FONCTION POUR INCRÉMENTER LES VUES DE FICHIERS MANUELLEMENT
exports.incrementFileViewsManual = async () => {
  try {
    console.log('👁️ Utilitaire manuel: Incrémentation vue fichier');
    const result = await LibraryStats.incrementFileViews();
    console.log('✅ Vues fichiers manuelles incrémentées:', result.totalFileViews);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation vues fichiers manuels:', error);
    throw error;
  }
};

// ✅ FONCTION POUR RÉINITIALISER LES STATISTIQUES (ADMIN)
exports.resetStats = async () => {
  try {
    console.log('🔄 Utilitaire: Réinitialisation statistiques');
    
    let stats = await LibraryStats.findOne({});
    if (stats) {
      stats.totalDocuments = 0;
      stats.totalLibraryViews = 0;
      stats.totalFileViews = 0;
      stats.totalUploads = 0;
      stats.lastUpdated = new Date();
      await stats.save();
    } else {
      stats = new LibraryStats({
        totalDocuments: 0,
        totalLibraryViews: 0,
        totalFileViews: 0,
        totalUploads: 0,
        lastUpdated: new Date()
      });
      await stats.save();
    }
    
    await this.updateTotalDocuments();
    
    console.log('✅ Statistiques réinitialisées avec succès');
    return stats;
  } catch (error) {
    console.error('❌ Erreur réinitialisation statistiques:', error);
    throw error;
  }
};

// ✅ FONCTION POUR SYNCHRONISER LES STATISTIQUES
exports.syncStats = async () => {
  try {
    console.log('🔄 Utilitaire: Synchronisation statistiques');
    
    const totalDocs = await Library.countDocuments();
    
    const filesStats = await Library.aggregate([
      {
        $group: {
          _id: null,
          totalFiles: { $sum: { $size: "$files" } }
        }
      }
    ]);
    
    const totalFiles = filesStats[0]?.totalFiles || 0;

    let stats = await LibraryStats.findOne({});
    if (!stats) {
      stats = new LibraryStats();
    }

    stats.totalDocuments = totalDocs;
    stats.lastUpdated = new Date();
    
    await stats.save();

    console.log('✅ Synchronisation terminée:', {
      documents: totalDocs,
      fichiers: totalFiles,
      téléchargements: stats.totalUploads,
      vuesLibrary: stats.totalLibraryViews,
      vuesFichiers: stats.totalFileViews
    });

    return {
      stats: stats,
      calculatedFiles: totalFiles
    };

  } catch (error) {
    console.error('❌ Erreur synchronisation statistiques:', error);
    throw error;
  }
};

// ✅ MIDDLEWARE DE DIAGNOSTIC POUR LE DÉBOGAGE
exports.statsDiagnostic = async (req, res, next) => {
  try {
    console.log('🔍 Middleware diagnostic: Vérification statistiques');
    const stats = await LibraryStats.getStats();
    
    console.log('📊 État actuel des statistiques:');
    console.log('   📚 Documents:', stats.totalDocuments);
    console.log('   👥 Vues bibliothèque:', stats.totalLibraryViews);
    console.log('   👁️ Vues fichiers:', stats.totalFileViews);
    console.log('   ⬇️ Téléchargements:', stats.totalUploads);
    console.log('   📅 Dernière mise à jour:', stats.lastUpdated);
    
    // Ajouter les stats à la requête pour usage ultérieur
    req.libraryStats = stats;
    
  } catch (error) {
    console.error('❌ Erreur diagnostic statistiques:', error);
  } finally {
    next();
  }
};

// ✅ FONCTION POUR METTRE À JOUR LES STATS APRÈS CRÉATION/SUPPRESSION
exports.updateStatsAfterChange = async () => {
  try {
    console.log('🔄 Utilitaire: Mise à jour stats après changement');
    
    const result = await this.updateTotalDocuments();
    
    console.log('✅ Stats mises à jour après changement:', {
      documents: result.totalDocuments
    });
    
    return result;
  } catch (error) {
    console.error('❌ Erreur mise à jour stats après changement:', error);
    throw error;
  }
};

// ✅ FONCTION POUR OBTENIR LES STATISTIQUES DU CACHE
exports.getCacheStats = () => {
  return {
    size: recentIncrements.size,
    entries: Array.from(recentIncrements.entries()).map(([key, timestamp]) => ({
      key,
      timestamp: new Date(timestamp).toISOString(),
      age: Date.now() - timestamp
    }))
  };
};

// ✅ FONCTION POUR VIDER MANUELLEMENT LE CACHE (UTILE POUR LES TESTS)
exports.clearIncrementCache = () => {
  const previousSize = recentIncrements.size;
  recentIncrements.clear();
  console.log(`🧹 Cache vidé: ${previousSize} entrées supprimées`);
  return { clearedEntries: previousSize };
};

module.exports = exports; */



/*********************************************** */

// middleware/libraryStats.js - VERSION AMÉLIORÉE AVEC GESTION DE SESSION

const LibraryStats = require("../models/LibraryStats");
const Library = require("../models/Library");

// ✅ STOCKAGE TEMPORAIRE POUR ÉVITER LES DOUBLES INCRÉMENTATIONS
const recentIncrements = new Map();
const INCREMENT_TIMEOUT = 5000; // 5 secondes

// ✅ FONCTION POUR VÉRIFIER SI UNE INCRÉMENTATION EST RÉCENTE
const isRecentIncrement = (type, identifier) => {
  const key = `${type}_${identifier}`;
  const lastIncrement = recentIncrements.get(key);
  
  if (lastIncrement && (Date.now() - lastIncrement) < INCREMENT_TIMEOUT) {
    console.log(`⏰ Incrementation récente détectée pour ${type}, ignorée`);
    return true;
  }
  
  recentIncrements.set(key, Date.now());
  return false;
};

// ✅ NETTOYAGE PERIODIQUE DU CACHE
setInterval(() => {
  const now = Date.now();
  let cleanedCount = 0;
  
  for (const [key, timestamp] of recentIncrements.entries()) {
    if (now - timestamp > INCREMENT_TIMEOUT) {
      recentIncrements.delete(key);
      cleanedCount++;
    }
  }
  
  if (cleanedCount > 0) {
    console.log(`🧹 Nettoyage cache: ${cleanedCount} entrées supprimées`);
  }
}, INCREMENT_TIMEOUT);


// ✅ CORRECTION CRITIQUE - incrementLibraryViews
exports.incrementLibraryViews = async (req, res, next) => {
    try {
      // ✅ VÉRIFICATION ANTICIPÉE
      if (res.headersSent) {
        console.log('⏩ Headers déjà envoyés, skip middleware stats');
        return next();
      }
      
      const sessionId = req.sessionID || req.ip || 'unknown';
      const libraryId = req.params.id || 'global';
      const identifier = `${libraryId}_${sessionId}`;
      
      if (!isRecentIncrement('library_views', identifier)) {
        console.log('👥 Middleware: Incrémentation vue bibliothèque');
        await LibraryStats.incrementLibraryViews();
        console.log('✅ Vue bibliothèque incrémentée avec succès');
      }
    } catch (error) {
      console.error('❌ Erreur middleware vues bibliothèque (non bloquant):', error);
      // NE RIEN ENVOYER, juste logger
    }
    
    // ✅ TOUJOURS appeler next() même en cas d'erreur
    next();
  };

// ✅ MIDDLEWARE POUR LES VUES DE FICHIERS - CORRIGÉ
exports.incrementFileViews = async (req, res, next) => {
  try {
    const { id, fileId } = req.params;
    const sessionId = req.sessionID || req.ip || 'unknown';
    const identifier = `${id}_${fileId}_${sessionId}`;
    
    if (isRecentIncrement('file_views', identifier)) {
      return next();
    }
    
    console.log('👁️ Middleware: Incrémentation vue fichier');
    const result = await LibraryStats.incrementFileViews();
    console.log('✅ Vue fichier incrémentée avec succès:', result.totalFileViews);
  } catch (error) {
    console.error('❌ Erreur middleware vues fichiers:', error);
  } finally {
    next();
  }
};

// ✅ MIDDLEWARE POUR LES UPLOADS (TÉLÉCHARGEMENTS) - CORRIGÉ
exports.incrementUploadsMiddleware = async (req, res, next) => {
  try {
    const { id, fileId } = req.params;
    const sessionId = req.sessionID || req.ip || 'unknown';
    const identifier = `${id}_${fileId}_${sessionId}`;
    
    if (isRecentIncrement('uploads', identifier)) {
      return next();
    }
    
    console.log('⬇️ Middleware: Incrémentation téléchargements');
    const result = await LibraryStats.incrementUploads(1);
    console.log('✅ Téléchargements incrémentés:', result.totalUploads);
  } catch (error) {
    console.error('❌ Erreur middleware téléchargements:', error);
  } finally {
    next();
  }
};

// ✅ FONCTIONS UTILITAIRES POUR LES UPLOADS
exports.incrementUploads = async (count = 1) => {
  try {
    console.log(`⬇️ Utilitaire: Incrémentation de ${count} téléchargement(s)`);
    const result = await LibraryStats.incrementUploads(count);
    console.log('✅ Téléchargements incrémentés avec succès:', result.totalUploads);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation téléchargements:', error);
    throw error;
  }
};

// ✅ FONCTION UTILITAIRE POUR METTRE À JOUR LE TOTAL DES DOCUMENTS
exports.updateTotalDocuments = async () => {
  try {
    console.log('📚 Utilitaire: Mise à jour total documents');
    const result = await LibraryStats.updateTotalDocuments();
    console.log('✅ Total documents mis à jour:', result.totalDocuments);
    return result;
  } catch (error) {
    console.error('❌ Erreur mise à jour total documents:', error);
    throw error;
  }
};

// ✅ FONCTION UTILITAIRE POUR RÉCUPÉRER LES STATISTIQUES
exports.getStats = async () => {
  try {
    console.log('📊 Utilitaire: Récupération statistiques');
    const stats = await LibraryStats.getStats();
    console.log('✅ Statistiques récupérées avec succès');
    return stats;
  } catch (error) {
    console.error('❌ Erreur récupération statistiques:', error);
    throw error;
  }
};

// ✅ FONCTION POUR INCRÉMENTER LES UPLOADS MANUELLEMENT
exports.incrementUploadsManual = async (count = 1) => {
  try {
    console.log(`⬇️ Utilitaire manuel: Incrémentation de ${count} téléchargement(s)`);
    const result = await LibraryStats.incrementUploads(count);
    console.log('✅ Téléchargements manuels incrémentés:', result.totalUploads);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation téléchargements manuels:', error);
    throw error;
  }
};

// ✅ FONCTION POUR INCRÉMENTER LES VUES DE FICHIERS MANUELLEMENT
exports.incrementFileViewsManual = async () => {
  try {
    console.log('👁️ Utilitaire manuel: Incrémentation vue fichier');
    const result = await LibraryStats.incrementFileViews();
    console.log('✅ Vues fichiers manuelles incrémentées:', result.totalFileViews);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation vues fichiers manuels:', error);
    throw error;
  }
};

// ✅ FONCTION POUR RÉINITIALISER LES STATISTIQUES (ADMIN)
exports.resetStats = async () => {
  try {
    console.log('🔄 Utilitaire: Réinitialisation statistiques');
    
    let stats = await LibraryStats.findOne({});
    if (stats) {
      stats.totalDocuments = 0;
      stats.totalLibraryViews = 0;
      stats.totalFileViews = 0;
      stats.totalUploads = 0;
      stats.lastUpdated = new Date();
      await stats.save();
    } else {
      stats = new LibraryStats({
        totalDocuments: 0,
        totalLibraryViews: 0,
        totalFileViews: 0,
        totalUploads: 0,
        lastUpdated: new Date()
      });
      await stats.save();
    }
    
    await this.updateTotalDocuments();
    
    console.log('✅ Statistiques réinitialisées avec succès');
    return stats;
  } catch (error) {
    console.error('❌ Erreur réinitialisation statistiques:', error);
    throw error;
  }
};

// ✅ FONCTION POUR SYNCHRONISER LES STATISTIQUES
exports.syncStats = async () => {
  try {
    console.log('🔄 Utilitaire: Synchronisation statistiques');
    
    const totalDocs = await Library.countDocuments();
    
    const filesStats = await Library.aggregate([
      {
        $group: {
          _id: null,
          totalFiles: { $sum: { $size: "$files" } }
        }
      }
    ]);
    
    const totalFiles = filesStats[0]?.totalFiles || 0;

    let stats = await LibraryStats.findOne({});
    if (!stats) {
      stats = new LibraryStats();
    }

    stats.totalDocuments = totalDocs;
    stats.lastUpdated = new Date();
    
    await stats.save();

    console.log('✅ Synchronisation terminée:', {
      documents: totalDocs,
      fichiers: totalFiles,
      téléchargements: stats.totalUploads,
      vuesLibrary: stats.totalLibraryViews,
      vuesFichiers: stats.totalFileViews
    });

    return {
      stats: stats,
      calculatedFiles: totalFiles
    };

  } catch (error) {
    console.error('❌ Erreur synchronisation statistiques:', error);
    throw error;
  }
};

// ✅ MIDDLEWARE DE DIAGNOSTIC POUR LE DÉBOGAGE
exports.statsDiagnostic = async (req, res, next) => {
  try {
    console.log('🔍 Middleware diagnostic: Vérification statistiques');
    const stats = await LibraryStats.getStats();
    
    console.log('📊 État actuel des statistiques:');
    console.log('   📚 Documents:', stats.totalDocuments);
    console.log('   👥 Vues bibliothèque:', stats.totalLibraryViews);
    console.log('   👁️ Vues fichiers:', stats.totalFileViews);
    console.log('   ⬇️ Téléchargements:', stats.totalUploads);
    console.log('   📅 Dernière mise à jour:', stats.lastUpdated);
    
    // Ajouter les stats à la requête pour usage ultérieur
    req.libraryStats = stats;
    
  } catch (error) {
    console.error('❌ Erreur diagnostic statistiques:', error);
  } finally {
    next();
  }
};

// ✅ FONCTION POUR METTRE À JOUR LES STATS APRÈS CRÉATION/SUPPRESSION
exports.updateStatsAfterChange = async () => {
  try {
    console.log('🔄 Utilitaire: Mise à jour stats après changement');
    
    const result = await this.updateTotalDocuments();
    
    console.log('✅ Stats mises à jour après changement:', {
      documents: result.totalDocuments
    });
    
    return result;
  } catch (error) {
    console.error('❌ Erreur mise à jour stats après changement:', error);
    throw error;
  }
};

// ✅ FONCTION POUR OBTENIR LES STATISTIQUES DU CACHE
exports.getCacheStats = () => {
  return {
    size: recentIncrements.size,
    entries: Array.from(recentIncrements.entries()).map(([key, timestamp]) => ({
      key,
      timestamp: new Date(timestamp).toISOString(),
      age: Date.now() - timestamp
    }))
  };
};

// ✅ FONCTION POUR VIDER MANUELLEMENT LE CACHE (UTILE POUR LES TESTS)
exports.clearIncrementCache = () => {
  const previousSize = recentIncrements.size;
  recentIncrements.clear();
  console.log(`🧹 Cache vidé: ${previousSize} entrées supprimées`);
  return { clearedEntries: previousSize };
};

module.exports = exports; 


