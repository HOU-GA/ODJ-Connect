/*import axios from 'axios';

const API_URL = 'http://localhost:9843/api';

const userService = {
  // Récupérer les utilisateurs pour le chat
  getUsersForChat: () => {
    return axios.get(`${API_URL}/user/chat/users`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
  }
};

export default userService; */

/**********@ip******************************* */


import axios from 'axios';

// ✅ AJOUT: URL DYNAMIQUE POUR RÉSEAU LOCAL
const getAPIBaseURL = () => {
  const hostname = window.location.hostname;
  const port = '9843';
  
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `http://localhost:${port}/api`;
  } else if (hostname === '172.19.0.23' || hostname === '10.2.49.216') {
    return `http://${hostname}:${port}/api`;
  } else {
    return `http://${hostname}:${port}/api`;
  }
};

const API_URL = getAPIBaseURL();

console.log('📡 UserService - URL API:', API_URL);

const userService = {
  // Récupérer les utilisateurs pour le chat
  getUsersForChat: () => {
    return axios.get(`${API_URL}/user/chat/users`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
  },

  // ✅ AJOUT: NOUVELLE MÉTHODE - Récupérer les infos du serveur
  getServerInfo: () => {
    return axios.get(`${API_URL}/`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
  }
};

export default userService;