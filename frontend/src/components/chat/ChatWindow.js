/***************Code finis jusqua 18-11-2025***************************** */
// components/chat/ChatWindow.js
/*import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Card, 
  InputGroup, 
  FormControl, 
  Button,
  Dropdown,
  Alert,
  Spinner
} from 'react-bootstrap';
import MessageBubble from './MessageBubble';
import { useChat } from '../../context/ChatContext';
import { useSelector } from 'react-redux';

const ChatWindow = ({ conversation, messages }) => {
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setLocalError] = useState('');
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const { sendMessage } = useChat();
  const currentUser = useSelector(state => state.authReducer.user);

  // ✅ CORRECTION : Gestion robuste des messages avec tri
  const safeMessages = useMemo(() => {
    console.log('🔍 ChatWindow - Messages reçus:', messages?.length || 0);
    
    if (!messages) {
      return [];
    }
    
    if (!Array.isArray(messages)) {
      console.error('❌ ChatWindow: messages n\'est pas un tableau');
      return [];
    }
    
    // Filtrer les messages valides
    const validMessages = messages.filter(msg => {
      const isValid = msg && 
        msg._id && 
        msg.conversation_id && 
        msg.sender_id &&
        (msg.message_text || msg.media_url);
      
      return isValid;
    });
    
    // Trier par date de création (plus ancien en premier)
    const sortedMessages = validMessages.sort((a, b) => 
      new Date(a.created_at) - new Date(b.created_at)
    );
    
    console.log('✅ ChatWindow - Messages valides et triés:', sortedMessages.length);
    
    return sortedMessages;
  }, [messages]);

  // ✅ CORRECTION : Scroll intelligent
  useEffect(() => {
    if (safeMessages.length > 0) {
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ 
          behavior: 'smooth',
          block: 'end'
        });
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [safeMessages]);

  // ✅ CORRECTION : Fonction d'envoi améliorée avec gestion d'erreur
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation || sending) {
      return;
    }

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);
    setLocalError('');

    const messageData = {
      conversation_id: conversation._id,
      message_type: 'text',
      message_text: messageText
    };

    console.log('🟢 ChatWindow - Envoi message:', messageData);

    try {
      await sendMessage(messageData);
      console.log('✅ ChatWindow - Message envoyé avec succès');
    } catch (error) {
      console.error('❌ ChatWindow - Erreur envoi message:', error);
      setLocalError(error.message || 'Erreur lors de l\'envoi du message');
      // Remettre le message en cas d'erreur
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isOwnMessage = (message) => {
    if (!message || !message.sender_id || !currentUser) {
      return false;
    }
    
    const senderId = typeof message.sender_id === 'object' 
      ? message.sender_id._id 
      : message.sender_id;
    
    return senderId === currentUser._id;
  };

  const getConversationTitle = () => {
    if (!conversation) return 'Sélectionnez une conversation';
    
    if (conversation.conversation_type === 'group') {
      return conversation.group_name || 'Groupe sans nom';
    } else {
      const otherUsers = conversation.participants?.filter(p => 
        p && p._id && p._id !== currentUser?._id
      ) || [];
      
      if (otherUsers.length === 0) return 'Conversation privée';
      
      return otherUsers.map(user => user.name || 'Utilisateur inconnu').join(', ');
    }
  };

  const getParticipantCount = () => {
    if (!conversation || !conversation.participants) return '0 membres';
    
    const validParticipants = conversation.participants.filter(p => p && p._id);
    return `${validParticipants.length} membre${validParticipants.length > 1 ? 's' : ''}`;
  };

  if (!conversation) {
    return (
      <Card className="chat-window h-100 d-flex align-items-center justify-content-center">
        <div className="text-center text-muted">
          <h5>💬 Bienvenue dans le chat</h5>
          <p>Sélectionnez une conversation pour commencer à discuter</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="chat-window h-100">
      {/* En-tête de la conversation *//*}
      <Card.Header className="chat-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <div className="chat-avatar me-3">
            {conversation.conversation_type === 'group' ? '👥' : '👤'}
          </div>
          <div>
            <h6 className="mb-0">{getConversationTitle()}</h6>
            <small className="text-muted">
              {conversation.conversation_type === 'group' 
                ? getParticipantCount()
                : 'En ligne'
              }
            </small>
          </div>
        </div>
        
        <Dropdown>
          <Dropdown.Toggle variant="outline-secondary" size="sm">
            ⋮
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item>📞 Appel audio</Dropdown.Item>
            <Dropdown.Item>🎥 Appel vidéo</Dropdown.Item>
            <Dropdown.Item>👥 Détails du groupe</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Card.Header>

      {/* Zone des messages *//*}
      <Card.Body className="chat-messages p-0">
        <div 
          ref={messagesContainerRef}
          className="messages-container" 
          style={{ 
            height: '400px', 
            overflowY: 'auto', 
            padding: '15px',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {safeMessages.length === 0 ? (
            <div className="no-messages text-center text-muted p-4">
              <p>Aucun message dans cette conversation</p>
              <small>Soyez le premier à envoyer un message !</small>
            </div>
          ) : (
            safeMessages.map(message => (
              <MessageBubble 
                key={message._id} 
                message={message}
                isOwn={isOwnMessage(message)}
                isSending={message.message_status === 'sending'}
                hasError={message.message_status === 'error'}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </Card.Body>

      {/* Input pour écrire *//*}
      <Card.Footer className="chat-input">
        {error && (
          <Alert variant="danger" className="py-2 mb-2">
            <small>{error}</small>
          </Alert>
        )}
        
        <InputGroup>
          <FormControl
            placeholder="Tapez votre message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!conversation || sending}
          />
          <Button 
            variant="primary" 
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || !conversation || sending}
          >
            {sending ? <Spinner animation="border" size="sm" /> : '📤'}
          </Button>
        </InputGroup>
        
        <div className="chat-actions mt-2">
          <Button 
            variant="outline-secondary" 
            size="sm" 
            className="me-2"
            disabled={!conversation || sending}
          >
            📎
          </Button>
          <Button 
            variant="outline-secondary" 
            size="sm" 
            className="me-2"
            disabled={!conversation || sending}
          >
            🖼️
          </Button>
          <Button 
            variant="outline-secondary" 
            size="sm"
            disabled={!conversation || sending}
          >
            😊
          </Button>
        </div>
      </Card.Footer>
    </Card>
  );
};

export default ChatWindow;
*/

