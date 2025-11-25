// src/pages/home/Home.js
// Version 7 - Scroll synchronisé en-tête + bande défilante
/*import React, { useState, useEffect, useRef } from 'react';
import { Carousel, Card, Row, Col, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './Home.css';

const Home = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [animatedStats, setAnimatedStats] = useState({
    notifications: 0,
    messages: 0,
    likes: 0,
    comments: 0
  });
  
  const [isScrolled, setIsScrolled] = useState(false);
  const breakingNewsRef = useRef(null);
  
  // 🔑 RÉCUPÉRER L'ÉTAT D'AUTHENTIFICATION
  const { isAuth, user } = useSelector(state => state.authReducer);

  
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Animation des statistiques
    const statsInterval = setInterval(() => {
      setAnimatedStats(prev => ({
        notifications: Math.floor(Math.random() * 15) + 5,
        messages: Math.floor(Math.random() * 8) + 3,
        likes: Math.floor(Math.random() * 50) + 20,
        comments: Math.floor(Math.random() * 12) + 5
      }));
    }, 3000);

    // Gestion du scroll synchronisé
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const navbar = document.querySelector('.navbar');
      
      if (navbar && breakingNewsRef.current) {
        const navbarHeight = navbar.offsetHeight;
        const breakingNews = breakingNewsRef.current;
        
        if (scrollTop > navbarHeight) {
          setIsScrolled(true);
          // Synchroniser la position avec la navbar
          breakingNews.style.position = 'fixed';
          breakingNews.style.top = '0';
          breakingNews.style.zIndex = '1029'; // Juste en dessous de la navbar
        } else {
          setIsScrolled(false);
          // Remettre en position normale
          breakingNews.style.position = 'relative';
          breakingNews.style.top = 'auto';
        }
      }
    };

    // Écouter le scroll
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initialisation au chargement
    handleScroll();

    return () => {
      clearInterval(timer);
      clearInterval(statsInterval);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('ar-TN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('ar-TN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // ==================== 📰 BANDE DÉFILANTE ====================
  const breakingNews = isAuth ? [
    `مرحباً بعودتك، ${user?.name || "اطلع على جديد الرسائل والأنشطة الواردة"}!`,
    "اطلع على جديد الرسائل الواردة",
    "اطلع على جديد الأنشطة والتعليقات",
    "اطلع على جديد المكتبة الرقمية",
  ] : [
    "ODJ Connect",
    "منصة رقمية تفاعلية",
    "رسائل، تعليقات، أنشطة، مكتبة رقمية، معرض صور وفيديوهات",
  ];

  // ==================== 🎴 CARTES D'INFORMATION ====================
  const newsCards = [
    {
      id: 1,
      title: isAuth ? "المستجدات" : "المستجدات",
      description: isAuth ? "اطلع على آخر أنشطتك وتفاعلاتك في المنصة." : "اكتشف آخر الأخبار والتحديثات من منصتنا.",
      bgColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      link: isAuth ? "/activities" : "/login",
      icon: "bi bi-activity"
    },
    {
      id: 2,
      title: "سجل الأنشطة",
      description: "استعرض السجل الكامل لأنشطتك وتفاعلاتك.",
      bgColor: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      link: isAuth ? "/activity-log" : "/login",
      icon: "bi bi-clock-history"
    },
    {
      id: 3,
      title: isAuth ? "التفقدات" : "التفقدات",
      description: isAuth ? "تعرف على الوحدات الأمنية التي لم يقع تفقدها" : "تعرف على الوحدات الأمنية التي لم يقع تفقدها",
      bgColor: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      link: isAuth ? "/library" : "/login",
      icon: "bi bi-journal-text"
    },
    {
      id: 4,
      title: isAuth ? "الرسائل" : "الرسائل",
      description: isAuth ? "اطلع على الرسائل الواردة" : "اطلع على الرسائل الواردة",
      bgColor: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      link: isAuth ? "/profile" : "/login",
      icon: "bi bi-graph-up-arrow"
    }
  ];

  // ==================== 🖼️ CARROUSEL ====================
  const carouselItems = isAuth ? [
    {
      image: "carousel-image-1-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      image: "carousel-image-2-auth", 
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      image: "carousel-image-3-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      image: "carousel-image-4-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    }
  ] : [
    {
      background: "carousel-bg-1",
      showContent: true,
      title: "مرحبا بكم في منصتنا",
      description: "منصة رقمية تفاعلية لحفظ مختلف الأنشطة والمعطيات الشخصية والمهنية وتبادل الرسائل",
      buttonText: "ابدأ الآن",
      buttonVariant: "primary",
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      background: "carousel-bg-2",
      showContent: true,
      title: "📞 منصة اتصال داخلية",
      description: "التبادل الفوري للرسائل بين المشتركين",
      buttonText: "جرب توجيه الرسائل",
      buttonVariant: "outline-light", 
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      background: "carousel-bg-3",
      showContent: true,
      title: "إدارة الأنشطة",
      description: "منصة رقمية لحفظ مختلف الأنشطة المنجزة مع اتاحة التفاعل",
      buttonText: "عرض الأنشطة",
      buttonVariant: "warning",
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      background: "carousel-bg-4",
      showContent: true,
      title: "إدارة الملفات الشخصية والمهنية", 
      description: "منصة رقمية لحفظ المعطيات الشخصية والمهنية",
      buttonText: "إدارة الملف الشخصي",
      buttonVariant: "success",
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    }
  ];

  // ==================== 🎯 ANIMATIONS SIDEBAR ====================
  const animatedIcons = [
    { 
      icon: "bi bi-bell-fill", 
      text: "إشعارات", 
      count: animatedStats.notifications,
      animation: "pulse",
      color: "#ff6b6b",
      link: "/activities"
    },
    { 
      icon: "bi bi-chat-dots-fill", 
      text: "رسائل", 
      count: animatedStats.messages,
      animation: "bounce",
      color: "#4ecdc4",
      link: "/messages"
    },
    { 
      icon: "bi bi-heart-fill", 
      text: "إعجابات", 
      count: animatedStats.likes,
      animation: "heartbeat",
      color: "#ff9ff3",
      link: "/activities"
    },
    { 
      icon: "bi bi-chat-square-text-fill", 
      text: "تعليقات", 
      count: animatedStats.comments,
      animation: "flip",
      color: "#54a0ff",
      link: "/activities"
    },
    { 
      icon: "bi bi-calendar-check-fill", 
      text: "مقاطع فيديو وصور", 
      count: "ODJ",
      animation: "rotate",
      color: "#f368e0",
      link: "/activities"
    },
    { 
      icon: "bi bi-graph-up-arrow", 
      text: "احصائياتك", 
      count: "📈",
      animation: "float",
      color: "#00d2d3",
      link: "/activities"
    }
  ];

  return (
    <div className="home-page">
      
      {/* ==================== 📰 BANDE DÉFILANTE AVEC SCROLL SYNCHRONISÉ ==================== *//*}
      <section 
        className={`breaking-news-fixed ${isScrolled ? 'scrolling-active' : ''}`}
        ref={breakingNewsRef}
        id="breaking-news-bar"
      >
        <Container fluid>
          <div className="breaking-news-container">
            <div className="breaking-news-label">
              <span>📢 الجديد</span>
            </div>
            <div className="breaking-news-content">
              <div className="news-scroll">
                {breakingNews.map((news, index) => (
                  <div key={index} className="news-item">
                    <span className="news-bullet">•</span>
                    {news}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ==================== 🖼️ CARROUSEL DYNAMIQUE ==================== *//*}
      <section className="carousel-section">
        <div className="carousel-container">
          {/* Carousel principal - MAINTENANT À GAUCHE *//*}
          <div className={`main-carousel-wrapper ${isAuth ? 'with-sidebar' : ''}`}>
            <Carousel 
              fade 
              className="main-carousel"
              interval={isAuth ? 7000 : 6000}
              pause={'hover'}
              controls={true}
              indicators={true}
              wrap={true}
            >
              {carouselItems.map((item, index) => (
                <Carousel.Item key={index}>
                  {isAuth ? (
                    <div className={`carousel-image ${item.image}`}>
                      <div className="carousel-overlay"></div>
                      {/* Affichage date et heure en bas à droite *//*}
                      <div className="datetime-overlay-bottom">
                        <div className="datetime-content">
                          <div className="date-display">
                            <i className="bi bi-calendar3 me-2"></i>
                            {item.date}
                          </div>
                          <div className="time-display">
                            <i className="bi bi-clock me-2"></i>
                            {item.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`carousel-background ${item.background}`}>
                      <div className="carousel-overlay"></div>
                      {/* Date et heure pour utilisateurs non connectés aussi *//*}
                      <div className="datetime-overlay-bottom">
                        <div className="datetime-content">
                          <div className="date-display">
                            <i className="bi bi-calendar3 me-2"></i>
                            {item.date}
                          </div>
                          <div className="time-display">
                            <i className="bi bi-clock me-2"></i>
                            {item.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {item.showContent && (
                    <Carousel.Caption className="carousel-caption-custom">
                      <div className="caption-content">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <Link to={item.link} className={`btn btn-${item.buttonVariant} btn-lg carousel-btn`}>
                          {item.buttonText}
                        </Link>
                      </div>
                    </Carousel.Caption>
                  )}
                </Carousel.Item>
              ))}
            </Carousel>
          </div>
          
          {/* Sidebar avec animations - MAINTENANT À DROITE *//*}
          {isAuth && (
            <div className="carousel-sidebar">
              <div className="sidebar-header">
                <h6>جديد المنصة</h6>
                <div className="animated-line"></div>
              </div>
              <div className="animated-icons-container">
                {animatedIcons.map((item, index) => (
                  <Link to={item.link} key={index} className="animated-icon-item">
                    <div className={`icon-wrapper ${item.animation}`} style={{ color: item.color }}>
                      <i className={item.icon}></i>
                      {item.count && (
                        <span className="icon-count" style={{ backgroundColor: item.color }}>
                          {item.count}
                        </span>
                      )}
                    </div>
                    <span className="icon-text">{item.text}</span>
                  </Link>
                ))}
              </div>
              <div className="sidebar-footer">
                <p>منصة تفاعلية متكاملة</p>
                <div className="glowing-dot"></div>
              </div>
            </div>
          )}
        </div>
      </section>

      <hr className="section-divider" />

      
      {/* ==================== 📚 BIBLIOTHÈQUE ET GALERIE ==================== *//*}
      <section className="features-section">
        <Container>
          <h2 className="section-title">
            {isAuth ? "الخدمات الرئيسية" : "اكتشف منصتنا"}
          </h2>
          <Row className="g-4">
            <Col lg={6} md={6} sm={12}>
              <Card className="feature-card library-card">
                <Card.Body className="text-center">
                  <div className="feature-icon">
                    <i className="bi bi-journal-text"></i>
                  </div>
                  <Card.Title>المكتبة الرقمية</Card.Title>
                  <Card.Text>
                    {isAuth 
                      ? "تفاعل مع المراسلات والأدلة المتوفرة وأضف الجديد" 
                      : "اكتشف مختلف المراسلات والأدلة المتاحة"
                    }
                  </Card.Text>
                  <Link to={isAuth ? "/library" : "/login"} className="btn btn-outline-primary feature-btn">
                    {isAuth ? "استعرض المكتبة" : "استكشف المكتبة"}
                  </Link>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={6} md={6} sm={12}>
              <Card className="feature-card gallery-card">
                <Card.Body className="text-center">
                  <div className="feature-icon">
                    <i className="bi bi-images"></i>
                  </div>
                  <Card.Title>معرض الوسائط</Card.Title>
                  <Card.Text>
                    {isAuth
                      ? "استعرض الوسائط المتعددة الخاصة بأنشطتك وفريقك. صور وفيديوهات منظمة بطريقة سهلة."
                      : "اكتشف معرض الوسائط المتعددة الغني بالصور ومقاطع الفيديو لمختلف الأنشطة المنجزة."
                    }
                  </Card.Text>
                  <Link to={isAuth ? "/gallery" : "/login"} className="btn btn-outline-primary feature-btn">
                    {isAuth ? "استعرض المعرض" : "زيارة المعرض"}
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <hr className="section-divider" />

      {/* ==================== 🎴 CARTES D'INFORMATION ==================== *//*}
      <section className="news-cards-section">
        <Container>
          <h2 className="section-title">
            {isAuth ? "لوحة التحكم السريعة" : "مميزات المنصة"}
          </h2>
          <Row className="g-4">
            {newsCards.map((card) => (
              <Col key={card.id} lg={3} md={6} sm={6} xs={12}>
                <Card 
                  className="news-card h-100"
                  style={{ background: card.bgColor }}
                >
                  <Card.Body className="text-white text-center">
                    <div className="news-card-icon">
                      <i className={card.icon}></i>
                    </div>
                    <Card.Title>{card.title}</Card.Title>
                    <Card.Text>{card.description}</Card.Text>
                    <Link to={card.link} className="btn btn-light btn-sm news-card-btn">
                      {isAuth ? "عرض ←" : "اقرأ المزيد ←"}
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      

      <hr className="section-divider" />

    </div>
  );
};

export default Home; */

