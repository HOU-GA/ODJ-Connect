//routes/admin.route.js
/*
const express = require('express')
const { getAllUsers, deleteUser } = require('../controllers/auth.controller');
const isAdmin = require('../middleware/isAdmin');
const isAuth = require('../middleware/isAuth'); // 🔥 IMPORT MANQUANT
const { getAllJob, deleteJob, updateUser } = require('../controllers/admin.controller');

const router = express.Router()

/*router.get('/test', (req,res) => {
    res.status(200).json({msg:"Hello Test admin"})
})*/
/*router.put('/update/:id', isAdmin, updateUser);

router.get('/all', isAdmin, getAllUsers);
router.delete('/:id', isAdmin, deleteUser);
//router.put("/:id", isAuth, isAdmin, updateUser); // ✅ CORRIGÉ

router.get('/job/all', isAdmin, getAllJob);
router.delete('/job/:id', isAdmin, deleteJob);

module.exports = router
*/
/**************************************************************** */

// routes/admin.route.js - VERSION CORRIGÉE
const express = require('express')
const { 
    getAllUsers, 
    deleteUser, 
    updateUser,
    getAllJob, 
    deleteJob 
} = require('../controllers/admin.controller'); // ✅ UN SEUL CONTROLEUR
const isAdmin = require('../middleware/isAdmin');
const isAuth = require('../middleware/isAuth');

const router = express.Router()

// ✅ ROUTES UTILISATEURS - CORRIGÉES
//router.get('/users/all', isAuth, isAdmin, getAllUsers); // ✅ URL plus claire
//router.delete('/users/:id', isAuth, isAdmin, deleteUser); // ✅ Bon contrôleur
//router.put('/users/:id', isAuth, isAdmin, updateUser); // ✅ Bon contrôleur

router.get('/all', isAdmin, getAllUsers);
router.delete('/:id', isAdmin, deleteUser);
router.put("/:id", isAuth, isAdmin, updateUser); // ✅ CORRIGÉ


// ✅ ROUTES JOBS
router.get('/job/all', isAuth, isAdmin, getAllJob);
router.delete('/job/:id', isAuth, isAdmin, deleteJob);

module.exports = router