"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import FormHelperText from "@mui/material/FormHelperText";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
import SaveIcon from "@mui/icons-material/Save";
import RestoreIcon from "@mui/icons-material/Restore";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import BrandMark from "@/components/common/BrandMark";
import useSiteSettings from "@/hooks/useSiteSettings";
import { LIMITES_GENERAL, construireLiens, estUrlLogoValide } from "@/lib/firebase/settings";
import { GENERAL_DEFAUT } from "@/lib/constants";
import { LOGO_ACCEPT, convertirImageEnDataUrl } from "@/lib/imageLogo";
import { BFT_COLORS } from "@/themes/theme";

const CLES = Object.keys(GENERAL_DEFAUT);
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const chiffres = (texte) => texte.replace(/\D/g, "");

// Champ fichier invisible mais accessible au clavier (déclenché par le bouton « Choisir une image »).
const ChampFichierMasque = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});

function decrireLogo(logoUrl, sigle) {
  if (!logoUrl) return `Aucun logo : le sigle « ${sigle} » s'affiche dans la pastille jaune.`;
  if (logoUrl.startsWith("data:")) {
    return `Image intégrée au site (${Math.max(1, Math.round(logoUrl.length / 1024))} Ko). Elle remplace le sigle dans la pastille.`;
  }
  return "Logo actuel : adresse d'image externe. Choisissez une image pour la remplacer.";
}

function valider(valeurs) {
  const erreurs = {};
  const v = (cle) => valeurs[cle].trim();

  if (v("nomEntreprise").length < 2) erreurs.nomEntreprise = "Indiquez le nom de l'entreprise.";
  if (v("sigle").length < 1) erreurs.sigle = "Indiquez le sigle (4 caractères maximum).";
  if (!estUrlLogoValide(v("logoUrl"))) {
    erreurs.logoUrl = "Image du logo invalide ou trop lourde (300 Ko maximum). Choisissez-en une autre.";
  }
  if (v("slogan").length < 3) erreurs.slogan = "Indiquez le slogan.";
  if (chiffres(v("telephone")).length < 6) erreurs.telephone = "Numéro de téléphone invalide.";
  // wa.me exige l'indicatif du pays : on impose donc le format international.
  if (!/^(\+|00)/.test(v("whatsapp")) || chiffres(v("whatsapp")).length < 8) {
    erreurs.whatsapp = "Format international requis, par exemple +261 32 12 312 71.";
  }
  if (!REGEX_EMAIL.test(v("email"))) erreurs.email = "Adresse email invalide.";

  return erreurs;
}

function messageErreurEnregistrement(erreur) {
  switch (erreur?.code) {
    case "permission-denied":
      return "Enregistrement refusé par Firestore : vérifiez les règles de sécurité et votre connexion.";
    case "unavailable":
    case "failed-precondition":
      return "Connexion impossible : vérifiez votre accès Internet puis réessayez.";
    default:
      return "L'enregistrement a échoué. Veuillez réessayer.";
  }
}

