import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/config";

/**
 * Connexion par email / mot de passe (Firebase Authentication).
 * @returns {Promise<import("firebase/auth").User>} l'utilisateur connecté
 */
export async function connecter(email, motDePasse) {
  const identifiant = String(email ?? "").trim();
  const credential = await signInWithEmailAndPassword(auth, identifiant, motDePasse);
  return credential.user;
}

/** Déconnexion de l'utilisateur courant. */
export function deconnecter() {
  return signOut(auth);
}

/**
 * Écoute les changements de session (connexion, déconnexion, restauration au chargement).
 * @param {(user: import("firebase/auth").User | null) => void} onChange
 * @param {(error: Error) => void} [onError]
 * @returns {() => void} fonction pour arrêter l'écoute
 */
export function ecouterSession(onChange, onError) {
  return onAuthStateChanged(auth, onChange, onError);
}

/**
 * Traduit un code d'erreur Firebase Auth en message lisible.
 * Les erreurs d'identifiants restent volontairement génériques
 * (on ne révèle pas si c'est l'email ou le mot de passe qui est faux).
 */
export function messageErreurAuth(error) {
  switch (error?.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email ou mot de passe incorrect.";
    case "auth/invalid-email":
      return "L'adresse email n'est pas valide.";
    case "auth/user-disabled":
      return "Ce compte a été désactivé.";
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessayez dans quelques minutes.";
    case "auth/network-request-failed":
      return "Connexion impossible : vérifiez votre accès Internet.";
    case "auth/operation-not-allowed":
      return "La connexion par email n'est pas activée dans Firebase.";
    default:
      return "Connexion impossible pour le moment. Réessayez.";
  }
}
