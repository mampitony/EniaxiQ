"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DynamicIcon from "@/components/common/DynamicIcon";
import { BFT_COLORS, glassSx } from "@/themes/theme";
import { ROUTES } from "@/lib/constants";
import { useAccueil, useContactPage } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/context/LanguageContext";

const ICONES_VALEURS = ["Bolt", "Shield", "Speed", "Handshake"];

export default function Hero() {
  const { donnees: accueil } = useAccueil();
  const { donnees: contactPage } = useContactPage();
  const { pickLang } = useLanguage();

  return (
    <Box
      component="section"
      aria-labelledby="hero-titre"
      sx={{
        position: "relative",
        overflow: "hidden",
        color: "#fff",
        py: { xs: 4, md: 5 },
        minHeight: { md: "calc(100vh - 80px)" },
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        background: `
          radial-gradient(circle at 12% 18%, rgba(29, 99, 220, 0.38), transparent 45%),
          radial-gradient(circle at 88% 85%, rgba(245, 184, 0, 0.14), transparent 40%),
          ${BFT_COLORS.navy}
        `,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.3fr 1fr" },
            gap: { xs: 4, md: 6 },
            alignItems: "center",
          }}
        >
          {/* Texte principal */}
          <Box>
            {pickLang(accueil, "badge") && <Chip
              label={pickLang(accueil, "badge")}
              variant="outlined"
              sx={{
                mb: 2,
                color: BFT_COLORS.gold,
                borderColor: "rgba(245, 184, 0, 0.5)",
                fontWeight: 600,
                height: "auto",
                py: 0.5,
                "& .MuiChip-label": { whiteSpace: "normal" },
              }}
            />}

            <Typography
              id="hero-titre"
              variant="h1"
              component="h1"
              sx={{ fontSize: { xs: "2rem", md: "2.75rem" }, lineHeight: 1.15, mb: 2 }}
            >
              {pickLang(accueil, "titre")}{" "}
              <Box component="span" sx={{ color: BFT_COLORS.gold }}>
                {pickLang(accueil, "motCle")}
              </Box>
            </Typography>

            <Typography
              sx={{
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "0.98rem",
                maxWidth: 560,
                mb: 3,
              }}
            >
              {pickLang(accueil, "sousTitre")}
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2.5 }}>
              <Button
                component={Link}
                href={ROUTES.contact}
                variant="contained"
                color="secondary"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ fontWeight: 700 }}
              >
                {pickLang(accueil, "boutonDevis")}
              </Button>
              <Button
                component={Link}
                href={ROUTES.services}
                variant="outlined"
                size="large"
                sx={{
                  color: "#fff",
                  borderColor: "rgba(255, 255, 255, 0.4)",
                  "&:hover": {
                    borderColor: "#fff",
                    bgcolor: "rgba(255, 255, 255, 0.08)",
                  },
                }}
              >
                {pickLang(accueil, "boutonServices")}
              </Button>
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1, sm: 3 }}>
              {pickLang(accueil, "pointsForts").filter(Boolean).map((point, index) => (
                <Stack key={index} direction="row" spacing={1} alignItems="center">
                  <CheckCircleOutlineIcon sx={{ color: BFT_COLORS.gold, fontSize: 20 }} />
                  <Typography sx={{ color: "rgba(255, 255, 255, 0.85)", fontSize: "0.95rem" }}>
                    {point}
                  </Typography>
                </Stack>
              ))}
            </Stack>

          </Box>

          {/* Carte "engagements" en glassmorphism */}
          <Box sx={{ ...glassSx, p: { xs: 2.5, md: 3 } }}>
            <Typography
              variant="overline"
              sx={{ color: BFT_COLORS.gold, fontWeight: 700, letterSpacing: "0.12em" }}
            >
              {pickLang(accueil, "titreEngagements")}
            </Typography>

            <Box
              sx={{
                mt: 2,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 1.5,
              }}
            >
              {pickLang(accueil, "valeurs").map((valeur, index) => valeur && (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      display: "grid",
                      placeItems: "center",
                      bgcolor: "rgba(245, 184, 0, 0.15)",
                      color: BFT_COLORS.gold,
                      mb: 1.5,
                    }}
                  >
                    <DynamicIcon name={ICONES_VALEURS[index]} />
                  </Box>
                  <Typography sx={{ fontWeight: 600, fontSize: "0.95rem" }}>{valeur}</Typography>
                </Box>
              ))}
            </Box>

            {/* Slogan de confiance + offre d'essai gratuit (configurables dans /admin/contenu) */}
            {(pickLang(contactPage, "sloganConfiance") || pickLang(contactPage, "badgeEssaiGratuit")) && (
              <Box sx={{ mt: 2, pt: 2, borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
                {pickLang(contactPage, "sloganConfiance") && (
                  <Typography
                    sx={{
                      fontStyle: "italic",
                      color: "rgba(255, 255, 255, 0.85)",
                      fontSize: "0.9rem",
                      lineHeight: 1.5,
                    }}
                  >
                    « {pickLang(contactPage, "sloganConfiance")} »
                  </Typography>
                )}
                {pickLang(contactPage, "badgeEssaiGratuit") && (
                  <Chip
                    label={pickLang(contactPage, "badgeEssaiGratuit")}
                    size="small"
                    sx={{
                      mt: 1.5,
                      color: BFT_COLORS.gold,
                      borderColor: "rgba(245, 184, 0, 0.5)",
                      bgcolor: "rgba(245, 184, 0, 0.08)",
                      fontWeight: 600,
                      height: "auto",
                      py: 0.5,
                      "& .MuiChip-label": { whiteSpace: "normal" },
                    }}
                  />
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
