/*****************Teste 1 Code transfert complet sans conservation copie************************* */
/*require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Activity = require('../models/Activity');

/**
 * TRANSFERT ACTIVITY - Rotation des fonctions avec transfert d'activités
 * 
 * User A ↔ User B : Échange fonctions + transfert activités
 * Nouveau titulaire récupère TOUTES les activités de la fonction
 * Ancien titulaire a un mur VIDE
 */
/*
async function transfertActivity() {
  try {
    console.log('🔄 DÉBUT TRANSFERT ACTIVITÉS');
    console.log('=============================');

    // 1. CONNEXION DB
    await mongoose.connect(process.env.DB_URI);
    console.log('✅ DB connectée');

    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    // ⚠️ MODIFIE ICI LES IDs ⚠️
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    
    const USER_ID_A = 140;  // ← User209
    const USER_ID_B = 150;  // ← User202
    
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧

    console.log(`🎯 Transfert entre User ${USER_ID_A} et ${USER_ID_B}`);

    // 2. TROUVER USERS
    const userA = await User.findOne({ id_number: USER_ID_A });
    const userB = await User.findOne({ id_number: USER_ID_B });

    if (!userA || !userB) {
      throw new Error('❌ Users non trouvés');
    }

    console.log('\n📊 AVANT:');
    console.log(`👤 User ${userA.id_number}: ${userA.current_career_plan}`);
    console.log(`👤 User ${userB.id_number}: ${userB.current_career_plan}`);

    // 3. SAUVEGARDER FONCTIONS
    const oldFunctionA = userA.current_career_plan;
    const oldFunctionB = userB.current_career_plan;
    const oldJobCodeA = userA.current_job_code;
    const oldJobCodeB = userB.current_job_code;

    // 4. ÉCHANGER FONCTIONS
    console.log('\n🔄 Échange fonctions...');
    
    userA.current_career_plan = oldFunctionB;
    userA.current_job_code = oldJobCodeB;
    
    userB.current_career_plan = oldFunctionA;
    userB.current_job_code = oldJobCodeA;
    
    await userA.save();
    await userB.save();
    
    console.log('✅ Fonctions échangées');

    // 5. TRANSFERT ACTIVITÉS
    console.log('\n🔄 Transfert activités...');

    // Compter avant
    const activitiesA = await Activity.find({ user: userA._id });
    const activitiesB = await Activity.find({ user: userB._id });

    console.log(`📊 Activités avant:`);
    console.log(`- UserA: ${activitiesA.length}`);
    console.log(`- UserB: ${activitiesB.length}`);

    // Supprimer anciennes activités
    console.log(`\n🗑️  Nettoyage...`);
    await Activity.deleteMany({ user: userA._id });
    await Activity.deleteMany({ user: userB._id });

    // Transfert A → B
    console.log(`\n📤 Transfert A → B...`);
    for (let oldAct of activitiesA) {
      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userA._id.toString()) {
            return {
              user: userB._id,
              name: userB.name,
              email: userB.email_address,
              current: userB.current_career_plan,
              profile_picture: userB.profile_picture,
              current_career_plan: userB.current_career_plan,
              grade: userB.grade
            };
          }
          return idUser;
        }),
        tags: [...oldAct.tags],
        status: oldAct.status
      });
      await newAct.save();
    }

    // Transfert B → A
    console.log(`📤 Transfert B → A...`);
    for (let oldAct of activitiesB) {
      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userB._id.toString()) {
            return {
              user: userA._id,
              name: userA.name,
              email: userA.email_address,
              current: userA.current_career_plan,
              profile_picture: userA.profile_picture,
              current_career_plan: userA.current_career_plan,
              grade: userA.grade
            };
          }
          return idUser;
        }),
        tags: [...oldAct.tags],
        status: oldAct.status
      });
      await newAct.save();
    }

    // 6. VÉRIFICATION
    console.log('\n✅ VÉRIFICATION:');
    
    const finalA = await Activity.find({ user: userA._id });
    const finalB = await Activity.find({ user: userB._id });
    
    console.log(`📊 Activités après:`);
    console.log(`- User ${userA.id_number}: ${finalA.length}`);
    console.log(`- User ${userB.id_number}: ${finalB.length}`);

    console.log('\n🎉 TRANSFERT RÉUSSI!');
    console.log('===================');

  } catch (error) {
    console.error('❌ ERREUR:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 DB déconnectée');
  }
}

// Lancer
transfertActivity(); */


/******************Teste Code transfert Jobe avec copie ses activité************************** */
/*
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Activity = require('../models/Activity');

/**
 * TRANSFERT ACTIVITY AVEC CONSERVATION HISTORIQUE
 * 
 * - Le poste conserve TOUTES les activités de son historique
 * - Chaque user conserve ses activités personnelles créées pendant son mandat
 * - Le nouveau titulaire récupère l'historique complet du poste + ses propres activités
 */
