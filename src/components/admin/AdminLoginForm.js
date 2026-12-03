"use client";

import { useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import CircularProgress from "@mui/material/CircularProgress";
import MuiLink from "@mui/material/Link";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import useAuth from "@/hooks/useAuth";
import { messageErreurAuth } from "@/lib/firebase/auth";
import { BFT_COLORS } from "@/themes/theme";
import { ROUTES } from "@/lib/constants";

export default function AdminLoginForm() {
  const { connecter } = useAuth();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [afficher, setAfficher] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  const soumettre = async (event) => {
    event.preventDefault();
    if (envoi) return;

    setErreur("");
    if (!email.trim() || !motDePasse) {
      setErreur("Renseignez votre email et votre mot de passe.");
      return;
    }

    setEnvoi(true);
    try {
      await connecter(email, motDePasse);
      // Succès : AuthProvider met la session à jour et AdminGuard affiche l'interface admin
      // (ce formulaire est alors démonté, inutile de remettre `envoi` à false).
    } catch (e) {
      setErreur(messageErreurAuth(e));
      setEnvoi(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: 2,
        background: `
          radial-gradient(circle at 12% 18%, rgba(29, 99, 220, 0.38), transparent 45%),
          radial-gradient(circle at 88% 85%, rgba(245, 184, 0, 0.14), transparent 40%),
          ${BFT_COLORS.navy}
        `,
      }}
    >
      <Paper
        component="form"
        onSubmit={soumettre}
        noValidate
        sx={{ width: "100%", maxWidth: 420, p: { xs: 3, sm: 4.5 }, borderRadius: 5 }}
      >
        <Stack alignItems="center" spacing={1.5} sx={{ mb: 3.5, textAlign: "center" }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3.5,
              display: "grid",
              placeItems: "center",
              bgcolor: BFT_COLORS.gold,
              color: BFT_COLORS.navy,
            }}
          >
            <LockOutlinedIcon />
          </Box>
          <Typography variant="h5" component="h1">
            Administration
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Accès réservé à l&apos;équipe EniaxiQ.
          </Typography>
        </Stack>

        {erreur && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            {erreur}
          </Alert>
        )}

        <Stack spacing={2.5}>
          <TextField
            label="Email"
            type="email"
            name="email"
            autoComplete="username"
            autoFocus
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={envoi}
          />

          <TextField
            label="Mot de passe"
            type={afficher ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            fullWidth
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            disabled={envoi}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={() => setAfficher((v) => !v)}
                      aria-label={afficher ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    >
                      {afficher ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={envoi}
            startIcon={envoi ? <CircularProgress size={18} color="inherit" /> : null}
            sx={{ fontWeight: 700 }}
          >
            {envoi ? "Connexion…" : "Se connecter"}
          </Button>
        </Stack>

        <Box sx={{ textAlign: "center", mt: 3 }}>
          <MuiLink
            component={Link}
            href={ROUTES.accueil}
            underline="hover"
            sx={{ fontSize: "0.85rem", color: "text.secondary" }}
          >
            ← Retour au site
          </MuiLink>
        </Box>
      </Paper>
    </Box>
  );
}
