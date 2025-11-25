

/*********************OK FINIS************************* */


// pages/activities/Activities.jsx - VERSION COMPLÈTE AVEC SECTIONS EN PLEINE LARGEUR
/*
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Container, Button, Alert, Modal, Spinner } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { 
  getFilteredActivities, 
  searchActivities, 
  deleteActivity, 
  clearActivityErrors, 
  clearActivitySuccess 
} from '../../JS/actions/ActivityAction'
import { current } from '../../JS/actions/AuthAction'
import { getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'
import ActivityForm from './ActivityForm'
import ActivityCard from '../../components/activity/ActivityCard'
import AdvancedFilters from '../../components/AdvancedFilters/AdvancedFilters'
import Avatar from '../../components/Avatar/Avatar'
import './Activities.css'

const Activities = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const activity = useSelector(state => state.activityReducer)
  const auth = useSelector(state => state.authReducer)
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)

  const [forceRefresh, setForceRefresh] = useState(0)
  const [deletingActivityId, setDeletingActivityId] = useState(null)
  
  // ✅ RÉFÉRENCES CRITIQUES POUR ÉVITER LES BOUCLES
  const isInitialLoad = useRef(true)
  const lastSearchParams = useRef(null)
  const isSearching = useRef(false)
  
  // ✅ DÉTECTION SIMPLE DU RÔLE ADMIN
  const isAdmin = () => {
    const user = auth.user || auth.currentUser;
    return user?.role === 'admin' || auth.role === 'admin';
  };
  
  const adminStatus = isAdmin();

  const [showForm, setShowForm] = useState(false)
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState('all')
  const [appliedFilters, setAppliedFilters] = useState({})
  const [editingActivity, setEditingActivity] = useState(null)

  const currentUserId = auth.user?._id || auth.user?.id || auth.userId

  // ✅ CHARGEMENT DES DONNÉES UTILISATEUR (UNE SEULE FOIS)
  useEffect(() => {
    if (auth.isAuth && !auth.user?.role) {
      dispatch(current())
    }
  }, [auth.isAuth, auth.user?.role, dispatch])

  // ✅ CHARGEMENT DU COMPTEUR D'ACTIVITÉS NON CONSULTÉES (UNE SEULE FOIS)
  useEffect(() => {
    if (auth.isAuth) {
      dispatch(getUnviewedActivitiesCount());
    }
  }, [dispatch, auth.isAuth]);

  // ✅ EFFACER LES ERREURS ET SUCCÈS AU CHARGEMENT (UNE SEULE FOIS)
  useEffect(() => {
    dispatch(clearActivityErrors());
    dispatch(clearActivitySuccess());
  }, [dispatch]);

  // ✅ FONCTION POUR GÉRER LA MODIFICATION
  const handleEditActivity = (activityToEdit) => {
    if (!activityToEdit || !activityToEdit._id) {
      alert('Erreur: Impossible de modifier cette activité');
      return;
    }
    setEditingActivity(activityToEdit);
    setShowForm(true);
  };

  // ✅ FONCTION CORRIGÉE POUR GÉRER LA SUPPRESSION
  const handleDeleteActivity = async (activityId) => {
    if (!adminStatus) {
      alert('❌ يجب أن تكون مسؤولاً لحذف الأنشطة');
      return;
    }
    
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا النشاط؟')) {
      setDeletingActivityId(activityId);
      
      try {
        const result = await dispatch(deleteActivity(activityId));
        
        if (result && result.success) {
          console.log('✅ Activité supprimée avec succès:', activityId);
          
          // ✅ FORCER LE RECHARGEMENT DES ACTIVITÉS
          handleForceRefresh();
          
          // ✅ EFFACER LES MESSAGES DE SUCCÈS APRÈS 3 SECONDES
          setTimeout(() => {
            dispatch(clearActivitySuccess());
          }, 3000);
        }
      } catch (error) {
        console.error('❌ Erreur lors de la suppression:', error);
        alert('❌ حدث خطأ أثناء حذف النشاط');
      } finally {
        setDeletingActivityId(null);
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingActivity(null);
  };

  // ✅ REDIRECTION SI NON AUTHENTIFIÉ
  useEffect(() => {
    if (!auth.isAuth) {
      navigate('/login')
    }
  }, [auth.isAuth, navigate])

  // ✅ FONCTION DE FILTRAGE SIMPLIFIÉE
  const checkIfUserIsIdentified = useCallback((activityItem, userId) => {
    if (!activityItem.identified_users || !Array.isArray(activityItem.identified_users)) {
      return false;
    }
    
    return activityItem.identified_users.some(identifiedUser => {
      if (typeof identifiedUser === 'object' && identifiedUser !== null) {
        const identifiedUserId = identifiedUser.user?._id || identifiedUser.user || identifiedUser._id;
        return identifiedUserId === userId;
      } else {
        return identifiedUser === userId;
      }
    });
  }, []);

  // ✅ FILTRAGE DES ACTIVITÉS (EXCLURE LES PRIVÉES)
  const filterActivitiesByVisibility = useCallback((activities, userId) => {
    if (!activities || activities.length === 0) {
      return [];
    }

    // ✅ ADMIN VOIT TOUTES LES ACTIVITÉS (sauf les privées)
    if (adminStatus) {
      return activities.filter(a => a.visibility !== 'خاص');
    }

    // ✅ LOGIQUE NORMALE POUR LES UTILISATEURS NON-ADMIN (exclure les privées)
    return activities.filter(activityItem => {
      // ✅ EXCLURE TOUTES LES ACTIVITÉS PRIVÉES
      if (activityItem.visibility === 'خاص') {
        return false;
      }

      const isOwner = activityItem.user?._id === userId || activityItem.user === userId;
      if (isOwner) {
        return true;
      }

      switch (activityItem.visibility) {
        case 'عام':
          return true;
        case 'مستخدمين محددين':
          return checkIfUserIsIdentified(activityItem, userId);
        default:
          return false;
      }
    });
  }, [adminStatus, checkIfUserIsIdentified]);

  // ✅ FONCTION DE CHARGEMENT CORRIGÉE - SANS BOUCLES
  const loadActivities = useCallback(async (force = false) => {
    if (!auth.isAuth || isSearching.current) return;

    const searchParams = {
        viewMode: viewMode,
        page: currentPage,
        ...appliedFilters
    };

    const paramsString = JSON.stringify(searchParams);
    if (!force && lastSearchParams.current === paramsString) {
        console.log('🟢 Paramètres identiques - Pas de nouvel appel');
        return;
    }

    lastSearchParams.current = paramsString;
    isSearching.current = true;

    console.log('🟢 CHARGEMENT ACTIVITÉS:', searchParams);

    try {
        // ✅ AJOUTER UN TIMEOUT DE SÉCURITÉ
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Timeout')), 10000); // 10 secondes
        });

        await Promise.race([
            dispatch(searchActivities(searchParams)),
            timeoutPromise
        ]);
        
    } catch (error) {
        console.error('❌ Erreur chargement activités:', error);
        // ✅ FORCER LA RÉINITIALISATION SI ERREUR
        dispatch(clearActivityErrors());
    } finally {
        isSearching.current = false;
    }
  }, [dispatch, viewMode, currentPage, appliedFilters, auth.isAuth]);

  // ✅ EFFET DE SÉCURITÉ - RÉINITIALISER SI CHARGEMENT BLOQUÉ
  useEffect(() => {
    if (activity.loadActivity) {
        const safetyTimer = setTimeout(() => {
            console.log('🛡️ Sécurité: Réinitialisation automatique du chargement');
            dispatch(clearActivityErrors());
            // Forcer le rechargement
            setForceRefresh(prev => prev + 1);
        }, 15000); // 15 secondes

        return () => clearTimeout(safetyTimer);
    }
  }, [activity.loadActivity, dispatch]);

  // ✅ CHARGEMENT INITIAL UNE SEULE FOIS
  useEffect(() => {
    if (auth.isAuth && isInitialLoad.current) {
      console.log('🟢 CHARGEMENT INITIAL');
      loadActivities(true);
      isInitialLoad.current = false;
    }
  }, [auth.isAuth, loadActivities]);

  // ✅ CHARGEMENT QUAND LES FILTRES CHANGENT - AVEC DÉLAI
  useEffect(() => {
    if (auth.isAuth && !isInitialLoad.current) {
      console.log('🟢 FILTRES MODIFIÉS - Rechargement programmé');
      const timer = setTimeout(() => {
        loadActivities();
      }, 500); // Délai plus long pour éviter les boucles

      return () => clearTimeout(timer);
    }
  }, [viewMode, currentPage, appliedFilters, auth.isAuth, loadActivities]);

  const handleFiltersApplied = (filters) => {
    console.log('🔍 Filtres appliqués:', filters);
    setAppliedFilters(filters);
    setCurrentPage(1);
    setShowFiltersModal(false);
  };

  const handleViewModeChange = (newViewMode) => {
    console.log('👁️ Changement mode vue:', newViewMode);
    setViewMode(newViewMode);
    setCurrentPage(1);
    setAppliedFilters({});
  };

  const handleResetFilters = () => {
    console.log('🔄 Réinitialisation filtres');
    setAppliedFilters({});
    setCurrentPage(1);
    setViewMode('all');
  };

  // ✅ BOUTON ACTUALISATION - CORRECTION CRITIQUE
  const handleForceRefresh = useCallback(() => {
    console.log('🔄 ACTUALISATION MANUELLE');
    
    // ✅ RÉINITIALISER TOUTES LES RÉFÉRENCES
    lastSearchParams.current = null;
    isInitialLoad.current = true;
    
    // ✅ ACTUALISER LES DONNÉES
    dispatch(getUnviewedActivitiesCount());
    
    // ✅ FORCER LE RECHARGEMENT DES ACTIVITÉS
    setTimeout(() => {
      loadActivities(true);
    }, 100);
  }, [dispatch, loadActivities]);

  // ✅ BOUTON FILTRES - CORRECTION CRITIQUE
  const handleShowFilters = () => {
    console.log('🔍 OUVERTURE MODALE FILTRES');
    setShowFiltersModal(true);
  };

  const getActivitiesToDisplay = useCallback(() => {
    let activities = activity.activities || [];
    
    // ✅ FILTRER L'ACTIVITÉ EN COURS DE SUPPRESSION
    if (deletingActivityId) {
      activities = activities.filter(activityItem => activityItem._id !== deletingActivityId);
    }
    
    // ✅ APPLIQUER LE FILTRAGE (EXCLURE LES PRIVÉES)
    if (activities.length > 0) {
      activities = filterActivitiesByVisibility(activities, currentUserId);
    }
    
    return activities;
  }, [activity.activities, filterActivitiesByVisibility, currentUserId, deletingActivityId]);

  const activitiesToDisplay = getActivitiesToDisplay();

  // ✅ FONCTION POUR COMPTER "تم تحديدي فيها" (SANS LES PRIVÉES)
  const countIdentifiedActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(activityItem => 
      checkIfUserIsIdentified(activityItem, currentUserId)
    ).length;
  }, [activity.activities, currentUserId, checkIfUserIsIdentified]);

  // ✅ NOUVELLE FONCTION : COMPTER LES ACTIVITÉS PAR VISIBILITÉ AVEC SÉPARATION COMPLÈTE
  const countActivitiesByVisibility = useCallback(() => {
    const allActivities = activity.activities || [];
    
    // ✅ COMPTER LES ACTIVITÉS PRIVÉES SÉPARÉMENT
    const privateActivities = allActivities.filter(a => a.visibility === 'خاص');
    
    // ✅ ACTIVITÉS NON-PRIVÉES (pour les autres statistiques)
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    // ✅ ADMIN : COMPTE TOUTES LES ACTIVITÉS NON-PRIVÉES
    if (adminStatus) {
      const publicActivities = nonPrivateActivities.filter(a => a.visibility === 'عام').length;
      const specificUsersActivities = nonPrivateActivities.filter(a => a.visibility === 'مستخدمين محددين').length;
      
      return {
        // ✅ TOTAL GÉNÉRAL (sans les privées)
        total: nonPrivateActivities.length,
        public: publicActivities,
        specificUsers: specificUsersActivities,
        // ✅ ACTIVITÉS PRIVÉES (séparées)
        private: privateActivities.length
      };
    }
    
    // ✅ UTILISATEUR NORMAL : COMPTE SEULEMENT CE QU'IL PEUT VOIR (sans les privées)
    const userNonPrivateActivities = nonPrivateActivities.filter(activityItem => {
      const isOwner = activityItem.user?._id === currentUserId || activityItem.user === currentUserId;
      if (isOwner) return true;
      
      switch (activityItem.visibility) {
        case 'عام':
          return true;
        case 'مستخدمين محددين':
          return checkIfUserIsIdentified(activityItem, currentUserId);
        default:
          return false;
      }
    });
    
    const publicActivities = userNonPrivateActivities.filter(a => a.visibility === 'عام').length;
    const specificUsersActivities = userNonPrivateActivities.filter(a => a.visibility === 'مستخدمين محددين').length;
    
    // ✅ MES ACTIVITÉS PRIVÉES (séparées)
    const myPrivateActivities = privateActivities.filter(a => 
      a.user?._id === currentUserId || a.user === currentUserId
    ).length;
    
    return {
      // ✅ TOTAL GÉNÉRAL (sans mes privées)
      total: userNonPrivateActivities.length,
      public: publicActivities,
      specificUsers: specificUsersActivities,
      // ✅ MES ACTIVITÉS PRIVÉES (séparées)
      private: myPrivateActivities
    };
  }, [activity.activities, adminStatus, currentUserId, checkIfUserIsIdentified]);

  const visibilityStats = countActivitiesByVisibility();

  // ✅ FONCTION POUR COMPTER "أنشطتي فقط" (SANS LES PRIVÉES)
  const countMyActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(a => 
      a.user?._id === currentUserId || a.user === currentUserId
    ).length;
  }, [activity.activities, currentUserId]);

  // ✅ FONCTION POUR COMPTER "عامة فقط" (SANS LES PRIVÉES)
  const countPublicActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(a => a.visibility === 'عام').length;
  }, [activity.activities]);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS "قيد التنفيذ" (SANS LES PRIVÉES)
  const isActivityInProgress = useCallback((activityItem) => {
    if (!activityItem.start_date || !activityItem.end_date) return false
    const now = new Date()
    const start = new Date(activityItem.start_date)
    const end = new Date(activityItem.end_date)
    return now >= start && now <= end
  }, []);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS "مكتمل" (SANS LES PRIVÉES)
  const isActivityCompleted = useCallback((activityItem) => {
    if (!activityItem.end_date) return false
    const now = new Date()
    const end = new Date(activityItem.end_date)
    return now > end
  }, []);

  // ✅ MISE À JOUR DES STATISTIQUES (EXCLURE LES PRIVÉES)
  const getStats = useCallback(() => {
    // ✅ FILTRER LES ACTIVITÉS POUR EXCLURE LES PRIVÉES
    const nonPrivateActivities = activitiesToDisplay.filter(a => a.visibility !== 'خاص');
    
    const total = nonPrivateActivities.length
    const inProgress = nonPrivateActivities.filter(a => isActivityInProgress(a)).length
    const completed = nonPrivateActivities.filter(a => isActivityCompleted(a)).length
    
    // ✅ NOUVELLES CATÉGORIES (sans les privées)
    const administrative = nonPrivateActivities.filter(a => a.general_activity === 'العمل الإداري').length
    const fieldWork = nonPrivateActivities.filter(a => a.general_activity === 'العمل الميداني').length
    const meetings = nonPrivateActivities.filter(a => a.general_activity === 'الإجتماعات').length
    const inspections = nonPrivateActivities.filter(a => a.general_activity === 'التفقدات').length
    const training = nonPrivateActivities.filter(a => a.general_activity === 'التكوين').length
    const other = nonPrivateActivities.filter(a => a.general_activity === 'نشاط آخر').length
    
    const identified = countIdentifiedActivitiesOnly()
    
    return { 
      total, 
      inProgress, 
      completed, 
      administrative,
      fieldWork,
      meetings, 
      inspections, 
      training,
      other,
      identified 
    }
  }, [activitiesToDisplay, isActivityInProgress, isActivityCompleted, countIdentifiedActivitiesOnly]);

  const stats = getStats()

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS NON CONSULTÉES (SANS LES PRIVÉES)
  const countUnviewedActivitiesOnly = useCallback(() => {
    // Cette fonction dépend de votre implémentation backend
    // Elle devrait déjà exclure les activités privées
    return activityUnviewedCount;
  }, [activityUnviewedCount]);

  const getViewModeText = () => {
    const baseText = {
      'all': adminStatus ? '📁 عرض جميع الأنشطة (المسؤول)' : '📁 عرض جميع الأنشطة',
      'my': '👤 عرض أنشطتي فقط', 
      'identified': `🎯 عرض الأنشطة التي تم تحديدي فيها (${stats.identified})`,
      'public': '🌍 عرض الأنشطة العامة فقط'
    }[viewMode] || '📁 عرض الأنشطة';

    return baseText;
  }

  const getEmptyStateText = () => {
    switch (viewMode) {
      case 'my': 
        return { icon: '👤', title: 'لا توجد أنشطة خاصة بك', description: 'ابدأ بنشر أول نشاط لك لمشاركة أعمالك مع الزملاء' };
      case 'identified':
        return { icon: '🎯', title: 'لا توجد أنشطة تم تحديدك فيها', description: 'سيظهر هنا الأنشطة التي تم تحديدك فيها من قبل الآخرين' };
      case 'public':
        return { icon: '🌍', title: 'لا توجد أنشطة عامة', description: 'لا توجد أنشطة عامة متاحة حالياً' };
      default:
        return { 
          icon: '📝', 
          title: adminStatus ? 'لا توجد أنشطة في النظام' : 'لا توجد أنشطة', 
          description: adminStatus ? 'لا توجد أنشطة منشورة في النظام حالياً' : 'ابدأ بنشر أول نشاط في النظام' 
        };
    }
  }

  if (!auth.isAuth) {
    return (
      <Container className="mt-5">
        <Alert variant="warning" className="text-center">
          يرجى تسجيل الدخول للوصول إلى الأنشطة
        </Alert>
      </Container>
    )
  }

  const emptyState = getEmptyStateText();

  return (
    <div className="activities-page">
      <Modal 
        show={showFiltersModal} 
        onHide={() => setShowFiltersModal(false)} 
        size="lg"
        className="advanced-filters-modal"
        dir="rtl"
      >
        <Modal.Header closeButton>
          <Modal.Title>🔍 خيارات البحث المتقدم</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <AdvancedFilters 
            onFiltersApplied={handleFiltersApplied}
            onCancel={() => setShowFiltersModal(false)}
          />
        </Modal.Body>
      </Modal>

      <header className="professional-header">
        <div className="header-content">
          <div className="header-title">
            <h1>📋 جدار الأنشطة</h1>
            <span className="badge">النظام المهني</span>
            {adminStatus && <span className="badge admin-badge">👑 المسؤول</span>}
            
            {/* ✅ BOUTON ACTUALISATION CORRIGÉ *//*}
            <Button 
              variant="outline-warning" 
              size="sm" 
              onClick={handleForceRefresh}
              className="refresh-btn"
              disabled={activity.loadActivity || isSearching.current}
            >
              {activity.loadActivity ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  جاري التحديث... ({Math.floor((forceRefresh % 3) + 1)})
                </>
              ) : (
                '🔄 تحديث البيانات'
              )}
            </Button>
          </div>
          
          <div className="header-actions">
            {/* ✅ BOUTON FILTRES CORRIGÉ *//*}
            <div className="filter-btn-wrapper">
              <Button 
                variant="outline-primary" 
                onClick={handleShowFilters}
                className="filter-btn with-notification"
                disabled={isSearching.current}
              >
                🔍 خيارات البحث
                {activityUnviewedCount > 0 && (
                  <div 
                    className={`notification-badge ${activityUnviewedCount > 9 ? 'double-digit' : ''} ${activityUnviewedCount > 20 ? 'high-count' : ''}`}
                    title={`${activityUnviewedCount} أنشطة جديدة`}
                  >
                    <span className="blinking-red-circle">🔴</span>
                    <span className="notification-count">
                      {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
                    </span>
                  </div>
                )}
              </Button>
            </div>

            <Button 
              variant="primary" 
              onClick={() => {
                setEditingActivity(null);
                setShowForm(true);
              }}
              className="add-activity-btn"
              disabled={isSearching.current}
            >
              + نشاط جديد
            </Button>
          </div>
        </div>
      </header>

      {adminStatus && (
        <Alert variant="info" className="admin-banner">
          <div className="admin-banner-content">
            <strong>👑 وضع المسؤول نشط</strong> 
            <span className="admin-permissions">- يمكنك رؤية وتعديل وحذف جميع الأنشطة في النظام</span>
          </div>
        </Alert>
      )}

      {/* ✅ AFFICHAGE DES MESSAGES DE SUCCÈS *//*}
      {activity.success && activity.success.length > 0 && (
        <Alert variant="success" className="mx-3 mt-3">
          {Array.isArray(activity.success) 
            ? activity.success.map((msg, index) => (
                <div key={index}>{msg.msg || msg}</div>
              ))
            : activity.success
          }
        </Alert>
      )}

      {/* ✅ AFFICHAGE DES ERREURS *//*}
      {activity.errors && activity.errors.length > 0 && (
        <Alert variant="danger" className="mx-3 mt-3">
          <ul className="mb-0">
            {activity.errors.map((error, index) => (
              <li key={index}>{error.msg || error}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="activities-container">
        <aside className="sidebar-left">
          <div className="view-mode-section">
            <h3>👁️ عرض الأنشطة</h3>
            <button 
              className={`view-mode-btn ${viewMode === 'all' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('all')}
              disabled={isSearching.current}
            >
              {adminStatus ? '📁 جميع الأنشطة (المسؤول)' : '📁 جميع الأنشطة'}
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'my' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('my')}
              disabled={isSearching.current}
            >
              👤 أنشطتي فقط
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'identified' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('identified')}
              disabled={isSearching.current}
            >
              🎯 تم تحديدي فيها ({stats.identified})
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'public' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('public')}
              disabled={isSearching.current}
            >
              🌍 عامة فقط
            </button>
          </div>

          {/* ✅ SECTION : إحصائيات النشر - VERSION PLEINE LARGEUR *//*}

{/* ✅ SECTION : إحصائيات النشر - VERSION COMPACTE *//*}

{/* ✅ SECTION : إحصائيات النشر - VERSION COMPACTE *//*}
<div>
  <h3>📊 إحصائيات النشر</h3>
 
  <div className="stats-grid compact-grid">
    {/* ✅ جميع الأنشطة (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon total">📈</div>

        <div className="stat-text compact-text">
          <span className="stat-label compact-label">جميع الأنشطة</span>
         
          <span className="stat-value compact-value">{visibilityStats.total}</span>

        </div>
      </div>
          </div>

    {/* ✅ أنشطتي فقط (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{background: '#e8f5e8' }}>👤</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">أنشطتي فقط</span>
          <span className="stat-value compact-value">{countMyActivitiesOnly()}</span>
        </div>
      </div>
    </div>

    {/* ✅ تم تحديدي فيها (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{background: '#fff3cd' }}>🎯</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">تم تحديدي فيها</span>
          <span className="stat-value compact-value">{countIdentifiedActivitiesOnly()}</span>
        </div>
      </div>
    </div>

    {/* ✅ عامة فقط (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{background: '#d1ecf1' }}>🌍</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">عامة فقط</span>
          <span className="stat-value compact-value">{countPublicActivitiesOnly()}</span>
        </div>
      </div>
    </div>

    {/* ✅ الأنشطة الخاصة (SÉPARÉES) *//*}
    <div className="stat-item compact-item private-stats">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{background: '#f8d7da' }}>🔒</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">الأنشطة الخاصة</span>
          <span className="stat-value compact-value">{visibilityStats.private}</span>
        </div>
      </div>
    </div>
  </div>
</div>

{/* ✅ INDICATEUR DE SÉPARATION *//*}
<div className="separation-indicator compact-section mt-3 p-2 bg-light border rounded">
  <div className="d-flex align-items-center justify-content-center">
    <span className="text-muted small">
      <strong>💡 ملاحظة:</strong> الأنشطة الخاصة ({visibilityStats.private}) محسوبة بشكل منفصل ولا تدخل في الإحصائيات الأخرى
    </span>
  </div>
</div>

{/* ✅ SECTION : إحصائيات التقدم - VERSION COMPACTE *//*}
<div>
  <h3>📊 إحصائيات التقدم</h3>
  <div className="stats-grid compact-grid">
    {/* ✅ الأنشطة المعروضة (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon total">📈</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">الأنشطة المعروضة</span>
          <span className="stat-value compact-value">{stats.total}</span>
        </div>
      </div>
    </div>

    {/* ✅ قيد التنفيذ (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon progress">🔄</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">قيد التنفيذ</span>
          <span className="stat-value compact-value">{stats.inProgress}</span>
        </div>
      </div>
    </div>

    {/* ✅ مكتمل (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon completed">✅</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">مكتمل</span>
          <span className="stat-value compact-value">{stats.completed}</span>
        </div>
      </div>
    </div>
    
    {/* ✅ CATÉGORIES D'ACTIVITÉS (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{background: '#e3f2fd' }}>📋</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">العمل الإداري</span>
          <span className="stat-value compact-value">{stats.administrative}</span>
        </div>
      </div>
    </div>

    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{background: '#f3e5f5' }}>🌐</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">العمل الميداني</span>
          <span className="stat-value compact-value">{stats.fieldWork}</span>
        </div>
      </div>
    </div>

    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon meetings">🤝</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">الإجتماعات</span>
          <span className="stat-value compact-value">{stats.meetings}</span>
        </div>
      </div>
    </div>

    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon inspections">🔍</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">التفقدات</span>
          <span className="stat-value compact-value">{stats.inspections}</span>
        </div>
      </div>
    </div>

    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon training">🎓</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">التكوين</span>
          <span className="stat-value compact-value">{stats.training}</span>
        </div>
      </div>
    </div>

    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{background: '#fff3e0' }}>🔧</div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">نشاط آخر</span>
          <span className="stat-value compact-value">{stats.other}</span>
        </div>
      </div>
    </div>
    
    {/* ✅ أنشطة جديدة (SANS les privées) *//*}
    <div className="stat-item compact-item">
      <div className="stat-info compact-info">
        <div className="stat-icon compact-icon" style={{ color: countUnviewedActivitiesOnly() > 0 ? '#dc3545' : '#6c757d' }}>
          {countUnviewedActivitiesOnly() > 0 ? '🔴' : '⚪'}
        </div>
        <div className="stat-text compact-text">
          <span className="stat-label compact-label">أنشطة جديدة</span>
          <span className="stat-value compact-value" style={{ color: countUnviewedActivitiesOnly() > 0 ? '#dc3545' : '#6c757d' }}>
            {countUnviewedActivitiesOnly()}
          </span>
        </div>
      </div>
    </div>
  </div>
</div>

      </aside>

        <main className="activities-feed">
          <div className="view-mode-indicator">
            <div className="view-mode-info">
              <span className="view-mode-text">{getViewModeText()}</span>
              {(Object.keys(appliedFilters).length > 0 || viewMode !== 'all') && (
                <div className="filters-status">
                  <span className="filters-applied-badge">🔍 فلاتر مطبقة</span>
                  <Button 
                    variant="outline-secondary" 
                    size="sm" 
                    onClick={handleResetFilters} 
                    className="reset-filters-btn"
                    disabled={isSearching.current}
                  >
                    إعادة التعيين
                  </Button>
                </div>
              )}
            </div>
            <span className="activities-count">{activitiesToDisplay.length} </span>
          </div>

          <div className="publish-section">
            <div className="publish-header">
              <Avatar 
                src={auth.user?.profile_picture} 
                alt={auth.user?.name} 
                className="user-avatar-publish" 
                size="md" 
              />
              <div 
                className="publish-input" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                ما الذي تريد نشره اليوم؟ {auth.user?.name}
                {adminStatus && <span className="admin-indicator"> 👑</span>}
              </div>
            </div>
            <div className="publish-actions">
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>📋</span>
                <span>العمل الإداري</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🌐</span>
                <span>العمل الميداني</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🤝</span>
                <span>الإجتماعات</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🔍</span>
                <span>التفقدات</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🎓</span>
                <span>التكوين</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🔧</span>
                <span>نشاط آخر</span>
              </div>
            </div>
          </div>

          {activity.loadActivity && activitiesToDisplay.length === 0 ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p className="loading-text">جاري تحميل الأنشطة...</p>
            </div>
          ) : activitiesToDisplay.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{emptyState.icon}</div>
              <h3 className="empty-title">{emptyState.title}</h3>
              <p className="empty-description">{emptyState.description}</p>
              {viewMode === 'all' && (
                <Button 
                  variant="primary" 
                  onClick={() => { setEditingActivity(null); setShowForm(true); }}
                >
                  نشر أول نشاط
                </Button>
              )}
            </div>
          ) : (
            <>
              {activitiesToDisplay.map(activityItem => (
                <ActivityCard 
                  key={activityItem._id} 
                  activity={activityItem} 
                  isUserIdentified={checkIfUserIsIdentified(activityItem, currentUserId)}
                  onEdit={handleEditActivity}
                  isAdmin={adminStatus}
                  onDelete={handleDeleteActivity}
                  currentUserId={currentUserId}
                  isDeleting={deletingActivityId === activityItem._id}
                />
              ))}
              
              {activity.pagination && currentPage < activity.pagination.pages && (
                <div className="text-center mt-4">
                  <Button 
                    variant="outline-primary" 
                    onClick={() => setCurrentPage(prev => prev + 1)} 
                    disabled={activity.loadActivity || isSearching.current}
                  >
                    {activity.loadActivity ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        جاري التحميل...
                      </>
                    ) : (
                      'تحميل المزيد'
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <ActivityForm 
        show={showForm} 
        onHide={handleCloseForm} 
        activityToEdit={editingActivity}
        onSuccess={() => {
          handleForceRefresh();
        }}
      />
    </div>
  )
}

export default Activities */