/*********************************************************** */

// src/pages/home/Home.js
// Version 7 - Scroll synchronisé en-tête + bande défilante
import React, { useState, useEffect, useRef } from 'react';
import { Carousel, Card, Row, Col, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './Home.css';

const Home = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [animatedStats, setAnimatedStats] = useState({
    notifications: 0,
    messages: 0,
    likes: 0,
    comments: 0
  });
  
  const [isScrolled, setIsScrolled] = useState(false);
  const breakingNewsRef = useRef(null);
  
  // 🔑 RÉCUPÉRER L'ÉTAT D'AUTHENTIFICATION
  const { isAuth, user } = useSelector(state => state.authReducer);

  
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Animation des statistiques
    const statsInterval = setInterval(() => {
      setAnimatedStats(prev => ({
        notifications: Math.floor(Math.random() * 15) + 5,
        messages: Math.floor(Math.random() * 8) + 3,
        likes: Math.floor(Math.random() * 50) + 20,
        comments: Math.floor(Math.random() * 12) + 5
      }));
    }, 3000);

    // Gestion du scroll synchronisé
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const navbar = document.querySelector('.navbar');
      
      if (navbar && breakingNewsRef.current) {
        const navbarHeight = navbar.offsetHeight;
        const breakingNews = breakingNewsRef.current;
        
        if (scrollTop > navbarHeight) {
          setIsScrolled(true);
          // Synchroniser la position avec la navbar
          breakingNews.style.position = 'fixed';
          breakingNews.style.top = '0';
          breakingNews.style.zIndex = '1029'; // Juste en dessous de la navbar
        } else {
          setIsScrolled(false);
          // Remettre en position normale
          breakingNews.style.position = 'relative';
          breakingNews.style.top = 'auto';
        }
      }
    };

    // Écouter le scroll
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initialisation au chargement
    handleScroll();

    return () => {
      clearInterval(timer);
      clearInterval(statsInterval);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('ar-TN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('ar-TN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // ==================== 📰 BANDE DÉFILANTE ====================
  const breakingNews = isAuth ? [
    `مرحباً بعودتك، ${user?.name || "اطلع على جديد الرسائل والأنشطة الواردة"}!`,
    "اطلع على جديد الرسائل الواردة",
    "اطلع على جديد الأنشطة والتعليقات",
    "اطلع على جديد المكتبة الرقمية",
  ] : [
    "ODJ Connect",
    "منصة رقمية تفاعلية",
    "رسائل، تعليقات، أنشطة، مكتبة رقمية، معرض صور وفيديوهات",
  ];

  // ==================== 🎴 CARTES D'INFORMATION ====================
  const newsCards = [
    {
      id: 1,
      title: isAuth ? "المستجدات" : "المستجدات",
      description: isAuth ? "اطلع على آخر أنشطتك وتفاعلاتك في المنصة." : "اكتشف آخر الأخبار والتحديثات من منصتنا.",
      bgColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      link: isAuth ? "/activities" : "/login",
      icon: "bi bi-activity"
    },
    {
      id: 2,
      title: "سجل الأنشطة",
      description: "استعرض السجل الكامل لأنشطتك وتفاعلاتك.",
      bgColor: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      link: isAuth ? "/activity-log" : "/login",
      icon: "bi bi-clock-history"
    },
    {
      id: 3,
      title: isAuth ? "التفقدات" : "التفقدات",
      description: isAuth ? "تعرف على الوحدات الأمنية التي لم يقع تفقدها" : "تعرف على الوحدات الأمنية التي لم يقع تفقدها",
      bgColor: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      link: isAuth ? "/library" : "/login",
      icon: "bi bi-journal-text"
    },
    {
      id: 4,
      title: isAuth ? "الرسائل" : "الرسائل",
      description: isAuth ? "اطلع على الرسائل الواردة" : "اطلع على الرسائل الواردة",
      bgColor: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      link: isAuth ? "/profile" : "/login",
      icon: "bi bi-graph-up-arrow"
    }
  ];

  // ==================== 🖼️ CARROUSEL ====================
  const carouselItems = isAuth ? [
    {
      image: "carousel-image-1-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      image: "carousel-image-2-auth", 
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      image: "carousel-image-3-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      image: "carousel-image-4-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-5-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-6-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-7-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-8-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-9-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-10-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-11-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-12-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    {
      image: "carousel-image-13-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },

    
    {
      image: "carousel-image-14-auth",
      showContent: false,
      date: formatDate(new Date()),
      time: formatTime(new Date())
    }



  ] : [
    {
      background: "carousel-bg-1",
      showContent: true,
      title: "مرحبا بكم في منصتنا",
      description: "منصة رقمية تفاعلية لحفظ مختلف الأنشطة والمعطيات الشخصية والمهنية وتبادل الرسائل",
      buttonText: "ابدأ الآن",
      buttonVariant: "primary",
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      background: "carousel-bg-2",
      showContent: true,
      title: "📞 منصة اتصال داخلية",
      description: "التبادل الفوري للرسائل بين المشتركين",
      buttonText: "جرب توجيه الرسائل",
      buttonVariant: "outline-light", 
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      background: "carousel-bg-3",
      showContent: true,
      title: "إدارة الأنشطة",
      description: "منصة رقمية لحفظ مختلف الأنشطة المنجزة مع اتاحة التفاعل",
      buttonText: "عرض الأنشطة",
      buttonVariant: "warning",
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    },
    {
      background: "carousel-bg-4",
      showContent: true,
      title: "إدارة الملفات الشخصية والمهنية", 
      description: "منصة رقمية لحفظ المعطيات الشخصية والمهنية",
      buttonText: "إدارة الملف الشخصي",
      buttonVariant: "success",
      link: "/login",
      date: formatDate(new Date()),
      time: formatTime(new Date())
    }
  ];

  // ==================== 🎯 ANIMATIONS SIDEBAR ====================
  const animatedIcons = [
    { 
      icon: "bi bi-bell-fill", 
      text: "إشعارات", 
      count: animatedStats.notifications,
      animation: "pulse",
      color: "#ff6b6b",
      link: "/activities"
    },
    { 
      icon: "bi bi-chat-dots-fill", 
      text: "رسائل", 
      count: animatedStats.messages,
      animation: "bounce",
      color: "#4ecdc4",
      link: "/messages"
    },
    { 
      icon: "bi bi-heart-fill", 
      text: "إعجابات", 
      count: animatedStats.likes,
      animation: "heartbeat",
      color: "#ff9ff3",
      link: "/activities"
    },
    { 
      icon: "bi bi-chat-square-text-fill", 
      text: "تعليقات", 
      count: animatedStats.comments,
      animation: "flip",
      color: "#54a0ff",
      link: "/activities"
    },
    { 
      icon: "bi bi-calendar-check-fill", 
      text: "مقاطع فيديو وصور", 
      count: "ODJ",
      animation: "rotate",
      color: "#f368e0",
      link: "/activities"
    },
    { 
      icon: "bi bi-graph-up-arrow", 
      text: "احصائياتك", 
      count: "📈",
      animation: "float",
      color: "#00d2d3",
      link: "/activities"
    }
  ];

  return (
    <div className="home-page">
      
      {/* ==================== 📰 BANDE DÉFILANTE AVEC SCROLL SYNCHRONISÉ ==================== */}
      <section 
        className={`breaking-news-fixed ${isScrolled ? 'scrolling-active' : ''}`}
        ref={breakingNewsRef}
        id="breaking-news-bar"
      >
        <Container fluid>
          <div className="breaking-news-container">
            <div className="breaking-news-label">
              <span>📢 الجديد</span>
            </div>
            <div className="breaking-news-content">
              <div className="news-scroll">
                {breakingNews.map((news, index) => (
                  <div key={index} className="news-item">
                    <span className="news-bullet">•</span>
                    {news}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ==================== 🖼️ CARROUSEL DYNAMIQUE ==================== */}
      <section className="carousel-section">
        <div className="carousel-container">
          {/* Carousel principal - MAINTENANT À GAUCHE */}
          <div className={`main-carousel-wrapper ${isAuth ? 'with-sidebar' : ''}`}>
            <Carousel 
              fade 
              className="main-carousel"
              interval={isAuth ? 7000 : 6000}
              pause={'hover'}
              controls={true}
              indicators={true}
              wrap={true}
            >
              {carouselItems.map((item, index) => (
                <Carousel.Item key={index}>
                  {isAuth ? (
                    <div className={`carousel-image ${item.image}`}>
                      <div className="carousel-overlay"></div>
                      {/* Affichage date et heure en bas à droite */}
                      <div className="datetime-overlay-bottom">
                        <div className="datetime-content">
                          <div className="date-display">
                            <i className="bi bi-calendar3 me-2"></i>
                            {item.date}
                          </div>
                          <div className="time-display">
                            <i className="bi bi-clock me-2"></i>
                            {item.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`carousel-background ${item.background}`}>
                      <div className="carousel-overlay"></div>
                      {/* Date et heure pour utilisateurs non connectés aussi */}
                      <div className="datetime-overlay-bottom">
                        <div className="datetime-content">
                          <div className="date-display">
                            <i className="bi bi-calendar3 me-2"></i>
                            {item.date}
                          </div>
                          <div className="time-display">
                            <i className="bi bi-clock me-2"></i>
                            {item.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {item.showContent && (
                    <Carousel.Caption className="carousel-caption-custom">
                      <div className="caption-content">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <Link to={item.link} className={`btn btn-${item.buttonVariant} btn-lg carousel-btn`}>
                          {item.buttonText}
                        </Link>
                      </div>
                    </Carousel.Caption>
                  )}
                </Carousel.Item>
              ))}
            </Carousel>
          </div>
          
          {/* Sidebar avec animations - MAINTENANT À DROITE */}
          {isAuth && (
            <div className="carousel-sidebar">
              <div className="sidebar-header">
                <h6>جديد المنصة</h6>
                <div className="animated-line"></div>
              </div>
              <div className="animated-icons-container">
                {animatedIcons.map((item, index) => (
                  <Link to={item.link} key={index} className="animated-icon-item">
                    <div className={`icon-wrapper ${item.animation}`} style={{ color: item.color }}>
                      <i className={item.icon}></i>
                      {item.count && (
                        <span className="icon-count" style={{ backgroundColor: item.color }}>
                          {item.count}
                        </span>
                      )}
                    </div>
                    <span className="icon-text">{item.text}</span>
                  </Link>
                ))}
              </div>
              <div className="sidebar-footer">
                <p>منصة تفاعلية متكاملة</p>
                <div className="glowing-dot"></div>
              </div>
            </div>
          )}
        </div>
      </section>

      <hr className="section-divider" />

      
      {/* ==================== 📚 BIBLIOTHÈQUE ET GALERIE - NOUVEAU DESIGN ==================== */}
      <section className="features-section">
        <Container>
          <h2 className='title-css-home' >
            {isAuth ? "المستجدات" : "اكتشف منصتنا"}
          </h2>
          <Row className="g-4">
            <Col lg={6} md={6} sm={12}>
              <Card className="feature-card library-card">
                <Card.Body className="text-center">
                  <div className="feature-icon">
                    <i className="bi bi-journal-text"></i>
                  </div>
                  <Card.Title className="feature-card-title">المكتبة الرقمية</Card.Title>
                  <Card.Text className="feature-card-text">
                    {isAuth 
                      ? "تفاعل مع المراسلات والأدلة المتوفرة وأضف الجديد في بيئة رقمية متطورة" 
                      : "اكتشف مختلف المراسلات والأدلة المتاحة في منصة متكاملة"
                    }
                  </Card.Text>
                  <div className="feature-stats">
                    <div className="stat-item">
                      <i className="bi bi-files"></i>
                      <span>+500 وثيقة</span>
                    </div>
                    <div className="stat-item">
                      <i className="bi bi-download"></i>
                      <span>تحميل فوري</span>
                    </div>
                  </div>
                  <Link to={isAuth ? "/library" : "/login"} className="btn btn-primary feature-btn">
                    <span>{isAuth ? "استعرض المكتبة" : "استكشف المكتبة"}</span>
                    <i className="bi bi-arrow-left"></i>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={6} md={6} sm={12}>
              <Card className="feature-card gallery-card">
                <Card.Body className="text-center">
                  <div className="feature-icon">
                    <i className="bi bi-images"></i>
                  </div>
                  <Card.Title className="feature-card-title">معرض الوسائط</Card.Title>
                  <Card.Text className="feature-card-text">
                    {isAuth
                      ? "صور وفيديوهات منظمة بطريقة احترافية"
                      : "اكتشف معرض الوسائط المتعددة الغني بالصور ومقاطع الفيديو"
                    }
                  </Card.Text>
                  <div className="feature-stats">
                    <div className="stat-item">
                      <i className="bi bi-image"></i>
                      <span>+1000 صورة</span>
                    </div>
                    <div className="stat-item">
                      <i className="bi bi-play-btn"></i>
                      <span>+200 فيديو</span>
                    </div>
                  </div>
                  <Link to={isAuth ? "/gallery" : "/login"} className="btn btn-primary feature-btn">
                    <span>{isAuth ? "استعرض المعرض" : "زيارة المعرض"}</span>
                    <i className="bi bi-arrow-left"></i>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <hr className="section-divider" />

      {/* ==================== 🎴 CARTES D'INFORMATION ==================== */}
      <section className="news-cards-section">
        <Container>
          <h2 className='title-css-home'>
            {isAuth ? "لوحة التحكم السريعة" : "مميزات المنصة"}
          </h2>
          <Row className="g-4">
            {newsCards.map((card) => (
              <Col key={card.id} lg={3} md={6} sm={6} xs={12}>
                <Card 
                  className="news-card h-100"
                  style={{ background: card.bgColor }}
                >
                  <Card.Body className="text-white text-center">
                    <div className="news-card-icon">
                      <i className={card.icon}></i>
                    </div>
                    <Card.Title>{card.title}</Card.Title>
                    <Card.Text>{card.description}</Card.Text>
                    <Link to={card.link} className="btn btn-light btn-sm news-card-btn">
                      {isAuth ? "عرض ←" : "اقرأ المزيد ←"}
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      

      <hr className="section-divider" />

    </div>
  );
};

export default Home;