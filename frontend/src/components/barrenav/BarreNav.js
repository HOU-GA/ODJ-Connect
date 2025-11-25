
//components/barrenav/BarreNav.js
/*
import React, { useState, useEffect } from 'react'
import { Container, Nav, Navbar, Badge, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../logo/Logo'
import './BarreNav.css'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../JS/actions/AuthAction'
import { useChat } from '../../context/ChatContext'
import { getUnreadCount, getNotifications, getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'

const BarreNav = () => {
  const dispatch = useDispatch()
  const [activeItem, setActiveItem] = useState('/')
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setActiveItem(location.pathname)
  }, [location.pathname])

  // Effet de scroll pour l'animation de la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigate = useNavigate()
  const isAuth = useSelector((state) => state.authReducer.isAuth)
  const user = useSelector((state) => state.authReducer.user)
  
  // Notifications
  const { notifications: chatNotifications, loadNotifications } = useChat()
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)
  const unreadChatCount = chatNotifications.filter(notif => !notif.is_read).length

  // ✅ CHARGEMENT INITIAL DES NOTIFICATIONS
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Chargement des notifications activités...');
      loadNotifications()
      
      const loadActivityNotifications = async () => {
        try {
          await dispatch(getUnviewedActivitiesCount())
          await dispatch(getNotifications(1, 5))
        } catch (error) {
          console.log('⚠️ Notifications activités non disponibles')
        }
      }
      
      loadActivityNotifications()
    }
  }, [isAuth, loadNotifications, dispatch])

  // ✅ POLLING DYNAMIQUE : Actualiser toutes les 15 secondes
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Démarrage du polling des notifications...');
      
      const interval = setInterval(() => {
        dispatch(getUnviewedActivitiesCount())
          .then(result => {
            if (result?.unviewedCount > 0) {
              console.log(`🔔 ${result.unviewedCount} nouvelles activités non consultées`);
            }
          })
          .catch(error => {
            console.log('⚠️ Erreur polling notifications:', error);
          });
      }, 15000)
      
      return () => {
        console.log('🛑 Arrêt du polling des notifications');
        clearInterval(interval);
      }
    }
  }, [isAuth, dispatch])

  const isAdmin = user && user.role === 'admin'

  return (
    <div>
      {/* Supprimer fixed="top" et utiliser une hauteur fixe *//*}
      <Navbar className={`navbar-modern ${isScrolled ? 'navbar-scrolled' : ''}`} data-bs-theme="dark" expand="lg">
        <Container>
          <Logo />
          <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
            <span className="odj-text">ODJ</span>
            <span className="connect-text">Connect</span>
            <div className="brand-underline"></div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="navbar-toggler-custom">
            <span></span>
            <span></span>
            <span></span>
          </Navbar.Toggle>
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                  <i className="nav-icon fas fa-home"></i>
                  <span className="nav-text">الرئيسية</span>
                </Nav.Link>
              </OverlayTrigger>

              {/* ✅ ACTIVITÉS AVEC BADGE DYNAMIQUE *//*}
              {isAuth && (
                <OverlayTrigger placement="bottom" overlay={<Tooltip>الأنشطة والتحديثات</Tooltip>}>
                  <Nav.Link 
                    as={Link} 
                    to="/activities" 
                    className={`nav-link-custom ${activeItem === '/activities' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveItem('/activities')
                      setTimeout(() => {
                        dispatch(getUnviewedActivitiesCount());
                      }, 1000);
                    }}
                  >
                    <i className="nav-icon fas fa-calendar-alt"></i>
                    <span className="nav-text">الأنشطة</span>
                    {/* ✅ BADGE DYNAMIQUE ACTIVITÉS NON CONSULTÉES *//*}
                    {activityUnviewedCount > 0 && (
                      <Badge 
                        bg="danger" 
                        pill 
                        className="ms-1 notification-badge pulse"
                        title={`${activityUnviewedCount} nouvelle(s) activité(s)`}
                      >
                        {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
                      </Badge>
                    )}
                  </Nav.Link>
                </OverlayTrigger>
              )}

              {/* ✅ MESSAGES AVEC BADGE *//*}
              {isAuth && (
                <OverlayTrigger placement="bottom" overlay={<Tooltip>الرسائل والمحادثات</Tooltip>}>
                  <Nav.Link 
                    as={Link} 
                    to="/chat" 
                    className={`nav-link-custom ${activeItem === '/chat' ? 'active' : ''}`}
                  >
                    <i className="nav-icon fas fa-comments"></i>
                    <span className="nav-text">الرسائل</span>
                    {/* ✅ BADGE MESSAGES NON LUS *//*}
                    {unreadChatCount > 0 && (
                      <Badge 
                        bg="warning" 
                        pill 
                        className="ms-1 notification-badge"
                        title={`${unreadChatCount} message(s) non lu(s)`}
                      >
                        {unreadChatCount > 99 ? '99+' : unreadChatCount}
                      </Badge>
                    )}
                  </Nav.Link>
                </OverlayTrigger>
              )}

              {isAdmin && (
                <OverlayTrigger placement="bottom" overlay={<Tooltip>لوحة التحكم الإدارية</Tooltip>}>
                  <Nav.Link 
                    as={Link} 
                    to="/admin"
                    className={`nav-link-custom ${activeItem.startsWith('/admin') ? 'active' : ''}`}
                    onClick={() => setActiveItem('/admin')}
                  >
                    <i className="nav-icon fas fa-cogs"></i>
                    <span className="nav-text">لوحة التحكم</span>
                  </Nav.Link>
                </OverlayTrigger>
              )}
              
              {isAuth ? (
                <>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الملف الشخصي والمهني</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/profile" 
                      className={`nav-link-custom ${activeItem === '/profile' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/profile')}
                    >
                      <i className="nav-icon fas fa-user-circle"></i>
                      <span className="nav-text">الملف الشخصي</span>
                    </Nav.Link>
                  </OverlayTrigger>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الخروج من النظام</Tooltip>}>
                    <Nav.Link 
                      href="#" 
                      className="nav-link-custom logout-link"
                      onClick={() => dispatch(logout(navigate))}
                    >
                      <i className="nav-icon fas fa-sign-out-alt"></i>
                      <span className="nav-text">تسجيل الخروج</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              ) : (
                <>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>انشاء حساب جديد</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/register" 
                      className={`nav-link-custom ${activeItem === '/register' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/register')}
                    >
                      <i className="nav-icon fas fa-user-plus"></i>
                      <span className="nav-text">انشاء حساب</span>
                    </Nav.Link>
                  </OverlayTrigger>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الدخول إلى الحساب</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/login" 
                      className={`nav-link-custom ${activeItem === '/login' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/login')}
                    >
                      <i className="nav-icon fas fa-sign-in-alt"></i>
                      <span className="nav-text">تسجيل الدخول</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              )}

            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* Espace réservé pour éviter que le contenu soit caché *//*}
      <div className="navbar-spacer"></div>
    </div>
  )
}

export default BarreNav */

