"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import SendIcon from "@mui/icons-material/Send";
import useServices from "@/hooks/useServices";
import { creerDemandeDevis as ajouterDevis } from "@/lib/firebase/devis";
import { BFT_COLORS } from "@/themes/theme";
import useSiteSettings from "@/hooks/useSiteSettings";

const VALEURS_INITIALES = {
  nom: "",
  entreprise: "",
  email: "",
  telephone: "",
  message: "",
  siteWeb: "", // champ piège anti-spam (doit rester vide)
};

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function envoyerEmailDevis(demande) {
  // API Web3Forms : https://docs.web3forms.com/getting-started/api-reference
  const reponse = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    keepalive: true,
    body: JSON.stringify({
      access_key: "11ade6a3-b371-4add-9f2b-8c4b7b772416",
      subject: `Nouvelle demande de devis EniaxiQ - ${demande.nom}`,
      Nom: demande.nom,
      Entreprise: demande.entreprise,
      email: demande.email,
      "Téléphone": demande.telephone,
      "Service choisi": demande.serviceTitre || "Non précisé",
      message: demande.message,
    }),
  });

  if (!reponse.ok || (await reponse.json()).success !== true) {
    throw new Error("Envoi Web3Forms refusé.");
  }
}

function valider(valeurs) {
  const erreurs = {};
  if (valeurs.nom.trim().length < 2) erreurs.nom = "Veuillez indiquer votre nom.";
  if (!REGEX_EMAIL.test(valeurs.email.trim())) erreurs.email = "Adresse email invalide.";
  if (valeurs.telephone.trim() && valeurs.telephone.replace(/\D/g, "").length < 6) {
    erreurs.telephone = "Numéro de téléphone invalide.";
  }
  if (valeurs.message.trim().length < 10) {
    erreurs.message = "Décrivez votre besoin en quelques mots (10 caractères minimum).";
  }
  return erreurs;
}

// Style des champs sur fond sombre (sections bleu nuit).
const champsSombresSx = {
  "& .MuiOutlinedInput-root": {
    color: "#fff",
    bgcolor: "rgba(255, 255, 255, 0.06)",
    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.25)" },
    "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.5)" },
    "&.Mui-focused fieldset": { borderColor: BFT_COLORS.gold },
  },
  "& .MuiInputLabel-root": { color: "rgba(255, 255, 255, 0.7)" },
  "& .MuiInputLabel-root.Mui-focused": { color: BFT_COLORS.gold },
  "& .MuiSvgIcon-root": { color: "rgba(255, 255, 255, 0.7)" },
  "& .MuiFormHelperText-root.Mui-error": { color: "#ff9d9d" },
  "& .MuiOutlinedInput-root.Mui-error fieldset": { borderColor: "#ff9d9d" },
};

/**
 * Formulaire de demande de devis réutilisable.
 *
 * Props :
 *  - serviceId : id du service à présélectionner (ex. "securisation")
 *  - declencheur : nombre à incrémenter pour re-présélectionner la même offre
 *  - variant   : "light" (fond clair, par défaut) ou "dark" (fond bleu nuit)
 *  - onSuccess : callback appelé après un envoi réussi
 */
