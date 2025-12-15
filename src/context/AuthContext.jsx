import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth'
import { auth, firebaseReady } from '../firebase'

const AuthContext = createContext(null)

const LOCAL_USERS_KEY = 'smashup_local_users'
const LOCAL_SESSION_KEY = 'smashup_local_session'

const readLocalUsers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (error) {
    console.error('Failed to read local users', error)
    return []
  }
}

const writeLocalUsers = (users) => {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
  } catch (error) {
    console.error('Failed to persist local users', error)
  }
}

const readLocalSession = () => {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const writeLocalSession = (user) => {
  try {
    if (user) {
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY)
    }
  } catch (error) {
    console.error('Failed to persist session', error)
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (firebaseReady && auth) {
      const unsub = onAuthStateChanged(auth, (firebaseUser) => {
        setUser(
          firebaseUser
            ? {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || firebaseUser.email,
              }
            : null,
        )
        setLoading(false)
      })
      return unsub
    }

    const session = readLocalSession()
    setUser(session)
    setLoading(false)
  }, [])

  const signIn = async (email, password) => {
    if (firebaseReady && auth) {
      const creds = await signInWithEmailAndPassword(auth, email, password)
      const firebaseUser = creds.user
      const normalized = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || firebaseUser.email,
      }
      setUser(normalized)
      return normalized
    }

    const users = readLocalUsers()
    const existing = users.find((u) => u.email === email && u.password === password)
    if (!existing) {
      const error = new Error('Invalid credentials')
      error.code = 'auth/invalid-credential'
      throw error
    }
    writeLocalSession(existing)
    setUser(existing)
    return existing
  }

  const signUp = async (email, password, displayName) => {
    if (firebaseReady && auth) {
      const creds = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(creds.user, { displayName })
      const normalized = {
        uid: creds.user.uid,
        email: creds.user.email,
        displayName: displayName || creds.user.email,
      }
      setUser(normalized)
      return normalized
    }

    const users = readLocalUsers()
    if (users.some((u) => u.email === email)) {
      throw new Error('Există deja un cont cu acest email')
    }
    const newUser = {
      uid: crypto.randomUUID(),
      email,
      password,
      displayName: displayName || email,
    }
    const updated = [...users, newUser]
    writeLocalUsers(updated)
    writeLocalSession(newUser)
    setUser(newUser)
    return newUser
  }

  const signOut = async () => {
    if (firebaseReady && auth) {
      await firebaseSignOut(auth)
    }
    writeLocalSession(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signUp,
      signOut,
      firebaseReady,
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