/*******************proposition 2 ok ***************************** */

// components/barrenav/BarreNav.js
/*
import React, { useState, useEffect } from 'react'
import { Container, Nav, Navbar, Badge, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../logo/Logo'
import './BarreNav.css'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../JS/actions/AuthAction'
import { useChat } from '../../context/ChatContext'
import { getUnreadCount, getNotifications, getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'

const BarreNav = () => {
  const dispatch = useDispatch()
  const [activeItem, setActiveItem] = useState('/')
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setActiveItem(location.pathname)
  }, [location.pathname])

  // Effet de scroll pour l'animation de la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigate = useNavigate()
  const isAuth = useSelector((state) => state.authReducer.isAuth)
  const user = useSelector((state) => state.authReducer.user)
  
  // Notifications
  const { notifications: chatNotifications, loadNotifications } = useChat()
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)
  const unreadChatCount = chatNotifications.filter(notif => !notif.is_read).length

  // ✅ CHARGEMENT INITIAL DES NOTIFICATIONS
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Chargement des notifications activités...');
      loadNotifications()
      
      const loadActivityNotifications = async () => {
        try {
          await dispatch(getUnviewedActivitiesCount())
          await dispatch(getNotifications(1, 5))
        } catch (error) {
          console.log('⚠️ Notifications activités non disponibles')
        }
      }
      
      loadActivityNotifications()
    }
  }, [isAuth, loadNotifications, dispatch])

  // ✅ POLLING DYNAMIQUE : Actualiser toutes les 15 secondes
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Démarrage du polling des notifications...');
      
      const interval = setInterval(() => {
        dispatch(getUnviewedActivitiesCount())
          .then(result => {
            if (result?.unviewedCount > 0) {
              console.log(`🔔 ${result.unviewedCount} nouvelles activités non consultées`);
            }
          })
          .catch(error => {
            console.log('⚠️ Erreur polling notifications:', error);
          });
      }, 15000)
      
      return () => {
        console.log('🛑 Arrêt du polling des notifications');
        clearInterval(interval);
      }
    }
  }, [isAuth, dispatch])

  const isAdmin = user && user.role === 'admin'

  return (
    <div>
      {/* Supprimer fixed="top" et utiliser une hauteur fixe *//*}
      <Navbar className={`navbar-modern ${isScrolled ? 'navbar-scrolled' : ''}`} data-bs-theme="dark" expand="lg">
        <Container>
          <Logo />
          <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
            <span className="odj-text">ODJ</span>
            <span className="connect-text">Connect</span>
            <div className="brand-underline"></div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="navbar-toggler-custom">
            <span></span>
            <span></span>
            <span></span>
          </Navbar.Toggle>
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              
              {/* ✅ MENU POUR UTILISATEURS CONNECTÉS - ORDRE INVERSE RTL *//*}
              {isAuth ? (
                <>
                  {/* تسجيل الخروج - MAINTENANT EN PREMIER (à droite) *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الخروج من النظام</Tooltip>}>
                    <Nav.Link 
                      href="#" 
                      className="nav-link-custom logout-link"
                      onClick={() => dispatch(logout(navigate))}
                    >
                      <i className="nav-icon fas fa-sign-out-alt"></i>
                      <span className="nav-text">تسجيل الخروج</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* لوحة التحكم - UNIQUEMENT POUR ADMIN *//*}
                  {isAdmin && (
                    <OverlayTrigger placement="bottom" overlay={<Tooltip>لوحة التحكم الإدارية</Tooltip>}>
                      <Nav.Link 
                        as={Link} 
                        to="/admin"
                        className={`nav-link-custom ${activeItem.startsWith('/admin') ? 'active' : ''}`}
                        onClick={() => setActiveItem('/admin')}
                      >
                        <i className="nav-icon fas fa-cogs"></i>
                        <span className="nav-text">لوحة التحكم</span>
                      </Nav.Link>
                    </OverlayTrigger>
                  )}

                  {/* المكتبة الرقمية - NOUVEAU MENU *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>المكتبة الرقمية والمراجع</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/digital-library"
                      className={`nav-link-custom ${activeItem === '/digital-library' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/digital-library')}
                    >
                      <i className="nav-icon fas fa-book-open"></i>
                      <span className="nav-text">المكتبة الرقمية</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* التفقدات - NOUVEAU MENU *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>التفقدات والمتابعة الميدانية</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/inspections"
                      className={`nav-link-custom ${activeItem === '/inspections' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/inspections')}
                    >
                      <i className="nav-icon fas fa-clipboard-check"></i>
                      <span className="nav-text">التفقدات</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* التكوين عن بعد - NOUVEAU MENU *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>التكوين والتدريب عن بعد</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/remote-training"
                      className={`nav-link-custom ${activeItem === '/remote-training' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/remote-training')}
                    >
                      <i className="nav-icon fas fa-laptop-code"></i>
                      <span className="nav-text">التكوين عن بعد</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الرسائل AVEC BADGE *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الرسائل والمحادثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/chat" 
                      className={`nav-link-custom ${activeItem === '/chat' ? 'active' : ''}`}
                    >
                      <i className="nav-icon fas fa-comments"></i>
                      <span className="nav-text">الرسائل</span>
                      {/* ✅ BADGE MESSAGES NON LUS *//*}
                      {unreadChatCount > 0 && (
                        <Badge 
                          bg="warning" 
                          pill 
                          className="ms-1 notification-badge"
                          title={`${unreadChatCount} message(s) non lu(s)`}
                        >
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الأنشطة AVEC BADGE DYNAMIQUE *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الأنشطة والتحديثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/activities" 
                      className={`nav-link-custom ${activeItem === '/activities' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveItem('/activities')
                        setTimeout(() => {
                          dispatch(getUnviewedActivitiesCount());
                        }, 1000);
                      }}
                    >
                      <i className="nav-icon fas fa-calendar-alt"></i>
                      <span className="nav-text">الأنشطة</span>
                      {/* ✅ BADGE DYNAMIQUE ACTIVITÉS NON CONSULTÉES *//*}
                      {activityUnviewedCount > 0 && (
                        <Badge 
                          bg="danger" 
                          pill 
                          className="ms-1 notification-badge pulse"
                          title={`${activityUnviewedCount} nouvelle(s) activité(s)`}
                        >
                          {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الملف الشخصي *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الملف الشخصي والمهني</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/profile" 
                      className={`nav-link-custom ${activeItem === '/profile' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/profile')}
                    >
                      <i className="nav-icon fas fa-user-circle"></i>
                      <span className="nav-text">الملف الشخصي</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الرئيسية - MAINTENANT EN DERNIER (à gauche) *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              ) : (
                /* ✅ MENU POUR UTILISATEURS NON CONNECTÉS - ORDRE INVERSE AUSSI */
                /*<>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الدخول إلى الحساب</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/login" 
                      className={`nav-link-custom ${activeItem === '/login' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/login')}
                    >
                      <i className="nav-icon fas fa-sign-in-alt"></i>
                      <span className="nav-text">تسجيل الدخول</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>انشاء حساب جديد</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/register" 
                      className={`nav-link-custom ${activeItem === '/register' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/register')}
                    >
                      <i className="nav-icon fas fa-user-plus"></i>
                      <span className="nav-text">انشاء حساب</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              )}

            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* Espace réservé pour éviter que le contenu soit caché *//*}
      <div className="navbar-spacer"></div>
    </div>
  )
}

export default BarreNav */



