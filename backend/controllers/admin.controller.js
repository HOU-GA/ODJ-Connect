//controllers/admin.controller.js
/*const Job = require("../models/Job");
const User = require("../models/User")

//la recherche de tous les utilisateurs
exports.getAllUsers = async (req,res) => {
    try {
        const listUsers = await User.find();
        res.status(200).json({msg: "La liste des utilisateurs est:", listUsers});
    } catch (error) {
        res.status(400).json({msg:"Impossible de trouver les utilisateurs", error});
    }
};


//la suppression de user
exports.deleteUser = async(req, res) => {
    try {
        const {id} = req.params;
        const userToDel = await User.findByIdAndDelete(id);
        if (!userToDel) {
            return res.status(400).json({msg:'User Not Found'})
        }
        res.status(200).json({msg: "Suppression de l'utilisateur faite avec succés", userToDel})
    } catch (error) {
        res.status(400).json({msg:"Impossible de supprimer les utilisateur", error});
    }
}



//la modification d'un utilisateur
exports.updateUser = async (req,res) => {
    try {
        const {id} = req.params;
        const userToUpdate = await User.findByIdAndUpdate(
            id, 
            {...req.body}, 
            {new: true} // Retourne le document modifié
        );
        if (!userToUpdate) {
            return res.status(400).json({msg:'User Not Found'})
        }
        res.status(200).json({msg: "Modification de l'utilisateur faite avec succés", userToUpdate})
    } catch (error) {
        res.status(400).json({msg:"Impossible de modifier l'utilisateur", error});
    }
}




//la recherche de tous les Job
exports.getAllJob = async (req,res) => {
    try {
        const listJobs = await Job.find();
        res.status(200).json({msg: "La liste des Jobs est:", listJobs});
    } catch (error) {
        res.status(400).json({msg:"Impossible de trouver les Jobs", error});
    }
};


//la suppression de user
exports.deleteJob = async(req, res) => {
    try {
        const {id} = req.params;
        const jobToDel = await Job.findByIdAndDelete(id);
        if (!jobToDel) {
            return res.status(400).json({msg:'Job Not Found'})
        }
        res.status(200).json({msg: "Suppression Job faite avec succés", jobToDel})
    } catch (error) {
        res.status(400).json({msg:"Impossible de supprimer les Jobs", error});
    }
}*/



// controllers/admin.controller.js - VERSION CORRIGÉE
const Job = require("../models/Job");
const User = require("../models/User");
const Activity = require("../models/Activity"); // ✅ AJOUT IMPORTANT

//la recherche de tous les utilisateurs
exports.getAllUsers = async (req,res) => {
    try {
        const listUsers = await User.find().select('-password');
        res.status(200).json({msg: "La liste des utilisateurs est:", listUsers});
    } catch (error) {
        res.status(400).json({msg:"Impossible de trouver les utilisateurs", error});
    }
};

// ✅ CORRECTION CRITIQUE : DELETE USER COMPLET AVEC NETTOYAGE
exports.deleteUser = async(req, res) => {
    try {
        const {id} = req.params;
        
        console.log('🗑️ Tentative de suppression utilisateur:', id);
        
        // Vérifier si l'utilisateur existe
        const userToDel = await User.findById(id);
        if (!userToDel) {
            return res.status(404).json({errors: [{msg:'Utilisateur non trouvé'}]});
        }

        // ✅ EMPÊCHER LA SUPPRESSION DU DERNIER ADMIN
        if (userToDel.role === 'admin') {
            const adminCount = await User.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                return res.status(400).json({
                    errors: [{msg: "Impossible de supprimer le dernier administrateur"}]
                });
            }
        }

        // ✅ NETTOYAGE DES DONNÉES ASSOCIÉES
        try {
            // Supprimer les activités de l'utilisateur
            await Activity.deleteMany({ user: id });
            console.log('✅ Activités de l\'utilisateur supprimées');

            // Mettre à jour les activités où l'utilisateur est identifié
            await Activity.updateMany(
                { "identified_users.user": id },
                { $pull: { identified_users: { user: id } } }
            );
            console.log('✅ Références utilisateur supprimées des activités');

            // Ici vous pouvez ajouter le nettoyage d'autres données :
            // - Conversations
            // - Messages  
            // - Notifications
            // - etc.

        } catch (cleanupError) {
            console.error('⚠️ Erreur nettoyage données:', cleanupError);
            // Continuer quand même avec la suppression de l'utilisateur
        }

        // ✅ SUPPRESSION DE L'UTILISATEUR
        await User.findByIdAndDelete(id);

        console.log('✅ Utilisateur supprimé avec succès:', id);

        res.status(200).json({
            success: [{msg: "Utilisateur supprimé avec succès"}],
            deletedUser: {
                id: userToDel._id,
                name: userToDel.name,
                email: userToDel.email_address
            }
        });

    } catch (error) {
        console.error("❌ Delete user error:", error);
        res.status(500).json({
            errors: [{msg: "Erreur lors de la suppression de l'utilisateur"}],
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}

//la modification d'un utilisateur
exports.updateUser = async (req,res) => {
    try {
        const {id} = req.params;
        const userToUpdate = await User.findByIdAndUpdate(
            id, 
            {...req.body}, 
            {new: true}
        ).select('-password');
        
        if (!userToUpdate) {
            return res.status(404).json({errors: [{msg:'Utilisateur non trouvé'}]});
        }
        
        res.status(200).json({
            success: [{msg: "Utilisateur modifié avec succès"}],
            user: userToUpdate
        });
        
    } catch (error) {
        res.status(400).json({errors: [{msg:"Impossible de modifier l'utilisateur"}], error});
    }
}

//la recherche de tous les Job
exports.getAllJob = async (req,res) => {
    try {
        const listJobs = await Job.find();
        res.status(200).json({msg: "La liste des Jobs est:", listJobs});
    } catch (error) {
        res.status(400).json({msg:"Impossible de trouver les Jobs", error});
    }
};

//la suppression de job
exports.deleteJob = async(req, res) => {
    try {
        const {id} = req.params;
        const jobToDel = await Job.findByIdAndDelete(id);
        if (!jobToDel) {
            return res.status(404).json({errors: [{msg:'Job non trouvé'}]});
        }
        res.status(200).json({success: [{msg: "Job supprimé avec succès"}], job: jobToDel});
    } catch (error) {
        res.status(400).json({errors: [{msg:"Impossible de supprimer le Job"}], error});
    }
}