"use client";

import { useId } from "react";
import Link from "next/link";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CloudIcon from "@mui/icons-material/Cloud";
import SecurityIcon from "@mui/icons-material/Security";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import DynamicIcon from "@/components/common/DynamicIcon";
import { useAccueil } from "@/hooks/useSiteSettings";
import useServices from "@/hooks/useServices";
import { useLanguage } from "@/context/LanguageContext";
import { ROUTES } from "@/lib/constants";

const previewIcons = {
  headset: SupportAgentIcon,
  microsoft: CloudIcon,
  shield: SecurityIcon,
};

const cascadeOffset = (index) => ({
  ml: { xs: 0, md: `${Math.min(index, 5) * 28}px` },
});

function ShieldIllustration() {
  const id = useId();
  const halo = `${id}-halo`;
  const glass = `${id}-glass`;
  const metal = `${id}-metal`;

  return (
    <Box
      component="svg"
      aria-hidden="true"
      viewBox="0 0 420 290"
      sx={{ display: "block", width: "100%", maxWidth: 440, mx: "auto", mt: 3 }}
    >
      <defs>
        <radialGradient id={halo}>
          <stop stopColor="#38bdf8" stopOpacity=".55" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={glass} x2="1" y2="1">
          <stop stopColor="#bae6fd" />
          <stop offset=".4" stopColor="#1d63dc" />
          <stop offset="1" stopColor="#061b49" />
        </linearGradient>
        <linearGradient id={metal} x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".55" stopColor="#93c5fd" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="220" rx="195" ry="65" fill={`url(#${halo})`} />
      <g fill="none" stroke="#3ba9ed" strokeWidth="2" opacity=".65">
        <ellipse cx="210" cy="218" rx="154" ry="38" />
        <path d="M42 156h48l26 22h55m81 7h60l30-38h36M76 248l45-21h45m83 2h44l39 22h43" />
      </g>
      <g fill="#38bdf8">
        <circle cx="42" cy="156" r="5" /><circle cx="378" cy="147" r="5" />
        <circle cx="76" cy="248" r="5" /><circle cx="375" cy="251" r="5" />
      </g>
      <g style={{ filter: "drop-shadow(0 12px 18px rgba(29, 99, 220, .45))" }}>
        <path d="M219 25Q249 49 296 59v51q0 69-77 107l-16-10L280 50Z" fill="#0b4a9e" />
        <path d="M203 20Q234 43 282 53v53q0 68-79 108-79-40-79-108V53q48-10 79-33Z" fill={`url(#${metal})`} />
        <path d="M203 33q31 21 67 30v43q0 59-67 95-67-36-67-95V63q36-9 67-30Z" fill={`url(#${glass})`} stroke="#67e8f9" strokeWidth="2" />
        <path d="M136 63q36-9 67-30 24 17 46 24l-111 68q-2-9-2-19Z" fill="#fff" opacity=".16" />
        <path d="M188 104V92a15 15 0 0 1 30 0v12" fill="none" stroke="#e0f2fe" strokeWidth="7" />
        <rect x="179" y="102" width="48" height="38" rx="9" fill={`url(#${metal})`} />
        <path d="M203 115v12" stroke="#0e3885" strokeWidth="6" strokeLinecap="round" />
      </g>
    </Box>
  );
}

