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
import useSiteSettings from "@/hooks/useSiteSettings";

function FormulaireAvecOffre() {
  const searchParams = useSearchParams();
  return <QuoteForm serviceId={searchParams.get("service") ?? ""} variant="light" />;
}

function CarteContact({ icone, titre, description, label, href, couleur, fond, externe = false }) {
  return (
    <Paper component="article" elevation={0} sx={{
      display: "flex", alignItems: "flex-start", gap: 2, p: 2.5,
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
          underline="always" sx={{ display: "inline-block", mt: 0.5, fontWeight: 700 }}>
          {label}
        </MuiLink>
      </Box>
    </Paper>
  );
}

export default function ContactSection() {
  const { general, liens } = useSiteSettings();

  return (
    <Box component="section" aria-labelledby="devis-titre" sx={{
      background: "linear-gradient(180deg, #f4f8fe 0%, #eaf2fc 100%)", py: { xs: 4, md: 6 },
    }}>
      <Container maxWidth="xl" disableGutters sx={{ px: { xs: 2, md: 5 } }}>
        <Box sx={{
          display: "grid", gap: { xs: 4, md: 5 }, alignItems: "start",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 52fr) minmax(0, 48fr)" },
        }}>
          <Paper elevation={0} sx={{
            bgcolor: "#ffffff", borderRadius: 4, boxShadow: "0 12px 35px rgba(15, 23, 42, 0.06)",
            p: { xs: 3, md: 4.5 },
          }}>
            <Typography id="devis-titre" component="h1" sx={{
              color: "#0f172a", fontSize: { xs: "1.5rem", md: "1.85rem" }, fontWeight: 800,
            }}>
              Demander un devis
            </Typography>
            <Typography sx={{ color: "#475569", mt: 1, mb: 3 }}>
              Gratuit et sans engagement — décrivez votre besoin et nous revenons vers vous rapidement.
            </Typography>
            <Suspense fallback={<Skeleton variant="rounded" height={420} />}>
              <FormulaireAvecOffre />
            </Suspense>
          </Paper>

          <Box>
            <Typography component="h2" sx={{
              color: "#0f172a", fontSize: { xs: "1.4rem", md: "1.75rem" }, fontWeight: 800, mb: 1,
            }}>
              Autres moyens de nous contacter
            </Typography>
            <Typography sx={{ color: "#475569", mb: 3 }}>
              Vous préférez un échange direct ? Voici les différents moyens de joindre notre équipe.
            </Typography>
            <Stack spacing={2.5}>
              <CarteContact icone={<WhatsAppIcon />} couleur="#16a34a" fond="#dcfce7"
                titre="Discuter sur WhatsApp" description="Échangez directement avec notre équipe."
                label={general.whatsapp} href={liens.whatsappLien} externe />
              <CarteContact icone={<EmailOutlinedIcon />} couleur="#1d63dc" fond="#dbeafe"
                titre="Envoyer un email à notre équipe" description="Envoyez-nous les détails de votre projet par email."
                label={general.email} href={liens.emailLien} />
              <CarteContact icone={<PhoneOutlinedIcon />} couleur="#f5b800" fond="#fef3c7"
                titre="Appel direct & Temps de réponse" description="Nous répondons sous 24 heures ouvrées."
                label={general.telephone} href={liens.telephoneLien} />
              {general.adresse && (
                <CarteContact icone={<PlaceOutlinedIcon />} couleur="#1d63dc" fond="#dbeafe"
                  titre="Adresse" label={general.adresse} href={liens.adresseLien} externe />
              )}
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