/*******************************Teste 3 navbar avec liste deroulante************************* */
/*
// components/barrenav/BarreNav.js

import React, { useState, useEffect } from 'react'
import { Container, Nav, Navbar, Badge, OverlayTrigger, Tooltip, NavDropdown } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../logo/Logo'
import './BarreNav.css'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../JS/actions/AuthAction'
import { useChat } from '../../context/ChatContext'
import { getUnreadCount, getNotifications, getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'

const BarreNav = () => {
  const dispatch = useDispatch()
  const [activeItem, setActiveItem] = useState('/')
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setActiveItem(location.pathname)
  }, [location.pathname])

  // Effet de scroll pour l'animation de la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigate = useNavigate()
  const isAuth = useSelector((state) => state.authReducer.isAuth)
  const user = useSelector((state) => state.authReducer.user)
  
  // Notifications
  const { notifications: chatNotifications, loadNotifications } = useChat()
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)
  const unreadChatCount = chatNotifications.filter(notif => !notif.is_read).length

  // ✅ CHARGEMENT INITIAL DES NOTIFICATIONS
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Chargement des notifications activités...');
      loadNotifications()
      
      const loadActivityNotifications = async () => {
        try {
          await dispatch(getUnviewedActivitiesCount())
          await dispatch(getNotifications(1, 5))
        } catch (error) {
          console.log('⚠️ Notifications activités non disponibles')
        }
      }
      
      loadActivityNotifications()
    }
  }, [isAuth, loadNotifications, dispatch])

  // ✅ POLLING DYNAMIQUE : Actualiser toutes les 15 secondes
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Démarrage du polling des notifications...');
      
      const interval = setInterval(() => {
        dispatch(getUnviewedActivitiesCount())
          .then(result => {
            if (result?.unviewedCount > 0) {
              console.log(`🔔 ${result.unviewedCount} nouvelles activités non consultées`);
            }
          })
          .catch(error => {
            console.log('⚠️ Erreur polling notifications:', error);
          });
      }, 15000)
      
      return () => {
        console.log('🛑 Arrêt du polling des notifications');
        clearInterval(interval);
      }
    }
  }, [isAuth, dispatch])

  const isAdmin = user && user.role === 'admin'

  return (
    <div>
      {/* Supprimer fixed="top" et utiliser une hauteur fixe *//*}
      <Navbar className={`navbar-modern ${isScrolled ? 'navbar-scrolled' : ''}`} data-bs-theme="dark" expand="lg">
        <Container>
          <Logo />
          <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
            <span className="odj-text">ODJ</span>
            <span className="connect-text">Connect</span>
            <div className="brand-underline"></div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="navbar-toggler-custom">
            <span></span>
            <span></span>
            <span></span>
          </Navbar.Toggle>
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              
              {/* ✅ MENU POUR UTILISATEURS CONNECTÉS - ORDRE INVERSE RTL *//*}
              {isAuth ? (
                <>
                  {/* تسجيل الخروج - EN PREMIER (à droite) *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الخروج من النظام</Tooltip>}>
                    <Nav.Link 
                      href="#" 
                      className="nav-link-custom logout-link"
                      onClick={() => dispatch(logout(navigate))}
                    >
                      <i className="nav-icon fas fa-sign-out-alt"></i>
                      <span className="nav-text">تسجيل الخروج</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* لوحة التحكم - UNIQUEMENT POUR ADMIN *//*}
                  {isAdmin && (
                    <OverlayTrigger placement="bottom" overlay={<Tooltip>لوحة التحكم الإدارية</Tooltip>}>
                      <Nav.Link 
                        as={Link} 
                        to="/admin"
                        className={`nav-link-custom ${activeItem.startsWith('/admin') ? 'active' : ''}`}
                        onClick={() => setActiveItem('/admin')}
                      >
                        <i className="nav-icon fas fa-cogs"></i>
                        <span className="nav-text">لوحة التحكم</span>
                      </Nav.Link>
                    </OverlayTrigger>
                  )}

                  {/* ✅ MENU DÉROULANT POUR LES NOUVEAUX SERVICES - AVANT تسجيل الخروج *//*}
                  <NavDropdown 
                    title={
                      <span className="nav-link-custom">
                        <i className="nav-icon fas fa-th-large"></i>
                        <span className="nav-text">الخدمات</span>
                      </span>
                    } 
                    id="services-dropdown"
                    className="nav-dropdown-custom"
                    align="start"
                  >
                    {/* المكتبة الرقمية *//*}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/digital-library"
                      className={`dropdown-item-custom ${activeItem === '/digital-library' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/digital-library')}
                    >
                      <i className="fas fa-book-open me-2"></i>
                      المكتبة الرقمية
                    </NavDropdown.Item>

                    {/* التفقدات *//*}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/inspections"
                      className={`dropdown-item-custom ${activeItem === '/inspections' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/inspections')}
                    >
                      <i className="fas fa-clipboard-check me-2"></i>
                      التفقدات
                    </NavDropdown.Item>

                    {/* التكوين عن بعد *//*}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/remote-training"
                      className={`dropdown-item-custom ${activeItem === '/remote-training' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/remote-training')}
                    >
                      <i className="fas fa-laptop-code me-2"></i>
                      التكوين عن بعد
                    </NavDropdown.Item>
                  </NavDropdown>

                  {/* الرسائل AVEC BADGE *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الرسائل والمحادثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/chat" 
                      className={`nav-link-custom ${activeItem === '/chat' ? 'active' : ''}`}
                    >
                      <i className="nav-icon fas fa-comments"></i>
                      <span className="nav-text">الرسائل</span>
                      {/* ✅ BADGE MESSAGES NON LUS *//*}
                      {unreadChatCount > 0 && (
                        <Badge 
                          bg="warning" 
                          pill 
                          className="ms-1 notification-badge"
                          title={`${unreadChatCount} message(s) non lu(s)`}
                        >
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الأنشطة AVEC BADGE DYNAMIQUE *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الأنشطة والتحديثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/activities" 
                      className={`nav-link-custom ${activeItem === '/activities' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveItem('/activities')
                        setTimeout(() => {
                          dispatch(getUnviewedActivitiesCount());
                        }, 1000);
                      }}
                    >
                      <i className="nav-icon fas fa-calendar-alt"></i>
                      <span className="nav-text">الأنشطة</span>
                      {/* ✅ BADGE DYNAMIQUE ACTIVITÉS NON CONSULTÉES *//*}
                      {activityUnviewedCount > 0 && (
                        <Badge 
                          bg="danger" 
                          pill 
                          className="ms-1 notification-badge pulse"
                          title={`${activityUnviewedCount} nouvelle(s) activité(s)`}
                        >
                          {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الملف الشخصي *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الملف الشخصي والمهني</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/profile" 
                      className={`nav-link-custom ${activeItem === '/profile' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/profile')}
                    >
                      <i className="nav-icon fas fa-user-circle"></i>
                      <span className="nav-text">الملف الشخصي</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الرئيسية - EN DERNIER (à gauche) *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              ) : (
                /* ✅ MENU POUR UTILISATEURS NON CONNECTÉS - ORDRE INVERSE AUSSI */
               /* <>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الدخول إلى الحساب</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/login" 
                      className={`nav-link-custom ${activeItem === '/login' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/login')}
                    >
                      <i className="nav-icon fas fa-sign-in-alt"></i>
                      <span className="nav-text">تسجيل الدخول</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>انشاء حساب جديد</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/register" 
                      className={`nav-link-custom ${activeItem === '/register' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/register')}
                    >
                      <i className="nav-icon fas fa-user-plus"></i>
                      <span className="nav-text">انشاء حساب</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              )}

            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* Espace réservé pour éviter que le contenu soit caché *//*}
      <div className="navbar-spacer"></div>
    </div>
  )
}

export default BarreNav */


