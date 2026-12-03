"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import useAuth from "@/hooks/useAuth";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import AdminShell from "@/components/admin/AdminShell";
import { BFT_COLORS } from "@/themes/theme";

/**
 * Garde d'accès de /admin/*.
 * Les pages enfants ne sont montées qu'une fois l'utilisateur connecté :
 * aucune donnée n'est donc demandée à Firestore avant l'authentification.
 *
 * ⚠ Cette garde améliore l'expérience mais ne protège pas les données :
 * la vraie protection se fait dans les règles de sécurité Firestore.
 */
export default function AdminGuard({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box
        role="status"
        aria-label="Vérification de la session…"
        sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: BFT_COLORS.navy }}
      >
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  if (!user) return <AdminLoginForm />;

  return <AdminShell>{children}</AdminShell>;
}
