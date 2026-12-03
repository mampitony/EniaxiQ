"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { BFT_COLORS } from "@/themes/theme";

/**
 * Titre de section réutilisable.
 *  - surtitre    : petit texte au-dessus du titre
 *  - titre       : texte ou JSX (ex. mot-clé en or)
 *  - description : paragraphe sous le titre
 *  - sombre      : true pour une section à fond bleu nuit
 *  - centre      : true (défaut) = centré, false = aligné à gauche
 */
export default function SectionTitle({
  surtitre,
  titre,
  description,
  sombre = false,
  centre = true,
  id,
}) {
  return (
    <Box sx={{ textAlign: centre ? "center" : "left", mb: { xs: 5, md: 7 } }}>
      {surtitre && (
        <Typography
          variant="overline"
          sx={{
            color: sombre ? BFT_COLORS.gold : "primary.main",
            fontWeight: 700,
            letterSpacing: "0.12em",
          }}
        >
          {surtitre}
        </Typography>
      )}

      <Typography
        id={id}
        variant="h2"
        component="h2"
        sx={{
          color: sombre ? "#fff" : "text.primary",
          fontSize: { xs: "1.9rem", md: "2.5rem" },
          mt: 0.5,
        }}
      >
        {titre}
      </Typography>

      <Box
        sx={{
          width: 56,
          height: 4,
          borderRadius: 2,
          bgcolor: BFT_COLORS.gold,
          mt: 2,
          mx: centre ? "auto" : 0,
        }}
      />

      {description && (
        <Typography
          sx={{
            mt: 2.5,
            maxWidth: 680,
            mx: centre ? "auto" : 0,
            fontSize: "1.05rem",
            color: sombre ? "rgba(255, 255, 255, 0.75)" : "text.secondary",
          }}
        >
          {description}
        </Typography>
      )}
    </Box>
  );
}