/*
async function transfertActivity() {
  try {
    console.log('🔄 DÉBUT TRANSFERT AVEC HISTORIQUE');
    console.log('===================================');

    // 1. CONNEXION DB
    await mongoose.connect(process.env.DB_URI);
    console.log('✅ DB connectée');

    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    // ⚠️ MODIFIE ICI LES IDs ⚠️
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    
    const USER_ID_A = 140;  // ← User209
    const USER_ID_B = 150;  // ← User202
    
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧

    console.log(`🎯 Transfert entre User ${USER_ID_A} et ${USER_ID_B}`);

    // 2. TROUVER USERS
    const userA = await User.findOne({ id_number: USER_ID_A });
    const userB = await User.findOne({ id_number: USER_ID_B });

    if (!userA || !userB) {
      throw new Error('❌ Users non trouvés');
    }

    console.log('\n📊 AVANT:');
    console.log(`👤 User ${userA.id_number}: ${userA.current_career_plan}`);
    console.log(`👤 User ${userB.id_number}: ${userB.current_career_plan}`);

    // 3. SAUVEGARDER FONCTIONS
    const oldFunctionA = userA.current_career_plan;
    const oldFunctionB = userB.current_career_plan;
    const oldJobCodeA = userA.current_job_code;
    const oldJobCodeB = userB.current_job_code;

    // 4. ÉCHANGER FONCTIONS
    console.log('\n🔄 Échange fonctions...');
    
    userA.current_career_plan = oldFunctionB;
    userA.current_job_code = oldJobCodeB;
    
    userB.current_career_plan = oldFunctionA;
    userB.current_job_code = oldJobCodeA;
    
    await userA.save();
    await userB.save();
    
    console.log('✅ Fonctions échangées');

    // 5. GESTION DES ACTIVITÉS AVEC HISTORIQUE
    console.log('\n🔄 Gestion des activités avec historique...');

    // Date actuelle pour marquer la fin du mandat
    const finMandat = new Date();

    // Récupérer toutes les activités actuelles
    const toutesActivitesA = await Activity.find({ user: userA._id });
    const toutesActivitesB = await Activity.find({ user: userB._id });

    console.log(`📊 Activités totales avant transfert:`);
    console.log(`- UserA: ${toutesActivitesA.length}`);
    console.log(`- UserB: ${toutesActivitesB.length}`);

    // 6. CRÉER DES COPIES POUR L'HISTORIQUE DES POSTES
    console.log('\n📚 Création archives historiques...');

    // Pour User A (qui quitte le poste B)
    const activitesUserASurPosteB = toutesActivitesA.filter(act => 
      act.created_at && act.created_at <= finMandat
    );

    // Pour User B (qui quitte le poste A)  
    const activitesUserBSurPosteA = toutesActivitesB.filter(act =>
      act.created_at && act.created_at <= finMandat
    );

    console.log(`📊 Activités créées pendant mandat:`);
    console.log(`- UserA sur poste ${oldFunctionB}: ${activitesUserASurPosteB.length}`);
    console.log(`- UserB sur poste ${oldFunctionA}: ${activitesUserBSurPosteA.length}`);

    // 7. TRANSFERT VERS NOUVEAUX TITULAIRES
    console.log('\n🔄 Transfert vers nouveaux titulaires...');

    // Supprimer les activités actuelles (on va les reconstruire)
    await Activity.deleteMany({ user: userA._id });
    await Activity.deleteMany({ user: userB._id });

    // User A reçoit: Historique complet du poste A + ses activités perso du poste B
    console.log(`\n📥 User A reçoit historique poste ${oldFunctionA}...`);
    
    // Récupérer l'historique du poste A (toutes les activités de userB sur ce poste)
    for (let oldAct of toutesActivitesB) {
      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userB._id.toString()) {
            return {
              user: userA._id,
              name: userA.name,
              email: userA.email_address,
              current: userA.current_career_plan,
              profile_picture: userA.profile_picture,
              current_career_plan: userA.current_career_plan,
              grade: userA.grade
            };
          }
          return idUser;
        }),
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: true, // Marquer comme historique
        poste_origine: oldFunctionA
      });
      await newAct.save();
    }

    // User A garde ses activités personnelles du poste B
    console.log(`📥 User A garde ses activités perso de ${oldFunctionB}...`);
    for (let oldAct of activitesUserASurPosteB) {
      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false, // C'est son activité personnelle
        poste_origine: oldFunctionB
      });
      await newAct.save();
    }

    // User B reçoit: Historique complet du poste B + ses activités perso du poste A
    console.log(`\n📥 User B reçoit historique poste ${oldFunctionB}...`);
    
    // Récupérer l'historique du poste B (toutes les activités de userA sur ce poste)
    for (let oldAct of toutesActivitesA) {
      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userA._id.toString()) {
            return {
              user: userB._id,
              name: userB.name,
              email: userB.email_address,
              current: userB.current_career_plan,
              profile_picture: userB.profile_picture,
              current_career_plan: userB.current_career_plan,
              grade: userB.grade
            };
          }
          return idUser;
        }),
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: true, // Marquer comme historique
        poste_origine: oldFunctionB
      });
      await newAct.save();
    }

    // User B garde ses activités personnelles du poste A
    console.log(`📥 User B garde ses activités perso de ${oldFunctionA}...`);
    for (let oldAct of activitesUserBSurPosteA) {
      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false, // C'est son activité personnelle
        poste_origine: oldFunctionA
      });
      await newAct.save();
    }

    // 8. VÉRIFICATION FINALE
    console.log('\n✅ VÉRIFICATION FINALE:');
    
    const finalA = await Activity.find({ user: userA._id });
    const finalB = await Activity.find({ user: userB._id });
    
    const historiqueA = finalA.filter(act => act.est_historique);
    const persoA = finalA.filter(act => !act.est_historique);
    
    const historiqueB = finalB.filter(act => act.est_historique);
    const persoB = finalB.filter(act => !act.est_historique);

    console.log(`📊 User ${userA.id_number} (${userA.current_career_plan}):`);
    console.log(`  - Historique poste: ${historiqueA.length}`);
    console.log(`  - Activités perso: ${persoA.length}`);
    console.log(`  - TOTAL: ${finalA.length}`);

    console.log(`📊 User ${userB.id_number} (${userB.current_career_plan}):`);
    console.log(`  - Historique poste: ${historiqueB.length}`);
    console.log(`  - Activités perso: ${persoB.length}`);
    console.log(`  - TOTAL: ${finalB.length}`);

    console.log('\n🎉 TRANSFERT AVEC HISTORIQUE RÉUSSI!');
    console.log('====================================');

  } catch (error) {
    console.error('❌ ERREUR:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 DB déconnectée');
  }
}

// Lancer
transfertActivity();
*/


/************************Teste 3 Code Transfert Actv + Copie Actv + Copie Identification sur son periode***************************** */
/*
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Activity = require('../models/Activity');

/**
 * TRANSFERT ACTIVITY AVEC CONSERVATION HISTORIQUE + ACTIVITÉS IDENTIFIÉES
 * 
 * - Le poste conserve TOUTES les activités de son historique
 * - Chaque user conserve:
 *   1. Ses activités personnelles créées pendant son mandat
 *   2. Les activités où il était identifié pendant son mandat
 * - Le nouveau titulaire récupère l'historique complet du poste
 */
