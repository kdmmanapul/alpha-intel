'use client'

import { useState, useEffect, ReactNode } from 'react'
import { useAuthContext } from './auth/AuthProvider'
import InitialLoadingScreen from './InitialLoadingScreen'

interface InitialLoadProviderProps {
  children: ReactNode
}

export default function InitialLoadProvider({ children }: InitialLoadProviderProps) {
  const { loading: authLoading, roleLoading } = useAuthContext()
  const [showLoading, setShowLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !roleLoading) {
      setShowLoading(false)
    }
  }, [authLoading, roleLoading])

  return (
    <>
      {showLoading && <InitialLoadingScreen />}
      {!showLoading && children}
    </>
  )
}