/*************************Teste 50  ok valider derniere version****************************** */
/*
// components/barrenav/BarreNav.js

import React, { useState, useEffect } from 'react'
import { Container, Nav, Navbar, Badge, OverlayTrigger, Tooltip, NavDropdown } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../logo/Logo'
import './BarreNav.css'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../JS/actions/AuthAction'
import { useChat } from '../../context/ChatContext'
import { getUnreadCount, getNotifications, getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'
// ✅ IMPORT CORRECT - SEULEMENT LES ACTIONS EXISTANTES
import { getAllLibraries, searchLibraries } from '../../JS/actions/LibraryAction'

const BarreNav = () => {
  const dispatch = useDispatch()
  const [activeItem, setActiveItem] = useState('/')
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setActiveItem(location.pathname)
  }, [location.pathname])

  // Effet de scroll pour l'animation de la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigate = useNavigate()
  const isAuth = useSelector((state) => state.authReducer.isAuth)
  const user = useSelector((state) => state.authReducer.user)
  
  // Notifications
  const { notifications: chatNotifications, loadNotifications } = useChat()
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)
  const unreadChatCount = chatNotifications.filter(notif => !notif.is_read).length

  // ✅ CHARGEMENT INITIAL DES NOTIFICATIONS
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Chargement des notifications activités...');
      loadNotifications()
      
      const loadActivityNotifications = async () => {
        try {
          await dispatch(getUnviewedActivitiesCount())
          await dispatch(getNotifications(1, 5))
        } catch (error) {
          console.log('⚠️ Notifications activités non disponibles')
        }
      }
      
      loadActivityNotifications()
    }
  }, [isAuth, loadNotifications, dispatch])

  // ✅ POLLING DYNAMIQUE : Actualiser toutes les 15 secondes
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Démarrage du polling des notifications...');
      
      const interval = setInterval(() => {
        dispatch(getUnviewedActivitiesCount())
          .then(result => {
            if (result?.unviewedCount > 0) {
              console.log(`🔔 ${result.unviewedCount} nouvelles activités non consultées`);
            }
          })
          .catch(error => {
            console.log('⚠️ Erreur polling notifications:', error);
          });
      }, 15000)
      
      return () => {
        console.log('🛑 Arrêt du polling des notifications');
        clearInterval(interval);
      }
    }
  }, [isAuth, dispatch])

  const isAdmin = user && user.role === 'admin'

  return (
    <div>
      {/* Supprimer fixed="top" et utiliser une hauteur fixe *//*}
      <Navbar className={`navbar-modern ${isScrolled ? 'navbar-scrolled' : ''}`} data-bs-theme="dark" expand="lg">
        <Container>
          <Logo />
          <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
            <span className="odj-text">ODJ</span>
            <span className="connect-text">Connect</span>
            <div className="brand-underline"></div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="navbar-toggler-custom">
            <span></span>
            <span></span>
            <span></span>
          </Navbar.Toggle>
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              
              {/* ✅ MENU POUR UTILISATEURS CONNECTÉS - ORDRE INVERSE RTL *//*}
              {isAuth ? (
                <>
                  {/* تسجيل الخروج - EN PREMIER (à droite) *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الخروج من النظام</Tooltip>}>
                    <Nav.Link 
                      href="#" 
                      className="nav-link-custom logout-link"
                      onClick={() => dispatch(logout(navigate))}
                    >
                      <i className="nav-icon fas fa-sign-out-alt"></i>
                      <span className="nav-text">تسجيل الخروج</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* لوحة التحكم - UNIQUEMENT POUR ADMIN *//*}
                  {isAdmin && (
                    <OverlayTrigger placement="bottom" overlay={<Tooltip>لوحة التحكم الإدارية</Tooltip>}>
                      <Nav.Link 
                        as={Link} 
                        to="/admin"
                        className={`nav-link-custom ${activeItem.startsWith('/admin') ? 'active' : ''}`}
                        onClick={() => setActiveItem('/admin')}
                      >
                        <i className="nav-icon fas fa-cogs"></i>
                        <span className="nav-text">لوحة التحكم</span>
                      </Nav.Link>
                    </OverlayTrigger>
                  )}

                  {/* ✅ MENU DÉROULANT POUR LES NOUVEAUX SERVICES - AVANT تسجيل الخروج *//*}
                  <NavDropdown 
                    title={
                      <span className="nav-link-custom">
                        <i className="nav-icon fas fa-th-large"></i>
                        <span className="nav-text">الخدمات</span>
                      </span>
                    } 
                    id="services-dropdown"
                    className="nav-dropdown-custom"
                    align="start"
                  >
                    {/* المكتبة الرقمية *//*}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/digital-library"
                      className={`dropdown-item-custom ${activeItem === '/digital-library' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/digital-library')}
                    >
                      <i className="fas fa-book-open me-2"></i>
                      المكتبة الرقمية
                    </NavDropdown.Item>

                    {/* التفقدات *//*}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/inspections"
                      className={`dropdown-item-custom ${activeItem === '/inspections' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/inspections')}
                    >
                      <i className="fas fa-clipboard-check me-2"></i>
                      التفقدات
                    </NavDropdown.Item>

                    {/* التكوين عن بعد *//*}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/remote-training"
                      className={`dropdown-item-custom ${activeItem === '/remote-training' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/remote-training')}
                    >
                      <i className="fas fa-laptop-code me-2"></i>
                      التكوين عن بعد
                    </NavDropdown.Item>
                  </NavDropdown>

                  {/* المكتبة الرقمية - LIEN DIRECT *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>المكتبة الرقمية للوثائق والمستندات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/digital-library" 
                      className={`nav-link-custom ${activeItem === '/digital-library' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/digital-library')}
                    >
                      <i className="nav-icon fas fa-book-open"></i>
                      <span className="nav-text">المكتبة الرقمية</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الرسائل AVEC BADGE *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الرسائل والمحادثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/chat" 
                      className={`nav-link-custom ${activeItem === '/chat' ? 'active' : ''}`}
                    >
                      <i className="nav-icon fas fa-comments"></i>
                      <span className="nav-text">الرسائل</span>
                      {/* ✅ BADGE MESSAGES NON LUS *//*}
                      {unreadChatCount > 0 && (
                        <Badge 
                          bg="warning" 
                          pill 
                          className="ms-1 notification-badge"
                          title={`${unreadChatCount} message(s) non lu(s)`}
                        >
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الأنشطة AVEC BADGE DYNAMIQUE *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الأنشطة والتحديثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/activities" 
                      className={`nav-link-custom ${activeItem === '/activities' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveItem('/activities')
                        setTimeout(() => {
                          dispatch(getUnviewedActivitiesCount());
                        }, 1000);
                      }}
                    >
                      <i className="nav-icon fas fa-calendar-alt"></i>
                      <span className="nav-text">الأنشطة</span>
                      {/* ✅ BADGE DYNAMIQUE ACTIVITÉS NON CONSULTÉES *//*}
                      {activityUnviewedCount > 0 && (
                        <Badge 
                          bg="danger" 
                          pill 
                          className="ms-1 notification-badge pulse"
                          title={`${activityUnviewedCount} nouvelle(s) activité(s)`}
                        >
                          {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الملف الشخصي *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الملف الشخصي والمهني</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/profile" 
                      className={`nav-link-custom ${activeItem === '/profile' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/profile')}
                    >
                      <i className="nav-icon fas fa-user-circle"></i>
                      <span className="nav-text">الملف الشخصي</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الرئيسية - EN DERNIER (à gauche) *//*}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              ) : (
                /* ✅ MENU POUR UTILISATEURS NON CONNECTÉS - ORDRE INVERSE AUSSI */
                /*<>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الدخول إلى الحساب</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/login" 
                      className={`nav-link-custom ${activeItem === '/login' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/login')}
                    >
                      <i className="nav-icon fas fa-sign-in-alt"></i>
                      <span className="nav-text">تسجيل الدخول</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>انشاء حساب جديد</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/register" 
                      className={`nav-link-custom ${activeItem === '/register' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/register')}
                    >
                      <i className="nav-icon fas fa-user-plus"></i>
                      <span className="nav-text">انشاء حساب</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              )}

            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* Espace réservé pour éviter que le contenu soit caché *//*}
      <div className="navbar-spacer"></div>
    </div>
  )
}

export default BarreNav */



