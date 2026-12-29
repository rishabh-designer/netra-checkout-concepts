import React from 'react'
import Link from 'next/link'

import style from './style.module.css'

export default function LinkItem(props) {
  const {customClass, title, center, big, href, icon, children, onClick} = props;

  return (
    <>
      <Link className={`${style.linkBtn} ${center == 'true' ? style.linkBtnCenter : ''} ${big == 'true' ? style.linkBigBtn : ''} ${customClass}`} href={href} onClick={onClick}>
        {icon === 'true' ? (
          <span>{children}</span>
        ):(
          null
        )}
         {title}
      </Link>
    </>
  )
}
