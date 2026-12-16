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

function CarteContact({ icone, titre, description, label, href, couleur, fond, externe = false }) {
  return (
    <Paper component="article" elevation={0} sx={{
      display: "flex", alignItems: "flex-start", gap: 2, p: 1.5,
      bgcolor: "#ffffff", borderRadius: 3.5, boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)",
    }}>
      <Box aria-hidden="true" sx={{
        width: 48, height: 48, borderRadius: "12px", flexShrink: 0,
        display: "grid", placeItems: "center", color: couleur, bgcolor: fond,
      }}>
        {icone}
      </Box>
      <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
        <Typography component="h3" sx={{ color: "#0f172a", fontWeight: 800 }}>{titre}</Typography>
        {description && <Typography sx={{ color: "#475569", mt: 0.5 }}>{description}</Typography>}
        <MuiLink href={href} target={externe ? "_blank" : undefined}
          rel={externe ? "noopener noreferrer" : undefined}
          underline="always"
          sx={{ display: "inline-block", mt: 0.5, fontWeight: 700, cursor: "pointer" }}>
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
      <Container maxWidth="xl" disableGutters>
        <Box sx={{
          display: "grid", gap: { xs: 4, md: 5 }, alignItems: "start",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 52fr) minmax(0, 48fr)" },
        }}>
          <Paper elevation={0} sx={{
            bgcolor: "#ffffff", borderRadius: 4, boxShadow: "0 12px 35px rgba(15, 23, 42, 0.06)",
            p: { xs: 2, md: 2.5 },
          }}>
            <Typography id="devis-titre" component="h1" sx={{
              color: "#0f172a", fontSize: "1.45rem", fontWeight: 800, mb: 0.5,
            }}>
              {t("devisTitre")}
            </Typography>
            <Typography sx={{ color: "#475569", mb: 1.5 }}>
              {t("devisSousTitre")}
            </Typography>
            <Suspense fallback={<Skeleton variant="rounded" height={280} />}>
              <FormulaireAvecOffre />
            </Suspense>
          </Paper>

          <Box>
            <Typography component="h2" sx={{
              color: "#0f172a", fontSize: "1.45rem", fontWeight: 800, mb: 0.5,
            }}>
              {pickLang(contactPage, "autresMoyensTitre")}
            </Typography>
            <Typography sx={{ color: "#475569", mb: 1.5 }}>
              {pickLang(contactPage, "autresMoyensSousTitre")}
            </Typography>
            <Stack spacing={1.2}>
              <CarteContact icone={<WhatsAppIcon />} couleur="#16a34a" fond="#dcfce7"
                titre={pickLang(contactPage, "whatsappTitre")} description={pickLang(contactPage, "whatsappDescription")}
                label={general.whatsapp} href={whatsappHref || liens.whatsappLien} externe />
              <CarteContact icone={<EmailOutlinedIcon />} couleur="#1d63dc" fond="#dbeafe"
                titre={pickLang(contactPage, "emailTitre")} description={pickLang(contactPage, "emailDescription")}
                label={general.email} href={liens.emailLien} />
              <CarteContact icone={<PhoneOutlinedIcon />} couleur="#f5b800" fond="#fef3c7"
                titre={pickLang(contactPage, "appelTitre")} description={pickLang(contactPage, "appelDescription")}
                label={general.telephone} href={liens.telephoneLien} />
              {general.adresse && (
                <CarteContact icone={<PlaceOutlinedIcon />} couleur="#1d63dc" fond="#dbeafe"
                  titre={t("adresse")} label={general.adresse} href={liens.adresseLien} externe />
              )}
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