/***********code ameliorer samiha****************************** */

// components/chat/ChatWindow.js
/*import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Card,
  InputGroup,
  FormControl,
  Button,
  Dropdown,
  Alert,
  Spinner,
} from "react-bootstrap";
import chatService from "../../services/chatService";
import MessageBubble from "./MessageBubble";
import { useChat } from "../../context/ChatContext";
import { useSelector } from "react-redux";

const ChatWindow = ({ conversation, messages }) => {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setLocalError] = useState("");
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const { sendMessage } = useChat();
  const currentUser = useSelector((state) => state.authReducer.user);

  // ✅ CORRECTION : Gestion robuste des messages avec tri
  const safeMessages = useMemo(() => {
    console.log("🔍 ChatWindow - Messages reçus:", messages?.length || 0);

    if (!messages) {
      return [];
    }

    if (!Array.isArray(messages)) {
      console.error("❌ ChatWindow: messages n'est pas un tableau");
      return [];
    }

    // Filtrer les messages valides (accepte aussi les messages avec pièces jointes)
    const validMessages = messages.filter((msg) => {
      const hasContent = Boolean(
        (msg && (msg.message_text || msg.media_url)) ||
          (Array.isArray(msg?.attachments) && msg.attachments.length > 0)
      );

      const isValid =
        msg && msg._id && msg.conversation_id && msg.sender_id && hasContent;

      return isValid;
    });

    // Trier par date de création (plus ancien en premier)
    const sortedMessages = validMessages.sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    console.log(
      "✅ ChatWindow - Messages valides et triés:",
      sortedMessages.length
    );

    return sortedMessages;
  }, [messages]);

  // ✅ CORRECTION : Scroll intelligent
  useEffect(() => {
    if (safeMessages.length > 0) {
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "end",
        });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [safeMessages]);

  // ✅ CORRECTION : Fonction d'envoi améliorée avec gestion d'erreur
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation || sending) {
      return;
    }

    const messageText = newMessage.trim();
    setNewMessage("");
    setSending(true);
    setLocalError("");

    const messageData = {
      conversation_id: conversation._id,
      message_type: "text",
      message_text: messageText,
    };

    console.log("🟢 ChatWindow - Envoi message:", messageData);

    try {
      await sendMessage(messageData);
      console.log("✅ ChatWindow - Message envoyé avec succès");
    } catch (error) {
      console.error("❌ ChatWindow - Erreur envoi message:", error);
      setLocalError(error.message || "Erreur lors de l'envoi du message");
      // Remettre le message en cas d'erreur
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isOwnMessage = (message) => {
    if (!message || !message.sender_id || !currentUser) {
      return false;
    }

    const senderId =
      typeof message.sender_id === "object"
        ? message.sender_id._id
        : message.sender_id;

    return senderId === currentUser._id;
  };

  const getConversationTitle = () => {
    if (!conversation) return "Sélectionnez une conversation";

    if (conversation.conversation_type === "group") {
      return conversation.group_name || "Groupe sans nom";
    } else {
      const otherUsers =
        conversation.participants?.filter(
          (p) => p && p._id && p._id !== currentUser?._id
        ) || [];

      if (otherUsers.length === 0) return "Conversation privée";

      return otherUsers
        .map((user) => user.name || "Utilisateur inconnu")
        .join(", ");
    }
  };

  const getParticipantCount = () => {
    if (!conversation || !conversation.participants) return "0 membres";

    const validParticipants = conversation.participants.filter(
      (p) => p && p._id
    );
    return `${validParticipants.length} membre${
      validParticipants.length > 1 ? "s" : ""
    }`;
  };

  if (!conversation) {
    return (
      <Card className="chat-window h-100 d-flex align-items-center justify-content-center">
        <div className="text-center text-muted">
          <h5>💬 Bienvenue dans le chat</h5>
          <p>Sélectionnez une conversation pour commencer à discuter</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="chat-window h-100">
      {/* En-tête de la conversation *//*}
      <Card.Header className="chat-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <div className="chat-avatar me-3">
            {conversation.conversation_type === "group" ? "👥" : "👤"}
          </div>
          <div>
            <h6 className="mb-0">{getConversationTitle()}</h6>
            <small className="text-muted">
              {conversation.conversation_type === "group"
                ? getParticipantCount()
                : "En ligne"}
            </small>
          </div>
        </div>

        <Dropdown>
          <Dropdown.Toggle variant="outline-secondary" size="sm">
            ⋮
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item>📞 Appel audio</Dropdown.Item>
            <Dropdown.Item>🎥 Appel vidéo</Dropdown.Item>
            <Dropdown.Item>👥 Détails du groupe</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Card.Header>

      {/* Zone des messages *//*}
      <Card.Body className="chat-messages p-0">
        <div
          ref={messagesContainerRef}
          className="messages-container"
          style={{
            height: "400px",
            overflowY: "auto",
            padding: "15px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {safeMessages.length === 0 ? (
            <div className="no-messages text-center text-muted p-4">
              <p>Aucun message dans cette conversation</p>
              <small>Soyez le premier à envoyer un message !</small>
            </div>
          ) : (
            safeMessages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={isOwnMessage(message)}
                isSending={message.message_status === "sending"}
                hasError={message.message_status === "error"}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </Card.Body>

      {/* Input pour écrire *//*}
      <Card.Footer className="chat-input">
        {error && (
          <Alert variant="danger" className="py-2 mb-2">
            <small>{error}</small>
          </Alert>
        )}

        <InputGroup>
          <FormControl
            placeholder="Tapez votre message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!conversation || sending}
          />
          <Button
            variant="primary"
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || !conversation || sending}
          >
            {sending ? <Spinner animation="border" size="sm" /> : "📤"}
          </Button>
        </InputGroup>

        <div className="chat-actions mt-2">
          <Button
            variant="outline-secondary"
            size="sm"
            className="me-2"
            disabled={!conversation || sending}
          >
            📎
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            className="me-2"
            disabled={!conversation || sending || uploading}
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
          >
            {uploading ? "⏳" : "🖼️"}
          </Button>
          {/* Hidden input for image selection *//*}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              if (files.length === 0 || !conversation) return;
              try {
                setUploading(true);
                const formData = new FormData();
                files.forEach((file) => formData.append("files", file));
                const response = await chatService.uploadFiles(formData);
                const uploaded = response.data?.files || [];
                if (uploaded.length > 0) {
                  await sendMessage({
                    conversation_id: conversation._id,
                    message_type: "file",
                    message_text:
                      newMessage.trim() ||
                      `A partagé ${uploaded.length} image${
                        uploaded.length > 1 ? "s" : ""
                      }`,
                    attachments: uploaded,
                  });
                  setNewMessage("");
                }
              } catch (err) {
                setLocalError("Erreur lors de l'envoi des images");
                console.error(err);
              } finally {
                setUploading(false);
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }
            }}
          />
          <Button
            variant="outline-secondary"
            size="sm"
            disabled={!conversation || sending}
          >
            😊
          </Button>
        </div>
      </Card.Footer>
    </Card>
  );
};

export default ChatWindow;
*/