/************OKKKK************************************** */

// pages/activities/Activities.jsx - VERSION CORRIGÉE
/*
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Container, Button, Alert, Modal, Spinner } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { 
  getFilteredActivities, 
  searchActivities, 
  deleteActivity, 
  clearActivityErrors, 
  clearActivitySuccess 
} from '../../JS/actions/ActivityAction'
import { current } from '../../JS/actions/AuthAction'
import { getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'
import ActivityForm from './ActivityForm'
import ActivityCard from '../../components/activity/ActivityCard'
import AdvancedFilters from '../../components/AdvancedFilters/AdvancedFilters'
import Avatar from '../../components/Avatar/Avatar'
import './Activities.css'

const Activities = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const activity = useSelector(state => state.activityReducer)
  const auth = useSelector(state => state.authReducer)
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)

  const [forceRefresh, setForceRefresh] = useState(0)
  const [deletingActivityId, setDeletingActivityId] = useState(null)
  
  // ✅ RÉFÉRENCES CRITIQUES POUR ÉVITER LES BOUCLES
  const isInitialLoad = useRef(true)
  const lastSearchParams = useRef(null)
  const isSearching = useRef(false)
  
  // ✅ DÉTECTION SIMPLE DU RÔLE ADMIN
  const isAdmin = () => {
    const user = auth.user || auth.currentUser;
    return user?.role === 'admin' || auth.role === 'admin';
  };
  
  const adminStatus = isAdmin();

  const [showForm, setShowForm] = useState(false)
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState('all')
  const [appliedFilters, setAppliedFilters] = useState({})
  const [editingActivity, setEditingActivity] = useState(null)

  const currentUserId = auth.user?._id || auth.user?.id || auth.userId

  // ✅ CHARGEMENT DES DONNÉES UTILISATEUR (UNE SEULE FOIS)
  useEffect(() => {
    if (auth.isAuth && !auth.user?.role) {
      dispatch(current())
    }
  }, [auth.isAuth, auth.user?.role, dispatch])

  // ✅ CHARGEMENT DU COMPTEUR D'ACTIVITÉS NON CONSULTÉES (UNE SEULE FOIS)
  useEffect(() => {
    if (auth.isAuth) {
      dispatch(getUnviewedActivitiesCount());
    }
  }, [dispatch, auth.isAuth]);

  // ✅ EFFACER LES ERREURS ET SUCCÈS AU CHARGEMENT (UNE SEULE FOIS)
  useEffect(() => {
    dispatch(clearActivityErrors());
    dispatch(clearActivitySuccess());
  }, [dispatch]);

  // ✅ FONCTION POUR GÉRER LA MODIFICATION
  const handleEditActivity = (activityToEdit) => {
    if (!activityToEdit || !activityToEdit._id) {
      alert('Erreur: Impossible de modifier cette activité');
      return;
    }
    setEditingActivity(activityToEdit);
    setShowForm(true);
  };

  // ✅ FONCTION CORRIGÉE POUR GÉRER LA SUPPRESSION
  const handleDeleteActivity = async (activityId) => {
    if (!adminStatus) {
      alert('❌ يجب أن تكون مسؤولاً لحذف الأنشطة');
      return;
    }
    
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا النشاط؟')) {
      setDeletingActivityId(activityId);
      
      try {
        const result = await dispatch(deleteActivity(activityId));
        
        if (result && result.success) {
          console.log('✅ Activité supprimée avec succès:', activityId);
          
          // ✅ FORCER LE RECHARGEMENT DES ACTIVITÉS
          handleForceRefresh();
          
          // ✅ EFFACER LES MESSAGES DE SUCCÈS APRÈS 3 SECONDES
          setTimeout(() => {
            dispatch(clearActivitySuccess());
          }, 3000);
        }
      } catch (error) {
        console.error('❌ Erreur lors de la suppression:', error);
        alert('❌ حدث خطأ أثناء حذف النشاط');
      } finally {
        setDeletingActivityId(null);
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingActivity(null);
  };

  // ✅ REDIRECTION SI NON AUTHENTIFIÉ
  useEffect(() => {
    if (!auth.isAuth) {
      navigate('/login')
    }
  }, [auth.isAuth, navigate])

  // ✅ FONCTION DE FILTRAGE SIMPLIFIÉE
  const checkIfUserIsIdentified = useCallback((activityItem, userId) => {
    if (!activityItem.identified_users || !Array.isArray(activityItem.identified_users)) {
      return false;
    }
    
    return activityItem.identified_users.some(identifiedUser => {
      if (typeof identifiedUser === 'object' && identifiedUser !== null) {
        const identifiedUserId = identifiedUser.user?._id || identifiedUser.user || identifiedUser._id;
        return identifiedUserId === userId;
      } else {
        return identifiedUser === userId;
      }
    });
  }, []);

  // ✅ FILTRAGE DES ACTIVITÉS (EXCLURE LES PRIVÉES)
  const filterActivitiesByVisibility = useCallback((activities, userId) => {
    if (!activities || activities.length === 0) {
      return [];
    }

    // ✅ ADMIN VOIT TOUTES LES ACTIVITÉS (sauf les privées)
    if (adminStatus) {
      return activities.filter(a => a.visibility !== 'خاص');
    }

    // ✅ LOGIQUE NORMALE POUR LES UTILISATEURS NON-ADMIN (exclure les privées)
    return activities.filter(activityItem => {
      // ✅ EXCLURE TOUTES LES ACTIVITÉS PRIVÉES
      if (activityItem.visibility === 'خاص') {
        return false;
      }

      const isOwner = activityItem.user?._id === userId || activityItem.user === userId;
      if (isOwner) {
        return true;
      }

      switch (activityItem.visibility) {
        case 'عام':
          return true;
        case 'مستخدمين محددين':
          return checkIfUserIsIdentified(activityItem, userId);
        default:
          return false;
      }
    });
  }, [adminStatus, checkIfUserIsIdentified]);

  // ✅ FONCTION DE CHARGEMENT CORRIGÉE - SANS BOUCLES
  const loadActivities = useCallback(async (force = false) => {
    if (!auth.isAuth || isSearching.current) return;

    const searchParams = {
        viewMode: viewMode,
        page: currentPage,
        ...appliedFilters
    };

    const paramsString = JSON.stringify(searchParams);
    if (!force && lastSearchParams.current === paramsString) {
        console.log('🟢 Paramètres identiques - Pas de nouvel appel');
        return;
    }

    lastSearchParams.current = paramsString;
    isSearching.current = true;

    console.log('🟢 CHARGEMENT ACTIVITÉS:', searchParams);

    try {
        // ✅ AJOUTER UN TIMEOUT DE SÉCURITÉ
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Timeout')), 10000); // 10 secondes
        });

        await Promise.race([
            dispatch(searchActivities(searchParams)),
            timeoutPromise
        ]);
        
    } catch (error) {
        console.error('❌ Erreur chargement activités:', error);
        // ✅ FORCER LA RÉINITIALISATION SI ERREUR
        dispatch(clearActivityErrors());
    } finally {
        isSearching.current = false;
    }
  }, [dispatch, viewMode, currentPage, appliedFilters, auth.isAuth]);

  // ✅ EFFET DE SÉCURITÉ - RÉINITIALISER SI CHARGEMENT BLOQUÉ
  useEffect(() => {
    if (activity.loadActivity) {
        const safetyTimer = setTimeout(() => {
            console.log('🛡️ Sécurité: Réinitialisation automatique du chargement');
            dispatch(clearActivityErrors());
            // Forcer le rechargement
            setForceRefresh(prev => prev + 1);
        }, 15000); // 15 secondes

        return () => clearTimeout(safetyTimer);
    }
  }, [activity.loadActivity, dispatch]);

  // ✅ CHARGEMENT INITIAL UNE SEULE FOIS
  useEffect(() => {
    if (auth.isAuth && isInitialLoad.current) {
      console.log('🟢 CHARGEMENT INITIAL');
      loadActivities(true);
      isInitialLoad.current = false;
    }
  }, [auth.isAuth, loadActivities]);

  // ✅ CHARGEMENT QUAND LES FILTRES CHANGENT - AVEC DÉLAI
  useEffect(() => {
    if (auth.isAuth && !isInitialLoad.current) {
      console.log('🟢 FILTRES MODIFIÉS - Rechargement programmé');
      const timer = setTimeout(() => {
        loadActivities();
      }, 500); // Délai plus long pour éviter les boucles

      return () => clearTimeout(timer);
    }
  }, [viewMode, currentPage, appliedFilters, auth.isAuth, loadActivities]);

  const handleFiltersApplied = (filters) => {
    console.log('🔍 Filtres appliqués:', filters);
    setAppliedFilters(filters);
    setCurrentPage(1);
    setShowFiltersModal(false);
  };

  const handleViewModeChange = (newViewMode) => {
    console.log('👁️ Changement mode vue:', newViewMode);
    setViewMode(newViewMode);
    setCurrentPage(1);
    setAppliedFilters({});
  };

  const handleResetFilters = () => {
    console.log('🔄 Réinitialisation filtres');
    setAppliedFilters({});
    setCurrentPage(1);
    setViewMode('all');
  };

  // ✅ BOUTON ACTUALISATION - CORRECTION CRITIQUE
  const handleForceRefresh = useCallback(() => {
    console.log('🔄 ACTUALISATION MANUELLE');
    
    // ✅ RÉINITIALISER TOUTES LES RÉFÉRENCES
    lastSearchParams.current = null;
    isInitialLoad.current = true;
    
    // ✅ ACTUALISER LES DONNÉES
    dispatch(getUnviewedActivitiesCount());
    
    // ✅ FORCER LE RECHARGEMENT DES ACTIVITÉS
    setTimeout(() => {
      loadActivities(true);
    }, 100);
  }, [dispatch, loadActivities]);

  // ✅ BOUTON FILTRES - CORRECTION CRITIQUE
  const handleShowFilters = () => {
    console.log('🔍 OUVERTURE MODALE FILTRES');
    setShowFiltersModal(true);
  };

  // ✅ FONCTION POUR COMPTER "تم تحديدي فيها" (SANS LES PRIVÉES)
  const countIdentifiedActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(activityItem => 
      checkIfUserIsIdentified(activityItem, currentUserId)
    ).length;
  }, [activity.activities, currentUserId, checkIfUserIsIdentified]);

  // ✅ NOUVELLE FONCTION : COMPTER LES ACTIVITÉS PAR VISIBILITÉ AVEC SÉPARATION COMPLÈTE
  const countActivitiesByVisibility = useCallback(() => {
    const allActivities = activity.activities || [];
    
    // ✅ COMPTER LES ACTIVITÉS PRIVÉES SÉPARÉMENT
    const privateActivities = allActivities.filter(a => a.visibility === 'خاص');
    
    // ✅ ACTIVITÉS NON-PRIVÉES (pour les autres statistiques)
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    // ✅ ADMIN : COMPTE TOUTES LES ACTIVITÉS NON-PRIVÉES
    if (adminStatus) {
      const publicActivities = nonPrivateActivities.filter(a => a.visibility === 'عام').length;
      const specificUsersActivities = nonPrivateActivities.filter(a => a.visibility === 'مستخدمين محددين').length;
      
      return {
        // ✅ TOTAL GÉNÉRAL (sans les privées)
        total: nonPrivateActivities.length,
        public: publicActivities,
        specificUsers: specificUsersActivities,
        // ✅ ACTIVITÉS PRIVÉES (séparées)
        private: privateActivities.length
      };
    }
    
    // ✅ UTILISATEUR NORMAL : COMPTE SEULEMENT CE QU'IL PEUT VOIR (sans les privées)
    const userNonPrivateActivities = nonPrivateActivities.filter(activityItem => {
      const isOwner = activityItem.user?._id === currentUserId || activityItem.user === currentUserId;
      if (isOwner) return true;
      
      switch (activityItem.visibility) {
        case 'عام':
          return true;
        case 'مستخدمين محددين':
          return checkIfUserIsIdentified(activityItem, currentUserId);
        default:
          return false;
      }
    });
    
    const publicActivities = userNonPrivateActivities.filter(a => a.visibility === 'عام').length;
    const specificUsersActivities = userNonPrivateActivities.filter(a => a.visibility === 'مستخدمين محددين').length;
    
    // ✅ MES ACTIVITÉS PRIVÉES (séparées)
    const myPrivateActivities = privateActivities.filter(a => 
      a.user?._id === currentUserId || a.user === currentUserId
    ).length;
    
    return {
      // ✅ TOTAL GÉNÉRAL (sans mes privées)
      total: userNonPrivateActivities.length,
      public: publicActivities,
      specificUsers: specificUsersActivities,
      // ✅ MES ACTIVITÉS PRIVÉES (séparées)
      private: myPrivateActivities
    };
  }, [activity.activities, adminStatus, currentUserId, checkIfUserIsIdentified]);

  const visibilityStats = countActivitiesByVisibility();

  // ✅ FONCTION POUR COMPTER "أنشطتي فقط" (SANS LES PRIVÉES)
  const countMyActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(a => 
      a.user?._id === currentUserId || a.user === currentUserId
    ).length;
  }, [activity.activities, currentUserId]);

  // ✅ FONCTION POUR COMPTER "عامة فقط" (SANS LES PRIVÉES)
  const countPublicActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(a => a.visibility === 'عام').length;
  }, [activity.activities]);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS "قيد التنفيذ" (SANS LES PRIVÉES)
  const isActivityInProgress = useCallback((activityItem) => {
    if (!activityItem.start_date || !activityItem.end_date) return false
    const now = new Date()
    const start = new Date(activityItem.start_date)
    const end = new Date(activityItem.end_date)
    return now >= start && now <= end
  }, []);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS "مكتمل" (SANS LES PRIVÉES)
  const isActivityCompleted = useCallback((activityItem) => {
    if (!activityItem.end_date) return false
    const now = new Date()
    const end = new Date(activityItem.end_date)
    return now > end
  }, []);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS PRIVÉES (NOUVEAU FILTRE)
  const countPrivateActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    
    // ✅ ADMIN : VOIT TOUTES LES ACTIVITÉS PRIVÉES
    if (adminStatus) {
      return allActivities.filter(a => a.visibility === 'خاص').length;
    }
    
    // ✅ UTILISATEUR NORMAL : VOIT SEULEMENT SES PROPRES ACTIVITÉS PRIVÉES
    return allActivities.filter(a => 
      a.visibility === 'خاص' && 
      (a.user?._id === currentUserId || a.user === currentUserId)
    ).length;
  }, [activity.activities, adminStatus, currentUserId]);

  // ✅ FONCTION POUR FILTRER LES ACTIVITÉS PRIVÉES (NOUVEAU FILTRE)
  const getPrivateActivities = useCallback(() => {
    const allActivities = activity.activities || [];
    
    // ✅ ADMIN : VOIT TOUTES LES ACTIVITÉS PRIVÉES
    if (adminStatus) {
      return allActivities.filter(a => a.visibility === 'خاص');
    }
    
    // ✅ UTILISATEUR NORMAL : VOIT SEULEMENT SES PROPRES ACTIVITÉS PRIVÉES
    return allActivities.filter(a => 
      a.visibility === 'خاص' && 
      (a.user?._id === currentUserId || a.user === currentUserId)
    );
  }, [activity.activities, adminStatus, currentUserId]);

  // ✅ FONCTION PRINCIPALE POUR OBTENIR LES ACTIVITÉS À AFFICHER (DÉPLACÉE ICI)
  const getActivitiesToDisplay = useCallback(() => {
    let activities = activity.activities || [];
    
    // ✅ FILTRER L'ACTIVITÉ EN COURS DE SUPPRESSION
    if (deletingActivityId) {
      activities = activities.filter(activityItem => activityItem._id !== deletingActivityId);
    }
    
    // ✅ APPLIQUER LE FILTRAGE SELON LE MODE DE VUE
    if (activities.length > 0) {
      switch (viewMode) {
        case 'private':
          // ✅ MODE "الأنشطة الخاصة" - AFFICHER LES ACTIVITÉS PRIVÉES
          activities = getPrivateActivities();
          break;
        case 'all':
        case 'my':
        case 'identified':
        case 'public':
        default:
          // ✅ APPLIQUER LE FILTRAGE NORMAL (EXCLURE LES PRIVÉES)
          activities = filterActivitiesByVisibility(activities, currentUserId);
          break;
      }
    }
    
    return activities;
  }, [activity.activities, viewMode, deletingActivityId, getPrivateActivities, filterActivitiesByVisibility, currentUserId]);

  const activitiesToDisplay = getActivitiesToDisplay();

  // ✅ MISE À JOUR DES STATISTIQUES (EXCLURE LES PRIVÉES)
  const getStats = useCallback(() => {
    // ✅ FILTRER LES ACTIVITÉS POUR EXCLURE LES PRIVÉES
    const nonPrivateActivities = activitiesToDisplay.filter(a => a.visibility !== 'خاص');
    
    const total = nonPrivateActivities.length
    const inProgress = nonPrivateActivities.filter(a => isActivityInProgress(a)).length
    const completed = nonPrivateActivities.filter(a => isActivityCompleted(a)).length
    
    // ✅ NOUVELLES CATÉGORIES (sans les privées)
    const administrative = nonPrivateActivities.filter(a => a.general_activity === 'العمل الإداري').length
    const fieldWork = nonPrivateActivities.filter(a => a.general_activity === 'العمل الميداني').length
    const meetings = nonPrivateActivities.filter(a => a.general_activity === 'الإجتماعات').length
    const inspections = nonPrivateActivities.filter(a => a.general_activity === 'التفقدات').length
    const training = nonPrivateActivities.filter(a => a.general_activity === 'التكوين').length
    const other = nonPrivateActivities.filter(a => a.general_activity === 'نشاط آخر').length
    
    const identified = countIdentifiedActivitiesOnly()
    
    return { 
      total, 
      inProgress, 
      completed, 
      administrative,
      fieldWork,
      meetings, 
      inspections, 
      training,
      other,
      identified 
    }
  }, [activitiesToDisplay, isActivityInProgress, isActivityCompleted, countIdentifiedActivitiesOnly]);

  const stats = getStats()

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS NON CONSULTÉES (SANS LES PRIVÉES)
  const countUnviewedActivitiesOnly = useCallback(() => {
    // Cette fonction dépend de votre implémentation backend
    // Elle devrait déjà exclure les activités privées
    return activityUnviewedCount;
  }, [activityUnviewedCount]);

  // ✅ FONCTION getViewModeText MISE À JOUR AVEC LE NOUVEAU FILTRE
  const getViewModeText = () => {
    const baseText = {
      'all': adminStatus ? '📁 عرض جميع الأنشطة (المسؤول)' : '📁 عرض جميع الأنشطة',
      'my': '👤 عرض أنشطتي فقط', 
      'identified': `🎯 عرض الأنشطة التي تم تحديدي فيها (${stats.identified})`,
      'public': '🌍 عرض الأنشطة العامة فقط',
      'private': `🔒 عرض الأنشطة الخاصة (${countPrivateActivitiesOnly()})` // ✅ NOUVEAU FILTRE
    }[viewMode] || '📁 عرض الأنشطة';

    return baseText;
  }

  // ✅ FONCTION getEmptyStateText MISE À JOUR
  const getEmptyStateText = () => {
    switch (viewMode) {
      case 'my': 
        return { icon: '👤', title: 'لا توجد أنشطة خاصة بك', description: 'ابدأ بنشر أول نشاط لك لمشاركة أعمالك مع الزملاء' };
      case 'identified':
        return { icon: '🎯', title: 'لا توجد أنشطة تم تحديدك فيها', description: 'سيظهر هنا الأنشطة التي تم تحديدك فيها من قبل الآخرين' };
      case 'public':
        return { icon: '🌍', title: 'لا توجد أنشطة عامة', description: 'لا توجد أنشطة عامة متاحة حالياً' };
      case 'private':
        return { 
          icon: '🔒', 
          title: adminStatus ? 'لا توجد أنشطة خاصة في النظام' : 'لا توجد أنشطة خاصة', 
          description: adminStatus ? 'لا توجد أنشطة خاصة منشورة في النظام حالياً' : 'يمكنك نشر أنشطة خاصة تظهر لك فقط' 
        };
      default:
        return { 
          icon: '📝', 
          title: adminStatus ? 'لا توجد أنشطة في النظام' : 'لا توجد أنشطة', 
          description: adminStatus ? 'لا توجد أنشطة منشورة في النظام حالياً' : 'ابدأ بنشر أول نشاط في النظام' 
        };
    }
  }

  if (!auth.isAuth) {
    return (
      <Container className="mt-5">
        <Alert variant="warning" className="text-center">
          يرجى تسجيل الدخول للوصول إلى الأنشطة
        </Alert>
      </Container>
    )
  }

  const emptyState = getEmptyStateText();

  return (
    <div className="activities-page">
      <Modal 
        show={showFiltersModal} 
        onHide={() => setShowFiltersModal(false)} 
        size="lg"
        className="advanced-filters-modal"
        dir="rtl"
      >
        <Modal.Header closeButton>
          <Modal.Title>🔍 خيارات البحث المتقدم</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <AdvancedFilters 
            onFiltersApplied={handleFiltersApplied}
            onCancel={() => setShowFiltersModal(false)}
          />
        </Modal.Body>
      </Modal>

      <header className="professional-header">
        <div className="header-content">
          <div className="header-title">
            <h1>📋 جدار الأنشطة</h1>
            <span className="badge">النظام المهني</span>
            {adminStatus && <span className="badge admin-badge">👑 المسؤول</span>}
            
            {/* ✅ BOUTON ACTUALISATION CORRIGÉ *//*}
            <Button 
              variant="outline-warning" 
              size="sm" 
              onClick={handleForceRefresh}
              className="refresh-btn"
              disabled={activity.loadActivity || isSearching.current}
            >
              {activity.loadActivity ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  جاري التحديث... ({Math.floor((forceRefresh % 3) + 1)})
                </>
              ) : (
                '🔄 تحديث البيانات'
              )}
            </Button>
          </div>
          
          <div className="header-actions">
            {/* ✅ BOUTON FILTRES CORRIGÉ *//*}
            <div className="filter-btn-wrapper">
              <Button 
                variant="outline-primary" 
                onClick={handleShowFilters}
                className="filter-btn with-notification"
                disabled={isSearching.current}
              >
                🔍 خيارات البحث
                {activityUnviewedCount > 0 && (
                  <div 
                    className={`notification-badge ${activityUnviewedCount > 9 ? 'double-digit' : ''} ${activityUnviewedCount > 20 ? 'high-count' : ''}`}
                    title={`${activityUnviewedCount} أنشطة جديدة`}
                  >
                    <span className="blinking-red-circle">🔴</span>
                    <span className="notification-count">
                      {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
                    </span>
                  </div>
                )}
              </Button>
            </div>

            <Button 
              variant="primary" 
              onClick={() => {
                setEditingActivity(null);
                setShowForm(true);
              }}
              className="add-activity-btn"
              disabled={isSearching.current}
            >
              + نشاط جديد
            </Button>
          </div>
        </div>
      </header>

      {adminStatus && (
        <Alert variant="info" className="admin-banner">
          <div className="admin-banner-content">
            <strong>👑 وضع المسؤول نشط</strong> 
            <span className="admin-permissions">- يمكنك رؤية وتعديل وحذف جميع الأنشطة في النظام</span>
          </div>
        </Alert>
      )}

      {/* ✅ AFFICHAGE DES MESSAGES DE SUCCÈS *//*}
      {activity.success && activity.success.length > 0 && (
        <Alert variant="success" className="mx-3 mt-3">
          {Array.isArray(activity.success) 
            ? activity.success.map((msg, index) => (
                <div key={index}>{msg.msg || msg}</div>
              ))
            : activity.success
          }
        </Alert>
      )}

      {/* ✅ AFFICHAGE DES ERREURS *//*}
      {activity.errors && activity.errors.length > 0 && (
        <Alert variant="danger" className="mx-3 mt-3">
          <ul className="mb-0">
            {activity.errors.map((error, index) => (
              <li key={index}>{error.msg || error}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="activities-container">
        <aside className="sidebar-left">
          <div className="view-mode-section">
            <h3>👁️ عرض الأنشطة</h3>
            <button 
              className={`view-mode-btn ${viewMode === 'all' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('all')}
              disabled={isSearching.current}
            >
              {adminStatus ? '📁 جميع الأنشطة (المسؤول)' : '📁 جميع الأنشطة'}
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'my' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('my')}
              disabled={isSearching.current}
            >
              👤 أنشطتي فقط
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'identified' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('identified')}
              disabled={isSearching.current}
            >
              🎯 تم تحديدي فيها ({stats.identified})
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'public' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('public')}
              disabled={isSearching.current}
            >
              🌍 عامة فقط
            </button>
            {/* ✅ NOUVEAU BOUTON FILTRE "الأنشطة الخاصة" *//*}
            <button 
              className={`view-mode-btn ${viewMode === 'private' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('private')}
              disabled={isSearching.current}
            >
              🔒 الأنشطة الخاصة ({countPrivateActivitiesOnly()})
            </button>
          </div>

          {/* ✅ SECTION : إحصائيات النشر - VERSION COMPACTE *//*}
          <div>
            <h3>📊 إحصائيات النشر</h3>
           
            <div className="stats-grid compact-grid">
              {/* ✅ جميع الأنشطة (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon total">📈</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">جميع الأنشطة</span>
                    <span className="stat-value compact-value">{visibilityStats.total}</span>
                  </div>
                </div>
              </div>

              {/* ✅ أنشطتي فقط (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#e8f5e8' }}>👤</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">أنشطتي فقط</span>
                    <span className="stat-value compact-value">{countMyActivitiesOnly()}</span>
                  </div>
                </div>
              </div>

              {/* ✅ تم تحديدي فيها (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#fff3cd' }}>🎯</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">تم تحديدي فيها</span>
                    <span className="stat-value compact-value">{countIdentifiedActivitiesOnly()}</span>
                  </div>
                </div>
              </div>

              {/* ✅ عامة فقط (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#d1ecf1' }}>🌍</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">عامة فقط</span>
                    <span className="stat-value compact-value">{countPublicActivitiesOnly()}</span>
                  </div>
                </div>
              </div>

              {/* ✅ الأنشطة الخاصة (SÉPARÉES) *//*}
              <div className="stat-item compact-item private-stats">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#f8d7da' }}>🔒</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">الأنشطة الخاصة</span>
                    <span className="stat-value compact-value">{visibilityStats.private}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ✅ INDICATEUR DE SÉPARATION *//*}
          <div className="separation-indicator compact-section mt-3 p-2 bg-light border rounded">
            <div className="d-flex align-items-center justify-content-center">
              <span className="text-muted small">
                <strong>💡 ملاحظة:</strong> الأنشطة الخاصة ({visibilityStats.private}) محسوبة بشكل منفصل ولا تدخل في الإحصائيات الأخرى
              </span>
            </div>
          </div>

          {/* ✅ SECTION : إحصائيات التقدم - VERSION COMPACTE *//*}
          <div>
            <h3>📊 إحصائيات التقدم</h3>
            <div className="stats-grid compact-grid">
              {/* ✅ الأنشطة المعروضة (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon total">📈</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">الأنشطة المعروضة</span>
                    <span className="stat-value compact-value">{stats.total}</span>
                  </div>
                </div>
              </div>

              {/* ✅ قيد التنفيذ (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon progress">🔄</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">قيد التنفيذ</span>
                    <span className="stat-value compact-value">{stats.inProgress}</span>
                  </div>
                </div>
              </div>

              {/* ✅ مكتمل (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon completed">✅</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">مكتمل</span>
                    <span className="stat-value compact-value">{stats.completed}</span>
                  </div>
                </div>
              </div>
              
              {/* ✅ CATÉGORIES D'ACTIVITÉS (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#e3f2fd' }}>📋</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">العمل الإداري</span>
                    <span className="stat-value compact-value">{stats.administrative}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#f3e5f5' }}>🌐</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">العمل الميداني</span>
                    <span className="stat-value compact-value">{stats.fieldWork}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon meetings">🤝</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">الإجتماعات</span>
                    <span className="stat-value compact-value">{stats.meetings}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon inspections">🔍</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">التفقدات</span>
                    <span className="stat-value compact-value">{stats.inspections}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon training">🎓</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">التكوين</span>
                    <span className="stat-value compact-value">{stats.training}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#fff3e0' }}>🔧</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">نشاط آخر</span>
                    <span className="stat-value compact-value">{stats.other}</span>
                  </div>
                </div>
              </div>
              
              {/* ✅ أنشطة جديدة (SANS les privées) *//*}
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{ color: countUnviewedActivitiesOnly() > 0 ? '#dc3545' : '#6c757d' }}>
                    {countUnviewedActivitiesOnly() > 0 ? '🔴' : '⚪'}
                  </div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">أنشطة جديدة</span>
                    <span className="stat-value compact-value" style={{ color: countUnviewedActivitiesOnly() > 0 ? '#dc3545' : '#6c757d' }}>
                      {countUnviewedActivitiesOnly()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="activities-feed">
          <div className="view-mode-indicator">
            <div className="view-mode-info">
              <span className="view-mode-text">{getViewModeText()}</span>
              {(Object.keys(appliedFilters).length > 0 || viewMode !== 'all') && (
                <div className="filters-status">
                  <span className="filters-applied-badge">🔍 فلاتر مطبقة</span>
                  <Button 
                    variant="outline-secondary" 
                    size="sm" 
                    onClick={handleResetFilters} 
                    className="reset-filters-btn"
                    disabled={isSearching.current}
                  >
                    إعادة التعيين
                  </Button>
                </div>
              )}
            </div>
            <span className="activities-count">{activitiesToDisplay.length} نشاط</span>
          </div>

          <div className="publish-section">
            <div className="publish-header">
              <Avatar 
                src={auth.user?.profile_picture} 
                alt={auth.user?.name} 
                className="user-avatar-publish" 
                size="md" 
              />
              <div 
                className="publish-input" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                ما الذي تريد نشره اليوم؟ {auth.user?.name}
                {adminStatus && <span className="admin-indicator"> 👑</span>}
              </div>
            </div>
            <div className="publish-actions">
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>📋</span>
                <span>العمل الإداري</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🌐</span>
                <span>العمل الميداني</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🤝</span>
                <span>الإجتماعات</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🔍</span>
                <span>التفقدات</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🎓</span>
                <span>التكوين</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🔧</span>
                <span>نشاط آخر</span>
              </div>
            </div>
          </div>

          {activity.loadActivity && activitiesToDisplay.length === 0 ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p className="loading-text">جاري تحميل الأنشطة...</p>
            </div>
          ) : activitiesToDisplay.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{emptyState.icon}</div>
              <h3 className="empty-title">{emptyState.title}</h3>
              <p className="empty-description">{emptyState.description}</p>
              {viewMode === 'all' && (
                <Button 
                  variant="primary" 
                  onClick={() => { setEditingActivity(null); setShowForm(true); }}
                >
                  نشر أول نشاط
                </Button>
              )}
            </div>
          ) : (
            <>
              {activitiesToDisplay.map(activityItem => (
                <ActivityCard 
                  key={activityItem._id} 
                  activity={activityItem} 
                  isUserIdentified={checkIfUserIsIdentified(activityItem, currentUserId)}
                  onEdit={handleEditActivity}
                  isAdmin={adminStatus}
                  onDelete={handleDeleteActivity}
                  currentUserId={currentUserId}
                  isDeleting={deletingActivityId === activityItem._id}
                />
              ))}
              
              {activity.pagination && currentPage < activity.pagination.pages && (
                <div className="text-center mt-4">
                  <Button 
                    variant="outline-primary" 
                    onClick={() => setCurrentPage(prev => prev + 1)} 
                    disabled={activity.loadActivity || isSearching.current}
                  >
                    {activity.loadActivity ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        جاري التحميل...
                      </>
                    ) : (
                      'تحميل المزيد'
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <ActivityForm 
        show={showForm} 
        onHide={handleCloseForm} 
        activityToEdit={editingActivity}
        onSuccess={() => {
          handleForceRefresh();
        }}
      />
    </div>
  )
}

export default Activities */


