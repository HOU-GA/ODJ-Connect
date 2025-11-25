// src/components/admin/JobTransferPanel.js - NOUVEAU FICHIER
import React, { useState } from 'react';
import { transferService } from '../../services/transferService';
import './JobTransferPanel.css';

const JobTransferPanel = ({ users = [], jobs = [] }) => {
  const [formData, setFormData] = useState({
    userId: '',
    newJobCode: ''
  });
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedNewJob, setSelectedNewJob] = useState(null);
  const [transferResult, setTransferResult] = useState(null);

  const handleUserSelect = (userId) => {
    const user = users.find(u => u._id === userId);
    setSelectedUser(user);
    setFormData(prev => ({ ...prev, userId }));
  };

  const handleJobSelect = (jobCode) => {
    const job = jobs.find(j => j.job_code === parseInt(jobCode));
    setSelectedNewJob(job);
    setFormData(prev => ({ ...prev, newJobCode: jobCode }));
  };

  const handleTransfer = async () => {
    if (!formData.userId || !formData.newJobCode) {
      alert('Veuillez sélectionner un utilisateur et un nouveau job');
      return;
    }

    try {
      setLoading(true);
      const result = await transferService.changeUserJob(
        formData.userId, 
        formData.newJobCode
      );
      
      setTransferResult(result);
      
      setSelectedUser(null);
      setSelectedNewJob(null);
      setFormData({ userId: '', newJobCode: '' });
      
      alert(`✅ Transfert réussi!`);
    } catch (error) {
      alert(`❌ Erreur lors du transfert: ${error.errors?.[0]?.msg || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-transfer-panel">
      <div className="transfer-form">
        <div className="form-section">
          <h3>1. Sélection de l'utilisateur</h3>
          <select 
            value={formData.userId} 
            onChange={(e) => handleUserSelect(e.target.value)}
            disabled={loading}
            className="form-select"
          >
            <option value="">Sélectionner un utilisateur</option>
            {users.map(user => (
              <option key={user._id} value={user._id}>
                {user.name} - {user.current_career_plan} (Job: {user.current_job_code})
              </option>
            ))}
          </select>

          {selectedUser && (
            <div className="user-info">
              <h4>Informations utilisateur:</h4>
              <p><strong>Nom:</strong> {selectedUser.name}</p>
              <p><strong>Email:</strong> {selectedUser.email_address}</p>
              <p><strong>Job actuel:</strong> {selectedUser.current_career_plan}</p>
            </div>
          )}
        </div>

        <div className="form-section">
          <h3>2. Sélection du nouveau job</h3>
          <select 
            value={formData.newJobCode} 
            onChange={(e) => handleJobSelect(e.target.value)}
            disabled={loading}
            className="form-select"
          >
            <option value="">Sélectionner un nouveau job</option>
            {jobs.map(job => (
              <option key={job._id} value={job.job_code}>
                {job.job_title} (Code: {job.job_code})
              </option>
            ))}
          </select>

          {selectedNewJob && (
            <div className="job-info">
              <h4>Nouveau job:</h4>
              <p><strong>Titre:</strong> {selectedNewJob.job_title}</p>
              <p><strong>Code:</strong> {selectedNewJob.job_code}</p>
            </div>
          )}
        </div>

        <div className="action-buttons">
          <button 
            onClick={handleTransfer}
            disabled={loading || !formData.userId || !formData.newJobCode}
            className="btn btn-transfer"
          >
            {loading ? 'Transfert en cours...' : '🔄 Exécuter Transfert'}
          </button>
        </div>

        {transferResult && (
          <div className="result-section">
            <h3>✅ Transfert Réussi</h3>
            <div className="transfer-details">
              <p><strong>Utilisateur:</strong> {transferResult.data?.user?.name}</p>
              <p><strong>Nouveau job:</strong> {transferResult.data?.transfer?.old_user?.new_job}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobTransferPanel;