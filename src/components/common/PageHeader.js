"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { BFT_COLORS } from "@/themes/theme";

/**
 * En-tête des pages dédiées (Avantages, Contact…).
 *  - surtitre    : petit texte doré au-dessus du titre
 *  - titre       : début du titre (blanc)
 *  - motCle      : fin du titre, affichée en or
 *  - description : paragraphe sous le titre
 */
export default function PageHeader({
  surtitre,
  titre,
  motCle,
  description,
  id = "page-titre",
}) {
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{
        color: "#fff",
        py: { xs: 7, md: 10 },
        // Pas de lueur dorée en bas : l'en-tête se fond dans une section bleu nuit placée dessous.
        background: `
          radial-gradient(circle at 12% 20%, rgba(29, 99, 220, 0.38), transparent 45%),
          radial-gradient(circle at 92% 8%, rgba(29, 99, 220, 0.18), transparent 40%),
          ${BFT_COLORS.navy}
        `,
      }}
    >
      <Container maxWidth="lg">
        {surtitre && (
          <Typography
            variant="overline"
            sx={{ color: BFT_COLORS.gold, fontWeight: 700, letterSpacing: "0.12em" }}
          >
            {surtitre}
          </Typography>
        )}

        <Typography
          id={id}
          variant="h1"
          component="h1"
          sx={{ fontSize: { xs: "2.3rem", md: "3.2rem" }, mt: 0.5, mb: description ? 2 : 0 }}
        >
          {titre}
          {motCle && (
            <>
              {" "}
              <Box component="span" sx={{ color: BFT_COLORS.gold }}>
                {motCle}
              </Box>
            </>
          )}
        </Typography>

        {description && (
          <Typography
            sx={{
              color: "rgba(255, 255, 255, 0.8)",
              fontSize: { xs: "1.05rem", md: "1.15rem" },
              maxWidth: 680,
            }}
          >
            {description}
          </Typography>
        )}
      </Container>
    </Box>
  );
}
