"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import SectionTitle from "@/components/common/SectionTitle";
import DynamicIcon from "@/components/common/DynamicIcon";
import { BFT_COLORS, glassSx } from "@/themes/theme";
import PageHeader from "@/components/common/PageHeader";
import { useAvantages } from "@/hooks/useSiteSettings";

export default function WhyBft({ afficherTitre = true }) {
  const { donnees: avantages } = useAvantages();

  const fond = afficherTitre
    ? `
          radial-gradient(circle at 85% 10%, rgba(29, 99, 220, 0.3), transparent 45%),
          radial-gradient(circle at 10% 95%, rgba(245, 184, 0, 0.1), transparent 40%),
          ${BFT_COLORS.navy}
        `
    : `
          radial-gradient(circle at 10% 95%, rgba(245, 184, 0, 0.1), transparent 40%),
          ${BFT_COLORS.navy}
        `;

  const cartes = (
    <Box
      component="section"
      {...(afficherTitre
        ? { "aria-labelledby": "avantages-titre" }
        : { "aria-labelledby": "page-titre" })}
      sx={{
        color: "#fff",
        pt: afficherTitre ? { xs: 8, md: 11 } : { xs: 1, md: 2 },
        pb: { xs: 8, md: 11 },
        background: fond,
      }}
    >
      <Container maxWidth="lg">
        {afficherTitre && (
          <SectionTitle
            sombre
            id="avantages-titre"
            surtitre={avantages.surtitre}
            titre={
              <>
                {avantages.titre}{" "}
                <span style={{ color: BFT_COLORS.gold }}>{avantages.motCle}</span>
                {avantages.finTitre && <>{" "}{avantages.finTitre}</>}
              </>
            }
            description={avantages.description}
          />
        )}

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 3,
          }}
        >
          {avantages.liste.map((avantage) => (
            <Box
              key={avantage.id}
              sx={{
                ...glassSx,
                p: 3.5,
                width: {
                  xs: "100%",
                  sm: "calc(50% - 12px)",
                  md: "calc(33.333% - 16px)",
                },
                transition: "transform 0.25s, border-color 0.25s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  borderColor: "rgba(245, 184, 0, 0.5)",
                },
              }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 3,
                  display: "grid",
                  placeItems: "center",
                  bgcolor: "rgba(245, 184, 0, 0.15)",
                  color: BFT_COLORS.gold,
                  mb: 2.5,
                }}
              >
                <DynamicIcon name={avantage.icone} />
              </Box>
              <Typography variant="h6" component="h3" sx={{ fontWeight: 700, lineHeight: 1.35 }}>
                {avantage.titre}
              </Typography>
              {avantage.description && (
                <Typography sx={{ mt: 1, color: "rgba(255, 255, 255, 0.82)", whiteSpace: "pre-wrap" }}>
                  {avantage.description}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );

  if (afficherTitre) return cartes;

  return (
    <>
      <PageHeader
        surtitre={avantages.surtitre}
        titre={avantages.titre}
        motCle={[avantages.motCle, avantages.finTitre].filter(Boolean).join(" ")}
        description={avantages.description}
      />
      {cartes}
    </>
  );
}
