// src/services/transferService.js - VERSION AMÉLIORÉE
export const transferService = {
  // ✅ CHANGER LE JOB D'UN UTILISATEUR
  async changeUserJob(userId, newJobCode) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/transfer/admin/transfer', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId, newJobCode })
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw { errors: [{ msg: 'Erreur réseau' }] };
    }
  },

  // ✅ VÉRIFIER LES CONFLITS AVANT TRANSFERT
  async checkTransferConflicts(userId, newJobCode) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/transfer/admin/check-conflicts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId, newJobCode })
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw { errors: [{ msg: 'Erreur réseau' }] };
    }
  },

  // ✅ OBTENIR L'HISTORIQUE DES TRANSFERTS
  async getTransferHistory(userId) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/transfer/admin/transfer-history/${userId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw { errors: [{ msg: 'Erreur réseau' }] };
    }
  },

  // ✅ OBTENIR LES UTILISATEURS PAR JOB
  async getUsersByJob(jobCode) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/transfer/admin/job-users/${jobCode}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw { errors: [{ msg: 'Erreur réseau' }] };
    }
  }
};