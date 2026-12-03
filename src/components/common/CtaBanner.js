"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { BFT_COLORS } from "@/themes/theme";
import useSiteSettings from "@/hooks/useSiteSettings";
import { CTA_DEVIS_LABEL, ROUTES } from "@/lib/constants";

/**
 * Bannière d'appel à l'action renvoyant vers la page /contact.
 *  - titre       : début du titre (blanc)
 *  - motCle      : fin du titre, affichée en or
 *  - description : phrase d'accroche
 */
export default function CtaBanner({
  titre = "Un projet, une question ?",
  motCle = "Parlons-en.",
  description = "Décrivez-nous votre besoin : nous revenons vers vous rapidement avec une proposition adaptée à votre entreprise.",
}) {
  const { liens } = useSiteSettings();

  return (
    <Box
      component="section"
      aria-labelledby="cta-titre"
      sx={{ bgcolor: BFT_COLORS.light, py: { xs: 6, md: 9 } }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            color: "#fff",
            borderRadius: 5,
            p: { xs: 4, md: 6 },
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            gap: { xs: 3.5, md: 5 },
            boxShadow: "0 12px 40px rgba(3, 14, 41, 0.18)",
            background: `
              radial-gradient(circle at 95% 0%, rgba(245, 184, 0, 0.22), transparent 45%),
              linear-gradient(135deg, ${BFT_COLORS.blue} 0%, #1650b3 55%, ${BFT_COLORS.navy} 130%)
            `,
          }}
        >
          <Box sx={{ maxWidth: 620 }}>
            <Typography
              id="cta-titre"
              variant="h3"
              component="h2"
              sx={{ fontSize: { xs: "1.6rem", md: "2.1rem" }, mb: 1.5 }}
            >
              {titre} <Box component="span" sx={{ color: BFT_COLORS.gold }}>{motCle}</Box>
            </Typography>
            <Typography sx={{ color: "rgba(255, 255, 255, 0.85)" }}>{description}</Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ width: { xs: "100%", md: "auto" }, flexShrink: 0 }}
          >
            <Button
              component={Link}
              href={ROUTES.contact}
              variant="contained"
              color="secondary"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{ fontWeight: 700 }}
            >
              {CTA_DEVIS_LABEL}
            </Button>
            <Button
              href={liens.whatsappLien}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              size="large"
              startIcon={<WhatsAppIcon />}
              sx={{
                color: "#fff",
                borderColor: "rgba(255, 255, 255, 0.5)",
                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255, 255, 255, 0.1)" },
              }}
            >
              WhatsApp
            </Button>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}
