import type { Metadata } from 'next'
import './globals.css'

import TrueLayout from './trueLayout';

export const metadata: Metadata = {
  title: 'David Ulloa',
  description: 'Welcome, internet traveler',
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className='w-full'>
        <TrueLayout>
          {props.children}
        </TrueLayout>
      </body>
    </html>
  )
}
