// src/JS/actions/JobAction.js - NOUVEAU FICHIER
import {
  LOAD_Auth,
  SUCCESS_Auth,
  FAIL_AUTH
} from '../../JS/actionTypes/AuthActionType';

// ✅ UNIQUEMENT POUR OBTENIR LES JOBS
export const getJobs = () => async (dispatch) => {
  try {
    console.log('🔄 Action: Chargement des jobs...');
    
    dispatch({ type: LOAD_Auth });
    
    const token = localStorage.getItem('token');
    const response = await fetch('/api/job/all', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    if (data.success) {
      dispatch({
        type: SUCCESS_Auth,
        payload: data.jobs
      });
      console.log('✅ Jobs chargés avec succès:', data.jobs?.length || 0);
    } else {
      dispatch({
        type: FAIL_AUTH,
        payload: data.errors?.[0]?.msg || 'Erreur inconnue'
      });
    }
  } catch (error) {
    console.error('❌ Erreur getJobs:', error);
    dispatch({
      type: FAIL_AUTH,
      payload: 'Erreur serveur lors du chargement des jobs'
    });
  }
};