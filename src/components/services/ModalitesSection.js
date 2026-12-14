"use client";

import { Box, Container, Paper, Typography } from "@mui/material";
import SectionTitle from "@/components/common/SectionTitle";
import { useModalites } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/context/LanguageContext";
import { BFT_COLORS } from "@/themes/theme";

export default function ModalitesSection({ integree = false }) {
  const { donnees } = useModalites();
  const { pickLang } = useLanguage();

  return (
    <Box component="section" aria-labelledby="modalites-titre"
      sx={integree ? undefined : { bgcolor: BFT_COLORS.light, py: { xs: 6, md: 9 } }}>
      <Container maxWidth={integree ? false : "lg"} disableGutters={integree}>
        <Box sx={integree ? { "& > div": { mb: 2.5 } } : undefined}>
          <SectionTitle id="modalites-titre" titre={pickLang(donnees, "titre")} />
        </Box>
        <Box sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
          gap: 3,
          alignItems: "stretch",
        }}>
          {donnees.cartes.map((carte, index) => (
            <Paper
              key={index}
              elevation={0}
              sx={{
                p: integree ? { xs: 2, md: 2.5 } : 3,
                minWidth: 0,
                overflowWrap: "anywhere",
                ...(integree ? {
                  bgcolor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: 1,
                } : {
                bgcolor: "#ffffff",
                borderLeft: "4px solid #1d63dc",
                borderRight: "4px solid #f5b800",
                borderRadius: 3,
                boxShadow: "0 10px 28px rgba(15, 23, 42, 0.06)",
                }),
                "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
                  transition: "transform 0.25s ease",
                  "&:hover": { transform: "translateY(-4px)" },
                },
              }}
            >
              <Typography component="h3" variant="h6" gutterBottom>{pickLang(carte, "titre")}</Typography>
              <Typography color="text.secondary">{pickLang(carte, "description")}</Typography>
            </Paper>
          ))}
        </Box>
        <Typography color="text.secondary" sx={{ mt: 3, fontStyle: "italic" }}>
          {pickLang(donnees, "mention")}
        </Typography>
      </Container>
    </Box>
  );
}
