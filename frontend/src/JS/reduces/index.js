
/*
import { combineReducers } from 'redux'
import authReducer from './AuthReducer'
import adminReducer from './AdminReducer'
import activityReducer from './ActivityReducer'
import notificationActivityReducer from './notificationActivityReducer' // ✅ AJOUT
import activityViewReducer from './activityViewReducer' // ✅ AJOUT

const rootReducer = combineReducers({
    authReducer, 
    adminReducer,
    activityReducer,
    notificationActivityReducer, // ✅ AJOUT
    activityViewReducer, // ✅ AJOUT
});

export default rootReducer; */



// src/JS/reduces/index.js - VERSION AVEC LIBRARY
import { combineReducers } from 'redux'
import authReducer from './AuthReducer'
import adminReducer from './AdminReducer'
import activityReducer from './ActivityReducer'
import notificationActivityReducer from './notificationActivityReducer'
import activityViewReducer from './activityViewReducer'

// ✅ NOUVEAUX REDUCERS LIBRARY
import libraryReducer from './LibraryReducer'
import notificationLibraryReducer from './notificationLibraryReducer'
import libraryViewReducer from './libraryViewReducer'

const rootReducer = combineReducers({
    authReducer, 
    adminReducer,
    activityReducer,
    notificationActivityReducer,
    activityViewReducer,
    // ✅ AJOUT DES REDUCERS LIBRARY
    libraryReducer,
    notificationLibraryReducer,
    libraryViewReducer
});

export default rootReducer;