/*
async function transfertActivity() {
  try {
    console.log('🔄 DÉBUT TRANSFERT AVEC HISTORIQUE + IDENTIFIÉS');
    console.log('================================================');

    // 1. CONNEXION DB
    await mongoose.connect(process.env.DB_URI);
    console.log('✅ DB connectée');

    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    // ⚠️ MODIFIE ICI LES IDs ⚠️
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    
    const USER_ID_A = 140;  // ← User209
    const USER_ID_B = 150;  // ← User202
    
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧

    console.log(`🎯 Transfert entre User ${USER_ID_A} et ${USER_ID_B}`);

    // 2. TROUVER USERS
    const userA = await User.findOne({ id_number: USER_ID_A });
    const userB = await User.findOne({ id_number: USER_ID_B });

    if (!userA || !userB) {
      throw new Error('❌ Users non trouvés');
    }

    console.log('\n📊 AVANT:');
    console.log(`👤 User ${userA.id_number}: ${userA.current_career_plan}`);
    console.log(`👤 User ${userB.id_number}: ${userB.current_career_plan}`);

    // 3. SAUVEGARDER FONCTIONS
    const oldFunctionA = userA.current_career_plan;
    const oldFunctionB = userB.current_career_plan;
    const oldJobCodeA = userA.current_job_code;
    const oldJobCodeB = userB.current_job_code;

    // 4. ÉCHANGER FONCTIONS
    console.log('\n🔄 Échange fonctions...');
    
    userA.current_career_plan = oldFunctionB;
    userA.current_job_code = oldJobCodeB;
    
    userB.current_career_plan = oldFunctionA;
    userB.current_job_code = oldJobCodeA;
    
    await userA.save();
    await userB.save();
    
    console.log('✅ Fonctions échangées');

    // 5. GESTION DES ACTIVITÉS AVEC HISTORIQUE
    console.log('\n🔄 Gestion des activités avec historique...');

    // Date actuelle pour marquer la fin du mandat
    const finMandat = new Date();

    // Récupérer toutes les activités actuelles des deux users
    const toutesActivitesA = await Activity.find({ user: userA._id });
    const toutesActivitesB = await Activity.find({ user: userB._id });

    console.log(`📊 Activités totales avant transfert:`);
    console.log(`- UserA: ${toutesActivitesA.length}`);
    console.log(`- UserB: ${toutesActivitesB.length}`);

    // 6. TROUVER LES ACTIVITÉS OÙ LES USERS ÉTAIENT IDENTIFIÉS PENDANT LEUR MANDAT
    console.log('\n🔍 Recherche des activités où les users étaient identifiés...');

    // Trouver toutes les activités où userA était identifié (pendant son mandat sur le poste B)
    const activitesAvecUserAIdentifie = await Activity.find({
      'identified_users.user': userA._id,
      created_at: { $lte: finMandat }
    });

    // Trouver toutes les activités où userB était identifié (pendant son mandat sur le poste A)
    const activitesAvecUserBIdentifie = await Activity.find({
      'identified_users.user': userB._id,
      created_at: { $lte: finMandat }
    });

    console.log(`📊 Activités avec user identifié:`);
    console.log(`- UserA identifié dans: ${activitesAvecUserAIdentifie.length} activités`);
    console.log(`- UserB identifié dans: ${activitesAvecUserBIdentifie.length} activités`);

    // 7. FILTRER LES ACTIVITÉS PAR PÉRIODE DE MANDAT
    console.log('\n⏰ Filtrage par période de mandat...');

    // Pour User A (qui quitte le poste B)
    const activitesUserASurPosteB = toutesActivitesA.filter(act => 
      act.created_at && act.created_at <= finMandat
    );

    // Pour User B (qui quitte le poste A)  
    const activitesUserBSurPosteA = toutesActivitesB.filter(act =>
      act.created_at && act.created_at <= finMandat
    );

    console.log(`📊 Activités créées pendant mandat:`);
    console.log(`- UserA sur poste ${oldFunctionB}: ${activitesUserASurPosteB.length}`);
    console.log(`- UserB sur poste ${oldFunctionA}: ${activitesUserBSurPosteA.length}`);

    // 8. TRANSFERT VERS NOUVEAUX TITULAIRES
    console.log('\n🔄 Transfert vers nouveaux titulaires...');

    // Supprimer les activités actuelles (on va les reconstruire)
    await Activity.deleteMany({ user: userA._id });
    await Activity.deleteMany({ user: userB._id });

    // USER A : Reçoit historique poste A + ses activités perso + ses activités identifiées
    console.log(`\n📥 Configuration User A...`);
    
    // A. Historique complet du poste A (toutes les activités de userB sur ce poste)
    console.log(`📚 Historique poste ${oldFunctionA}...`);
    for (let oldAct of toutesActivitesB) {
      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userB._id.toString()) {
            return {
              user: userA._id,
              name: userA.name,
              email: userA.email_address,
              current: userA.current_career_plan,
              profile_picture: userA.profile_picture,
              current_career_plan: userA.current_career_plan,
              grade: userA.grade
            };
          }
          return idUser;
        }),
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: true,
        poste_origine: oldFunctionA
      });
      await newAct.save();
    }

    // B. User A garde ses activités personnelles du poste B
    console.log(`💼 Activités perso de ${oldFunctionB}...`);
    for (let oldAct of activitesUserASurPosteB) {
      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false,
        poste_origine: oldFunctionB,
        est_personnel: true
      });
      await newAct.save();
    }

    // C. User A garde les activités où il était identifié pendant son mandat
    console.log(`🏷️  Activités où User A était identifié...`);
    for (let oldAct of activitesAvecUserAIdentifie) {
      // Vérifier si cette activité n'a pas déjà été copiée
      const existeDeja = await Activity.findOne({
        user: userA._id,
        'created_at': oldAct.created_at,
        'activity_subject': oldAct.activity_subject
      });

      if (!existeDeja) {
        const newAct = new Activity({
          user: userA._id,
          general_activity: oldAct.general_activity,
          activity_type: oldAct.activity_type,
          start_date: oldAct.start_date,
          start_time: oldAct.start_time,
          end_date: oldAct.end_date,
          end_time: oldAct.end_time,
          activity_subject: oldAct.activity_subject,
          description: oldAct.description,
          uploads: [...oldAct.uploads],
          notes: oldAct.notes,
          authorized_viewers: [...oldAct.authorized_viewers],
          visibility: oldAct.visibility,
          is_published: oldAct.is_published,
          likes: [...oldAct.likes],
          comments: oldAct.comments.map(comment => ({
            user: comment.user,
            content: comment.content,
            commented_at: comment.commented_at,
            likes: [...comment.likes],
            replies: comment.replies.map(reply => ({
              user: reply.user,
              content: reply.content,
              replied_at: reply.replied_at,
              likes: [...reply.likes]
            }))
          })),
          engagement_metrics: { ...oldAct.engagement_metrics },
          identified_users: oldAct.identified_users, // Garder les identifications originales
          tags: [...oldAct.tags],
          status: oldAct.status,
          created_at: oldAct.created_at,
          est_historique: false,
          poste_origine: 'identification',
          est_identifie: true,
          createur_original: oldAct.user // Garder une trace du créateur original
        });
        await newAct.save();
      }
    }

    // USER B : Reçoit historique poste B + ses activités perso + ses activités identifiées
    console.log(`\n📥 Configuration User B...`);
    
    // A. Historique complet du poste B (toutes les activités de userA sur ce poste)
    console.log(`📚 Historique poste ${oldFunctionB}...`);
    for (let oldAct of toutesActivitesA) {
      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userA._id.toString()) {
            return {
              user: userB._id,
              name: userB.name,
              email: userB.email_address,
              current: userB.current_career_plan,
              profile_picture: userB.profile_picture,
              current_career_plan: userB.current_career_plan,
              grade: userB.grade
            };
          }
          return idUser;
        }),
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: true,
        poste_origine: oldFunctionB
      });
      await newAct.save();
    }

    // B. User B garde ses activités personnelles du poste A
    console.log(`💼 Activités perso de ${oldFunctionA}...`);
    for (let oldAct of activitesUserBSurPosteA) {
      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: [...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false,
        poste_origine: oldFunctionA,
        est_personnel: true
      });
      await newAct.save();
    }

    // C. User B garde les activités où il était identifié pendant son mandat
    console.log(`🏷️  Activités où User B était identifié...`);
    for (let oldAct of activitesAvecUserBIdentifie) {
      // Vérifier si cette activité n'a pas déjà été copiée
      const existeDeja = await Activity.findOne({
        user: userB._id,
        'created_at': oldAct.created_at,
        'activity_subject': oldAct.activity_subject
      });

      if (!existeDeja) {
        const newAct = new Activity({
          user: userB._id,
          general_activity: oldAct.general_activity,
          activity_type: oldAct.activity_type,
          start_date: oldAct.start_date,
          start_time: oldAct.start_time,
          end_date: oldAct.end_date,
          end_time: oldAct.end_time,
          activity_subject: oldAct.activity_subject,
          description: oldAct.description,
          uploads: [...oldAct.uploads],
          notes: oldAct.notes,
          authorized_viewers: [...oldAct.authorized_viewers],
          visibility: oldAct.visibility,
          is_published: oldAct.is_published,
          likes: [...oldAct.likes],
          comments: oldAct.comments.map(comment => ({
            user: comment.user,
            content: comment.content,
            commented_at: comment.commented_at,
            likes: [...comment.likes],
            replies: comment.replies.map(reply => ({
              user: reply.user,
              content: reply.content,
              replied_at: reply.replied_at,
              likes: [...reply.likes]
            }))
          })),
          engagement_metrics: { ...oldAct.engagement_metrics },
          identified_users: oldAct.identified_users, // Garder les identifications originales
          tags: [...oldAct.tags],
          status: oldAct.status,
          created_at: oldAct.created_at,
          est_historique: false,
          poste_origine: 'identification',
          est_identifie: true,
          createur_original: oldAct.user // Garder une trace du créateur original
        });
        await newAct.save();
      }
    }

    // 9. VÉRIFICATION FINALE DÉTAILLÉE
    console.log('\n✅ VÉRIFICATION FINALE DÉTAILLÉE:');
    
    const finalA = await Activity.find({ user: userA._id });
    const finalB = await Activity.find({ user: userB._id });
    
    const historiqueA = finalA.filter(act => act.est_historique && !act.est_identifie);
    const persoA = finalA.filter(act => act.est_personnel);
    const identifieA = finalA.filter(act => act.est_identifie);
    
    const historiqueB = finalB.filter(act => act.est_historique && !act.est_identifie);
    const persoB = finalB.filter(act => act.est_personnel);
    const identifieB = finalB.filter(act => act.est_identifie);

    console.log(`\n📊 User ${userA.id_number} (${userA.current_career_plan}):`);
    console.log(`  - Historique poste: ${historiqueA.length}`);
    console.log(`  - Activités perso: ${persoA.length}`);
    console.log(`  - Activités identifiées: ${identifieA.length}`);
    console.log(`  - TOTAL: ${finalA.length}`);

    console.log(`\n📊 User ${userB.id_number} (${userB.current_career_plan}):`);
    console.log(`  - Historique poste: ${historiqueB.length}`);
    console.log(`  - Activités perso: ${persoB.length}`);
    console.log(`  - Activités identifiées: ${identifieB.length}`);
    console.log(`  - TOTAL: ${finalB.length}`);

    console.log('\n🎉 TRANSFERT AVEC HISTORIQUE + IDENTIFIÉS RÉUSSI!');
    console.log('==================================================');

  } catch (error) {
    console.error('❌ ERREUR:', error.message);
    console.error(error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 DB déconnectée');
  }
}

// Lancer
transfertActivity(); */


