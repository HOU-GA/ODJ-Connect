// src/pages/AdminTransertJob/AdminTransfer.js - NOUVEAU FICHIER
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUsers } from '../../JS/actions/AdminAction';
import { getJobs } from '../../JS/actions/JobAction';
import JobTransferPanel from '../../components/admin/JobTransferPanel';
import './AdminTransfer.css';

const AdminTransfer = () => {
  const dispatch = useDispatch();
  
  const users = useSelector((state) => state.adminReducer.users);
  const jobs = useSelector((state) => state.jobReducer.jobs);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        await Promise.all([
          dispatch(getUsers()),
          dispatch(getJobs())
        ]);
        
      } catch (err) {
        setError("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [dispatch]);

  if (loading) {
    return (
      <div className="admin-transfer-loading">
        <div className="transfer-spinner"></div>
        <p>Chargement des données pour le transfert...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-transfer-error">
        <h3>❌ Erreur de chargement</h3>
        <p>{error}</p>
      </div>
    );
  }

  const usersData = users || [];
  const jobsData = jobs || [];

  if (usersData.length === 0) {
    return (
      <div className="admin-transfer-empty">
        <h3>⚠️ Aucun utilisateur trouvé</h3>
      </div>
    );
  }

  if (jobsData.length === 0) {
    return (
      <div className="admin-transfer-empty">
        <h3>⚠️ Aucun job trouvé</h3>
      </div>
    );
  }

  return (
    <div className="admin-transfer-container">
      <div className="admin-transfer-header">
        <h1>🔄 Transfert de Jobs</h1>
        <p>Changez le job d'un utilisateur</p>
        <div className="transfer-stats">
          <span className="stat-item"><strong>{usersData.length}</strong> utilisateurs</span>
          <span className="stat-item"><strong>{jobsData.length}</strong> jobs</span>
        </div>
      </div>

      <JobTransferPanel users={usersData} jobs={jobsData} />
    </div>
  );
};

export default AdminTransfer;