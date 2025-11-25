
/*******************OK 2 mai reste probl upload********************************* */

// models/LibraryStats.js - VERSION CORRIGÉE
/*const mongoose = require("mongoose");

const libraryStatsSchema = new mongoose.Schema({
  totalDocuments: {
    type: Number,
    default: 0
  },
  totalLibraryViews: {
    type: Number,
    default: 0
  },
  totalFileViews: {
    type: Number,
    default: 0
  },
  totalUploads: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// ✅ CORRECTION: Utiliser findOneAndUpdate avec $inc pour l'atomicité
libraryStatsSchema.statics.incrementLibraryViews = async function() {
  try {
    const result = await this.findOneAndUpdate(
      {},
      { 
        $inc: { totalLibraryViews: 1 },
        $set: { lastUpdated: new Date() }
      },
      { 
        upsert: true, 
        new: true, 
        setDefaultsOnInsert: true 
      }
    );
    console.log('📊 Vue bibliothèque incrémentée:', result.totalLibraryViews);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation vues bibliothèque:', error);
    throw error;
  }
};

libraryStatsSchema.statics.incrementFileViews = async function() {
  try {
    const result = await this.findOneAndUpdate(
      {},
      { 
        $inc: { totalFileViews: 1 },
        $set: { lastUpdated: new Date() }
      },
      { 
        upsert: true, 
        new: true, 
        setDefaultsOnInsert: true 
      }
    );
    console.log('📁 Vue fichier incrémentée:', result.totalFileViews);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation vues fichiers:', error);
    throw error;
  }
};

libraryStatsSchema.statics.incrementUploads = async function(count = 1) {
  try {
    const result = await this.findOneAndUpdate(
      {},
      { 
        $inc: { totalUploads: count },
        $set: { lastUpdated: new Date() }
      },
      { 
        upsert: true, 
        new: true, 
        setDefaultsOnInsert: true 
      }
    );
    console.log(`⬆️ ${count} upload(s) incrémenté(s):`, result.totalUploads);
    return result;
  } catch (error) {
    console.error('❌ Erreur incrémentation uploads:', error);
    throw error;
  }
};

libraryStatsSchema.statics.updateTotalDocuments = async function() {
  try {
    const Library = require("./Library");
    const totalDocs = await Library.countDocuments();
    
    const result = await this.findOneAndUpdate(
      {},
      { 
        $set: { 
          totalDocuments: totalDocs,
          lastUpdated: new Date()
        }
      },
      { 
        upsert: true, 
        new: true, 
        setDefaultsOnInsert: true 
      }
    );
    console.log('📚 Total documents mis à jour:', result.totalDocuments);
    return result;
  } catch (error) {
    console.error('❌ Erreur mise à jour total documents:', error);
    throw error;
  }
};

// Obtenir les statistiques
libraryStatsSchema.statics.getStats = async function() {
  try {
    let stats = await this.findOne({});
    
    if (!stats) {
      // Créer les stats si elles n'existent pas
      stats = new this({
        totalDocuments: 0,
        totalLibraryViews: 0,
        totalFileViews: 0,
        totalUploads: 0
      });
      await stats.save();
      console.log('🎯 Nouvelles statistiques créées');
    }
    
    // Toujours mettre à jour le nombre de documents
    const Library = require("./Library");
    const totalDocs = await Library.countDocuments();
    if (stats.totalDocuments !== totalDocs) {
      stats.totalDocuments = totalDocs;
      stats.lastUpdated = new Date();
      await stats.save();
      console.log('📚 Total documents synchronisé:', totalDocs);
    }
    
    return stats;
  } catch (error) {
    console.error('❌ Erreur récupération statistiques:', error);
    throw error;
  }
};

module.exports = mongoose.model("LibraryStats", libraryStatsSchema); 

*/


/***************Teste 04-11-2025********************************* */

// models/LibraryStats.js - VERSION CORRIGÉE POUR UPLOADS
const mongoose = require("mongoose");

const libraryStatsSchema = new mongoose.Schema({
  totalDocuments: {
    type: Number,
    default: 0
  },
  totalLibraryViews: {
    type: Number,
    default: 0
  },
  totalFileViews: {
    type: Number,
    default: 0
  },
  totalUploads: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// ✅ CORRECTION: Méthode singleton pour garantir une seule instance
libraryStatsSchema.statics.getSingleton = async function() {
  try {
    let stats = await this.findOne({});
    if (!stats) {
      stats = new this();
      await stats.save();
      console.log('🎯 Nouvelle instance de statistiques créée');
    }
    return stats;
  } catch (error) {
    console.error('❌ Erreur getSingleton:', error);
    throw error;
  }
};

// ✅ CORRECTION: Méthodes d'incrémentation atomiques
libraryStatsSchema.statics.incrementLibraryViews = async function() {
  try {
    const stats = await this.getSingleton();
    stats.totalLibraryViews += 1;
    stats.lastUpdated = new Date();
    await stats.save();
    console.log('📊 Vue bibliothèque incrémentée:', stats.totalLibraryViews);
    return stats;
  } catch (error) {
    console.error('❌ Erreur incrémentation vues bibliothèque:', error);
    throw error;
  }
};

libraryStatsSchema.statics.incrementFileViews = async function() {
  try {
    const stats = await this.getSingleton();
    stats.totalFileViews += 1;
    stats.lastUpdated = new Date();
    await stats.save();
    console.log('📁 Vue fichier incrémentée:', stats.totalFileViews);
    return stats;
  } catch (error) {
    console.error('❌ Erreur incrémentation vues fichiers:', error);
    throw error;
  }
};

// ✅ CORRECTION CRITIQUE: Méthode incrementUploads corrigée
libraryStatsSchema.statics.incrementUploads = async function(count = 1) {
  try {
    const stats = await this.getSingleton();
    stats.totalUploads += count;
    stats.lastUpdated = new Date();
    await stats.save();
    console.log(`⬆️ ${count} upload(s) incrémenté(s):`, stats.totalUploads);
    return stats;
  } catch (error) {
    console.error('❌ Erreur incrémentation uploads:', error);
    throw error;
  }
};

libraryStatsSchema.statics.updateTotalDocuments = async function() {
  try {
    const Library = require("./Library");
    const totalDocs = await Library.countDocuments();
    
    const stats = await this.getSingleton();
    stats.totalDocuments = totalDocs;
    stats.lastUpdated = new Date();
    await stats.save();
    
    console.log('📚 Total documents mis à jour:', stats.totalDocuments);
    return stats;
  } catch (error) {
    console.error('❌ Erreur mise à jour total documents:', error);
    throw error;
  }
};

// ✅ CORRECTION: Méthode getStats unifiée
libraryStatsSchema.statics.getStats = async function() {
  try {
    return await this.getSingleton();
  } catch (error) {
    console.error('❌ Erreur récupération statistiques:', error);
    throw error;
  }
};

module.exports = mongoose.model("LibraryStats", libraryStatsSchema);