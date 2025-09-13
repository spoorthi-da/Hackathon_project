import React from 'react';

const FloatingSupport: React.FC = () => {
  return (
    <div className="floating-support d-none d-lg-flex">
      <div className="support-content__whatsapp">
        <a 
          href="https://wa.me/+917200583536" 
          target="_blank" 
          rel="noopener noreferrer"
          className="support-item"
        >
          <img src="/float-whatsapp.svg" alt="WhatsApp" />
          <span>+91 7200583536</span>
        </a>
      </div>
      
      <div className="support-content__call">
        <a 
          href="tel:9043044901" 
          target="_blank" 
          rel="noopener noreferrer"
          className="support-item"
        >
          <img src="/float-phone.svg" alt="Phone" />
          <span>+91 9043044901</span>
        </a>
      </div>
    </div>
  );
};

export default FloatingSupport;