/**************************OKKK finis***************************** */

// pages/activities/Activities.jsx - VERSION COMPLÈTE CORRIGÉE
//نحبك
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Container, Button, Alert, Modal, Spinner } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { 
  getFilteredActivities, 
  searchActivities, 
  deleteActivity, 
  clearActivityErrors, 
  clearActivitySuccess 
} from '../../JS/actions/ActivityAction'
import { current } from '../../JS/actions/AuthAction'
import { getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'
import ActivityForm from './ActivityForm'
import ActivityCard from '../../components/activity/ActivityCard'
import AdvancedFilters from '../../components/AdvancedFilters/AdvancedFilters'
import Avatar from '../../components/Avatar/Avatar'
import './Activities.css'

const Activities = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const activity = useSelector(state => state.activityReducer)
  const auth = useSelector(state => state.authReducer)
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)

  const [forceRefresh, setForceRefresh] = useState(0)
  const [deletingActivityId, setDeletingActivityId] = useState(null)
  
  // ✅ RÉFÉRENCES CRITIQUES POUR ÉVITER LES BOUCLES
  const isInitialLoad = useRef(true)
  const lastSearchParams = useRef(null)
  const isSearching = useRef(false)
  
  // ✅ DÉTECTION SIMPLE DU RÔLE ADMIN
  const isAdmin = () => {
    const user = auth.user || auth.currentUser;
    return user?.role === 'admin' || auth.role === 'admin';
  };
  
  const adminStatus = isAdmin();

  const [showForm, setShowForm] = useState(false)
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState('all')
  const [appliedFilters, setAppliedFilters] = useState({})
  const [editingActivity, setEditingActivity] = useState(null)

  const currentUserId = auth.user?._id || auth.user?.id || auth.userId

  // ✅ CHARGEMENT DES DONNÉES UTILISATEUR (UNE SEULE FOIS)
  useEffect(() => {
    if (auth.isAuth && !auth.user?.role) {
      dispatch(current())
    }
  }, [auth.isAuth, auth.user?.role, dispatch])

  // ✅ CHARGEMENT DU COMPTEUR D'ACTIVITÉS NON CONSULTÉES (UNE SEULE FOIS)
  useEffect(() => {
    if (auth.isAuth) {
      dispatch(getUnviewedActivitiesCount());
    }
  }, [dispatch, auth.isAuth]);

  // ✅ EFFACER LES ERREURS ET SUCCÈS AU CHARGEMENT (UNE SEULE FOIS)
  useEffect(() => {
    dispatch(clearActivityErrors());
    dispatch(clearActivitySuccess());
  }, [dispatch]);

  // ✅ FONCTION POUR GÉRER LA MODIFICATION
  const handleEditActivity = (activityToEdit) => {
    if (!activityToEdit || !activityToEdit._id) {
      alert('Erreur: Impossible de modifier cette activité');
      return;
    }
    setEditingActivity(activityToEdit);
    setShowForm(true);
  };

  // ✅ FONCTION CORRIGÉE POUR GÉRER LA SUPPRESSION
  const handleDeleteActivity = async (activityId) => {
    if (!adminStatus) {
      alert('❌ يجب أن تكون مسؤولاً لحذف الأنشطة');
      return;
    }
    
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا النشاط؟')) {
      setDeletingActivityId(activityId);
      
      try {
        const result = await dispatch(deleteActivity(activityId));
        
        if (result && result.success) {
          console.log('✅ Activité supprimée avec succès:', activityId);
          
          // ✅ FORCER LE RECHARGEMENT DES ACTIVITÉS
          handleForceRefresh();
          
          // ✅ EFFACER LES MESSAGES DE SUCCÈS APRÈS 3 SECONDES
          setTimeout(() => {
            dispatch(clearActivitySuccess());
          }, 3000);
        }
      } catch (error) {
        console.error('❌ Erreur lors de la suppression:', error);
        alert('❌ حدث خطأ أثناء حذف النشاط');
      } finally {
        setDeletingActivityId(null);
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingActivity(null);
  };

  // ✅ REDIRECTION SI NON AUTHENTIFIÉ
  useEffect(() => {
    if (!auth.isAuth) {
      navigate('/login')
    }
  }, [auth.isAuth, navigate])

  // ✅ FONCTION DE FILTRAGE SIMPLIFIÉE
  const checkIfUserIsIdentified = useCallback((activityItem, userId) => {
    if (!activityItem.identified_users || !Array.isArray(activityItem.identified_users)) {
      return false;
    }
    
    return activityItem.identified_users.some(identifiedUser => {
      if (typeof identifiedUser === 'object' && identifiedUser !== null) {
        const identifiedUserId = identifiedUser.user?._id || identifiedUser.user || identifiedUser._id;
        return identifiedUserId === userId;
      } else {
        return identifiedUser === userId;
      }
    });
  }, []);

  // ✅ FILTRAGE DES ACTIVITÉS (EXCLURE LES PRIVÉES)
  const filterActivitiesByVisibility = useCallback((activities, userId) => {
    if (!activities || activities.length === 0) {
      return [];
    }

    // ✅ ADMIN VOIT TOUTES LES ACTIVITÉS (sauf les privées)
    if (adminStatus) {
      return activities.filter(a => a.visibility !== 'خاص');
    }

    // ✅ LOGIQUE NORMALE POUR LES UTILISATEURS NON-ADMIN (exclure les privées)
    return activities.filter(activityItem => {
      // ✅ EXCLURE TOUTES LES ACTIVITÉS PRIVÉES
      if (activityItem.visibility === 'خاص') {
        return false;
      }

      const isOwner = activityItem.user?._id === userId || activityItem.user === userId;
      if (isOwner) {
        return true;
      }

      switch (activityItem.visibility) {
        case 'عام':
          return true;
        case 'مستخدمين محددين':
          return checkIfUserIsIdentified(activityItem, userId);
        default:
          return false;
      }
    });
  }, [adminStatus, checkIfUserIsIdentified]);

  // ✅ FONCTION DE CHARGEMENT CORRIGÉE - SANS BOUCLES
  const loadActivities = useCallback(async (force = false) => {
    if (!auth.isAuth || isSearching.current) return;

    const searchParams = {
        viewMode: viewMode,
        page: currentPage,
        ...appliedFilters
    };

    const paramsString = JSON.stringify(searchParams);
    if (!force && lastSearchParams.current === paramsString) {
        console.log('🟢 Paramètres identiques - Pas de nouvel appel');
        return;
    }

    lastSearchParams.current = paramsString;
    isSearching.current = true;

    console.log('🟢 CHARGEMENT ACTIVITÉS:', searchParams);

    try {
        // ✅ AJOUTER UN TIMEOUT DE SÉCURITÉ
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Timeout')), 10000); // 10 secondes
        });

        await Promise.race([
            dispatch(searchActivities(searchParams)),
            timeoutPromise
        ]);
        
    } catch (error) {
        console.error('❌ Erreur chargement activités:', error);
        // ✅ FORCER LA RÉINITIALISATION SI ERREUR
        dispatch(clearActivityErrors());
    } finally {
        isSearching.current = false;
    }
  }, [dispatch, viewMode, currentPage, appliedFilters, auth.isAuth]);

  // ✅ EFFET DE SÉCURITÉ - RÉINITIALISER SI CHARGEMENT BLOQUÉ
  useEffect(() => {
    if (activity.loadActivity) {
        const safetyTimer = setTimeout(() => {
            console.log('🛡️ Sécurité: Réinitialisation automatique du chargement');
            dispatch(clearActivityErrors());
            // Forcer le rechargement
            setForceRefresh(prev => prev + 1);
        }, 15000); // 15 secondes

        return () => clearTimeout(safetyTimer);
    }
  }, [activity.loadActivity, dispatch]);

  // ✅ CHARGEMENT INITIAL UNE SEULE FOIS
  useEffect(() => {
    if (auth.isAuth && isInitialLoad.current) {
      console.log('🟢 CHARGEMENT INITIAL');
      loadActivities(true);
      isInitialLoad.current = false;
    }
  }, [auth.isAuth, loadActivities]);

  // ✅ CHARGEMENT QUAND LES FILTRES CHANGENT - AVEC DÉLAI
  useEffect(() => {
    if (auth.isAuth && !isInitialLoad.current) {
      console.log('🟢 FILTRES MODIFIÉS - Rechargement programmé');
      const timer = setTimeout(() => {
        loadActivities();
      }, 500); // Délai plus long pour éviter les boucles

      return () => clearTimeout(timer);
    }
  }, [viewMode, currentPage, appliedFilters, auth.isAuth, loadActivities]);

  const handleFiltersApplied = (filters) => {
    console.log('🔍 Filtres appliqués:', filters);
    setAppliedFilters(filters);
    setCurrentPage(1);
    setShowFiltersModal(false);
  };

  const handleViewModeChange = (newViewMode) => {
    console.log('👁️ Changement mode vue:', newViewMode);
    setViewMode(newViewMode);
    setCurrentPage(1);
    setAppliedFilters({});
  };

  const handleResetFilters = () => {
    console.log('🔄 Réinitialisation filtres');
    setAppliedFilters({});
    setCurrentPage(1);
    setViewMode('all');
  };

  // ✅ BOUTON ACTUALISATION - CORRECTION CRITIQUE
  const handleForceRefresh = useCallback(() => {
    console.log('🔄 ACTUALISATION MANUELLE');
    
    // ✅ RÉINITIALISER TOUTES LES RÉFÉRENCES
    lastSearchParams.current = null;
    isInitialLoad.current = true;
    
    // ✅ ACTUALISER LES DONNÉES
    dispatch(getUnviewedActivitiesCount());
    
    // ✅ FORCER LE RECHARGEMENT DES ACTIVITÉS
    setTimeout(() => {
      loadActivities(true);
    }, 100);
  }, [dispatch, loadActivities]);

  // ✅ BOUTON FILTRES - CORRECTION CRITIQUE
  const handleShowFilters = () => {
    console.log('🔍 OUVERTURE MODALE FILTRES');
    setShowFiltersModal(true);
  };

  // ✅ FONCTION POUR COMPTER "تم تحديدي فيها" (SANS LES PRIVÉES)
  const countIdentifiedActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(activityItem => 
      checkIfUserIsIdentified(activityItem, currentUserId)
    ).length;
  }, [activity.activities, currentUserId, checkIfUserIsIdentified]);

  // ✅ NOUVELLE FONCTION : COMPTER LES ACTIVITÉS PAR VISIBILITÉ AVEC SÉPARATION COMPLÈTE
  const countActivitiesByVisibility = useCallback(() => {
    const allActivities = activity.activities || [];
    
    // ✅ COMPTER LES ACTIVITÉS PRIVÉES SÉPARÉMENT
    const privateActivities = allActivities.filter(a => a.visibility === 'خاص');
    
    // ✅ ACTIVITÉS NON-PRIVÉES (pour les autres statistiques)
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    // ✅ ADMIN : COMPTE TOUTES LES ACTIVITÉS NON-PRIVÉES
    if (adminStatus) {
      const publicActivities = nonPrivateActivities.filter(a => a.visibility === 'عام').length;
      const specificUsersActivities = nonPrivateActivities.filter(a => a.visibility === 'مستخدمين محددين').length;
      
      return {
        // ✅ TOTAL GÉNÉRAL (sans les privées)
        total: nonPrivateActivities.length,
        public: publicActivities,
        specificUsers: specificUsersActivities,
        // ✅ ACTIVITÉS PRIVÉES (séparées)
        private: privateActivities.length
      };
    }
    
    // ✅ UTILISATEUR NORMAL : COMPTE SEULEMENT CE QU'IL PEUT VOIR (sans les privées)
    const userNonPrivateActivities = nonPrivateActivities.filter(activityItem => {
      const isOwner = activityItem.user?._id === currentUserId || activityItem.user === currentUserId;
      if (isOwner) return true;
      
      switch (activityItem.visibility) {
        case 'عام':
          return true;
        case 'مستخدمين محددين':
          return checkIfUserIsIdentified(activityItem, currentUserId);
        default:
          return false;
      }
    });
    
    const publicActivities = userNonPrivateActivities.filter(a => a.visibility === 'عام').length;
    const specificUsersActivities = userNonPrivateActivities.filter(a => a.visibility === 'مستخدمين محددين').length;
    
    // ✅ MES ACTIVITÉS PRIVÉES (séparées)
    const myPrivateActivities = privateActivities.filter(a => 
      a.user?._id === currentUserId || a.user === currentUserId
    ).length;
    
    return {
      // ✅ TOTAL GÉNÉRAL (sans mes privées)
      total: userNonPrivateActivities.length,
      public: publicActivities,
      specificUsers: specificUsersActivities,
      // ✅ MES ACTIVITÉS PRIVÉES (séparées)
      private: myPrivateActivities
    };
  }, [activity.activities, adminStatus, currentUserId, checkIfUserIsIdentified]);

  const visibilityStats = countActivitiesByVisibility();

  // ✅ FONCTION POUR COMPTER "أنشطتي فقط" (SANS LES PRIVÉES)
  const countMyActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(a => 
      a.user?._id === currentUserId || a.user === currentUserId
    ).length;
  }, [activity.activities, currentUserId]);

  // ✅ FONCTION POUR COMPTER "عامة فقط" (SANS LES PRIVÉES)
  const countPublicActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    // ✅ EXCLURE LES ACTIVITÉS PRIVÉES
    const nonPrivateActivities = allActivities.filter(a => a.visibility !== 'خاص');
    
    return nonPrivateActivities.filter(a => a.visibility === 'عام').length;
  }, [activity.activities]);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS "قيد التنفيذ" (SANS LES PRIVÉES)
  const isActivityInProgress = useCallback((activityItem) => {
    if (!activityItem.start_date || !activityItem.end_date) return false
    const now = new Date()
    const start = new Date(activityItem.start_date)
    const end = new Date(activityItem.end_date)
    return now >= start && now <= end
  }, []);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS "مكتمل" (SANS LES PRIVÉES)
  const isActivityCompleted = useCallback((activityItem) => {
    if (!activityItem.end_date) return false
    const now = new Date()
    const end = new Date(activityItem.end_date)
    return now > end
  }, []);

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS PRIVÉES (NOUVEAU FILTRE)
  const countPrivateActivitiesOnly = useCallback(() => {
    const allActivities = activity.activities || [];
    
    // ✅ ADMIN : VOIT TOUTES LES ACTIVITÉS PRIVÉES
    if (adminStatus) {
      return allActivities.filter(a => a.visibility === 'خاص').length;
    }
    
    // ✅ UTILISATEUR NORMAL : VOIT SEULEMENT SES PROPRES ACTIVITÉS PRIVÉES
    return allActivities.filter(a => 
      a.visibility === 'خاص' && 
      (a.user?._id === currentUserId || a.user === currentUserId)
    ).length;
  }, [activity.activities, adminStatus, currentUserId]);

  // ✅ FONCTION POUR FILTRER LES ACTIVITÉS PRIVÉES (NOUVEAU FILTRE)
  const getPrivateActivities = useCallback(() => {
    const allActivities = activity.activities || [];
    
    // ✅ ADMIN : VOIT TOUTES LES ACTIVITÉS PRIVÉES
    if (adminStatus) {
      return allActivities.filter(a => a.visibility === 'خاص');
    }
    
    // ✅ UTILISATEUR NORMAL : VOIT SEULEMENT SES PROPRES ACTIVITÉS PRIVÉES
    return allActivities.filter(a => 
      a.visibility === 'خاص' && 
      (a.user?._id === currentUserId || a.user === currentUserId)
    );
  }, [activity.activities, adminStatus, currentUserId]);

  // ✅ FONCTION PRINCIPALE POUR OBTENIR LES ACTIVITÉS À AFFICHER
  const getActivitiesToDisplay = useCallback(() => {
    let activities = activity.activities || [];
    
    // ✅ FILTRER L'ACTIVITÉ EN COURS DE SUPPRESSION
    if (deletingActivityId) {
      activities = activities.filter(activityItem => activityItem._id !== deletingActivityId);
    }
    
    // ✅ APPLIQUER LE FILTRAGE SELON LE MODE DE VUE
    if (activities.length > 0) {
      switch (viewMode) {
        case 'private':
          // ✅ MODE "الأنشطة الخاصة" - AFFICHER LES ACTIVITÉS PRIVÉES
          activities = getPrivateActivities();
          break;
        case 'all':
        case 'my':
        case 'identified':
        case 'public':
        default:
          // ✅ APPLIQUER LE FILTRAGE NORMAL (EXCLURE LES PRIVÉES)
          activities = filterActivitiesByVisibility(activities, currentUserId);
          break;
      }
    }
    
    return activities;
  }, [activity.activities, viewMode, deletingActivityId, getPrivateActivities, filterActivitiesByVisibility, currentUserId]);

  const activitiesToDisplay = getActivitiesToDisplay();

  // ✅ MISE À JOUR DES STATISTIQUES (EXCLURE LES PRIVÉES)
  const getStats = useCallback(() => {
    // ✅ FILTRER LES ACTIVITÉS POUR EXCLURE LES PRIVÉES
    const nonPrivateActivities = activitiesToDisplay.filter(a => a.visibility !== 'خاص');
    
    const total = nonPrivateActivities.length
    const inProgress = nonPrivateActivities.filter(a => isActivityInProgress(a)).length
    const completed = nonPrivateActivities.filter(a => isActivityCompleted(a)).length
    
    // ✅ NOUVELLES CATÉGORIES (sans les privées)
    const administrative = nonPrivateActivities.filter(a => a.general_activity === 'العمل الإداري').length
    const fieldWork = nonPrivateActivities.filter(a => a.general_activity === 'العمل الميداني').length
    const meetings = nonPrivateActivities.filter(a => a.general_activity === 'الإجتماعات').length
    const inspections = nonPrivateActivities.filter(a => a.general_activity === 'التفقدات').length
    const training = nonPrivateActivities.filter(a => a.general_activity === 'التكوين').length
    const other = nonPrivateActivities.filter(a => a.general_activity === 'نشاط آخر').length
    
    const identified = countIdentifiedActivitiesOnly()
    
    return { 
      total, 
      inProgress, 
      completed, 
      administrative,
      fieldWork,
      meetings, 
      inspections, 
      training,
      other,
      identified 
    }
  }, [activitiesToDisplay, isActivityInProgress, isActivityCompleted, countIdentifiedActivitiesOnly]);

  const stats = getStats()

  // ✅ FONCTION POUR COMPTER LES ACTIVITÉS NON CONSULTÉES (SANS LES PRIVÉES)
  const countUnviewedActivitiesOnly = useCallback(() => {
    return activityUnviewedCount;
  }, [activityUnviewedCount]);

  // ✅ FONCTION getViewModeText MISE À JOUR AVEC LE NOUVEAU FILTRE
  const getViewModeText = () => {
    const baseText = {
      'all': adminStatus ? '📁 عرض جميع الأنشطة (المسؤول)' : '📁 عرض جميع الأنشطة',
      'my': '👤 عرض أنشطتي فقط', 
      'identified': `🎯 عرض الأنشطة التي تم تحديدي فيها (${stats.identified})`,
      'public': '🌍 عرض الأنشطة العامة فقط',
      'private': `🔒 عرض الأنشطة الخاصة (${countPrivateActivitiesOnly()})` // ✅ NOUVEAU FILTRE
    }[viewMode] || '📁 عرض الأنشطة';

    return baseText;
  }

  // ✅ FONCTION getEmptyStateText MISE À JOUR
  const getEmptyStateText = () => {
    switch (viewMode) {
      case 'my': 
        return { icon: '👤', title: 'لا توجد أنشطة خاصة بك', description: 'ابدأ بنشر أول نشاط لك لمشاركة أعمالك مع الزملاء' };
      case 'identified':
        return { icon: '🎯', title: 'لا توجد أنشطة تم تحديدك فيها', description: 'سيظهر هنا الأنشطة التي تم تحديدك فيها من قبل الآخرين' };
      case 'public':
        return { icon: '🌍', title: 'لا توجد أنشطة عامة', description: 'لا توجد أنشطة عامة متاحة حالياً' };
      case 'private':
        return { 
          icon: '🔒', 
          title: adminStatus ? 'لا توجد أنشطة خاصة في النظام' : 'لا توجد أنشطة خاصة', 
          description: adminStatus ? 'لا توجد أنشطة خاصة منشورة في النظام حالياً' : 'يمكنك نشر أنشطة خاصة تظهر لك فقط' 
        };
      default:
        return { 
          icon: '📝', 
          title: adminStatus ? 'لا توجد أنشطة في النظام' : 'لا توجد أنشطة', 
          description: adminStatus ? 'لا توجد أنشطة منشورة في النظام حالياً' : 'ابدأ بنشر أول نشاط في النظام' 
        };
    }
  }

  if (!auth.isAuth) {
    return (
      <Container className="mt-5">
        <Alert variant="warning" className="text-center">
          يرجى تسجيل الدخول للوصول إلى الأنشطة
        </Alert>
      </Container>
    )
  }

  const emptyState = getEmptyStateText();

  return (
    <div className="activities-page">
      <Modal 
        show={showFiltersModal} 
        onHide={() => setShowFiltersModal(false)} 
        size="lg"
        className="advanced-filters-modal"
        dir="rtl"
      >
        <Modal.Header closeButton>
          <Modal.Title>🔍 خيارات البحث المتقدم</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <AdvancedFilters 
            onFiltersApplied={handleFiltersApplied}
            onCancel={() => setShowFiltersModal(false)}
          />
        </Modal.Body>
      </Modal>

      <header className="professional-header">
        <div className="header-content">
          <div className="header-title">
            <h1>📋 جدار الأنشطة</h1>
            
            <div className="notification-badge">
      <div className="notification-indicator">
        <span className="pulse-dot"></span>
        <span className="notification-number">
          {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
        </span>
      </div>
    </div>
  
            <span className="badge">النظام المهني</span>
            {adminStatus && <span className="badge admin-badge">👑 المسؤول</span>}
            
            <Button 
              variant="outline-warning" 
              size="sm" 
              onClick={handleForceRefresh}
              className="refresh-btn"
              disabled={activity.loadActivity || isSearching.current}
            >
              {activity.loadActivity ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  جاري التحديث... ({Math.floor((forceRefresh % 3) + 1)})
                </>
              ) : (
                '🔄 تحديث البيانات'
              )}
            </Button>
          </div>
          
          <div className="header-actions">
            {/*<div className="filter-btn-wrapper">
              <Button 
                variant="outline-primary" 
                onClick={handleShowFilters}
                className="filter-btn with-notification"
                disabled={isSearching.current}
              >
                🔍 خيارات البحث
                
              </Button>
            </div>*/}

            {/*************************************** */}

            <div className="header-actions">
  <div className="filter-btn-wrapper">
    <Button 
      variant="outline-primary" 
      onClick={handleShowFilters}
      className="filter-btn with-notification"
      disabled={isSearching.current}
    >
      🔍 خيارات البحث

    </Button>
  </div>
</div>



            {/**************************************** */}


            <Button 
              variant="primary" 
              onClick={() => {
                setEditingActivity(null);
                setShowForm(true);
              }}
              className="add-activity-btn"
              disabled={isSearching.current}
            >
              + نشاط جديد
            </Button>
          </div>
        </div>
      </header>

      {adminStatus && (
        <Alert variant="info" className="admin-banner">
          <div className="admin-banner-content">
            <strong>👑 وضع المسؤول نشط</strong> 
            <span className="admin-permissions">- يمكنك رؤية وتعديل وحذف جميع الأنشطة في النظام</span>
          </div>
        </Alert>
      )}

      {/* ✅ AFFICHAGE DES MESSAGES DE SUCCÈS */}
      {activity.success && activity.success.length > 0 && (
        <Alert variant="success" className="mx-3 mt-3">
          {Array.isArray(activity.success) 
            ? activity.success.map((msg, index) => (
                <div key={index}>{msg.msg || msg}</div>
              ))
            : activity.success
          }
        </Alert>
      )}

      {/* ✅ AFFICHAGE DES ERREURS */}
      {activity.errors && activity.errors.length > 0 && (
        <Alert variant="danger" className="mx-3 mt-3">
          <ul className="mb-0">
            {activity.errors.map((error, index) => (
              <li key={index}>{error.msg || error}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="activities-container">
        <aside className="sidebar-left">
          <div className="view-mode-section">
            <h3>👁️ عرض الأنشطة</h3>
            <button 
              className={`view-mode-btn ${viewMode === 'all' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('all')}
              disabled={isSearching.current}
            >
              {adminStatus ? '📁 جميع الأنشطة (المسؤول)' : '📁 جميع الأنشطة'}
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'my' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('my')}
              disabled={isSearching.current}
            >
              👤 أنشطتي فقط
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'identified' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('identified')}
              disabled={isSearching.current}
            >
              🎯 تم تحديدي فيها ({stats.identified})
            </button>
            <button 
              className={`view-mode-btn ${viewMode === 'public' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('public')}
              disabled={isSearching.current}
            >
              🌍 عامة فقط
            </button>
            {/* ✅ NOUVEAU BOUTON FILTRE "الأنشطة الخاصة" */}
            <button 
              className={`view-mode-btn ${viewMode === 'private' ? 'active' : ''}`} 
              onClick={() => handleViewModeChange('private')}
              disabled={isSearching.current}
            >
              🔒 الأنشطة الخاصة ({countPrivateActivitiesOnly()})
            </button>
          </div>

          {/* ✅ SECTION : إحصائيات النشر - VERSION COMPACTE */}
          <div>
            <h3>📊 إحصائيات النشر</h3>
           
            <div className="stats-grid compact-grid">
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon total">📈</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">جميع الأنشطة</span>
                    <span className="stat-value compact-value">{visibilityStats.total}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#e8f5e8' }}>👤</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">أنشطتي فقط</span>
                    <span className="stat-value compact-value">{countMyActivitiesOnly()}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#fff3cd' }}>🎯</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">تم تحديدي فيها</span>
                    <span className="stat-value compact-value">{countIdentifiedActivitiesOnly()}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#d1ecf1' }}>🌍</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">عامة فقط</span>
                    <span className="stat-value compact-value">{countPublicActivitiesOnly()}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item private-stats">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#f8d7da' }}>🔒</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">الأنشطة الخاصة</span>
                    <span className="stat-value compact-value">{visibilityStats.private}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="separation-indicator compact-section mt-3 p-2 bg-light border rounded">
            <div className="d-flex align-items-center justify-content-center">
              <span className="text-muted small">
                <strong>💡 ملاحظة:</strong> الأنشطة الخاصة ({visibilityStats.private}) محسوبة بشكل منفصل ولا تدخل في الإحصائيات الأخرى
              </span>
            </div>
          </div>

          <div>
            <h3>📊 إحصائيات التقدم</h3>
            <div className="stats-grid compact-grid">
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon total">📈</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">الأنشطة المعروضة</span>
                    <span className="stat-value compact-value">{stats.total}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon progress">🔄</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">قيد التنفيذ</span>
                    <span className="stat-value compact-value">{stats.inProgress}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon completed">✅</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">مكتمل</span>
                    <span className="stat-value compact-value">{stats.completed}</span>
                  </div>
                </div>
              </div>
              
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#e3f2fd' }}>📋</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">العمل الإداري</span>
                    <span className="stat-value compact-value">{stats.administrative}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#f3e5f5' }}>🌐</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">العمل الميداني</span>
                    <span className="stat-value compact-value">{stats.fieldWork}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon meetings">🤝</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">الإجتماعات</span>
                    <span className="stat-value compact-value">{stats.meetings}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon inspections">🔍</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">التفقدات</span>
                    <span className="stat-value compact-value">{stats.inspections}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon training">🎓</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">التكوين</span>
                    <span className="stat-value compact-value">{stats.training}</span>
                  </div>
                </div>
              </div>

              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{background: '#fff3e0' }}>🔧</div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">نشاط آخر</span>
                    <span className="stat-value compact-value">{stats.other}</span>
                  </div>
                </div>
              </div>
              
              <div className="stat-item compact-item">
                <div className="stat-info compact-info">
                  <div className="stat-icon compact-icon" style={{ color: countUnviewedActivitiesOnly() > 0 ? '#dc3545' : '#6c757d' }}>
                    {countUnviewedActivitiesOnly() > 0 ? '🔴' : '⚪'}
                  </div>
                  <div className="stat-text compact-text">
                    <span className="stat-label compact-label">أنشطة جديدة</span>
                    <span className="stat-value compact-value" style={{ color: countUnviewedActivitiesOnly() > 0 ? '#dc3545' : '#6c757d' }}>
                      {countUnviewedActivitiesOnly()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="activities-feed">
          <div className="view-mode-indicator">
            <div className="view-mode-info">
              <span className="view-mode-text">{getViewModeText()}</span>
              {(Object.keys(appliedFilters).length > 0 || viewMode !== 'all') && (
                <div className="filters-status">
                  <span className="filters-applied-badge">🔍 فلاتر مطبقة</span>
                  <Button 
                    variant="outline-secondary" 
                    size="sm" 
                    onClick={handleResetFilters} 
                    className="reset-filters-btn"
                    disabled={isSearching.current}
                  >
                    إعادة التعيين
                  </Button>
                </div>
              )}
            </div>
            <span className="activities-count">{activitiesToDisplay.length} نشاط</span>
          </div>

          <div className="publish-section">
            <div className="publish-header">
              <Avatar 
                src={auth.user?.profile_picture} 
                alt={auth.user?.name} 
                className="user-avatar-publish" 
                size="md" 
              />
              <div 
                className="publish-input" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                ما الذي تريد نشره اليوم؟ {auth.user?.name}
                {adminStatus && <span className="admin-indicator"> 👑</span>}
              </div>
            </div>
            <div className="publish-actions">
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>📋</span>
                <span>العمل الإداري</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🌐</span>
                <span>العمل الميداني</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🤝</span>
                <span>الإجتماعات</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🔍</span>
                <span>التفقدات</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🎓</span>
                <span>التكوين</span>
              </div>
              <div 
                className="publish-action" 
                onClick={() => { setEditingActivity(null); setShowForm(true); }}
              >
                <span>🔧</span>
                <span>نشاط آخر</span>
              </div>
            </div>
          </div>

          {activity.loadActivity && activitiesToDisplay.length === 0 ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p className="loading-text">جاري تحميل الأنشطة...</p>
            </div>
          ) : activitiesToDisplay.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{emptyState.icon}</div>
              <h3 className="empty-title">{emptyState.title}</h3>
              <p className="empty-description">{emptyState.description}</p>
              {viewMode === 'all' && (
                <Button 
                  variant="primary" 
                  onClick={() => { setEditingActivity(null); setShowForm(true); }}
                >
                  نشر أول نشاط
                </Button>
              )}
            </div>
          ) : (
            <>
              {activitiesToDisplay.map(activityItem => (
                <ActivityCard 
                  key={activityItem._id} 
                  activity={activityItem} 
                  isUserIdentified={checkIfUserIsIdentified(activityItem, currentUserId)}
                  onEdit={handleEditActivity}
                  isAdmin={adminStatus}
                  onDelete={handleDeleteActivity}
                  currentUserId={currentUserId}
                  isDeleting={deletingActivityId === activityItem._id}
                />
              ))}
              
              {activity.pagination && currentPage < activity.pagination.pages && (
                <div className="text-center mt-4">
                  <Button 
                    variant="outline-primary" 
                    onClick={() => setCurrentPage(prev => prev + 1)} 
                    disabled={activity.loadActivity || isSearching.current}
                  >
                    {activity.loadActivity ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        جاري التحميل...
                      </>
                    ) : (
                      'تحميل المزيد'
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <ActivityForm 
        show={showForm} 
        onHide={handleCloseForm} 
        activityToEdit={editingActivity}
        onSuccess={() => {
          handleForceRefresh();
        }}
      />
    </div>
  )
}

export default Activities 


/****************************************** */
