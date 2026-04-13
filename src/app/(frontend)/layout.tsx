import React from 'react'
import './styles.css'

export const metadata = {
  description: 'Panel y módulos con Payload CMS',
  title: 'App — Payload',
}

export default async function FrontendRootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="es">
      <body className="fe-body">
        {children}
      </body>
    </html>
  )
}