/***********************Teste avec gallery********************** */

import React, { useState, useEffect } from 'react'
import { Container, Nav, Navbar, Badge, OverlayTrigger, Tooltip, NavDropdown } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../logo/Logo'
import './BarreNav.css'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../JS/actions/AuthAction'
import { useChat } from '../../context/ChatContext'
import { getUnreadCount, getNotifications, getUnviewedActivitiesCount } from '../../JS/actions/NotificationActivityAction'
// ✅ IMPORT CORRECT - SEULEMENT LES ACTIONS EXISTANTES
import { getAllLibraries, searchLibraries } from '../../JS/actions/LibraryAction'

const BarreNav = () => {
  const dispatch = useDispatch()
  const [activeItem, setActiveItem] = useState('/')
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setActiveItem(location.pathname)
  }, [location.pathname])

  // Effet de scroll pour l'animation de la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigate = useNavigate()
  const isAuth = useSelector((state) => state.authReducer.isAuth)
  const user = useSelector((state) => state.authReducer.user)
  
  // Notifications
  const { notifications: chatNotifications, loadNotifications } = useChat()
  const activityUnviewedCount = useSelector(state => state.notificationActivityReducer?.unviewedCount || 0)
  const unreadChatCount = chatNotifications.filter(notif => !notif.is_read).length

  // ✅ CHARGEMENT INITIAL DES NOTIFICATIONS
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Chargement des notifications activités...');
      loadNotifications()
      
      const loadActivityNotifications = async () => {
        try {
          await dispatch(getUnviewedActivitiesCount())
          await dispatch(getNotifications(1, 5))
        } catch (error) {
          console.log('⚠️ Notifications activités non disponibles')
        }
      }
      
      loadActivityNotifications()
    }
  }, [isAuth, loadNotifications, dispatch])

  // ✅ POLLING DYNAMIQUE : Actualiser toutes les 15 secondes
  useEffect(() => {
    if (isAuth) {
      console.log('🔄 Démarrage du polling des notifications...');
      
      const interval = setInterval(() => {
        dispatch(getUnviewedActivitiesCount())
          .then(result => {
            if (result?.unviewedCount > 0) {
              console.log(`🔔 ${result.unviewedCount} nouvelles activités non consultées`);
            }
          })
          .catch(error => {
            console.log('⚠️ Erreur polling notifications:', error);
          });
      }, 15000)
      
      return () => {
        console.log('🛑 Arrêt du polling des notifications');
        clearInterval(interval);
      }
    }
  }, [isAuth, dispatch])

  const isAdmin = user && user.role === 'admin'

  return (
    <div>
      {/* Supprimer fixed="top" et utiliser une hauteur fixe */}
      <Navbar className={`navbar-modern ${isScrolled ? 'navbar-scrolled' : ''}`} data-bs-theme="dark" expand="lg">
        <Container>
          <Logo />
          <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
            <span className="odj-text">ODJ</span>
            <span className="connect-text">Connect</span>
            <div className="brand-underline"></div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="navbar-toggler-custom">
            <span></span>
            <span></span>
            <span></span>
          </Navbar.Toggle>
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              
              {/* ✅ MENU POUR UTILISATEURS CONNECTÉS - ORDRE INVERSE RTL */}
              {isAuth ? (
                <>
                  {/* تسجيل الخروج - EN PREMIER (à droite) */}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الخروج من النظام</Tooltip>}>
                    <Nav.Link 
                      href="#" 
                      className="nav-link-custom logout-link"
                      onClick={() => dispatch(logout(navigate))}
                    >
                      <i className="nav-icon fas fa-sign-out-alt"></i>
                      <span className="nav-text">تسجيل الخروج</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* لوحة التحكم - UNIQUEMENT POUR ADMIN */}
                  {isAdmin && (
                    <OverlayTrigger placement="bottom" overlay={<Tooltip>لوحة التحكم الإدارية</Tooltip>}>
                      <Nav.Link 
                        as={Link} 
                        to="/admin"
                        className={`nav-link-custom ${activeItem.startsWith('/admin') ? 'active' : ''}`}
                        onClick={() => setActiveItem('/admin')}
                      >
                        <i className="nav-icon fas fa-cogs"></i>
                        <span className="nav-text">لوحة التحكم</span>
                      </Nav.Link>
                    </OverlayTrigger>
                  )}

                  {/* ✅ MENU DÉROULANT POUR LES NOUVEAUX SERVICES - AVANT تسجيل الخروج */}
                  <NavDropdown 
                    title={
                      <span className="nav-link-custom">
                        <i className="nav-icon fas fa-th-large"></i>
                        <span className="nav-text">الخدمات</span>
                      </span>
                    } 
                    id="services-dropdown"
                    className="nav-dropdown-custom"
                    align="start"
                  >
                    {/* ✅ NOUVEAU : معرض الوسائط الرقمية */}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/gallery"
                      className={`dropdown-item-custom ${activeItem === '/gallery' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/gallery')}
                    >
                      <i className="fas fa-photo-video me-2"></i>
                      معرض الوسائط الرقمية
                      <Badge bg="success" className="ms-2 new-badge" title="خدمة جديدة">
                        جديد
                      </Badge>
                    </NavDropdown.Item>

                    {/* المكتبة الرقمية */}
                    {/*<NavDropdown.Item 
                      as={Link} 
                      to="/digital-library"
                      className={`dropdown-item-custom ${activeItem === '/digital-library' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/digital-library')}
                    >
                      <i className="fas fa-book-open me-2"></i>
                      المكتبة الرقمية
                    </NavDropdown.Item>*}

                    {/* التفقدات */}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/inspections"
                      className={`dropdown-item-custom ${activeItem === '/inspections' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/inspections')}
                    >
                      <i className="fas fa-clipboard-check me-2"></i>
                      التفقدات
                    </NavDropdown.Item>

                    {/* التكوين عن بعد */}
                    <NavDropdown.Item 
                      as={Link} 
                      to="/remote-training"
                      className={`dropdown-item-custom ${activeItem === '/remote-training' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/remote-training')}
                    >
                      <i className="fas fa-laptop-code me-2"></i>
                      التكوين عن بعد
                    </NavDropdown.Item>
                  </NavDropdown>

                  {/* المكتبة الرقمية - LIEN DIRECT */}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>المكتبة الرقمية للوثائق والمستندات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/digital-library" 
                      className={`nav-link-custom ${activeItem === '/digital-library' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/digital-library')}
                    >
                      <i className="nav-icon fas fa-book-open"></i>
                      <span className="nav-text">المكتبة الرقمية</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الرسائل AVEC BADGE */}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الرسائل والمحادثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/chat" 
                      className={`nav-link-custom ${activeItem === '/chat' ? 'active' : ''}`}
                    >
                      <i className="nav-icon fas fa-comments"></i>
                      <span className="nav-text">الرسائل</span>
                      {/* ✅ BADGE MESSAGES NON LUS */}
                      {unreadChatCount > 0 && (
                        <Badge 
                          bg="warning" 
                          pill 
                          className="ms-1 notification-badge"
                          title={`${unreadChatCount} message(s) non lu(s)`}
                        >
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الأنشطة AVEC BADGE DYNAMIQUE */}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الأنشطة والتحديثات</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/activities" 
                      className={`nav-link-custom ${activeItem === '/activities' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveItem('/activities')
                        setTimeout(() => {
                          dispatch(getUnviewedActivitiesCount());
                        }, 1000);
                      }}
                    >
                      <i className="nav-icon fas fa-calendar-alt"></i>
                      <span className="nav-text">الأنشطة</span>
                      {/* ✅ BADGE DYNAMIQUE ACTIVITÉS NON CONSULTÉES */}
                      {activityUnviewedCount > 0 && (
                        <Badge 
                          bg="danger" 
                          pill 
                          className="ms-1 notification-badge pulse"
                          title={`${activityUnviewedCount} nouvelle(s) activité(s)`}
                        >
                          {activityUnviewedCount > 99 ? '99+' : activityUnviewedCount}
                        </Badge>
                      )}
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الملف الشخصي */}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الملف الشخصي والمهني</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/profile" 
                      className={`nav-link-custom ${activeItem === '/profile' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/profile')}
                    >
                      <i className="nav-icon fas fa-user-circle"></i>
                      <span className="nav-text">الملف الشخصي</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  {/* الرئيسية - EN DERNIER (à gauche) */}
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              ) : (
                /* ✅ MENU POUR UTILISATEURS NON CONNECTÉS - ORDRE INVERSE AUSSI */
                <>
                  <OverlayTrigger placement="bottom" overlay={<Tooltip>تسجيل الدخول إلى الحساب</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/login" 
                      className={`nav-link-custom ${activeItem === '/login' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/login')}
                    >
                      <i className="nav-icon fas fa-sign-in-alt"></i>
                      <span className="nav-text">تسجيل الدخول</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>انشاء حساب جديد</Tooltip>}>
                    <Nav.Link 
                      as={Link} 
                      to="/register" 
                      className={`nav-link-custom ${activeItem === '/register' ? 'active' : ''}`}
                      onClick={() => setActiveItem('/register')}
                    >
                      <i className="nav-icon fas fa-user-plus"></i>
                      <span className="nav-text">انشاء حساب</span>
                    </Nav.Link>
                  </OverlayTrigger>

                  <OverlayTrigger placement="bottom" overlay={<Tooltip>الصفحة الرئيسية</Tooltip>}>
                    <Nav.Link as={Link} to="/" className={`nav-link-custom ${activeItem === '/' ? 'active' : ''}`}>
                      <i className="nav-icon fas fa-home"></i>
                      <span className="nav-text">الرئيسية</span>
                    </Nav.Link>
                  </OverlayTrigger>
                </>
              )}

            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* Espace réservé pour éviter que le contenu soit caché */}
      <div className="navbar-spacer"></div>
    </div>
  )
}

export default BarreNav