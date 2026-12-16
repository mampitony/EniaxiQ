"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import useSiteSettings, { useWhatsAppLien } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/context/LanguageContext";
import { ROUTES } from "@/lib/constants";

/**
 * Bannière d'appel à l'action renvoyant vers la page /contact.
 *  - titre       : début du titre (blanc)
 *  - motCle      : fin du titre
 *  - description : phrase d'accroche
 * Props omises = textes traduits automatiquement selon la langue du site.
 */
export default function CtaBanner({
  integre = false,
  fondPartage = false,
  surTitre,
  titre,
  motCle,
  description,
}) {
  const { liens } = useSiteSettings();
  const whatsappHref = useWhatsAppLien();
  const { t } = useLanguage();

  const texteSurTitre = surTitre === undefined ? t("ctaSurTitre") : surTitre;
  const texteTitre = titre === undefined ? t("ctaTitre") : titre;
  const texteMotCle = motCle === undefined ? t("ctaMotCle") : motCle;
  const texteDescription = description === undefined ? t("ctaDescription") : description;

  return (
    <Box
      component="section"
      aria-labelledby="cta-titre"
      sx={{
        width: "100%",
        boxSizing: "border-box",
        borderRadius: 0,
        py: integre || fondPartage ? 0 : { xs: 7, md: 9 },
        mt: fondPartage ? 2 : undefined,
        px: integre ? 0 : 2,
        textAlign: "center",
        color: integre || fondPartage ? "#0f172a" : "#ffffff",
        background: fondPartage
          ? "transparent"
          : integre ? "#ffffff" : "linear-gradient(110deg, #06214d 0%, #0b4a8f 50%, #1273a8 100%)",
      }}
    >
      {!fondPartage && texteSurTitre && (
        <Typography sx={{ color: integre ? "#1d63dc" : "rgba(255, 255, 255, 0.85)", fontSize: "0.95rem", mb: 1.5 }}>
          {texteSurTitre}
        </Typography>
      )}
      <Typography id="cta-titre" variant="h3" component="h2" sx={{
        fontSize: fondPartage ? { xs: "1.5rem", md: "1.95rem" } : { xs: "1.75rem", md: "2.4rem" }, fontWeight: 700,
        maxWidth: 720, mx: "auto", mb: fondPartage ? 0.8 : 2,
      }}>
        {texteTitre} {texteMotCle}
      </Typography>
      <Typography sx={{ color: fondPartage ? "#334155" : integre ? "#475569" : "rgba(255, 255, 255, 0.88)", maxWidth: 650, mx: "auto", mb: fondPartage ? 1.8 : 4 }}>
        {texteDescription}
      </Typography>

      <Stack direction="row" useFlexGap sx={{ justifyContent: "center", flexWrap: "wrap", gap: 2 }}>
      <Button
        component={Link}
        href={ROUTES.contact}
        variant="contained"
        color="secondary"
        size="large"
        endIcon={<ArrowForwardIcon />}
        sx={{ fontWeight: 700, bgcolor: "#f5b800", color: fondPartage ? "#0f172a" : "#030e29", "&:hover": { bgcolor: "#ffca28" } }}
      >
        {t("ctaDevis")}
      </Button>
      <Button
        href={whatsappHref || liens.whatsappLien}
        target="_blank"
        rel="noopener noreferrer"
        variant="outlined"
        size="large"
        startIcon={<WhatsAppIcon />}
        sx={{
          color: integre || fondPartage ? "#0f172a" : "#fff",
          ...(fondPartage && { borderWidth: "1.5px", fontWeight: 700 }),
          borderColor: integre || fondPartage ? "#0f172a" : "rgba(255, 255, 255, 0.75)",
          "&:hover": { borderColor: integre || fondPartage ? "#0f172a" : "#fff", bgcolor: integre || fondPartage ? "#f8fafc" : "rgba(255, 255, 255, 0.1)" },
        }}
      >
        WhatsApp
      </Button>
      </Stack>
    </Box>
  );
}
