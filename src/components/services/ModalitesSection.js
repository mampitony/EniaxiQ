"use client";

import { Box, Container, Paper, Typography } from "@mui/material";
import SectionTitle from "@/components/common/SectionTitle";
import { useModalites } from "@/hooks/useSiteSettings";
import { BFT_COLORS, softShadow } from "@/themes/theme";

export default function ModalitesSection() {
  const { donnees } = useModalites();

  return (
    <Box component="section" aria-labelledby="modalites-titre"
      sx={{ bgcolor: BFT_COLORS.light, py: { xs: 6, md: 9 } }}>
      <Container maxWidth="lg">
        <SectionTitle id="modalites-titre" titre={donnees.titre} />
        <Box sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
          gap: 3,
        }}>
          {donnees.cartes.map(({ titre, description }, index) => (
            <Paper key={index} elevation={0} sx={{ p: 3, borderRadius: 4, boxShadow: softShadow }}>
              <Typography component="h3" variant="h6" gutterBottom>{titre}</Typography>
              <Typography color="text.secondary">{description}</Typography>
            </Paper>
          ))}
        </Box>
        <Typography color="text.secondary" sx={{ mt: 3, fontStyle: "italic" }}>
          {donnees.mention}
        </Typography>
      </Container>
    </Box>
  );
}
