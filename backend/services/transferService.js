// src/services/transferService.js - VERSION SIMPLIFIÉE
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
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('❌ Erreur changeUserJob:', error);
      throw { errors: [{ msg: 'Erreur réseau: ' + error.message }] };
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
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('❌ Erreur checkTransferConflicts:', error);
      throw { errors: [{ msg: 'Erreur réseau: ' + error.message }] };
    }
  }
};