import React from 'react';
import Link from "next/link";

const ScrollTo = ({ id, children, active }) => {
  const handleClick = (event) => {
    event.preventDefault();
    const targetElement = document.getElementById(id);
    if (targetElement) {
      const headerOffset = -80;
      const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition + headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <Link href={`#${id}`} onClick={handleClick}>
      {children}
    </Link>
  );
};

export default ScrollTo;