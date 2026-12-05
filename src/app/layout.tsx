import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

import TrueLayout from './trueLayout';

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'David Ulloa',
  description: 'Welcome, internet traveler',
}

export default function RootLayout(props: any) {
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
