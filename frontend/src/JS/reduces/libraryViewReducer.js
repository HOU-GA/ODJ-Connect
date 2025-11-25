// src/JS/reduces/libraryViewReducer.js - MÊME STRUCTURE QUE activityViewReducer
const initialState = {
    libraryViews: [],
    unviewedLibraries: [],
    loading: false,
    error: null
};

const libraryViewReducer = (state = initialState, { type, payload }) => {
    switch (type) {
        case 'LOAD_Auth':
            return { ...state, loading: true };
        
        case 'GET_LIBRARY_VIEWS_SUCCESS':
            return { 
                ...state, 
                loading: false, 
                libraryViews: payload,
                error: null 
            };
        
        case 'GET_UNVIEWED_LIBRARIES_SUCCESS':
            return {
                ...state,
                loading: false,
                unviewedLibraries: payload,
                error: null
            };
        
        case 'MARK_LIBRARY_VIEWED_SUCCESS':
            return {
                ...state,
                unviewedLibraries: state.unviewedLibraries.filter(id => id !== payload.libraryId),
                error: null
            };
        
        case 'FAIL_AUTH':
            return { 
                ...state, 
                loading: false, 
                error: payload 
            };
        
        default:
            return state;
    }
};

export default libraryViewReducer;