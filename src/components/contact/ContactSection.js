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
import { BFT_COLORS } from "@/themes/theme";
import useSiteSettings from "@/hooks/useSiteSettings";

// Lit ?service=... dans l'URL (ex. /contact?service=securisation)
// pour présélectionner l'offre dans le formulaire.
function FormulaireAvecOffre() {
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") ?? "";
  return <QuoteForm serviceId={serviceId} variant="light" />;
}

function LigneContact({ icone, label, href, externe = false }) {
  return (
    <MuiLink
      href={href}
      target={externe ? "_blank" : undefined}
      rel={externe ? "noopener noreferrer" : undefined}
      underline="none"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        color: "#fff",
        "&:hover .pastille": { bgcolor: BFT_COLORS.gold, color: BFT_COLORS.navy },
      }}
    >
      <Box
        className="pastille"
        sx={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          bgcolor: "rgba(245, 184, 0, 0.15)",
          color: BFT_COLORS.gold,
          transition: "background-color 0.2s, color 0.2s",
          flexShrink: 0,
        }}
      >
        {icone}
      </Box>
      <Typography sx={{ fontWeight: 500, wordBreak: "break-word" }}>{label}</Typography>
    </MuiLink>
  );
}

export default function ContactSection() {
  const { general, liens } = useSiteSettings();

  return (
    <Box
      component="section"
      aria-label="Coordonnées et formulaire de devis"
      sx={{ bgcolor: BFT_COLORS.light, py: { xs: 6, md: 9 } }}
    >
      <Container maxWidth="lg">
        <Paper
          sx={{
            overflow: "hidden",
            borderRadius: 5,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "5fr 7fr" },
            boxShadow: "0 12px 40px rgba(3, 14, 41, 0.12)",
          }}
        >
          {/* Colonne coordonnées */}
          <Box
            sx={{
              color: "#fff",
              p: { xs: 4, md: 5 },
              background: `
                radial-gradient(circle at 0% 0%, rgba(29, 99, 220, 0.45), transparent 55%),
                ${BFT_COLORS.navy}
              `,
            }}
          >
            <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
              Une question ? <span style={{ color: BFT_COLORS.gold }}>Écrivez-nous.</span>
            </Typography>
            <Typography sx={{ color: "rgba(255, 255, 255, 0.75)", mb: 4 }}>
              Joignez-nous directement par WhatsApp, téléphone ou email, ou remplissez le
              formulaire : nous vous répondons rapidement.
            </Typography>

            <Stack spacing={2.5}>
              <LigneContact
                icone={<WhatsAppIcon />}
                label={`WhatsApp : ${general.whatsapp}`}
                href={liens.whatsappLien}
                externe
              />
              <LigneContact
                icone={<PhoneOutlinedIcon />}
                label={general.telephone}
                href={liens.telephoneLien}
              />
              <LigneContact
                icone={<EmailOutlinedIcon />}
                label={general.email}
                href={liens.emailLien}
              />
              {general.adresse && (
                <LigneContact
                  icone={<PlaceOutlinedIcon />}
                  label={general.adresse}
                  href={liens.adresseLien}
                  externe
                />
              )}
            </Stack>
          </Box>

          {/* Colonne formulaire */}
          <Box sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h5" component="h2" sx={{ mb: 0.5 }}>
              Demander un devis
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Gratuit et sans engagement.
            </Typography>

            {/* Suspense requis : useSearchParams est lu à l'exécution */}
            <Suspense fallback={<Skeleton variant="rounded" height={420} />}>
              <FormulaireAvecOffre />
            </Suspense>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
