// routes/transfer.route.js - VERSION CORRIGÉE (utilise vos fonctions existantes)

//teste puis supprimer
/*const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Activity = require('../models/Activity');
const isAdmin = require('../middleware/isAdmin');
const isAuth = require('../middleware/isAuth');

const router = express.Router();

// ✅ TRANSFERT MANUEL PAR ADMIN - VERSION SIMPLIFIÉE
router.post('/admin/transfer', isAuth, isAdmin, async (req, res) => {
  try {
    console.log('🔄 Route admin/transfer appelée par:', req.user.id);
    const { userId, newJobCode } = req.body;

    // Validation des données
    if (!userId || !newJobCode) {
      return res.status(400).json({
        success: false,
        errors: [{ msg: "User ID et nouveau job code sont requis" }]
      });
    }

    // 1. Vérifications initiales
    const [user, newJob] = await Promise.all([
      User.findById(userId),
      Job.findOne({ job_code: newJobCode })
    ]);

    if (!user) {
      return res.status(404).json({
        success: false,
        errors: [{ msg: "Utilisateur non trouvé" }]
      });
    }

    if (!newJob) {
      return res.status(404).json({
        success: false,
        errors: [{ msg: "Nouveau job non trouvé" }]
      });
    }

    const oldJobCode = user.current_job_code;

    // 2. Mettre à jour l'utilisateur avec le NOUVEAU job
    user.current_job_code = newJobCode;
    user.current_career_plan = newJob.job_title;
    
    // Sauvegarder l'historique
    user.previous_job_codes.push({
      job_code: oldJobCode,
      changed_at: new Date()
    });

    if (!user.transfer_history) {
      user.transfer_history = [];
    }
    
    user.transfer_history.push({
      from_job_code: oldJobCode,
      to_job_code: newJobCode,
      activities_transferred: 0,
      transferred_by: req.user.id,
      transferred_at: new Date()
    });

    await user.save();

    console.log('✅ Transfert réussi:', {
      user: user.name,
      old_job: oldJobCode,
      new_job: newJobCode
    });

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          old_job: oldJobCode,
          new_job: newJobCode,
          new_job_title: newJob.job_title
        },
        message: 'Job transféré avec succès'
      }
    });

  } catch (error) {
    console.error('❌ Erreur transfert:', error);
    res.status(500).json({
      success: false,
      errors: [{ msg: error.message }]
    });
  }
});

// ✅ VÉRIFIER LES CONFLITS AVANT TRANSFERT - VERSION SIMPLIFIÉE
router.post('/admin/check-conflicts', isAuth, isAdmin, async (req, res) => {
  try {
    const { userId, newJobCode } = req.body;

    if (!userId || !newJobCode) {
      return res.status(400).json({
        success: false,
        errors: [{ msg: "User ID et nouveau job code sont requis" }]
      });
    }

    const [user, existingUserWithNewJob] = await Promise.all([
      User.findById(userId),
      User.findOne({ 
        current_job_code: newJobCode,
        _id: { $ne: userId }
      })
    ]);

    if (!user) {
      return res.status(404).json({
        success: false,
        errors: [{ msg: "Utilisateur non trouvé" }]
      });
    }

    const result = {
      canTransfer: !existingUserWithNewJob,
      conflicts: existingUserWithNewJob ? [{
        type: 'JOB_ALREADY_TAKEN',
        message: `Le job ${newJobCode} est déjà occupé par ${existingUserWithNewJob.name}`,
        user: {
          id: existingUserWithNewJob._id,
          name: existingUserWithNewJob.name,
          email: existingUserWithNewJob.email_address
        }
      }] : [],
      current_user: {
        id: user._id,
        name: user.name,
        current_job: user.current_job_code,
        current_job_title: user.current_career_plan
      },
      new_job_code: newJobCode
    };

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('❌ Erreur vérification conflits:', error);
    res.status(500).json({
      success: false,
      errors: [{ msg: error.message }]
    });
  }
});

// ✅ HISTORIQUE DES TRANSFERTS D'UN USER
router.get('/admin/transfer-history/:userId', isAuth, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('transfer_history.transferred_by', 'name email_address')
      .select('name transfer_history current_job_code current_career_plan');

    if (!user) {
      return res.status(404).json({
        success: false,
        errors: [{ msg: "Utilisateur non trouvé" }]
      });
    }

    res.status(200).json({
      success: true,
      data: user.transfer_history || []
    });

  } catch (error) {
    console.error('❌ Erreur historique transfert:', error);
    res.status(500).json({
      success: false,
      errors: [{ msg: error.message }]
    });
  }
});

// ✅ LISTE DES UTILISATEURS PAR JOB (pour le frontend)
router.get('/admin/job-users/:jobCode', isAuth, isAdmin, async (req, res) => {
  try {
    const users = await User.find({ 
      current_job_code: parseInt(req.params.jobCode) 
    }).select('name email_address current_job_code current_career_plan');

    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('❌ Erreur récupération users par job:', error);
    res.status(500).json({
      success: false,
      errors: [{ msg: error.message }]
    });
  }
});

// ✅ OBTENIR LES STATISTIQUES DE TRANSFERT
router.get('/admin/transfer-stats', isAuth, isAdmin, async (req, res) => {
  try {
    const totalTransfers = await User.aggregate([
      { $unwind: "$transfer_history" },
      { $count: "total" }
    ]);

    const recentTransfers = await User.aggregate([
      { $unwind: "$transfer_history" },
      { $sort: { "transfer_history.transferred_at": -1 } },
      { $limit: 10 },
      {
        $project: {
          user_name: "$name",
          from_job: "$transfer_history.from_job_code",
          to_job: "$transfer_history.to_job_code",
          transferred_at: "$transfer_history.transferred_at",
          activities_transferred: "$transfer_history.activities_transferred"
        }
      }
    ]);

    const stats = {
      total_transfers: totalTransfers[0]?.total || 0,
      recent_transfers: recentTransfers
    };
    
    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('❌ Erreur statistiques transfert:', error);
    res.status(500).json({
      success: false,
      errors: [{ msg: error.message }]
    });
  }
});

module.exports = router; */