function ServiceRow({ service, index }) {
  const { pickLang, t } = useLanguage();
  const titre = pickLang(service, "titre");
  const valeurEntreprise = pickLang(service, "valeurEntreprise");
  const Icon = Object.hasOwn(previewIcons, service.icone)
    ? previewIcons[service.icone]
    : DynamicIcon;

  return (
    <Box
      component="article"
      sx={{
        ...cascadeOffset(index),
        display: "grid",
        gridTemplateColumns: {
          xs: "56px minmax(0, 1fr) 36px",
          sm: "76px minmax(0, 1fr) minmax(0, 1fr) 36px",
        },
        alignItems: "center",
        gap: { xs: 1, sm: 1.5 },
        p: 1,
        borderRadius: "20px",
        bgcolor: "#fff",
        boxShadow: "0 8px 22px rgba(15, 52, 110, .12)",
        transition: "transform .25s ease, box-shadow .25s ease",
        "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
          "&:hover": { transform: "translateX(6px)", boxShadow: "0 12px 28px rgba(15, 52, 110, .2)" },
        },
      }}
    >
      <Box sx={{
        width: { xs: 56, sm: 76 }, height: { xs: 56, sm: 76 },
        borderRadius: "14px", display: "grid", placeItems: "center", color: "#fff",
        background: "linear-gradient(135deg, #061b49 0%, #1552b8 100%)",
      }}>
        <Icon name={service.icone} sx={{ fontSize: { xs: 28, sm: 36 } }} />
      </Box>
      <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
        <Typography component="h3" sx={{ color: "#0f172a", fontSize: "1rem", fontWeight: 800, lineHeight: 1.25 }}>
          {titre}
        </Typography>
        <Box component={Link} href={`${ROUTES.services}#${encodeURIComponent(service.id)}`}
          sx={{ display: "inline-block", mt: 0.5, color: "#1d63dc", fontSize: ".85rem", fontWeight: 700 }}>
          {t("voirDetail")} →
        </Box>
      </Box>
      {valeurEntreprise && (
        <Box sx={{
          gridColumn: { xs: "2 / -1", sm: "3" }, gridRow: { xs: 2, sm: 1 },
          minWidth: 0, overflowWrap: "anywhere", bgcolor: "#f0f7ff", borderRadius: 2, px: 1.5, py: 0.8,
        }}>
          <Typography component="span" sx={{
            display: "inline-block", borderRadius: 999, bgcolor: "#dbeafe",
            color: "#16468b", fontSize: ".75rem", fontWeight: 700, px: 1,
          }}>
            {t("valeurEntreprise")}
          </Typography>
          <Typography title={valeurEntreprise} sx={{
            mt: 0.35, color: "#334155", fontSize: ".82rem", lineHeight: 1.35,
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {valeurEntreprise}
          </Typography>
        </Box>
      )}
      <IconButton
        component={Link}
        href={`${ROUTES.contact}?service=${encodeURIComponent(service.id)}`}
        aria-label={`${t("devisPour")} ${titre}`}
        sx={{
          gridColumn: { xs: 3, sm: 4 }, gridRow: 1, width: 36, height: 36,
          color: "#0f172a", bgcolor: "#f5b800", "&:hover": { bgcolor: "#e9ac00" },
        }}
      >
        <ArrowForwardIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

export default function ServicesPreview() {
  const { services, loading, error, recharger } = useServices();
  const { donnees: accueil } = useAccueil();
  const { pickLang, t } = useLanguage();

  return (
    <Box component="section" id="services" aria-labelledby="services-titre" sx={{
      position: "relative", isolation: "isolate", overflow: "hidden", py: { xs: 6, md: 8 },
      background: "linear-gradient(135deg, #f4f8fe 0%, #e4effc 100%)",
      "&::before": {
        content: '""', position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none",
        background: "radial-gradient(circle, #93b9eb 1px, transparent 1.5px) 0 0 / 15px 15px",
        maskImage: "linear-gradient(120deg, #000 0%, transparent 23%, transparent 77%, #000 100%)",
        opacity: 0.35,
      },
    }}>
      <Box component="svg" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"
        sx={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 130, zIndex: -1 }}>
        <path d="M0 32C270 17 440 179 734 124S1222 32 1440 94V160H0Z" fill="#c9e1fa" opacity=".65" />
        <path d="M0 79c341 10 417 101 755 61s481-65 685-7v27H0Z" fill="#fff" opacity=".72" />
      </Box>
      <Container maxWidth={false} disableGutters sx={{ px: { xs: 2, md: 5 } }}>
        <Box sx={{
          display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 64fr) minmax(0, 36fr)" },
          gridTemplateAreas: { xs: '"intro" "list"', md: '"list intro"' },
          alignItems: "start", gap: { xs: 3, md: 4 },
        }}>
          <Box sx={{ gridArea: "intro", textAlign: { xs: "center", md: "right" }, minWidth: 0 }}>
            <Typography component="span" sx={{
              display: "inline-block", bgcolor: "#dbeafe", color: "#16468b",
              px: 2, py: 0.7, borderRadius: 999, fontWeight: 800,
            }}>
              {t("nosServices")}
            </Typography>
            <Typography id="services-titre" component="h2" sx={{
              mt: 1.5, color: "#0f172a", fontWeight: 800, lineHeight: 1.15,
              fontSize: { xs: "1.75rem", md: "2rem", lg: "2.65rem" },
            }}>
              {pickLang(accueil, "servicesTitre")}
            </Typography>
            {pickLang(accueil, "servicesSousTitre") && (
              <Typography sx={{ mt: 1.5, color: "#334155", lineHeight: 1.6 }}>
                {pickLang(accueil, "servicesSousTitre")}
              </Typography>
            )}
            <Box sx={{ display: { xs: "none", md: "block" } }}>
              <ShieldIllustration />
            </Box>
          </Box>
          <Box sx={{ gridArea: "list", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            {error ? (
              <Alert severity="warning" action={
                <Button color="inherit" size="small" onClick={recharger}>{t("reessayer")}</Button>
              }>
                {error}
              </Alert>
            ) : loading ? (
              Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} variant="rounded" height={92} sx={cascadeOffset(index)} />
              ))
            ) : services.length ? (
              services.map((service, index) => <ServiceRow key={service.id} service={service} index={index} />)
            ) : (
              <Typography color="text.secondary">{t("catalogueBientot")}</Typography>
            )}
          </Box>
        </Box>
        <Box sx={{ textAlign: "center", mt: { xs: 4, md: 5 } }}>
          <Button component={Link} href={ROUTES.services} variant="outlined" size="large" endIcon={<ArrowForwardIcon />}>
            {t("voirTousServices")}
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
