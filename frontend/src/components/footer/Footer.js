/*import React from 'react'
import { Container } from 'react-bootstrap';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-modern text-white">
      <Container className="text-center footer-content">
        <span className="footer-text">
          © Nov 2025 <span className="brand-name">ODJ Connect : L'intelligence collaborative au service de vos activités</span>. Tous droits réservés.
        </span>
      </Container>
    </footer>
  )
}

export default Footer */

/*********************************** */

import React from 'react';
import { Container } from 'react-bootstrap';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-modern text-white">
      <Container className="footer-content">
        {/* Ligne 1 : Texte long centré */}
        <div className="footer-main-text text-center">
          <span className="footer-text">
            © Nov 2025 <span className="brand-name">ODJ Connect : L'intelligence collaborative au service de vos activités</span>      Tous droits réservés.
          </span>
        </div>
        
        {/* Ligne 2 : Informations de contact centrées */}
        <div className="footer-contact-line text-center">
          <span className="footer-contact">
            <i className="fas fa-user-cog me-1"></i>
            Ing. <strong>Houssem Gaida</strong>
          </span>
          
          <span className="footer-separator">•</span>
          
          <span className="footer-contact">
            <i className="fas fa-phone-alt me-1"></i>
            Support: <strong>+216 28 233 922 // 34 078</strong>
          </span>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;