"use client";

import { useEffect } from "react";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import DynamicIcon from "@/components/common/DynamicIcon";
import ModalitesSection from "@/components/services/ModalitesSection";
import CtaBanner from "@/components/common/CtaBanner";
import ServiceDetail from "@/components/services/ServiceDetail";
import useServices from "@/hooks/useServices";
import { BFT_COLORS } from "@/themes/theme";

export default function ServicesCatalogue() {
  const { services, loading, error, recharger } = useServices();

  // Les services arrivent après le chargement Firestore : une fois affichés,
  // on rejoue le défilement vers l'ancre de l'URL (ex. /services#securisation).
  useEffect(() => {
    if (loading || services.length === 0) return;
    const ancre = window.location.hash.slice(1);
    if (ancre) document.getElementById(ancre)?.scrollIntoView();
  }, [loading, services.length]);

  return (
    <>
      {/* En-tête de page */}
      <Box
        component="section"
        aria-labelledby="catalogue-titre"
        sx={{
          color: "#fff",
          py: { xs: 7, md: 10 },
          background: `
            radial-gradient(circle at 12% 20%, rgba(29, 99, 220, 0.38), transparent 45%),
            radial-gradient(circle at 90% 90%, rgba(245, 184, 0, 0.12), transparent 40%),
            ${BFT_COLORS.navy}
          `,
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="overline"
            sx={{ color: BFT_COLORS.gold, fontWeight: 700, letterSpacing: "0.12em" }}
          >
            Catalogue
          </Typography>
          <Typography
            id="catalogue-titre"
            variant="h1"
            component="h1"
            sx={{ fontSize: { xs: "2.3rem", md: "3.2rem" }, mt: 0.5, mb: 2 }}
          >
            Nos <span style={{ color: BFT_COLORS.gold }}>services</span>
          </Typography>
          <Typography
            sx={{
              color: "rgba(255, 255, 255, 0.8)",
              fontSize: { xs: "1.05rem", md: "1.15rem" },
              maxWidth: 680,
            }}
          >
            Support informatique, administration Microsoft 365 et sécurisation de votre
            environnement : découvrez le détail de chacune de nos propositions.
          </Typography>

          {services.length > 0 && (
            <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1.5} sx={{ mt: 4 }}>
              {services.map((s) => (
                <Chip
                  key={s.id}
                  component="a"
                  href={`#${s.id}`}
                  clickable
                  icon={<DynamicIcon name={s.icone} fontSize="small" />}
                  label={`Proposition ${s.numero}`}
                  sx={{
                    color: "#fff",
                    fontWeight: 600,
                    bgcolor: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    "& .MuiChip-icon": { color: BFT_COLORS.gold },
                    "&:hover": { bgcolor: "rgba(255, 255, 255, 0.16)" },
                  }}
                />
              ))}
            </Stack>
          )}
        </Container>
      </Box>

      {/* Liste des propositions */}
      {loading && (
        <Box sx={{ bgcolor: BFT_COLORS.light, py: { xs: 7, md: 10 } }}>
          <Container maxWidth="lg">
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "5fr 7fr" },
                gap: { xs: 4, md: 7 },
              }}
            >
              <Box>
                <Skeleton variant="rounded" width={52} height={52} />
                <Skeleton variant="text" sx={{ mt: 2, fontSize: "2rem" }} />
                <Skeleton variant="text" width="80%" sx={{ fontSize: "2rem" }} />
                <Skeleton variant="text" sx={{ mt: 2 }} />
                <Skeleton variant="text" />
                <Skeleton variant="text" width="60%" />
              </Box>
              <Skeleton variant="rounded" height={340} />
            </Box>
          </Container>
        </Box>
      )}

      {error && (
        <Box sx={{ bgcolor: BFT_COLORS.light, py: 8 }}>
          <Container maxWidth="lg">
            <Alert
              severity="warning"
              action={
                <Button color="inherit" size="small" onClick={recharger}>
                  Réessayer
                </Button>
              }
            >
              {error}
            </Alert>
          </Container>
        </Box>
      )}

      {!loading && !error && services.length === 0 && (
        <Box sx={{ bgcolor: BFT_COLORS.light, py: 10 }}>
          <Container maxWidth="lg">
            <Typography align="center" color="text.secondary">
              Le catalogue sera bientôt disponible.
            </Typography>
          </Container>
        </Box>
      )}

      {services.length > 0 && (
        <Container maxWidth={false} sx={{ px: { xs: 2, sm: 3, md: 4 }, py: { xs: 4, md: 6 } }}>
          <Box sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(auto-fit, minmax(460px, 1fr))" },
            gap: 3,
            alignItems: "stretch",
          }}>
            {services.map((service, index) => (
              <ServiceDetail key={service.id} service={service} index={index} />
            ))}
          </Box>
        </Container>
      )}

      {/* Appel à l'action vers la page de devis */}
      <ModalitesSection />
      <CtaBanner
        titre="Une offre vous intéresse ?"
        motCle="Demandez votre devis."
        description="Choisissez l'offre qui vous convient et décrivez votre besoin : nous revenons vers vous rapidement avec une proposition adaptée."
      />
    </>
  );
}
