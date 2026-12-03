"use client";

import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

/** Accès au contexte d'authentification : { user, loading, connecter, deconnecter }. */
export default function useAuth() {
  const contexte = useContext(AuthContext);
  if (!contexte) {
    throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>.");
  }
  return contexte;
}