/************Teste 4 le meme que teste 3 avec message explicatif concernant pub ancien fonction************************* */

// scripts/transfertActivity.js
/*require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Activity = require('../models/Activity');

/**
 * TRANSFERT AVEC CONSERVATION + MESSAGES SYMBOLIQUES
 * 
 * - Chaque user conserve ses activités personnelles + activités où il était identifié
 * - Le poste conserve son historique complet
 * - Ajout de messages en arabe pour tracer l'origine
 */
/*
async function transfertActivity() {
  try {
    console.log('🔄 DÉBUT TRANSFERT AVEC CONSERVATION + MESSAGES');
    console.log('===============================================');

    // 1. CONNEXION DB (même méthode que votre script)
    await mongoose.connect(process.env.DB_URI);
    console.log('✅ DB connectée');

    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    // ⚠️ MODIFIE ICI LES IDs ⚠️
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    
    const USER_ID_A = 140;  // ← User209
    const USER_ID_B = 160;  // ← User202
    
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧

    console.log(`🎯 Transfert entre User ${USER_ID_A} et ${USER_ID_B}`);

    // 2. TROUVER USERS (même méthode)
    const userA = await User.findOne({ id_number: USER_ID_A });
    const userB = await User.findOne({ id_number: USER_ID_B });

    if (!userA || !userB) {
      throw new Error('❌ Users non trouvés');
    }

    console.log('\n📊 AVANT:');
    console.log(`👤 User ${userA.id_number}: ${userA.current_career_plan}`);
    console.log(`👤 User ${userB.id_number}: ${userB.current_career_plan}`);

    // 3. SAUVEGARDER FONCTIONS
    const oldFunctionA = userA.current_career_plan;
    const oldFunctionB = userB.current_career_plan;
    const oldJobCodeA = userA.current_job_code;
    const oldJobCodeB = userB.current_job_code;

    // 4. ÉCHANGER FONCTIONS
    console.log('\n🔄 Échange fonctions...');
    
    userA.current_career_plan = oldFunctionB;
    userA.current_job_code = oldJobCodeB;
    
    userB.current_career_plan = oldFunctionA;
    userB.current_job_code = oldJobCodeA;
    
    await userA.save();
    await userB.save();
    
    console.log('✅ Fonctions échangées');

    // 5. RÉCUPÉRER LES ACTIVITÉS (même méthode)
    console.log('\n📊 Récupération des activités...');
    const activitiesA = await Activity.find({ user: userA._id });
    const activitiesB = await Activity.find({ user: userB._id });

    console.log(`📊 Activités avant transfert:`);
    console.log(`- UserA: ${activitiesA.length}`);
    console.log(`- UserB: ${activitiesB.length}`);

    // 6. TROUVER LES ACTIVITÉS OÙ LES USERS ÉTAIENT IDENTIFIÉS
    console.log('\n🔍 Recherche des activités identifiées...');
    const finMandat = new Date();

    const activitesAvecUserAIdentifie = await Activity.find({
      'identified_users.user': userA._id,
      created_at: { $lte: finMandat }
    });

    const activitesAvecUserBIdentifie = await Activity.find({
      'identified_users.user': userB._id,
      created_at: { $lte: finMandat }
    });

    console.log(`📊 Activités avec identification:`);
    console.log(`- UserA identifié dans: ${activitesAvecUserAIdentifie.length} activités`);
    console.log(`- UserB identifié dans: ${activitesAvecUserBIdentifie.length} activités`);

    // 7. FONCTION POUR AJOUTER LES MESSAGES SYMBOLIQUES
    function ajouterMessageSymbolique(description, typeActivite, ancienPoste, nouveauPoste) {
      const messages = {
        historique: `📚 **هذه التدوينة خاصة بخطتك القديمة "${ancienPoste}"**\n\n` +
                   `_تم نقل هذه النشاط من الخطة السابقة إلى سجل الخطة الجديدة "${nouveauPoste}"_\n\n` +
                   `---\n\n${description || 'نشاط بدون وصف'}`,
        
        personnel: `👤 **هذه التدوينة خاصة بفترة عملك في الخطة "${ancienPoste}"**\n\n` +
                  `_تم الاحتفاظ بنشاطك الشخصي من المهمة السابقة_\n\n` +
                  `---\n\n${description || 'نشاط بدون وصف'}`,
        
        identifie: `🏷️ **تم تحديدك في هذه التدوينة أثناء فترة عملك في الخطة "${ancienPoste}"**\n\n` +
                  `_نشاط تمت الإشارة إليك فيه خلال مهمتك السابقة_\n\n` +
                  `---\n\n${description || 'نشاط بدون وصف'}`
      };

      return messages[typeActivite] || description;
    }

    // 8. SUPPRIMER ANCIENNES ACTIVITÉS (pour reconstruire)
    console.log('\n🗑️  Nettoyage des anciennes activités...');
    await Activity.deleteMany({ user: userA._id });
    await Activity.deleteMany({ user: userB._id });

    // 9. TRANSFERT USER A → USER B (Historique du poste B)
    console.log('\n📤 Transfert historique User A → User B...');
    for (let oldAct of activitiesA) {
      const nouvelleDescription = ajouterMessageSymbolique(
        oldAct.description,
        'historique',
        oldFunctionB,
        userB.current_career_plan
      );

      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: `[سجل] ${oldAct.activity_subject}`,
        description: nouvelleDescription,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userA._id.toString()) {
            return {
              user: userB._id,
              name: userB.name,
              email: userB.email_address,
              current: userB.current_career_plan,
              profile_picture: userB.profile_picture,
              current_career_plan: userB.current_career_plan,
              grade: userB.grade
            };
          }
          return idUser;
        }),
        tags: ['سجل-المهمة', 'نشاط-منقول', oldFunctionB, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: true,
        poste_origine: oldFunctionB
      });
      await newAct.save();
    }

    // 10. TRANSFERT USER B → USER A (Historique du poste A)
    console.log('📤 Transfert historique User B → User A...');
    for (let oldAct of activitiesB) {
      const nouvelleDescription = ajouterMessageSymbolique(
        oldAct.description,
        'historique',
        oldFunctionA,
        userA.current_career_plan
      );

      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: `[سجل] ${oldAct.activity_subject}`,
        description: nouvelleDescription,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userB._id.toString()) {
            return {
              user: userA._id,
              name: userA.name,
              email: userA.email_address,
              current: userA.current_career_plan,
              profile_picture: userA.profile_picture,
              current_career_plan: userA.current_career_plan,
              grade: userA.grade
            };
          }
          return idUser;
        }),
        tags: ['سجل-المهمة', 'نشاط-منقول', oldFunctionA, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: true,
        poste_origine: oldFunctionA
      });
      await newAct.save();
    }

    // 11. USER A GARDE SES ACTIVITÉS PERSONNELLES + IDENTIFIÉES
    console.log('\n💾 User A garde ses activités personnelles...');
    for (let oldAct of activitiesA) {
      const nouvelleDescription = ajouterMessageSymbolique(
        oldAct.description,
        'personnel',
        oldFunctionB,
        userA.current_career_plan
      );

      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: `[شخصي] ${oldAct.activity_subject}`,
        description: nouvelleDescription,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['نشاط-شخصي', 'مهمة-سابقة', oldFunctionB, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false,
        est_personnel: true,
        poste_origine: oldFunctionB
      });
      await newAct.save();
    }

    // 12. USER B GARDE SES ACTIVITÉS PERSONNELLES + IDENTIFIÉES
    console.log('💾 User B garde ses activités personnelles...');
    for (let oldAct of activitiesB) {
      const nouvelleDescription = ajouterMessageSymbolique(
        oldAct.description,
        'personnel',
        oldFunctionA,
        userB.current_career_plan
      );

      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: `[شخصي] ${oldAct.activity_subject}`,
        description: nouvelleDescription,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['نشاط-شخصي', 'مهمة-سابقة', oldFunctionA, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false,
        est_personnel: true,
        poste_origine: oldFunctionA
      });
      await newAct.save();
    }

    // 13. AJOUTER LES ACTIVITÉS IDENTIFIÉES
    console.log('\n🏷️  Ajout des activités identifiées...');
    
    // User A - activités où il était identifié
    for (let oldAct of activitesAvecUserAIdentifie) {
      const nouvelleDescription = ajouterMessageSymbolique(
        oldAct.description,
        'identifie',
        oldFunctionB,
        userA.current_career_plan
      );

      const newAct = new Activity({
        user: userA._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: `[مُحدد] ${oldAct.activity_subject}`,
        description: nouvelleDescription,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['تم-التحديد', 'إشارة', oldFunctionB, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false,
        est_identifie: true,
        poste_origine: 'identification',
        createur_original: oldAct.user
      });
      await newAct.save();
    }

    // User B - activités où il était identifié
    for (let oldAct of activitesAvecUserBIdentifie) {
      const nouvelleDescription = ajouterMessageSymbolique(
        oldAct.description,
        'identifie',
        oldFunctionA,
        userB.current_career_plan
      );

      const newAct = new Activity({
        user: userB._id,
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: `[مُحدد] ${oldAct.activity_subject}`,
        description: nouvelleDescription,
        uploads: [...oldAct.uploads],
        notes: oldAct.notes,
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['تم-التحديد', 'إشارة', oldFunctionA, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique: false,
        est_identifie: true,
        poste_origine: 'identification',
        createur_original: oldAct.user
      });
      await newAct.save();
    }

    // 14. VÉRIFICATION FINALE
    console.log('\n✅ VÉRIFICATION FINALE:');
    
    const finalA = await Activity.find({ user: userA._id });
    const finalB = await Activity.find({ user: userB._id });
    
    const historiqueA = finalA.filter(act => act.est_historique);
    const persoA = finalA.filter(act => act.est_personnel);
    const identifieA = finalA.filter(act => act.est_identifie);
    
    const historiqueB = finalB.filter(act => act.est_historique);
    const persoB = finalB.filter(act => act.est_personnel);
    const identifieB = finalB.filter(act => act.est_identifie);

    console.log(`\n📊 User ${userA.id_number} (${userA.current_career_plan}):`);
    console.log(`  - 📚 Historique poste: ${historiqueA.length}`);
    console.log(`  - 👤 Activités perso: ${persoA.length}`);
    console.log(`  - 🏷️  Identifié dans: ${identifieA.length}`);
    console.log(`  - 📦 TOTAL: ${finalA.length}`);

    console.log(`\n📊 User ${userB.id_number} (${userB.current_career_plan}):`);
    console.log(`  - 📚 Historique poste: ${historiqueB.length}`);
    console.log(`  - 👤 Activités perso: ${persoB.length}`);
    console.log(`  - 🏷️  Identifié dans: ${identifieB.length}`);
    console.log(`  - 📦 TOTAL: ${finalB.length}`);

    console.log('\n🎉 TRANSFERT AVEC CONSERVATION RÉUSSI!');
    console.log('======================================');

  } catch (error) {
    console.error('❌ ERREUR:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 DB déconnectée');
  }
}

// Lancer le script
transfertActivity(); */

