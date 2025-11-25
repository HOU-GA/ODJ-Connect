
/************Code finis jusqua 18-11-2025******************************** */
// pages/ChatPage.js
/*import React, { useEffect } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useChat } from '../../context/ChatContext';
import ChatSidebar from '../../components/chat/ChatSidebar';
import ChatWindow from '../../components/chat/ChatWindow';
import './Chat.css';

const ChatPage = () => {
  const { 
    conversations, 
    selectedConversation, 
    messages,
    setSelectedConversation,
    clearChat
  } = useChat();

  // ✅ CORRECTION: Réinitialiser la conversation sélectionnée au chargement de la page
  useEffect(() => {
    console.log('🔄 ChatPage - Réinitialisation au chargement');
    // Réinitialiser la conversation sélectionnée quand on arrive sur la page
    setSelectedConversation(null);
  }, [setSelectedConversation]);

  return (
    <Container fluid className="chat-page">
      <Row className="chat-layout">
        {/* Sidebar des conversations *//*}
        <Col md={4} className="chat-sidebar-container">
          <ChatSidebar 
            conversations={conversations}
            selectedConversation={selectedConversation}
            onSelectConversation={setSelectedConversation}
          />
        </Col>
        
        {/* Fenêtre de chat principale *//*}
        <Col md={8} className="chat-window-container">
          {selectedConversation ? (
            <ChatWindow 
              conversation={selectedConversation}
              messages={messages}
            />
          ) : (
            <div className="chat-welcome">
              <div className="welcome-content text-center">
                <div className="welcome-icon mb-4">
                  <span >💬</span>
                </div>
                <h3>Bienvenue dans la messagerie</h3>
                <p className="text-muted mb-4">
                  Sélectionnez une conversation pour commencer à discuter
                </p>
                <div className="welcome-features">
                  <h5 className="mb-3">Fonctionnalités disponibles :</h5>
                  <div className="features-list">
                    <div className="feature-item">
                      <span className="feature-icon">✅</span>
                      <span>Messages en temps réel</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Conversations privées et groupes</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Partage de fichiers et images</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Appels audio et vidéo</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Notifications en temps réel</span>
                    </div>
                    <div className="feature-item">
                      <span className="feature-icon">✅</span>
                      <span>Interface intuitive et moderne</span>
                    </div>
                  </div>
                </div>
                
                {conversations.length === 0 && (
                  <div className="mt-4 p-3 bg-light rounded">
                    <p className="mb-2">
                      <strong>💡 Conseil :</strong> Vous n'avez aucune conversation pour le moment.
                    </p>
                    <p className="mb-0">
                      Créez une nouvelle conversation en cliquant sur le bouton <strong>"+"</strong> dans la barre latérale.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default ChatPage; */

/*******************Code ameliorer samiha************************ */

// pages/ChatPage.js - CORRECTIONS APPLIQUÉES
import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useChat } from '../../context/ChatContext';
import ChatSidebar from '../../components/chat/ChatSidebar';
import ChatWindow from '../../components/chat/ChatWindow';
import './Chat.css';

const ChatPage = () => {
  const { 
    conversations, 
    selectedConversation, 
    messages,
    setSelectedConversation
  } = useChat();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('chat-theme');
    if (savedTheme) return savedTheme;
    
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  // ✅ CORRECTION: Réinitialiser la conversation sélectionnée au chargement de la page
  useEffect(() => {
    console.log('🔄 ChatPage - Réinitialisation au chargement');
    setSelectedConversation(null);
  }, [setSelectedConversation]);

  // Gestion du thème
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chat-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  // Gestion du responsive mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsMobileSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  return (
    <Container fluid className="chat-page">
      {/* Boutons de contrôle en haut */}
      <div className="chat-controls">
        {/* Bouton menu mobile */}
        {selectedConversation && (
          <Button 
            variant="primary"
            className="d-md-none mobile-sidebar-toggle"
            onClick={toggleMobileSidebar}
          >
            ☰
          </Button>
        )}

        {/* Bouton de contrôle du mode sombre */}
        <Button 
          variant="outline-primary"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Activer le mode sombre' : 'Activer le mode clair'}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </Button>
      </div>

      <Row className="chat-layout">
        {/* Sidebar des conversations */}
        <Col 
          md={4} 
          className={`chat-sidebar-container ${isMobileSidebarOpen ? 'mobile-open' : ''}`}
        >
          <ChatSidebar 
            conversations={conversations}
            selectedConversation={selectedConversation}
            onSelectConversation={(conv) => {
              setSelectedConversation(conv);
              setIsMobileSidebarOpen(false);
            }}
          />
        </Col>
        
        {/* Fenêtre de chat principale */}
        <Col md={8} className="chat-window-container">
          {selectedConversation ? (
            <div className="chat-window-main">
              <ChatWindow 
                conversation={selectedConversation}
                messages={messages}
              />
            </div>
          ) : (
            <div className="chat-welcome">
              <div className="welcome-content text-center">
                <h3>Bienvenue dans la messagerie</h3>
                <p className="text-muted mb-4">
                  Sélectionnez une conversation pour commencer à discuter
                </p>
                <div className="welcome-features">
                  <h5 className="mb-3">Fonctionnalités disponibles :</h5>
                  <div className="features-list">
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Messages en temps réel</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Conversations privées et groupes</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Partage de fichiers et images</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Appels audio et vidéo</span>
                    </div>
                    <div className="feature-item mb-2">
                      <span className="feature-icon">✅</span>
                      <span>Notifications en temps réel</span>
                    </div>
                    <div className="feature-item">
                      <span className="feature-icon">✅</span>
                      <span>Interface intuitive et moderne</span>
                    </div>
                  </div>
                </div>
                
                {conversations.length === 0 && (
                  <div className="mt-4 p-3 bg-light rounded">
                    <p className="mb-2">
                      <strong>💡 Conseil :</strong> Vous n'avez aucune conversation pour le moment.
                    </p>
                    <p className="mb-0">
                      Créez une nouvelle conversation en cliquant sur le bouton <strong>"+"</strong> dans la barre latérale.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default ChatPage;