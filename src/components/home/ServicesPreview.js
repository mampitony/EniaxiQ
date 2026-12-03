"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SectionTitle from "@/components/common/SectionTitle";
import DynamicIcon from "@/components/common/DynamicIcon";
import useServices from "@/hooks/useServices";
import { BFT_COLORS } from "@/themes/theme";
import { ROUTES } from "@/lib/constants";

const clamp = (lignes) => ({
  display: "-webkit-box",
  WebkitLineClamp: lignes,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
});

// Aperçu : 3 premières prestations, ou les titres des sous-catégories (proposition 03).
function apercuDuService(service) {
  if (service.prestations?.length) return service.prestations.slice(0, 3);
  // Même tolérance que ServiceDetail : accepte aussi le schéma { categories: [{ sous_titre }] }.
  const categories = service.sousCategories?.length
    ? service.sousCategories
    : service.categories ?? [];
  return categories.flatMap((categorie) => {
    const titre = categorie.titre ?? categorie.sous_titre;
    return titre?.trim() ? [titre] : (categorie.prestations ?? []);
  }).slice(0, 3);
}

function CarteService({ service }) {
  const apercu = apercuDuService(service);

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.25s, box-shadow 0.25s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 12px 32px rgba(3, 14, 41, 0.14)",
        },
      }}
    >
      <CardContent sx={{ p: 3, flexGrow: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3.5,
              display: "grid",
              placeItems: "center",
              bgcolor: "rgba(29, 99, 220, 0.1)",
              color: "primary.main",
            }}
          >
            <DynamicIcon name={service.icone} fontSize="medium" />
          </Box>
          <Typography
            aria-hidden="true"
            sx={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1, color: "#e2e8f0" }}
          >
            {service.numero}
          </Typography>
        </Stack>

        <Typography variant="h6" component="h3" sx={{ mt: 2.5, mb: 1.25, ...clamp(3) }}>
          {service.titre}
        </Typography>
        {service.sousTitre && <Typography fontWeight={600}>{service.sousTitre}</Typography>}

        {service.objectif && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, ...clamp(4) }}>
            {service.objectif}
          </Typography>
        )}

        <Stack component="ul" spacing={1} sx={{ listStyle: "none", p: 0, m: 0 }}>
          {apercu.map((ligne, i) => (
            <Stack component="li" key={`${i}-${ligne}`} direction="row" spacing={1} alignItems="flex-start">
              <CheckCircleIcon sx={{ fontSize: 18, mt: "2px", color: "primary.main" }} />
              <Typography variant="body2" sx={clamp(2)}>
                {ligne}
              </Typography>
            </Stack>
          ))}
        </Stack>
        {service.valeurEntreprise && (
          <Box sx={{ mt: 2, p: 1.5, bgcolor: BFT_COLORS.light, borderLeft: `3px solid ${BFT_COLORS.gold}` }}>
            <Typography variant="subtitle2" fontWeight={700}>Valeur pour l’entreprise</Typography>
            <Typography variant="body2">{service.valeurEntreprise}</Typography>
          </Box>
        )}
      </CardContent>

      <CardActions sx={{ px: 3, pb: 3, pt: 0, justifyContent: "space-between" }}>
        <Button
          component={Link}
          href={`${ROUTES.services}#${service.id}`}
          endIcon={<ArrowForwardIcon />}
          sx={{ px: 0, "&:hover": { bgcolor: "transparent" } }}
        >
          Voir le détail
        </Button>
        <Button
          component={Link}
          href={`${ROUTES.contact}?service=${service.id}`}
          variant="contained"
          color="secondary"
          size="small"
          sx={{ fontWeight: 700 }}
        >
          Devis
        </Button>
      </CardActions>
    </Card>
  );
}

function CarteSquelette() {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 3 }}>
        <Skeleton variant="rounded" width={56} height={56} />
        <Skeleton variant="text" sx={{ mt: 2.5, fontSize: "1.5rem" }} />
        <Skeleton variant="text" width="70%" sx={{ fontSize: "1.5rem" }} />
        <Skeleton variant="text" sx={{ mt: 1 }} />
        <Skeleton variant="text" />
        <Skeleton variant="text" width="85%" />
        <Skeleton variant="rounded" height={90} sx={{ mt: 2 }} />
      </CardContent>
    </Card>
  );
}

export default function ServicesPreview() {
  const { services, loading, error, recharger } = useServices();

  return (
    <Box
      component="section"
      id="services"
      aria-labelledby="services-titre"
      sx={{ bgcolor: BFT_COLORS.light, py: { xs: 8, md: 11 } }}
    >
      <Container maxWidth="lg">
        <SectionTitle
          id="services-titre"
          surtitre="Nos services"
          titre="Trois pôles d'expertise pour votre entreprise"
          description="Support informatique, administration Microsoft 365 et sécurisation de votre environnement : des solutions concrètes pour faire avancer votre activité en toute sérénité."
        />

        {error ? (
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
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              gap: 3,
            }}
          >
            {loading
              ? [0, 1, 2].map((i) => <CarteSquelette key={i} />)
              : services.map((service) => <CarteService key={service.id} service={service} />)}
          </Box>
        )}

        {!loading && !error && services.length === 0 && (
          <Typography align="center" color="text.secondary">
            Le catalogue sera bientôt disponible.
          </Typography>
        )}

        <Box sx={{ textAlign: "center", mt: 6 }}>
          <Button
            component={Link}
            href={ROUTES.services}
            variant="outlined"
            size="large"
            endIcon={<ArrowForwardIcon />}
          >
            Voir tous nos services
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
