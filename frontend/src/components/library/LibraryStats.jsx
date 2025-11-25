/*****************Ok mai il manque Stat Upload****************************** */
/*
// components/library/LibraryStats.jsx - VERSION CORRIGÉE
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Spinner, Badge } from 'react-bootstrap';
import './LibraryStats.css';

const LibraryStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState('');

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/library/stats/global', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        setStats(result.stats);
        setLastUpdate(new Date().toLocaleTimeString('ar-TN'));
      }
    } catch (error) {
      console.error('Erreur chargement statistiques:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    
    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Card className="stats-card mb-4">
        <Card.Body className="text-center py-4">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 mb-0">جاري تحميل الإحصائيات...</p>
        </Card.Body>
      </Card>
    );
  }

  if (!stats) return null;

  const statItems = [
    {
      title: '📚 إجمالي الوثائق',
      value: stats.totalDocuments,
      color: 'primary',
      description: 'عدد الوثائق في المكتبة'
    },
    {
      title: '👥 زيارات المكتبة',
      value: stats.totalLibraryViews,
      color: 'success', 
      description: 'مرة فتح المستخدمون المكتبة'
    },
    {
      title: '👁️ مشاهدات الملفات',
      value: stats.totalFileViews,
      color: 'info',
      description: 'مرة تم فتح أو تحميل ملف'
    },
    {
      title: '⬆️ عمليات الرفع',
      value: stats.totalUploads,
      color: 'warning',
      description: 'عدد الملفات المرفوعة'
    }
  ];

  return (
    <Card className="stats-card mb-4 animated-stats">
      <Card.Header className="stats-header d-flex justify-content-between align-items-center">
        <div>
          <h5 className="mb-0">
            📈 إحصائيات المكتبة الرقمية
          </h5>
          <small className="text-muted">
            آخر تحديث: {new Date(stats.lastUpdated).toLocaleString('ar-TN')}
          </small>
        </div>
        <Badge bg="light" text="dark" className="update-badge">
          🔄 {lastUpdate}
        </Badge>
      </Card.Header>
      
      <Card.Body>
        <Row>
          {statItems.map((item, index) => (
            <Col key={index} xs={6} md={3} className="mb-3">
              <div className={`stat-item stat-${item.color} text-center p-3`}>
                <div className="stat-value">
                  {item.value.toLocaleString('ar-TN')}
                </div>
                <div className="stat-title">
                  {item.title}
                </div>
                <div className="stat-description">
                  {item.description}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );
};

export default LibraryStats; */


/****************************************** */

// components/library/LibraryStats.jsx - VERSION TEMPS RÉEL
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Spinner, Badge, Button } from 'react-bootstrap';
import './LibraryStats.css';

const LibraryStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState('');

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/library/stats/global', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        setStats(result.stats);
        setLastUpdate(new Date().toLocaleTimeString('ar-TN'));
        console.log('📊 Stats mises à jour:', result.stats);
      }
    } catch (error) {
      console.error('Erreur chargement statistiques:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FORCER LE RECHARGEMENT APRÈS LES ACTIONS
  useEffect(() => {
    loadStats();
    
    // Écouter les événements personnalisés pour les mises à jour
    const handleLibraryUpdate = () => {
      console.log('🔄 Événement de mise à jour détecté, rechargement stats...');
      setTimeout(loadStats, 1000);
    };

    // Écouter les soumissions de formulaire
    const handleFormSubmit = () => {
      console.log('📝 Formulaire soumis, rechargement stats...');
      setTimeout(loadStats, 1500);
    };

    // Ajouter les écouteurs d'événements
    window.addEventListener('libraryUpdated', handleLibraryUpdate);
    window.addEventListener('libraryFormSubmitted', handleFormSubmit);
    
    // Rafraîchir toutes les 10 secondes pour le temps réel
    const interval = setInterval(loadStats, 10000);
    
    return () => {
      window.removeEventListener('libraryUpdated', handleLibraryUpdate);
      window.removeEventListener('libraryFormSubmitted', handleFormSubmit);
      clearInterval(interval);
    };
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadStats();
  };

  if (loading) {
    return (
      <Card className="stats-card mb-4">
        <Card.Body className="text-center py-4">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 mb-0">جاري تحميل الإحصائيات...</p>
        </Card.Body>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card className="stats-card mb-4">
        <Card.Body className="text-center py-4">
          <p className="text-muted">لا توجد إحصائيات متاحة</p>
          <Button variant="outline-primary" onClick={handleRefresh}>
            🔄 إعادة المحاولة
          </Button>
        </Card.Body>
      </Card>
    );
  }

  const statItems = [
    {
      title: '📚 إجمالي الوثائق',
      value: stats.totalDocuments,
      color: 'primary',
      description: 'عدد الوثائق في المكتبة'
    },
    {
      title: '👥 زيارات المكتبة',
      value: stats.totalLibraryViews,
      color: 'success', 
      description: 'كم مرة فتح المستخدمون المكتبة'
    },
    {
      title: '👁️ مشاهدات الملفات',
      value: stats.totalFileViews,
      color: 'info',
      description: 'عدد الملفات التي تم الاطلاع عليها'
    },
    {
      title: '⬆️ عمليات التحميل',
      value: stats.totalUploads,
      color: 'warning',
      description: 'عدد الملفات التي تم تحميلها'
    }
  ];

  return (
    <Card className="stats-card mb-4 animated-stats">
      <Card.Header className="stats-header d-flex justify-content-between align-items-center">
        <div>
          <h5 className="mb-0">
            📈 إحصائيات المكتبة الرقمية
          </h5>
          <small className="text-muted">
            آخر تحديث: {new Date(stats.lastUpdated).toLocaleString('ar-TN')}
          </small>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Badge bg="light" text="dark" className="update-badge">
            🔄 {lastUpdate}
          </Badge>
          <Button 
            variant="outline-secondary" 
            size="sm" 
            onClick={handleRefresh}
            disabled={loading}
          >
            {loading ? '...' : '🔄'}
          </Button>
        </div>
      </Card.Header>
      
      <Card.Body>
        <Row>
          {statItems.map((item, index) => (
            <Col key={index} xs={6} md={3} className="mb-3">
              <div className={`stat-item stat-${item.color} text-center p-3`}>
                <div className="stat-value">
                  {item.value.toLocaleString('ar-TN')}
                </div>
                <div className="stat-title">
                  {item.title}
                </div>
                <div className="stat-description">
                  {item.description}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );
};

export default LibraryStats;