/*********************OK OK FINIS****************************** */
/*
// components/chat/ChatWindow.js
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Card,
  InputGroup,
  FormControl,
  Button,
  Dropdown,
  Alert,
  Spinner,
  Overlay,
  Popover,
} from "react-bootstrap";
import chatService from "../../services/chatService";
import MessageBubble from "./MessageBubble";
import { useChat } from "../../context/ChatContext";
import { useSelector } from "react-redux";
import EmojiPicker from "./EmojiPicker";
import "./ChatWindow.css"; // Import du CSS personnalisé

const ChatWindow = ({ conversation, messages }) => {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setLocalError] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiButtonRef = useRef(null);
  const { sendMessage } = useChat();
  const currentUser = useSelector((state) => state.authReducer.user);

  // ✅ CORRECTION : Gestion robuste des messages avec tri
  const safeMessages = useMemo(() => {
    console.log("🔍 ChatWindow - Messages reçus:", messages?.length || 0);

    if (!messages) {
      return [];
    }

    if (!Array.isArray(messages)) {
      console.error("❌ ChatWindow: messages n'est pas un tableau");
      return [];
    }

    // Filtrer les messages valides (accepte aussi les messages avec pièces jointes)
    const validMessages = messages.filter((msg) => {
      const hasContent = Boolean(
        (msg && (msg.message_text || msg.media_url)) ||
          (Array.isArray(msg?.attachments) && msg.attachments.length > 0)
      );

      const isValid =
        msg && msg._id && msg.conversation_id && msg.sender_id && hasContent;

      return isValid;
    });

    // Trier par date de création (plus ancien en premier)
    const sortedMessages = validMessages.sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    console.log(
      "✅ ChatWindow - Messages valides et triés:",
      sortedMessages.length
    );

    return sortedMessages;
  }, [messages]);

  // ✅ CORRECTION : Scroll intelligent
  useEffect(() => {
    if (safeMessages.length > 0) {
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "end",
        });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [safeMessages]);

  // ✅ CORRECTION : Fonction d'envoi améliorée avec gestion d'erreur
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation || sending) {
      return;
    }

    const messageText = newMessage.trim();
    setNewMessage("");
    setSending(true);
    setLocalError("");

    const messageData = {
      conversation_id: conversation._id,
      message_type: "text",
      message_text: messageText,
    };

    console.log("🟢 ChatWindow - Envoi message:", messageData);

    try {
      await sendMessage(messageData);
      console.log("✅ ChatWindow - Message envoyé avec succès");
    } catch (error) {
      console.error("❌ ChatWindow - Erreur envoi message:", error);
      setLocalError(error.message || "Erreur lors de l'envoi du message");
      // Remettre le message en cas d'erreur
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEmojiSelect = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Fermer le sélecteur d'émojis quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiButtonRef.current && !emojiButtonRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isOwnMessage = (message) => {
    if (!message || !message.sender_id || !currentUser) {
      return false;
    }

    const senderId =
      typeof message.sender_id === "object"
        ? message.sender_id._id
        : message.sender_id;

    return senderId === currentUser._id;
  };

  const getConversationTitle = () => {
    if (!conversation) return "Sélectionnez une conversation";

    if (conversation.conversation_type === "group") {
      return conversation.group_name || "Groupe sans nom";
    } else {
      const otherUsers =
        conversation.participants?.filter(
          (p) => p && p._id && p._id !== currentUser?._id
        ) || [];

      if (otherUsers.length === 0) return "Conversation privée";

      return otherUsers
        .map((user) => user.name || "Utilisateur inconnu")
        .join(", ");
    }
  };

  const getParticipantCount = () => {
    if (!conversation || !conversation.participants) return "0 membres";

    const validParticipants = conversation.participants.filter(
      (p) => p && p._id
    );
    return `${validParticipants.length} membre${
      validParticipants.length > 1 ? "s" : ""
    }`;
  };

  if (!conversation) {
    return (
      <Card className="chat-window h-100 d-flex align-items-center justify-content-center">
        <div className="text-center text-muted">
          <h5>💬 Bienvenue dans le chat</h5>
          <p>Sélectionnez une conversation pour commencer à discuter</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="chat-window h-100">
      {/* En-tête de la conversation *//*}
      <Card.Header className="chat-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <div className="chat-avatar me-3">
            {conversation.conversation_type === "group" ? "👥" : "👤"}
          </div>
          <div>
            <h6 className="mb-0 chat-title">{getConversationTitle()}</h6>
            <small className="text-muted chat-subtitle">
              {conversation.conversation_type === "group"
                ? getParticipantCount()
                : "En ligne"}
            </small>
          </div>
        </div>

        <Dropdown>
          <Dropdown.Toggle variant="outline-secondary" size="sm" className="chat-menu-btn">
            ⋮
          </Dropdown.Toggle>
          <Dropdown.Menu className="chat-dropdown-menu">
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">📞</span>
              Appel audio
            </Dropdown.Item>
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">🎥</span>
              Appel vidéo
            </Dropdown.Item>
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">👥</span>
              Détails du groupe
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Card.Header>

      {/* Zone des messages *//*}
      <Card.Body className="chat-messages p-0">
        <div
          ref={messagesContainerRef}
          className="messages-container"
        >
          {safeMessages.length === 0 ? (
            <div className="no-messages text-center text-muted">
              <div className="no-messages-icon">💬</div>
              <p className="no-messages-text">Aucun message dans cette conversation</p>
              <small className="no-messages-subtext">Soyez le premier à envoyer un message !</small>
            </div>
          ) : (
            safeMessages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={isOwnMessage(message)}
                isSending={message.message_status === "sending"}
                hasError={message.message_status === "error"}
              />
            ))
          )}
          <div ref={messagesEndRef} className="scroll-anchor" />
        </div>
      </Card.Body>

      {/* Input pour écrire *//*}
      <Card.Footer className="chat-input-container">
        {error && (
          <Alert variant="danger" className="error-alert">
            <small>{error}</small>
          </Alert>
        )}

        <div className="message-input-wrapper">
          <InputGroup className="message-input-group">
            <FormControl
              className="message-input"
              placeholder="Tapez votre message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!conversation || sending}
            />
            <Button
              variant="primary"
              className="send-button"
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !conversation || sending}
              title="Envoyer"
            >
              {sending ? <Spinner animation="border" size="sm" /> : "➡️"}
            </Button>
          </InputGroup>

          <div className="chat-actions">
            <Button
              variant="outline-secondary"
              size="sm"
              className="action-button file-button"
              disabled={!conversation || sending || uploading}
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              title="Joindre un fichier"
            >
              {uploading ? <span className="upload-spinner">⏳</span> : "📎"}
            </Button>

            {/* Hidden input for file selection *//*}
            <input
              ref={fileInputRef}
              type="file"*/
              //accept="*/*"
              /*multiple
              className="file-input-hidden"
              onChange={async (e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0 || !conversation) return;
                try {
                  setUploading(true);
                  const formData = new FormData();
                  files.forEach((file) => formData.append("files", file));
                  const response = await chatService.uploadFiles(formData);
                  const uploaded = response.data?.files || [];
                  if (uploaded.length > 0) {
                    await sendMessage({
                      conversation_id: conversation._id,
                      message_type: "file",
                      message_text:
                        newMessage.trim() ||
                        `${uploaded.length} ${
                          uploaded.length > 1 ? "s" : ""
                        }`,
                      attachments: uploaded,
                    });
                    setNewMessage("");
                  }
                } catch (err) {
                  setLocalError("Erreur lors de l'envoi des fichiers");
                  console.error(err);
                } finally {
                  setUploading(false);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }
              }}
            />

            {/* Bouton émoji avec sélecteur *//*}
            <div ref={emojiButtonRef} className="emoji-picker-container">
              <Button
                variant="outline-secondary"
                size="sm"
                className="action-button emoji-button"
                disabled={!conversation || sending}
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title="Insérer un émoji"
              >
                😊
              </Button>

              <Overlay
                show={showEmojiPicker}
                placement="top-start"
                target={emojiButtonRef.current}
                container={emojiButtonRef.current}
                containerPadding={20}
              >
                <Popover id="emoji-picker-popover" className="emoji-popover">
                  <Popover.Body className="p-0">
                    <EmojiPicker
                      onEmojiSelect={handleEmojiSelect}
                      onClose={() => setShowEmojiPicker(false)}
                    />
                  </Popover.Body>
                </Popover>
              </Overlay>
            </div>
          </div>
        </div>
      </Card.Footer>
    </Card>
  );
};

export default ChatWindow; */


