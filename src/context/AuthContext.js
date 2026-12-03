"use client";

import { createContext, useEffect, useMemo, useState } from "react";
import { connecter, deconnecter, ecouterSession } from "@/lib/firebase/auth";

/**
 * Contexte d'authentification.
 *  - user    : utilisateur Firebase connecté, ou null
 *  - loading : true tant que Firebase n'a pas confirmé l'état de la session
 *              (évite d'afficher un instant le formulaire de connexion à un admin déjà connecté)
 */
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const arreterEcoute = ecouterSession(
      (utilisateur) => {
        setUser(utilisateur);
        setLoading(false);
      },
      () => {
        setUser(null);
        setLoading(false);
      }
    );
    return arreterEcoute;
  }, []);

  // connecter / deconnecter sont des fonctions de module : référence stable.
  const value = useMemo(
    () => ({ user, loading, connecter, deconnecter }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
