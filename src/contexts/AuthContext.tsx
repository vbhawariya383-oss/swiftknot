import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  authError: string;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function syncUserProfile(user: User) {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const today = new Date().toISOString().slice(0, 10);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: (user.email || '').slice(0, 320),
        displayName: (user.displayName || 'SwiftKnot Builder').slice(0, 120),
        dailyBuildCount: 0,
        dailyQuotaResetDate: today,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        email: (user.email || '').slice(0, 320),
        displayName: (user.displayName || 'SwiftKnot Builder').slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        syncUserProfile(nextUser).catch((err) => {
          console.error('Failed syncing user profile:', err);
        });
      }
    });
    return unsub;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.',
      );
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const getIdToken = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Please sign in with Google first.');
    }
    return current.getIdToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        authError,
        signingIn,
        signInWithGoogle,
        signOutUser,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
