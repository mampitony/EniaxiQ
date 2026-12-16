"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import MuiLink from "@mui/material/Link";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import QuoteForm from "@/components/devis/QuoteForm";
import useSiteSettings, { useContactPage, useWhatsAppLien } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/context/LanguageContext";

function FormulaireAvecOffre() {
  const searchParams = useSearchParams();
  return <QuoteForm serviceId={searchParams.get("service") ?? ""} variant="light" compact />;
}

function CarteContact({ icone, titre, label, href, couleur, fond, externe = false }) {
  return (
    <Paper component="article" elevation={0} sx={{
      display: "flex", alignItems: "center", gap: 1.25, px: 2, py: 1, height: "100%",
      bgcolor: "#ffffff", borderRadius: "8px", border: "1px solid #cbd5e1",
    }}>
      <Box aria-hidden="true" sx={{
        width: 44, height: 44, borderRadius: "12px", flexShrink: 0,
        display: "grid", placeItems: "center", color: couleur, bgcolor: fond,
      }}>
        {icone}
      </Box>
      <Box sx={{ minWidth: 0, display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: 1 }}>
        <Typography component="h3" sx={{ color: "#0f172a", fontWeight: 800, fontSize: "0.9rem" }}>{titre}</Typography>
        <MuiLink href={href} target={externe ? "_blank" : undefined}
          rel={externe ? "noopener noreferrer" : undefined}
          underline="always"
          sx={{ fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", overflowWrap: "anywhere", whiteSpace: "nowrap" }}>
          {label}
        </MuiLink>
      </Box>
    </Paper>
  );
}

export default function ContactSection() {
  const { general, liens } = useSiteSettings();
  const { donnees: contactPage } = useContactPage();
  const whatsappHref = useWhatsAppLien();
  const { pickLang, t } = useLanguage();

  return (
    <Box component="section" aria-labelledby="devis-titre">
      <Container maxWidth={false} disableGutters>
        {/* Formulaire de devis : pleine largeur */}
        <Paper elevation={0} sx={{
          bgcolor: "#ffffff", borderRadius: "10px", overflow: "hidden", border: "1px solid #cbd5e1",
          boxShadow: "0 18px 40px rgba(2, 8, 23, 0.16), 0 4px 12px rgba(2, 8, 23, 0.08)",
          p: { xs: 2, md: 2 },
        }}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 1.25 }}
          >
            <Typography id="devis-titre" component="h1" sx={{
              color: "#0f172a", fontSize: "1.3rem", fontWeight: 800, whiteSpace: "nowrap",
            }}>
              {t("devisTitre")}
            </Typography>
            <Box
              component="span"
              sx={{
                flexShrink: 0,
                px: 1.5,
                py: 0.4,
                borderRadius: 0,
                border: "1px solid #f5b800",
                bgcolor: "#fffbeb",
                color: "#a16207",
                fontSize: "0.78rem",
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              {t("devisSousTitre")}
            </Box>
          </Stack>
          <Suspense fallback={<Skeleton variant="rounded" height={420} />}>
            <FormulaireAvecOffre />
          </Suspense>
        </Paper>

        {/* Contact direct : 3 cartes compactes sur une ligne */}
        <Box sx={{ display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: 1.5, mt: { xs: 1.5, md: 2 }, pb: { xs: 1.5, md: 2.5 } }}>
          <CarteContact icone={<WhatsAppIcon />} couleur="#16a34a" fond="#dcfce7"
            titre={pickLang(contactPage, "whatsappTitre")}
            label={general.whatsapp} href={whatsappHref || liens.whatsappLien} externe />
          <CarteContact icone={<EmailOutlinedIcon />} couleur="#1d63dc" fond="#dbeafe"
            titre={pickLang(contactPage, "emailTitre")}
            label={general.email} href={liens.emailLien} />
          <CarteContact icone={<PhoneOutlinedIcon />} couleur="#f5b800" fond="#fef3c7"
            titre={pickLang(contactPage, "appelTitre")}
            label={general.telephone} href={liens.telephoneLien} />
          {general.adresse && (
            <CarteContact icone={<PlaceOutlinedIcon />} couleur="#1d63dc" fond="#dbeafe"
              titre={t("adresse")} label={general.adresse} href={liens.adresseLien} externe />
          )}
        </Box>
      </Container>
    </Box>
  );
}