/*********************NV ok sa marche version finis******************************************** */
/*
// components/chat/ChatWindow.js
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Card,
  InputGroup,
  FormControl,
  Button,
  Dropdown,
  Alert,
  Spinner,
  Overlay,
  Popover,
} from "react-bootstrap";
import chatService from "../../services/chatService";
import MessageBubble from "./MessageBubble";
import { useChat } from "../../context/ChatContext";
import { useSelector } from "react-redux";
import EmojiPicker from "./EmojiPicker";
import "./ChatWindow.css";

// Icônes personnalisées pour remplacer les émojis texte
const ChatIcons = {
  SEND: "📤",
  ATTACH: "📎",
  EMOJI: "😊",
  GROUP: "👥",
  USER: "👤",
  CALL: "📞",
  VIDEO: "🎥",
  INFO: "👁️",
  MESSAGE: "💬"
};

const ChatWindow = ({ conversation, messages }) => {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setLocalError] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiButtonRef = useRef(null);
  const { sendMessage } = useChat();
  const currentUser = useSelector((state) => state.authReducer.user);

  // ✅ Gestion robuste des messages avec tri
  const safeMessages = useMemo(() => {
    if (!messages || !Array.isArray(messages)) {
      return [];
    }

    const validMessages = messages.filter((msg) => {
      const hasContent = Boolean(
        (msg && (msg.message_text || msg.media_url)) ||
          (Array.isArray(msg?.attachments) && msg.attachments.length > 0)
      );

      return msg && msg._id && msg.conversation_id && msg.sender_id && hasContent;
    });

    return validMessages.sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );
  }, [messages]);

  // ✅ SCROLL INTELLIGENT - CORRIGÉ
  useEffect(() => {
    const scrollToBottom = () => {
      if (messagesContainerRef.current) {
        // Scroll jusqu'au BAS du conteneur, pas juste à l'élément
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    };

    if (safeMessages.length > 0) {
      // Double délai pour s'assurer que le DOM est mis à jour
      const timer1 = setTimeout(scrollToBottom, 50);
      const timer2 = setTimeout(scrollToBottom, 150);
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [safeMessages]);

  // ✅ Scroll manuel vers le bas si besoin
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  // ✅ Fonction d'envoi améliorée
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation || sending) {
      return;
    }

    const messageText = newMessage.trim();
    setNewMessage("");
    setSending(true);
    setLocalError("");

    try {
      await sendMessage({
        conversation_id: conversation._id,
        message_type: "text",
        message_text: messageText,
      });
      
      // Scroll après envoi
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      setLocalError(error.message || "Erreur lors de l'envoi du message");
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEmojiSelect = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Fermer le sélecteur d'émojis quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiButtonRef.current && !emojiButtonRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isOwnMessage = (message) => {
    if (!message || !message.sender_id || !currentUser) {
      return false;
    }

    const senderId =
      typeof message.sender_id === "object"
        ? message.sender_id._id
        : message.sender_id;

    return senderId === currentUser._id;
  };

  const getConversationTitle = () => {
    if (!conversation) return "Sélectionnez une conversation";

    if (conversation.conversation_type === "group") {
      return conversation.group_name || "Groupe sans nom";
    } else {
      const otherUsers =
        conversation.participants?.filter(
          (p) => p && p._id && p._id !== currentUser?._id
        ) || [];

      if (otherUsers.length === 0) return "Conversation privée";

      return otherUsers
        .map((user) => user.name || "Utilisateur inconnu")
        .join(", ");
    }
  };

  const getParticipantCount = () => {
    if (!conversation || !conversation.participants) return "0 membres";

    const validParticipants = conversation.participants.filter(
      (p) => p && p._id
    );
    return `${validParticipants.length} membre${
      validParticipants.length > 1 ? "s" : ""
    }`;
  };

  // Gestion de l'upload de fichiers
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !conversation) return;
    
    try {
      setUploading(true);
      setLocalError("");
      
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      
      const response = await chatService.uploadFiles(formData);
      const uploaded = response.data?.files || [];
      
      if (uploaded.length > 0) {
        await sendMessage({
          conversation_id: conversation._id,
          message_type: "file",
          message_text:
            newMessage.trim() ||
            `A envoyé ${uploaded.length} fichier${uploaded.length > 1 ? 's' : ''}`,
          attachments: uploaded,
        });
        setNewMessage("");
        
        // Scroll après envoi de fichier
        setTimeout(scrollToBottom, 100);
      }
    } catch (err) {
      console.error("❌ Erreur upload fichiers:", err);
      setLocalError("Erreur lors de l'envoi des fichiers");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (!conversation) {
    return (
      <Card className="chat-window h-100 d-flex align-items-center justify-content-center">
        <div className="text-center text-muted">
          <h5>{ChatIcons.MESSAGE} Bienvenue dans le chat</h5>
          <p>Sélectionnez une conversation pour commencer à discuter</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="chat-window">
      {/* En-tête de la conversation *//*}
      <Card.Header className="chat-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <div className="chat-avatar me-3">
            {conversation.conversation_type === "group" ? ChatIcons.GROUP : ChatIcons.USER}
          </div>
          <div>
            <h6 className="mb-0 chat-title">{getConversationTitle()}</h6>
            <small className="text-muted chat-subtitle">
              {conversation.conversation_type === "group"
                ? getParticipantCount()
                : "En ligne"}
            </small>
          </div>
        </div>

        <Dropdown>
          <Dropdown.Toggle variant="outline-secondary" size="sm" className="chat-menu-btn">
            ⋮
          </Dropdown.Toggle>
          <Dropdown.Menu className="chat-dropdown-menu">
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">{ChatIcons.CALL}</span>
              Appel audio
            </Dropdown.Item>
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">{ChatIcons.VIDEO}</span>
              Appel vidéo
            </Dropdown.Item>
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">{ChatIcons.INFO}</span>
              Détails du groupe
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Card.Header>

      {/* Zone des messages - STRUCTURE SIMPLIFIÉE *//*}
      <div className="chat-messages-container">
        <div
          ref={messagesContainerRef}
          className="messages-container"
        >
          {safeMessages.length === 0 ? (
            <div className="no-messages text-center text-muted">
              <div className="no-messages-icon">{ChatIcons.MESSAGE}</div>
              <p className="no-messages-text">Aucun message dans cette conversation</p>
              <small className="no-messages-subtext">Soyez le premier à envoyer un message !</small>
            </div>
          ) : (
            safeMessages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={isOwnMessage(message)}
                isSending={message.message_status === "sending"}
                hasError={message.message_status === "error"}
              />
            ))
          )}
          <div ref={messagesEndRef} className="scroll-anchor" />
        </div>
      </div>

      {/* ZONE D'INPUT - STRUCTURE SIMPLIFIÉE *//*}
      <Card.Footer className="chat-input-container">
        {error && (
          <Alert variant="danger" className="error-alert">
            <small>{error}</small>
          </Alert>
        )}

        <div className="message-input-wrapper">
          {/* ZONE DE TEXTE PRINCIPALE *//*}
          <InputGroup className="message-input-group">
            <FormControl
              className="message-input"
              placeholder="Tapez votre message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!conversation || sending}
              as="textarea"
              rows={1}
            />
            <Button
              variant="primary"
              className="send-button"
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !conversation || sending}
              title="Envoyer"
            >
              {sending ? (
                <Spinner animation="border" size="sm" />
              ) : (
                <span className="send-icon">{ChatIcons.SEND}</span>
              )}
            </Button>
          </InputGroup>

          {/* BARRE D'ACTIONS - TOUJOURS VISIBLE *//*}
          <div className="chat-actions-bottom">
            {/* Bouton upload fichier *//*}
            <Button
              variant="outline-secondary"
              size="sm"
              className="action-button file-button"
              disabled={!conversation || sending || uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Joindre un fichier"
            >
              {uploading ? (
                <Spinner animation="border" size="sm" className="upload-spinner" />
              ) : (
                <span className="action-icon">{ChatIcons.ATTACH}</span>
              )}
              <span className="action-label">Fichier</span>
            </Button>

            {/* Input file caché *//*}
            <input
              ref={fileInputRef}
              type="file"*/
              //accept="*/*"
              /*multiple
              className="file-input-hidden"
              onChange={handleFileUpload}
            />

            {/* Bouton émoji avec sélecteur *//*}
            <div ref={emojiButtonRef} className="emoji-picker-container">
              <Button
                variant="outline-secondary"
                size="sm"
                className="action-button emoji-button"
                disabled={!conversation || sending}
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title="Insérer un émoji"
              >
                <span className="action-icon">{ChatIcons.EMOJI}</span>
                <span className="action-label">Émoji</span>
              </Button>

              <Overlay
                show={showEmojiPicker}
                placement="top-start"
                target={emojiButtonRef.current}
                container={document.body}
                rootClose
                onHide={() => setShowEmojiPicker(false)}
              >
                <Popover id="emoji-picker-popover" className="emoji-popover">
                  <Popover.Body className="p-0">
                    <EmojiPicker
                      onEmojiSelect={handleEmojiSelect}
                      onClose={() => setShowEmojiPicker(false)}
                    />
                  </Popover.Body>
                </Popover>
              </Overlay>
            </div>
          </div>
        </div>
      </Card.Footer>
    </Card>
  );
};

export default ChatWindow; */