/*********teste 5 transfert avec user priver seulement********************************** */

// scripts/transfertActivity.js
/*require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Activity = require('../models/Activity');

/**
 * NOUVEAU CONCEPT : HISTORIQUE DE JOB + ACTIVITÉS PERSONNELLES
 * 
 * - L'historique du poste (job) reste attaché au job et se transfère avec lui
 * - Les publications privées/personnelles restent avec l'utilisateur
 * - Message d'identification en arabe dans les notes
 */
/*
async function transfertActivity() {
  try {
    console.log('🔄 DÉBUT TRANSFERT NOUVEAU CONCEPT');
    console.log('===================================');

    // 1. CONNEXION DB
    await mongoose.connect(process.env.DB_URI);
    console.log('✅ DB connectée');

    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    // ⚠️ MODIFIE ICI LES IDs ⚠️
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    
    const USER_ID_A = 140;  // ← User209
    const USER_ID_B = 150;  // ← User202
    
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧

    console.log(`🎯 Transfert entre User ${USER_ID_A} et ${USER_ID_B}`);

    // 2. TROUVER USERS
    const userA = await User.findOne({ id_number: USER_ID_A });
    const userB = await User.findOne({ id_number: USER_ID_B });

    if (!userA || !userB) {
      throw new Error('❌ Users non trouvés');
    }

    console.log('\n📊 AVANT:');
    console.log(`👤 User ${userA.id_number}: ${userA.current_career_plan}`);
    console.log(`👤 User ${userB.id_number}: ${userB.current_career_plan}`);

    // 3. SAUVEGARDER FONCTIONS
    const oldFunctionA = userA.current_career_plan;
    const oldFunctionB = userB.current_career_plan;
    const oldJobCodeA = userA.current_job_code;
    const oldJobCodeB = userB.current_job_code;

    // 4. ÉCHANGER FONCTIONS
    console.log('\n🔄 Échange fonctions...');
    
    userA.current_career_plan = oldFunctionB;
    userA.current_job_code = oldJobCodeB;
    
    userB.current_career_plan = oldFunctionA;
    userB.current_job_code = oldJobCodeA;
    
    await userA.save();
    await userB.save();
    
    console.log('✅ Fonctions échangées');

    // 5. RÉCUPÉRER TOUTES LES ACTIVITÉS
    console.log('\n📊 Récupération des activités...');
    const activitiesA = await Activity.find({ user: userA._id });
    const activitiesB = await Activity.find({ user: userB._id });

    console.log(`📊 Activités avant transfert:`);
    console.log(`- UserA: ${activitiesA.length}`);
    console.log(`- UserB: ${activitiesB.length}`);

    // 6. IDENTIFIER LES ACTIVITÉS PERSONNELLES VS HISTORIQUE JOB
    console.log('\n🔍 Classification des activités...');
    
    // Critères pour activités personnelles (restent avec l'utilisateur)
    function estActivitePersonnelle(activity) {
      return (
        activity.visibility === 'private' ||           // Privée
        activity.activity_type === 'personal' ||       // Type personnel
        activity.tags.includes('personnel') ||         // Tag personnel
        activity.tags.includes('شخصي') ||              // Tag arabe personnel
        (activity.notes && activity.notes.includes('شخصي')) // Note personnelle
      );
    }

    const activitesPersonnellesA = activitiesA.filter(estActivitePersonnelle);
    const activitesHistoriqueA = activitiesA.filter(act => !estActivitePersonnelle(act));
    
    const activitesPersonnellesB = activitiesB.filter(estActivitePersonnelle);
    const activitesHistoriqueB = activitiesB.filter(act => !estActivitePersonnelle(act));

    console.log(`📊 Classification UserA:`);
    console.log(`  - Personnelles: ${activitesPersonnellesA.length}`);
    console.log(`  - Historique job: ${activitesHistoriqueA.length}`);
    
    console.log(`📊 Classification UserB:`);
    console.log(`  - Personnelles: ${activitesPersonnellesB.length}`);
    console.log(`  - Historique job: ${activitesHistoriqueB.length}`);

    // 7. FONCTION POUR AJOUTER MESSAGE D'IDENTIFICATION
    function ajouterMessageIdentification(activity, ancienneFonction, nouvelleFonction, type) {
      const messages = {
        personnel: `📝 **ملاحظة النظام:**\n` +
                  `هذا النشاط خاص بالمستخدم من فترة عمله السابقة في الخطة "${ancienneFonction}".\n` +
                  `تم الاحتفاظ به كسجل شخصي ولا ينتمي للخطة الحالية "${nouvelleFonction}".`,
        
        historique: `📝 **ملاحظة النظام:**\n` +
                   `هذا النشاط جزء من سجل الخطة "${ancienneFonction}" السابقة.\n` +
                   `تم نقله تلقائياً إلى الخطة الحالية "${nouvelleFonction}".`
      };

      const message = messages[type] || messages.historique;
      
      // Ajouter le message aux notes existantes
      if (activity.notes && activity.notes.trim() !== '') {
        return `${activity.notes}\n\n---\n${message}`;
      } else {
        return message;
      }
    }

    // 8. SUPPRIMER ANCIENNES ACTIVITÉS (pour reconstruction)
    console.log('\n🗑️  Nettoyage des anciennes activités...');
    await Activity.deleteMany({ user: userA._id });
    await Activity.deleteMany({ user: userB._id });

    // 9. TRANSFERT HISTORIQUE JOB A → USER B (Nouveau titulaire du poste)
    console.log('\n📤 Transfert historique job User A → User B...');
    for (let oldAct of activitesHistoriqueA) {
      const newAct = new Activity({
        user: userB._id,  // Le nouveau user qui a le job maintenant
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionA, userB.current_career_plan, 'historique'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userA._id.toString()) {
            return {
              user: userB._id,
              name: userB.name,
              email: userB.email_address,
              current: userB.current_career_plan,
              profile_picture: userB.profile_picture,
              current_career_plan: userB.current_career_plan,
              grade: userB.grade
            };
          }
          return idUser;
        }),
        tags: ['سجل-الخطة', 'نشاط-منقول', oldFunctionA, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique_job: true,
        job_origine: oldFunctionA,
        createur_original: userA._id
      });
      await newAct.save();
    }

    // 10. TRANSFERT HISTORIQUE JOB B → USER A (Nouveau titulaire du poste)
    console.log('📤 Transfert historique job User B → User A...');
    for (let oldAct of activitesHistoriqueB) {
      const newAct = new Activity({
        user: userA._id,  // Le nouveau user qui a le job maintenant
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionB, userA.current_career_plan, 'historique'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userB._id.toString()) {
            return {
              user: userA._id,
              name: userA.name,
              email: userA.email_address,
              current: userA.current_career_plan,
              profile_picture: userA.profile_picture,
              current_career_plan: userA.current_career_plan,
              grade: userA.grade
            };
          }
          return idUser;
        }),
        tags: ['سجل-الخطة', 'نشاط-منقول', oldFunctionB, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique_job: true,
        job_origine: oldFunctionB,
        createur_original: userB._id
      });
      await newAct.save();
    }

    // 11. USER A GARDE SES ACTIVITÉS PERSONNELLES
    console.log('\n💾 User A garde ses activités personnelles...');
    for (let oldAct of activitesPersonnellesA) {
      const newAct = new Activity({
        user: userA._id,  // Reste avec le même user
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionA, userA.current_career_plan, 'personnel'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['نشاط-شخصي', 'مهمة-سابقة', oldFunctionA, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_personnel: true,
        job_origine: oldFunctionA
      });
      await newAct.save();
    }

    // 12. USER B GARDE SES ACTIVITÉS PERSONNELLES
    console.log('💾 User B garde ses activités personnelles...');
    for (let oldAct of activitesPersonnellesB) {
      const newAct = new Activity({
        user: userB._id,  // Reste avec le même user
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionB, userB.current_career_plan, 'personnel'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['نشاط-شخصي', 'مهمة-سابقة', oldFunctionB, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_personnel: true,
        job_origine: oldFunctionB
      });
      await newAct.save();
    }

    // 13. VÉRIFICATION FINALE
    console.log('\n✅ VÉRIFICATION FINALE:');
    
    const finalA = await Activity.find({ user: userA._id });
    const finalB = await Activity.find({ user: userB._id });
    
    const historiqueA = finalA.filter(act => act.est_historique_job);
    const persoA = finalA.filter(act => act.est_personnel);
    
    const historiqueB = finalB.filter(act => act.est_historique_job);
    const persoB = finalB.filter(act => act.est_personnel);

    console.log(`\n📊 User ${userA.id_number} (${userA.current_career_plan}):`);
    console.log(`  - 📚 Historique job reçu: ${historiqueA.length} (de ${oldFunctionB})`);
    console.log(`  - 👤 Activités personnelles: ${persoA.length} (de ${oldFunctionA})`);
    console.log(`  - 📦 TOTAL: ${finalA.length}`);

    console.log(`\n📊 User ${userB.id_number} (${userB.current_career_plan}):`);
    console.log(`  - 📚 Historique job reçu: ${historiqueB.length} (de ${oldFunctionA})`);
    console.log(`  - 👤 Activités personnelles: ${persoB.length} (de ${oldFunctionB})`);
    console.log(`  - 📦 TOTAL: ${finalB.length}`);

    console.log('\n🎉 TRANSFERT NOUVEAU CONCEPT RÉUSSI!');
    console.log('=====================================');

  } catch (error) {
    console.error('❌ ERREUR:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 DB déconnectée');
  }
}

// Lancer le script
transfertActivity(); */

