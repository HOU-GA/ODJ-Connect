// src/JS/reduces/JobReducer.js - NOUVEAU FICHIER
import {
  LOAD_Auth,
  SUCCESS_Auth,
  FAIL_AUTH
} from '../../JS/actionTypes/AuthActionType';

const initialState = {
  jobs: [],
  currentJob: null,
  loading: false,
  error: null,
  success: false
};

const jobReducer = (state = initialState, action) => {
  switch (action.type) {
    case LOAD_Auth:
      return {
        ...state,
        loading: true,
        error: null,
        success: false
      };
    
    case SUCCESS_Auth:
      return {
        ...state,
        jobs: Array.isArray(action.payload) ? action.payload : state.jobs,
        loading: false,
        error: null,
        success: true
      };
    
    case FAIL_AUTH:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false
      };
    
    default:
      return state;
  }
};

export default jobReducer;