import React, { useState, useEffect } from 'react';

import ArrowDownIcon from '@/component/v4/Icons/ArrowDownIcon';
import ArrowUpIcon from '@/component/v4/Icons/ArrowUpIcon';

import style from './style.module.css';

const TermsCard = ({ id, children }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Detect screen size
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 991);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Toggle section on mobile
  const toggleOpen = () => {
    if (isMobile) setIsOpen(!isOpen);
  };

  // Extract <h3> and other content separately
  const heading = React.Children.toArray(children).find(
    (child) => child.type === 'h3'
  );
  const content = React.Children.toArray(children).filter(
    (child) => child.type !== 'h3'
  );

  return (
    <div id={id} className={`${style.infrmtnCntntCol} ${isOpen ? style.open : ''}`}>
      <div
        className={style.cardHeader}
        onClick={toggleOpen}
        style={{ cursor: isMobile ? 'pointer' : 'default' }}
      >
        {heading}
        <i className='d-lg-none'>
          {isOpen ? (
            <ArrowDownIcon />
          ) : (
            <ArrowUpIcon />
          )}
        </i>
      </div>

      {/* Content visible on desktop, collapsible on mobile */}
      <div className={`${style.cardBody} ${isMobile ? (isOpen ? style.show : style.hide) : ''}`}>
        {content}
      </div>
    </div>
  );
};

export default TermsCard;