function SectionFormulaire({ titre, description, children }) {
  return (
    <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
      <Typography component="legend" variant="h6" sx={{ mb: 0.5 }}>
        {titre}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        {description}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2.5,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

// Aperçu de la marque telle qu'elle apparaîtra en haut à gauche (avant enregistrement).
function ApercuMarque({ valeurs }) {
  const nom = valeurs.nomEntreprise.trim() || GENERAL_DEFAUT.nomEntreprise;
  const sousTitre = valeurs.sousTitre.trim();

  return (
    <Box sx={{ gridColumn: { md: "1 / -1" } }}>
      <Typography
        variant="overline"
        sx={{ display: "block", fontWeight: 700, letterSpacing: "0.08em", color: "text.secondary" }}
      >
        Aperçu
      </Typography>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{ p: 2, borderRadius: 2, bgcolor: BFT_COLORS.navy, width: "fit-content", maxWidth: "100%" }}
      >
        <BrandMark
          sigle={valeurs.sigle.trim() || GENERAL_DEFAUT.sigle}
          logoUrl={estUrlLogoValide(valeurs.logoUrl) ? valeurs.logoUrl : ""}
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ color: "#fff", fontWeight: 800, fontSize: "1.1rem", lineHeight: 1.1 }}>
            {nom}
          </Typography>
          {sousTitre && (
            <Typography
              noWrap
              sx={{
                color: "rgba(255, 255, 255, 0.65)",
                fontSize: "0.65rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {sousTitre}
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

function Chargement() {
  return (
    <Stack spacing={2.5} aria-label="Chargement des informations…" role="status">
      <Skeleton variant="text" sx={{ fontSize: "1.5rem" }} width="35%" />
      <Skeleton variant="rounded" height={56} />
      <Skeleton variant="rounded" height={56} />
      <Skeleton variant="text" sx={{ fontSize: "1.5rem", mt: 2 }} width="30%" />
      <Skeleton variant="rounded" height={56} />
      <Skeleton variant="rounded" height={56} />
    </Stack>
  );
}

// Page d'accueil de /admin : formulaire « Infos & Contacts » (parametres_site/general).
export default function AdminDashboard() {
  const { general, loading, error, enregistrer, recharger } = useSiteSettings();

  const [valeurs, setValeurs] = useState(null);
  const [valeursVues, setValeursVues] = useState(null);
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const [conversionLogo, setConversionLogo] = useState(false);
  const [erreurLogo, setErreurLogo] = useState("");
  const [infoLogo, setInfoLogo] = useState("");
  const [notification, setNotification] = useState({
    ouverte: false,
    severite: "success",
    message: "",
  });

  // Le formulaire (re)démarre à partir des données enregistrées : au premier chargement
  // et après chaque enregistrement. Tant que l'utilisateur tape, `general` ne change pas,
  // donc sa saisie n'est jamais écrasée.
  if (!loading && !error && general !== valeursVues) {
    setValeursVues(general);
    setValeurs({ ...general });
    setErreurs({});
  }

  const modifie = valeurs ? CLES.some((cle) => valeurs[cle].trim() !== general[cle]) : false;

  const gererChangement = (cle) => (event) => {
    const { value } = event.target;
    setValeurs((v) => ({ ...v, [cle]: value }));
    if (erreurs[cle]) setErreurs((er) => ({ ...er, [cle]: undefined }));
  };

  const annulerModifications = () => {
    setValeurs({ ...general });
    setErreurs({});
    setErreurLogo("");
    setInfoLogo("");
  };

  // Choix d'un fichier : conversion immédiate (canvas → Data URL) et mise à jour de l'aperçu.
  async function gererChoixLogo(event) {
    const fichier = event.target.files?.[0];
    event.target.value = ""; // permet de rechoisir le même fichier
    if (!fichier) return;

    setConversionLogo(true);
    setErreurLogo("");
    setInfoLogo("");
    try {
      const { dataUrl, tailleKo, largeur, hauteur } = await convertirImageEnDataUrl(fichier);
      setValeurs((v) => ({ ...v, logoUrl: dataUrl }));
      setErreurs((er) => ({ ...er, logoUrl: undefined }));
      setInfoLogo(
        largeur
          ? `Image prête : ${largeur} × ${hauteur} px, ${tailleKo} Ko. Cliquez sur « Enregistrer » pour l'appliquer au site.`
          : `Image SVG conservée telle quelle (${tailleKo} Ko). Cliquez sur « Enregistrer » pour l'appliquer au site.`
      );
    } catch (e) {
      console.error("[AdminDashboard] logo", e);
      setErreurLogo(e?.message || "Impossible de traiter cette image.");
    } finally {
      setConversionLogo(false);
    }
  }

  // Vide le champ : l'aperçu revient au sigle ; le site n'est mis à jour qu'à l'enregistrement.
  const supprimerLogo = () => {
    setValeurs((v) => ({ ...v, logoUrl: "" }));
    setErreurs((er) => ({ ...er, logoUrl: undefined }));
    setErreurLogo("");
    setInfoLogo("");
  };

  const fermerNotification = (_event, raison) => {
    if (raison === "clickaway") return;
    setNotification((n) => ({ ...n, ouverte: false }));
  };

  async function gererEnregistrement(event) {
    event.preventDefault();
    if (envoi || conversionLogo || !valeurs || !modifie) return;

    const nouvellesErreurs = valider(valeurs);
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) {
      setNotification({
        ouverte: true,
        severite: "error",
        message: "Corrigez les champs signalés avant d'enregistrer.",
      });
      return;
    }

    setEnvoi(true);
    try {
      await enregistrer(valeurs);
      setNotification({
        ouverte: true,
        severite: "success",
        message: "Modifications enregistrées : le site public est à jour.",
      });
    } catch (e) {
      console.error("[AdminDashboard]", e);
      setNotification({
        ouverte: true,
        severite: "error",
        message: messageErreurEnregistrement(e),
      });
    } finally {
      setEnvoi(false);
    }
  }

  const champ = (cle, { aide, ...props }) => (
    <TextField
      name={cle}
      value={valeurs[cle]}
      onChange={gererChangement(cle)}
      error={Boolean(erreurs[cle])}
      helperText={erreurs[cle] || aide}
      disabled={envoi}
      fullWidth
      slotProps={{ htmlInput: { maxLength: LIMITES_GENERAL[cle] } }}
      {...props}
    />
  );

  const liens = valeurs ? construireLiens(valeurs) : null;

  const logoActuel = valeurs ? valeurs.logoUrl.trim() : "";
  const erreurAffichee = erreurLogo || erreurs.logoUrl || "";
  const messageLogo =
    erreurAffichee ||
    infoLogo ||
    (valeurs ? decrireLogo(logoActuel, valeurs.sigle.trim() || GENERAL_DEFAUT.sigle) : "");

  return (
    <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, maxWidth: 960 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1 }}>
        Infos &amp; Contacts
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Ces informations s&apos;affichent sur tout le site : barre du haut, pied de page, page
        Contact et boutons WhatsApp.
      </Typography>

      {loading && <Chargement />}

      {/* En cas d'échec de lecture, le formulaire reste masqué : enregistrer des valeurs par
          défaut par erreur écraserait les vraies informations. */}
      {!loading && error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={recharger}>
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && valeurs && (
        <Box component="form" onSubmit={gererEnregistrement} noValidate>
          <Stack spacing={4} divider={<Divider flexItem />}>
            <SectionFormulaire
              titre="Identité"
              description="Ce qui s'affiche en haut à gauche du site, dans le pied de page et dans le menu d'administration."
            >
              {champ("nomEntreprise", {
                label: "Nom de l'entreprise",
                required: true,
                autoComplete: "off",
              })}
              {champ("sigle", {
                label: "Sigle",
                required: true,
                autoComplete: "off",
                aide: "4 caractères maximum, ex. EQ. Affiché dans la pastille jaune.",
              })}
              {champ("sousTitre", {
                label: "Sous-titre (facultatif)",
                autoComplete: "off",
                aide: "Affiché sous le nom dans la barre de navigation. Vide = masqué.",
              })}
              {champ("sousTitre_en", {
                label: "Sous-titre anglais (facultatif)",
                autoComplete: "off",
                aide: "Version anglaise affichée quand le site est en EN. Vide = français.",
              })}
              {champ("slogan", { label: "Slogan", required: true, autoComplete: "off" })}
              {champ("slogan_en", {
                label: "Slogan anglais (facultatif)",
                autoComplete: "off",
                aide: "Version anglaise affichée quand le site est en EN. Vide = français.",
              })}
              <Box sx={{ gridColumn: { md: "1 / -1" } }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                  Logo (facultatif)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Formats acceptés : PNG, JPG, WEBP ou SVG. L&apos;image est automatiquement réduite
                  (250 × 250 px maximum, moins de 300 Ko) avant d&apos;être intégrée au site.
                </Typography>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
                  <Button
                    component="label"
                    role={undefined}
                    tabIndex={-1}
                    variant="outlined"
                    disabled={envoi || conversionLogo}
                    startIcon={
                      conversionLogo ? <CircularProgress size={20} color="inherit" /> : <CloudUploadIcon />
                    }
                  >
                    {conversionLogo ? "Conversion en cours…" : "Choisir une image (PNG, JPG, SVG)"}
                    <ChampFichierMasque
                      type="file"
                      accept={LOGO_ACCEPT}
                      onChange={gererChoixLogo}
                      disabled={envoi || conversionLogo}
                    />
                  </Button>

                  <Button
                    type="button"
                    color="error"
                    disabled={envoi || conversionLogo || !logoActuel}
                    onClick={supprimerLogo}
                    startIcon={<DeleteOutlineIcon />}
                  >
                    Supprimer le logo
                  </Button>
                </Stack>

                <FormHelperText error={Boolean(erreurAffichee)} sx={{ mx: 0, mt: 1 }}>
                  {messageLogo}
                </FormHelperText>
              </Box>
              <ApercuMarque valeurs={valeurs} />
            </SectionFormulaire>

            <SectionFormulaire
              titre="Coordonnées"
              description="Les liens d'appel, de WhatsApp et d'email sont générés automatiquement."
            >
              {champ("telephone", {
                label: "Téléphone",
                type: "tel",
                required: true,
                autoComplete: "off",
                aide: "Ex. +261 32 12 312 71",
              })}
              {champ("whatsapp", {
                label: "WhatsApp",
                type: "tel",
                required: true,
                autoComplete: "off",
                aide: "Format international : +indicatif pays puis le numéro.",
              })}
              {champ("email", {
                label: "Email de contact",
                type: "email",
                required: true,
                autoComplete: "off",
              })}
              {champ("adresse", {
                label: "Adresse (facultatif)",
                autoComplete: "off",
                aide: "Laissez vide pour ne pas afficher d'adresse.",
              })}
            </SectionFormulaire>

            <SectionFormulaire
              titre="Pied de page"
              description="Ce texte suit « © année nom de l'entreprise. » en bas de chaque page."
            >
              <Box sx={{ gridColumn: { md: "1 / -1" } }}>
                {champ("texteFooter", {
                  label: "Texte du pied de page (facultatif)",
                  autoComplete: "off",
                  aide: "Ex. Tous droits réservés.",
                })}
                {champ("texteFooter_en", {
                  label: "Texte du pied de page anglais (facultatif)",
                  autoComplete: "off",
                  aide: "Version anglaise affichée quand le site est en EN. Vide = français.",
                })}
              </Box>
            </SectionFormulaire>
          </Stack>

          {/* Aperçu des liens générés : permet de vérifier le numéro avant d'enregistrer */}
          <Box
            sx={{
              mt: 4,
              p: 2,
              borderRadius: 2,
              bgcolor: BFT_COLORS.light,
              border: "1px solid #e2e8f0",
              fontSize: "0.85rem",
              color: "text.secondary",
              wordBreak: "break-all",
            }}
          >
            <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: "0.08em" }}>
              Liens générés
            </Typography>
            <Box>Appel : {liens.telephoneLien}</Box>
            <Box>WhatsApp : {liens.whatsappLien}</Box>
            <Box>Email : {liens.emailLien}</Box>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ sm: "center" }}
            sx={{ mt: 4 }}
          >
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={envoi || conversionLogo || !modifie}
              startIcon={
                envoi ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />
              }
              sx={{ fontWeight: 700 }}
            >
              {envoi ? "Enregistrement…" : "Enregistrer les modifications"}
            </Button>

            <Button
              type="button"
              size="large"
              disabled={envoi || !modifie}
              onClick={annulerModifications}
              startIcon={<RestoreIcon />}
            >
              Annuler les modifications
            </Button>

            {modifie && !envoi && (
              <Chip
                label="Modifications non enregistrées"
                size="small"
                sx={{
                  bgcolor: "rgba(245, 184, 0, 0.18)",
                  color: BFT_COLORS.navy,
                  fontWeight: 600,
                }}
              />
            )}
          </Stack>
        </Box>
      )}

      <Snackbar
        open={notification.ouverte}
        autoHideDuration={5000}
        onClose={fermerNotification}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={fermerNotification}
          severity={notification.severite}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
}
