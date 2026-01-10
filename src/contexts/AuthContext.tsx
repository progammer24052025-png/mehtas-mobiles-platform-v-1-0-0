"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  ref,
  set,
  get,
  update,
  serverTimestamp,
} from "firebase/database";
import { auth, db } from "@/lib/firebase";
import { toast } from "sonner";
import { useWishlistStore } from "@/lib/store";
import { UserRole } from "@/lib/types";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  role: UserRole;
  createdAt: number;
  addresses?: Address[];
  wishlist?: string[];
}

interface Address {
  id: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        let profile = await fetchUserProfile(user.uid);
        
        // Auto-upgrade specific user to admin for initial setup
        if (user.email === "progammer.24052025@gmail.com" && profile?.role !== "admin") {
          const userRef = ref(db, `users/${user.uid}`);
          await update(userRef, { role: "admin" });
          profile = await fetchUserProfile(user.uid);
          toast.success("Account auto-upgraded to Admin role");
        }
        
        setUserProfile(profile);
        
        // Sync wishlist
        if (profile?.wishlist) {
          const localItems = useWishlistStore.getState().items;
          const mergedItems = Array.from(new Set([...profile.wishlist, ...localItems]));
          useWishlistStore.getState().setItems(mergedItems);
          
          // Update DB if merged changed local
          if (mergedItems.length > profile.wishlist.length) {
            const userRef = ref(db, `users/${user.uid}`);
            await update(userRef, { wishlist: mergedItems });
          }
        } else {
          // No remote wishlist, push local to remote
          const localItems = useWishlistStore.getState().items;
          if (localItems.length > 0) {
            const userRef = ref(db, `users/${user.uid}`);
            await update(userRef, { wishlist: localItems });
          }
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync wishlist changes to Firebase when logged in
  useEffect(() => {
    if (!user) return;

    const unsubscribe = useWishlistStore.subscribe((state) => {
      const userRef = ref(db, `users/${user.uid}`);
      update(userRef, { wishlist: state.items }).catch((err) => {
        console.error("Failed to sync wishlist to Firebase:", err);
      });
    });

    return () => unsubscribe();
  }, [user]);

    const fetchUserProfile = async (uid: string): Promise<UserProfile | null> => {
      try {
        const userRef = ref(db, `users/${uid}`);
        const snapshot = await get(userRef);
        if (snapshot.exists()) {
          const data = snapshot.val();
          return {
            uid,
            email: data.email,
            displayName: data.displayName,
            phoneNumber: data.phoneNumber,
            photoURL: data.photoURL,
            role: data.role || "customer",
            createdAt: data.createdAt,
            addresses: data.addresses ? Object.values(data.addresses) : [],
          };
        }
        return null;
      } catch (error) {
        console.error("Error fetching user profile:", error);
        return null;
      }
    };

    const createUserProfile = async (user: User, name?: string) => {
      const userRef = ref(db, `users/${user.uid}`);
      const profile = {
        uid: user.uid,
        email: user.email,
        displayName: name || user.displayName || "",
        phoneNumber: user.phoneNumber || "",
        photoURL: user.photoURL || "",
        role: "customer",
        createdAt: Date.now(),
        addresses: {},
      };

      await set(userRef, profile);
      return fetchUserProfile(user.uid);
    };

  const signIn = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      toast.success("Welcome back!", {
        description: `Signed in as ${result.user.email}`,
      });
    } catch (error: any) {
      const message = getAuthErrorMessage(error.code);
      toast.error("Sign in failed", { description: message });
      throw error;
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      await createUserProfile(result.user, name);
      toast.success("Account created!", {
        description: "Welcome to Mehta's Mobiles",
      });
    } catch (error: any) {
      const message = getAuthErrorMessage(error.code);
      toast.error("Sign up failed", { description: message });
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      
      const result = await signInWithPopup(auth, provider);
      
      const userRef = ref(db, `users/${result.user.uid}`);
      const snapshot = await get(userRef);
      
      if (!snapshot.exists()) {
        await createUserProfile(result.user);
      }
      
      toast.success("Welcome!", {
        description: `Signed in as ${result.user.displayName}`,
      });
    } catch (error: any) {
      console.error("Google sign-in error:", error.code, error.message);
      if (error.code === "auth/popup-closed-by-user") {
        return;
      }
      if (error.code === "auth/popup-blocked") {
        toast.error("Popup blocked", { 
          description: "Please allow popups for this site to sign in with Google" 
        });
        return;
      }
      if (error.code === "auth/unauthorized-domain") {
        toast.error("Domain not authorized", { 
          description: "This domain is not authorized for Google sign-in. Please contact support." 
        });
        return;
      }
      if (error.code === "auth/cancelled-popup-request") {
        return;
      }
      const message = getAuthErrorMessage(error.code);
      toast.error("Google sign in failed", { description: message });
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUserProfile(null);
      toast.info("Signed out successfully");
    } catch (error: any) {
      toast.error("Sign out failed");
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("Password reset email sent", {
        description: "Check your inbox for instructions",
      });
    } catch (error: any) {
      const message = getAuthErrorMessage(error.code);
      toast.error("Password reset failed", { description: message });
      throw error;
    }
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error("No user logged in");
    
    try {
      const userRef = ref(db, `users/${user.uid}`);
      await update(userRef, data);
      const updatedProfile = await fetchUserProfile(user.uid);
      setUserProfile(updatedProfile);
      toast.success("Profile updated");
    } catch (error) {
      toast.error("Failed to update profile");
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        resetPassword,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

function getAuthErrorMessage(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists";
    case "auth/invalid-email":
      return "Invalid email address";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled";
    case "auth/weak-password":
      return "Password should be at least 6 characters";
    case "auth/user-disabled":
      return "This account has been disabled";
    case "auth/user-not-found":
      return "No account found with this email";
    case "auth/wrong-password":
      return "Incorrect password";
    case "auth/invalid-credential":
      return "Invalid email or password";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later";
    case "auth/network-request-failed":
      return "Network error. Please check your connection";
    default:
      return "An error occurred. Please try again";
  }
}
