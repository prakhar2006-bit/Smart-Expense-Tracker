import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

function BottomSheet({ isOpen, onClose, children, title }) {
  const sheetRef = useRef(null);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Close on escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Handle click on backdrop
  const handleBackdropClick = (e) => {
    if (e.target.classList.contains('bottomsheet-backdrop')) {
      onClose();
    }
  };

  return createPortal(
    <div
      className={`bottomsheet-backdrop ${isOpen ? 'open' : ''}`}
      onClick={handleBackdropClick}
      aria-hidden={!isOpen}
    >
      <div
        ref={sheetRef}
        className={`bottomsheet ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Bottom sheet'}
      >
        {/* Handle bar */}
        <div className="bottomsheet-handle-area" onClick={onClose}>
          <div className="bottomsheet-handle" />
        </div>

        {/* Header */}
        {title && (
          <div className="bottomsheet-header">
            <h2 className="bottomsheet-title">{title}</h2>
            <button className="bottomsheet-close" onClick={onClose} aria-label="Close">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        )}

        {/* Content */}
        <div className="bottomsheet-content">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default BottomSheet;
