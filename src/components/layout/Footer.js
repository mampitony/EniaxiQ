"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import MuiLink from "@mui/material/Link";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { BFT_COLORS } from "@/themes/theme";
import BrandMark from "@/components/common/BrandMark";
import useSiteSettings from "@/hooks/useSiteSettings";
import { NAV_LINKS, VALEURS } from "@/lib/constants";

const titreSx = {
  color: BFT_COLORS.gold,
  fontWeight: 700,
  fontSize: "0.85rem",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  mb: 2,
};

const lienSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: 1,
  color: "rgba(255, 255, 255, 0.75)",
  fontSize: "0.95rem",
  transition: "color 0.2s",
  "&:hover": { color: BFT_COLORS.gold },
};

export default function Footer() {
  const { general, liens } = useSiteSettings();
  const [annee, setAnnee] = useState(2026);

  // L'année réelle est lue côté navigateur, après l'affichage (compatible Cache Components).
  useEffect(() => {
    setAnnee(new Date().getFullYear());
  }, []);

  return (
    <Box component="footer" sx={{ bgcolor: BFT_COLORS.navy, color: "#fff", pt: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1.5fr 1fr 1.3fr" },
            gap: { xs: 4, md: 6 },
          }}
        >
          {/* Marque */}
          <Box>
            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2 }}>
              <BrandMark />
              <Typography sx={{ fontWeight: 700, fontSize: "1.05rem" }}>
                {general.nomEntreprise}
              </Typography>
            </Stack>

            <Typography sx={{ color: "rgba(255, 255, 255, 0.75)", maxWidth: 360, mb: 2.5 }}>
              {general.slogan}
            </Typography>

            <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
              {VALEURS.map((valeur) => (
                <Chip
                  key={valeur}
                  label={valeur}
                  size="small"
                  variant="outlined"
                  sx={{
                    color: BFT_COLORS.gold,
                    borderColor: "rgba(245, 184, 0, 0.5)",
                    fontWeight: 500,
                  }}
                />
              ))}
            </Stack>
          </Box>

          {/* Navigation */}
          <Box>
            <Typography sx={titreSx}>Navigation</Typography>
            <Stack spacing={1.25} alignItems="flex-start">
              {NAV_LINKS.map((lien) => (
                <MuiLink
                  key={lien.label}
                  component={Link}
                  href={lien.href}
                  underline="none"
                  sx={lienSx}
                >
                  {lien.label}
                </MuiLink>
              ))}
            </Stack>
          </Box>

          {/* Contact */}
          <Box>
            <Typography sx={titreSx}>Contact</Typography>
            <Stack spacing={1.5} alignItems="flex-start">
              <MuiLink href={liens.telephoneLien} underline="none" sx={lienSx}>
                <PhoneOutlinedIcon sx={{ fontSize: 20, color: BFT_COLORS.gold }} />
                {general.telephone}
              </MuiLink>
              <MuiLink
                href={liens.whatsappLien}
                target="_blank"
                rel="noopener noreferrer"
                underline="none"
                sx={lienSx}
              >
                <WhatsAppIcon sx={{ fontSize: 20, color: BFT_COLORS.gold }} />
                WhatsApp
              </MuiLink>
              <MuiLink href={liens.emailLien} underline="none" sx={lienSx}>
                <EmailOutlinedIcon sx={{ fontSize: 20, color: BFT_COLORS.gold }} />
                {general.email}
              </MuiLink>
              {general.adresse && (
                <MuiLink
                  href={liens.adresseLien}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="none"
                  sx={lienSx}
                >
                  <PlaceOutlinedIcon sx={{ fontSize: 20, color: BFT_COLORS.gold }} />
                  {general.adresse}
                </MuiLink>
              )}
            </Stack>
          </Box>
        </Box>

        <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.12)", mt: { xs: 5, md: 7 } }} />

        <Typography
          sx={{
            py: 3,
            textAlign: "center",
            fontSize: "0.85rem",
            color: "rgba(255, 255, 255, 0.55)",
          }}
        >
          {[`© ${annee} ${general.nomEntreprise}.`, general.texteFooter].filter(Boolean).join(" ")}
        </Typography>
      </Container>
    </Box>
  );
}