/*************OK Valider derniere Version***************************** */

// scripts/transfertActivity.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Activity = require('../models/Activity');

/**
 * NOUVEAU CONCEPT : TRANSFERT SELON VISIBILITÉ
 * 
 * - 'مستخدمين محددين' → Transféré avec le job (historique professionnel)
 * - 'خاص' → Reste avec l'utilisateur (activités personnelles)
 * - 'عام' → Transféré avec le job (historique professionnel)
 */

async function transfertActivity() {
  try {
    console.log('🔄 DÉBUT TRANSFERT SELON VISIBILITÉ');
    console.log('===================================');

    // 1. CONNEXION DB
    await mongoose.connect(process.env.DB_URI);
    console.log('✅ DB connectée');

    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    // ⚠️ MODIFIE ICI LES IDs ⚠️
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧
    
    const USER_ID_A = 150;  // ← User209 مدير القيروان
    const USER_ID_B = 160;  // ← User202
    
    // 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧 🔧

    console.log(`🎯 Transfert entre User ${USER_ID_A} et ${USER_ID_B}`);

    // 2. TROUVER USERS
    const userA = await User.findOne({ id_number: USER_ID_A });
    const userB = await User.findOne({ id_number: USER_ID_B });

    if (!userA || !userB) {
      throw new Error('❌ Users non trouvés');
    }

    console.log('\n📊 AVANT:');
    console.log(`👤 User ${userA.id_number}: ${userA.current_career_plan}`);
    console.log(`👤 User ${userB.id_number}: ${userB.current_career_plan}`);

    // 3. SAUVEGARDER FONCTIONS
    const oldFunctionA = userA.current_career_plan;
    const oldFunctionB = userB.current_career_plan;
    const oldJobCodeA = userA.current_job_code;
    const oldJobCodeB = userB.current_job_code;

    // 4. ÉCHANGER FONCTIONS
    console.log('\n🔄 Échange fonctions...');
    
    userA.current_career_plan = oldFunctionB;
    userA.current_job_code = oldJobCodeB;
    
    userB.current_career_plan = oldFunctionA;
    userB.current_job_code = oldJobCodeA;
    
    await userA.save();
    await userB.save();
    
    console.log('✅ Fonctions échangées');

    // 5. RÉCUPÉRER TOUTES LES ACTIVITÉS
    console.log('\n📊 Récupération des activités...');
    const activitiesA = await Activity.find({ user: userA._id });
    const activitiesB = await Activity.find({ user: userB._id });

    console.log(`📊 Activités avant transfert:`);
    console.log(`- UserA: ${activitiesA.length}`);
    console.log(`- UserB: ${activitiesB.length}`);

    // 6. CLASSIFICATION SELON VISIBILITÉ
    console.log('\n🔍 Classification par visibilité...');
    
    function estActiviteProfessionnelle(activity) {
      // 'مستخدمين محددين' et 'عام' → professionnel (transféré avec job)
      return activity.visibility === 'مستخدمين محددين' || activity.visibility === 'عام';
    }

    function estActivitePersonnelle(activity) {
      // 'خاص' → personnel (reste avec user)
      return activity.visibility === 'خاص';
    }

    const activitesProfessionnellesA = activitiesA.filter(estActiviteProfessionnelle);
    const activitesPersonnellesA = activitiesA.filter(estActivitePersonnelle);
    
    const activitesProfessionnellesB = activitiesB.filter(estActiviteProfessionnelle);
    const activitesPersonnellesB = activitiesB.filter(estActivitePersonnelle);

    console.log(`📊 Classification UserA:`);
    console.log(`  - Professionnelles (مستخدمين محددين/عام): ${activitesProfessionnellesA.length}`);
    console.log(`  - Personnelles (خاص): ${activitesPersonnellesA.length}`);
    
    console.log(`📊 Classification UserB:`);
    console.log(`  - Professionnelles (مستخدمين محددين/عام): ${activitesProfessionnellesB.length}`);
    console.log(`  - Personnelles (خاص): ${activitesPersonnellesB.length}`);

    // 7. FONCTION POUR AJOUTER MESSAGE D'IDENTIFICATION
    function ajouterMessageIdentification(activity, ancienneFonction, nouvelleFonction, type) {
      const messages = {
        personnel: `📝 **ملاحظة النظام:**\n` +
                  `هذا العمل الخاص تم حفظه خلال مدة عملك بخطة "${ancienneFonction}".\n` +
                  `وهو جزء من سجلك الشخصي ولا ينتمي للخطة الحالية "${nouvelleFonction}".`,
        
        professionnel: `📝 **ملاحظة النظام:**\n` +
                      `هذا النشاط جزء من سجل الخطة "${ancienneFonction}" السابقة.\n` +
                      `تم نقله تلقائياً إلى الخطة الحالية "${nouvelleFonction}".`
      };

      const message = messages[type] || messages.professionnel;
      
      // Ajouter le message aux notes existantes
      if (activity.notes && activity.notes.trim() !== '') {
        return `${activity.notes}\n\n---\n${message}`;
      } else {
        return message;
      }
    }

    // 8. SUPPRIMER ANCIENNES ACTIVITÉS (pour reconstruction)
    console.log('\n🗑️  Nettoyage des anciennes activités...');
    await Activity.deleteMany({ user: userA._id });
    await Activity.deleteMany({ user: userB._id });

    // 9. TRANSFERT ACTIVITÉS PROFESSIONNELLES A → USER B (Nouveau titulaire du poste)
    console.log('\n📤 Transfert activités professionnelles User A → User B...');
    for (let oldAct of activitesProfessionnellesA) {
      const newAct = new Activity({
        user: userB._id,  // Le nouveau user qui a le job maintenant
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionA, userB.current_career_plan, 'professionnel'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userA._id.toString()) {
            return {
              user: userB._id,
              name: userB.name,
              email: userB.email_address,
              current: userB.current_career_plan,
              profile_picture: userB.profile_picture,
              current_career_plan: userB.current_career_plan,
              grade: userB.grade
            };
          }
          return idUser;
        }),
        tags: ['سجل-الخطة', 'نشاط-منقول', oldFunctionA, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique_job: true,
        job_origine: oldFunctionA,
        createur_original: userA._id
      });
      await newAct.save();
    }

    // 10. TRANSFERT ACTIVITÉS PROFESSIONNELLES B → USER A (Nouveau titulaire du poste)
    console.log('📤 Transfert activités professionnelles User B → User A...');
    for (let oldAct of activitesProfessionnellesB) {
      const newAct = new Activity({
        user: userA._id,  // Le nouveau user qui a le job maintenant
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionB, userA.current_career_plan, 'professionnel'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility,
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users.map(idUser => {
          if (idUser.user && idUser.user.toString() === userB._id.toString()) {
            return {
              user: userA._id,
              name: userA.name,
              email: userA.email_address,
              current: userA.current_career_plan,
              profile_picture: userA.profile_picture,
              current_career_plan: userA.current_career_plan,
              grade: userA.grade
            };
          }
          return idUser;
        }),
        tags: ['سجل-الخطة', 'نشاط-منقول', oldFunctionB, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_historique_job: true,
        job_origine: oldFunctionB,
        createur_original: userB._id
      });
      await newAct.save();
    }

    // 11. USER A GARDE SES ACTIVITÉS PERSONNELLES (خاص)
    console.log('\n💾 User A garde ses activités personnelles (خاص)...');
    for (let oldAct of activitesPersonnellesA) {
      const newAct = new Activity({
        user: userA._id,  // Reste avec le même user
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionA, userA.current_career_plan, 'personnel'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility, // Garde la visibilité 'خاص'
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['نشاط-شخصي', 'خاص', oldFunctionA, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_personnel: true,
        job_origine: oldFunctionA
      });
      await newAct.save();
    }

    // 12. USER B GARDE SES ACTIVITÉS PERSONNELLES (خاص)
    console.log('💾 User B garde ses activités personnelles (خاص)...');
    for (let oldAct of activitesPersonnellesB) {
      const newAct = new Activity({
        user: userB._id,  // Reste avec le même user
        general_activity: oldAct.general_activity,
        activity_type: oldAct.activity_type,
        start_date: oldAct.start_date,
        start_time: oldAct.start_time,
        end_date: oldAct.end_date,
        end_time: oldAct.end_time,
        activity_subject: oldAct.activity_subject,
        description: oldAct.description,
        uploads: [...oldAct.uploads],
        notes: ajouterMessageIdentification(oldAct, oldFunctionB, userB.current_career_plan, 'personnel'),
        authorized_viewers: [...oldAct.authorized_viewers],
        visibility: oldAct.visibility, // Garde la visibilité 'خاص'
        is_published: oldAct.is_published,
        likes: [...oldAct.likes],
        comments: oldAct.comments.map(comment => ({
          user: comment.user,
          content: comment.content,
          commented_at: comment.commented_at,
          likes: [...comment.likes],
          replies: comment.replies.map(reply => ({
            user: reply.user,
            content: reply.content,
            replied_at: reply.replied_at,
            likes: [...reply.likes]
          }))
        })),
        engagement_metrics: { ...oldAct.engagement_metrics },
        identified_users: oldAct.identified_users,
        tags: ['نشاط-شخصي', 'خاص', oldFunctionB, ...oldAct.tags],
        status: oldAct.status,
        created_at: oldAct.created_at,
        est_personnel: true,
        job_origine: oldFunctionB
      });
      await newAct.save();
    }

    // 13. VÉRIFICATION FINALE
    console.log('\n✅ VÉRIFICATION FINALE:');
    
    const finalA = await Activity.find({ user: userA._id });
    const finalB = await Activity.find({ user: userB._id });
    
    const historiqueA = finalA.filter(act => act.est_historique_job);
    const persoA = finalA.filter(act => act.est_personnel);
    
    const historiqueB = finalB.filter(act => act.est_historique_job);
    const persoB = finalB.filter(act => act.est_personnel);

    console.log(`\n📊 User ${userA.id_number} (${userA.current_career_plan}):`);
    console.log(`  - 📚 Historique job reçu: ${historiqueA.length} (de ${oldFunctionB})`);
    console.log(`  - 👤 Activités personnelles (خاص): ${persoA.length} (gardées de ${oldFunctionA})`);
    console.log(`  - 📦 TOTAL: ${finalA.length}`);

    console.log(`\n📊 User ${userB.id_number} (${userB.current_career_plan}):`);
    console.log(`  - 📚 Historique job reçu: ${historiqueB.length} (de ${oldFunctionA})`);
    console.log(`  - 👤 Activités personnelles (خاص): ${persoB.length} (gardées de ${oldFunctionB})`);
    console.log(`  - 📦 TOTAL: ${finalB.length}`);

    console.log('\n🎉 TRANSFERT SELON VISIBILITÉ RÉUSSI!');
    console.log('=====================================');

  } catch (error) {
    console.error('❌ ERREUR:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 DB déconnectée');
  }
}

// Lancer le script
transfertActivity();