export default function QuoteForm({
  compact = false,
  serviceId = "",
  declencheur = 0,
  variant = "light",
  onSuccess,
}) {
  const sombre = variant === "dark";
  const { services, loading: chargementServices } = useServices();
  const { general } = useSiteSettings();

  const [valeurs, setValeurs] = useState(VALEURS_INITIALES);
  const [erreurs, setErreurs] = useState({});
  // null = l'utilisateur n'a rien choisi : on suit alors la prop `serviceId`.
  const [choixService, setChoixService] = useState(null);

  // Si l'offre demandée change (ou si le bouton d'une offre est cliqué à nouveau),
  // on abandonne le choix manuel et on suit de nouveau la prop `serviceId`.
  const cleDemande = `${serviceId}|${declencheur}`;
  const [cleVue, setCleVue] = useState(cleDemande);
  if (cleVue !== cleDemande) {
    setCleVue(cleDemande);
    setChoixService(null);
  }
  const [statut, setStatut] = useState("repos"); // repos | envoi | succes | erreur
  const [messageErreur, setMessageErreur] = useState("");

  const envoiEnCours = statut === "envoi";

  const idDemande = choixService ?? serviceId ?? "";
  const serviceSelectionne = services.find((s) => s.id === idDemande) ?? null;
  // Évite l'avertissement MUI si l'id n'existe pas (ou pendant le chargement).
  const valeurSelect = serviceSelectionne ? serviceSelectionne.id : "";

  const gererChangement = (champ) => (e) => {
    setValeurs((v) => ({ ...v, [champ]: e.target.value }));
    if (erreurs[champ]) setErreurs((er) => ({ ...er, [champ]: undefined }));
    if (statut === "succes" || statut === "erreur") setStatut("repos");
  };

  const reinitialiser = () => {
    setValeurs(VALEURS_INITIALES);
    setErreurs({});
    setChoixService(null);
  };

  async function gererEnvoi(e) {
    e.preventDefault();
    if (envoiEnCours) return;

    const nouvellesErreurs = valider(valeurs);
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) return;

    // Champ piège rempli = robot : on simule un succès sans rien enregistrer.
    if (valeurs.siteWeb) {
      setStatut("succes");
      reinitialiser();
      return;
    }

    setStatut("envoi");
    setMessageErreur("");

    const demande = {
      nom: valeurs.nom.trim().slice(0, 100),
      entreprise: valeurs.entreprise.trim().slice(0, 150),
      email: valeurs.email.trim().toLowerCase().slice(0, 150),
      telephone: valeurs.telephone.trim().slice(0, 30),
      serviceId: serviceSelectionne?.id ?? "",
      serviceTitre: serviceSelectionne?.titre?.trim().slice(0, 250) ?? "",
      message: valeurs.message.trim().slice(0, 2000),
    };

    try {
      await ajouterDevis(demande);
    } catch (err) {
      console.error("[QuoteForm]", err);
      setMessageErreur(
        err?.code === "permission-denied"
          ? `L'envoi est momentanément indisponible. Contactez-nous par WhatsApp (${general.whatsapp}) ou par email (${general.email}).`
          : "Une erreur est survenue lors de l'envoi. Veuillez réessayer."
      );
      setStatut("erreur");
      return;
    }

    void envoyerEmailDevis(demande).catch(() => {
      console.warn("[QuoteForm] Devis enregistré dans Firestore. Notification email indisponible.");
    });
    setStatut("succes");
    reinitialiser();
    onSuccess?.();
  }

  const sxChamp = sombre ? champsSombresSx : undefined;

  return (
    <Box component="form" onSubmit={gererEnvoi} noValidate>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: compact ? 1.2 : 2,
        }}
      >
        <TextField
          size={compact ? "small" : undefined}
          label="Nom complet"
          value={valeurs.nom}
          onChange={gererChangement("nom")}
          error={Boolean(erreurs.nom)}
          helperText={erreurs.nom}
          required
          autoComplete="name"
          sx={sxChamp}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <TextField
          size={compact ? "small" : undefined}
          label="Entreprise"
          value={valeurs.entreprise}
          onChange={gererChangement("entreprise")}
          autoComplete="organization"
          sx={sxChamp}
          slotProps={{ htmlInput: { maxLength: 150 } }}
        />
        <TextField
          size={compact ? "small" : undefined}
          label="Email professionnel"
          type="email"
          value={valeurs.email}
          onChange={gererChangement("email")}
          error={Boolean(erreurs.email)}
          helperText={erreurs.email}
          required
          autoComplete="email"
          sx={sxChamp}
          slotProps={{ htmlInput: { maxLength: 150 } }}
        />
        <TextField
          size={compact ? "small" : undefined}
          label="Téléphone / WhatsApp"
          type="tel"
          value={valeurs.telephone}
          onChange={gererChangement("telephone")}
          error={Boolean(erreurs.telephone)}
          helperText={erreurs.telephone}
          autoComplete="tel"
          sx={sxChamp}
          slotProps={{ htmlInput: { maxLength: 30 } }}
        />

        <TextField
          size={compact ? "small" : undefined}
          select
          label="Offre concernée"
          value={valeurSelect}
          onChange={(e) => setChoixService(e.target.value)}
          disabled={chargementServices}
          helperText={chargementServices ? "Chargement des offres…" : undefined}
          sx={{ gridColumn: { sm: "1 / -1" }, ...(sxChamp ?? {}) }}
          slotProps={{
            inputLabel: { shrink: true },
            select: { displayEmpty: true },
          }}
        >
          <MenuItem value="">Autre besoin / Je ne sais pas encore</MenuItem>
          {services.map((s) => (
            <MenuItem key={s.id} value={s.id} sx={{ whiteSpace: "normal" }}>
              {s.numero ? `${s.numero} — ` : ""}
              {s.titre}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size={compact ? "small" : undefined}
          label="Votre besoin"
          value={valeurs.message}
          onChange={gererChangement("message")}
          error={Boolean(erreurs.message)}
          helperText={erreurs.message}
          required
          multiline
          rows={compact ? 2 : undefined}
          minRows={compact ? undefined : 4}
          sx={{ gridColumn: { sm: "1 / -1" }, ...(sxChamp ?? {}) }}
          slotProps={{ htmlInput: { maxLength: 2000 } }}
        />
      </Box>

      {/* Champ piège anti-spam : invisible pour les humains */}
      <input
        type="text"
        name="siteWeb"
        value={valeurs.siteWeb}
        onChange={gererChangement("siteWeb")}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />

      {statut === "succes" && (
        <Alert severity="success" variant={sombre ? "filled" : "standard"} sx={{ mt: 2 }}>
          Merci ! Votre demande a bien été envoyée. Nous vous recontactons très rapidement.
        </Alert>
      )}
      {statut === "erreur" && (
        <Alert severity="error" variant={sombre ? "filled" : "standard"} sx={{ mt: 2 }}>
          {messageErreur}
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        color="secondary"
        size="large"
        disabled={envoiEnCours}
        startIcon={
          envoiEnCours ? <CircularProgress size={20} color="inherit" /> : <SendIcon />
        }
        sx={{ mt: compact ? 1.5 : 2.5, fontWeight: 700, width: { xs: "100%", sm: "auto" } }}
      >
        {envoiEnCours ? "Envoi en cours…" : "Envoyer ma demande"}
      </Button>
    </Box>
  );
}