/***********Proposition************************************* */

// components/chat/ChatWindow.js
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Card,
  InputGroup,
  FormControl,
  Button,
  Dropdown,
  Alert,
  Spinner,
  Overlay,
  Popover,
} from "react-bootstrap";
import chatService from "../../services/chatService";
import MessageBubble from "./MessageBubble";
import { useChat } from "../../context/ChatContext";
import { useSelector } from "react-redux";
import EmojiPicker from "./EmojiPicker";
import "./ChatWindow.css";

// Icônes personnalisées pour remplacer les émojis texte
const ChatIcons = {
  SEND: "📤",
  ATTACH: "📎",
  EMOJI: "😊",
  GROUP: "👥",
  USER: "👤",
  CALL: "📞",
  VIDEO: "🎥",
  INFO: "👁️",
  MESSAGE: "💬"
};

const ChatWindow = ({ conversation, messages }) => {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setLocalError] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiButtonRef = useRef(null);
  const { sendMessage } = useChat();
  const currentUser = useSelector((state) => state.authReducer.user);

  // ✅ Gestion robuste des messages avec tri
  const safeMessages = useMemo(() => {
    if (!messages || !Array.isArray(messages)) {
      return [];
    }

    const validMessages = messages.filter((msg) => {
      const hasContent = Boolean(
        (msg && (msg.message_text || msg.media_url)) ||
          (Array.isArray(msg?.attachments) && msg.attachments.length > 0)
      );

      return msg && msg._id && msg.conversation_id && msg.sender_id && hasContent;
    });

    return validMessages.sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );
  }, [messages]);

  // ✅ SCROLL INTELLIGENT - CORRIGÉ
  useEffect(() => {
    const scrollToBottom = () => {
      if (messagesContainerRef.current) {
        // Scroll jusqu'au BAS du conteneur, pas juste à l'élément
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    };

    if (safeMessages.length > 0) {
      // Double délai pour s'assurer que le DOM est mis à jour
      const timer1 = setTimeout(scrollToBottom, 50);
      const timer2 = setTimeout(scrollToBottom, 150);
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [safeMessages]);

  // ✅ Scroll manuel vers le bas si besoin
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  // ✅ CORRECTION : Gestion améliorée de la fermeture du sélecteur d'émojis
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        emojiButtonRef.current && 
        !emojiButtonRef.current.contains(event.target) &&
        !event.target.closest('.emoji-popover') // Ne pas fermer si clic dans le popover
      ) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // ✅ Fonction d'envoi améliorée
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation || sending) {
      return;
    }

    const messageText = newMessage.trim();
    setNewMessage("");
    setSending(true);
    setLocalError("");

    try {
      await sendMessage({
        conversation_id: conversation._id,
        message_type: "text",
        message_text: messageText,
      });
      
      // Scroll après envoi
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      setLocalError(error.message || "Erreur lors de l'envoi du message");
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEmojiSelect = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const isOwnMessage = (message) => {
    if (!message || !message.sender_id || !currentUser) {
      return false;
    }

    const senderId =
      typeof message.sender_id === "object"
        ? message.sender_id._id
        : message.sender_id;

    return senderId === currentUser._id;
  };

  const getConversationTitle = () => {
    if (!conversation) return "Sélectionnez une conversation";

    if (conversation.conversation_type === "group") {
      return conversation.group_name || "Groupe sans nom";
    } else {
      const otherUsers =
        conversation.participants?.filter(
          (p) => p && p._id && p._id !== currentUser?._id
        ) || [];

      if (otherUsers.length === 0) return "Conversation privée";

      return otherUsers
        .map((user) => user.name || "Utilisateur inconnu")
        .join(", ");
    }
  };

  const getParticipantCount = () => {
    if (!conversation || !conversation.participants) return "0 membres";

    const validParticipants = conversation.participants.filter(
      (p) => p && p._id
    );
    return `${validParticipants.length} membre${
      validParticipants.length > 1 ? "s" : ""
    }`;
  };

  // Gestion de l'upload de fichiers
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !conversation) return;
    
    try {
      setUploading(true);
      setLocalError("");
      
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      
      const response = await chatService.uploadFiles(formData);
      const uploaded = response.data?.files || [];
      
      if (uploaded.length > 0) {
        await sendMessage({
          conversation_id: conversation._id,
          message_type: "file",
          message_text:
            newMessage.trim() ||
            `A envoyé ${uploaded.length} fichier${uploaded.length > 1 ? 's' : ''}`,
          attachments: uploaded,
        });
        setNewMessage("");
        
        // Scroll après envoi de fichier
        setTimeout(scrollToBottom, 100);
      }
    } catch (err) {
      console.error("❌ Erreur upload fichiers:", err);
      setLocalError("Erreur lors de l'envoi des fichiers");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (!conversation) {
    return (
      <Card className="chat-window h-100 d-flex align-items-center justify-content-center">
        <div className="text-center text-muted">
          <h5>{ChatIcons.MESSAGE} Bienvenue dans le chat</h5>
          <p>Sélectionnez une conversation pour commencer à discuter</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="chat-window">
      {/* En-tête de la conversation */}
      <Card.Header className="chat-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <div className="chat-avatar me-3">
            {conversation.conversation_type === "group" ? ChatIcons.GROUP : ChatIcons.USER}
          </div>
          <div>
            <h6 className="mb-0 chat-title">{getConversationTitle()}</h6>
            <small className="text-muted chat-subtitle">
              {conversation.conversation_type === "group"
                ? getParticipantCount()
                : "En ligne"}
            </small>
          </div>
        </div>

        <Dropdown>
          <Dropdown.Toggle variant="outline-secondary" size="sm" className="chat-menu-btn">
            ⋮
          </Dropdown.Toggle>
          <Dropdown.Menu className="chat-dropdown-menu">
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">{ChatIcons.CALL}</span>
              Appel audio
            </Dropdown.Item>
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">{ChatIcons.VIDEO}</span>
              Appel vidéo
            </Dropdown.Item>
            <Dropdown.Item className="chat-dropdown-item">
              <span className="dropdown-icon">{ChatIcons.INFO}</span>
              Détails du groupe
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Card.Header>

      {/* Zone des messages - STRUCTURE SIMPLIFIÉE */}
      <div className="chat-messages-container">
        <div
          ref={messagesContainerRef}
          className="messages-container"
        >
          {safeMessages.length === 0 ? (
            <div className="no-messages text-center text-muted">
              <div className="no-messages-icon">{ChatIcons.MESSAGE}</div>
              <p className="no-messages-text">Aucun message dans cette conversation</p>
              <small className="no-messages-subtext">Soyez le premier à envoyer un message !</small>
            </div>
          ) : (
            safeMessages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={isOwnMessage(message)}
                isSending={message.message_status === "sending"}
                hasError={message.message_status === "error"}
              />
            ))
          )}
          <div ref={messagesEndRef} className="scroll-anchor" />
        </div>
      </div>

      {/* ZONE D'INPUT - STRUCTURE SIMPLIFIÉE */}
      <Card.Footer className="chat-input-container">
        {error && (
          <Alert variant="danger" className="error-alert">
            <small>{error}</small>
          </Alert>
        )}

        <div className="message-input-wrapper">
          {/* ZONE DE TEXTE PRINCIPALE */}
          <InputGroup className="message-input-group">
            <FormControl
              className="message-input"
              placeholder="Tapez votre message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!conversation || sending}
              as="textarea"
              rows={1}
            />
            <Button
              variant="primary"
              className="send-button"
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !conversation || sending}
              title="Envoyer"
            >
              {sending ? (
                <Spinner animation="border" size="sm" />
              ) : (
                <span className="send-icon">{ChatIcons.SEND}</span>
              )}
            </Button>
          </InputGroup>

          {/* BARRE D'ACTIONS - TOUJOURS VISIBLE */}
          <div className="chat-actions-bottom">
            {/* Bouton upload fichier */}
            <Button
              variant="outline-secondary"
              size="sm"
              className="action-button file-button"
              disabled={!conversation || sending || uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Joindre un fichier"
            >
              {uploading ? (
                <Spinner animation="border" size="sm" className="upload-spinner" />
              ) : (
                <span className="action-icon">{ChatIcons.ATTACH}</span>
              )}
              <span className="action-label">Fichier</span>
            </Button>

            {/* Input file caché */}
            <input
              ref={fileInputRef}
              type="file"
              accept="*/*"
              multiple
              className="file-input-hidden"
              onChange={handleFileUpload}
            />

            {/* ✅ CORRECTION : Bouton émoji avec sélecteur amélioré */}
            <div ref={emojiButtonRef} className="emoji-picker-container">
              <Button
                variant="outline-secondary"
                size="sm"
                className="action-button emoji-button"
                disabled={!conversation || sending}
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title="Insérer un émoji"
              >
                <span className="action-icon">{ChatIcons.EMOJI}</span>
                <span className="action-label">Émoji</span>
              </Button>

              {/* ✅ CORRECTION : Overlay sans rootClose et avec gestion manuelle */}
              <Overlay
                show={showEmojiPicker}
                placement="top-start"
                target={emojiButtonRef.current}
                container={document.body}
              >
                <Popover id="emoji-picker-popover" className="emoji-popover">
                  <Popover.Body className="p-0">
                    <EmojiPicker
                      onEmojiSelect={handleEmojiSelect}
                      onClose={() => setShowEmojiPicker(false)}
                    />
                  </Popover.Body>
                </Popover>
              </Overlay>
            </div>
          </div>
        </div>
      </Card.Footer>
    </Card>
  );
};

export default ChatWindow;