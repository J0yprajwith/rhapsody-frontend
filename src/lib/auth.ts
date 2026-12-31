import { initializeApp } from "@firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "@firebase/auth";
import { config } from "./config";

// Without a key Firebase throws while the page loads and the whole shop goes
// blank, so browsing has to keep working when sign-in is not set up.
const auth = config.firebase.apiKey ? getAuth(initializeApp(config.firebase)) : null;

export const signInAvailable = auth !== null;

export const signInWithGoogle = async () => {
  if (!auth) throw new Error("Sign-in is not set up for this store yet");
  await signInWithPopup(auth, new GoogleAuthProvider());
};

export const signOutOfGoogle = async () => {
  if (auth) await signOut(auth);
};

/** Calls back with true or false now and on every change. Returns the stop function. */
export const watchSignIn = (onChange: (signedIn: boolean) => void) => {
  if (!auth) {
    onChange(false);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => onChange(user !== null));
};

/** A fresh proof of who is signed in. Firebase renews it when it is about to expire. */
export const getToken = async () => (await auth?.currentUser?.getIdToken()) ?? null;
