import { GoogleAuthProvider, PhoneAuthProvider, signInWithCredential, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import * as AuthSession from "expo-auth-session";
import { auth } from "./firebase";

export async function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signupWithEmail(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function loginWithGoogle() {
  const redirectUri = AuthSession.makeRedirectUri({ useProxy: true });
  const discovery = {
    authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth"
  };
  const authRequest = new AuthSession.AuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    redirectUri,
    scopes: ["profile", "email"],
    responseType: AuthSession.ResponseType.IdToken
  });
  const result = await authRequest.promptAsync(discovery, { useProxy: true });
  if (result.type !== "success" || !result.params.id_token) {
    throw new Error("Google sign-in canceled.");
  }
  const credential = GoogleAuthProvider.credential(result.params.id_token);
  return signInWithCredential(auth, credential);
}

export async function loginWithPhone(verificationId: string, code: string) {
  const credential = PhoneAuthProvider.credential(verificationId, code);
  return signInWithCredential(auth, credential);
}

export async function logout() {
  return signOut(auth);
}

