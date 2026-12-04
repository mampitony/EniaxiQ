import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import ModalitesSection from "@/components/services/ModalitesSection";
import CtaBanner from "@/components/common/CtaBanner";
import Box from "@mui/material/Box";
import ServicesCatalogue from "@/components/services/ServicesCatalogue";

// La page reste un composant serveur pour pouvoir définir le titre et la description (SEO).
export const metadata = {
  title: "Nos services",
  description:
    "Support informatique externalisé, administration Microsoft 365 et sécurisation des postes, des identités et de la messagerie : découvrez le catalogue EniaxiQ.",
};

export default function ServicesPage() {
  return (
    <Box sx={{
      position: "relative",
      isolation: "isolate",
      background: "linear-gradient(180deg, #e8f1fc 0%, #f4f8fe 45%, #e6effb 100%)",
      "& > section": { backgroundColor: "transparent" },
    }}>
      <Box component="svg" viewBox="0 0 1440 450" preserveAspectRatio="none"
        aria-hidden="true" focusable="false"
        sx={{ position: "absolute", inset: "0 0 auto", width: "100%", height: { xs: 300, md: 450 }, zIndex: -1, pointerEvents: "none" }}>
        <path fill="rgba(255, 255, 255, 0.7)" d="M0 126C152 80 209 0 384 0H1440V116C1196 54 1020 220 767 175S254 123 0 257Z" />
        <path fill="rgba(186, 230, 253, 0.35)" d="M0 0H248C170 26 115 94 0 126ZM1440 25V204C1287 216 1252 312 1114 332C1261 239 1271 103 1440 25Z" />
      </Box>
      <Box component="svg" viewBox="0 0 1440 300" preserveAspectRatio="none"
        aria-hidden="true" focusable="false"
        sx={{ position: "absolute", inset: "auto 0 0", width: "100%", height: { xs: 160, md: 300 }, zIndex: -1, pointerEvents: "none" }}>
        <path fill="rgba(255, 255, 255, 0.7)" d="M0 162C269 250 491 135 746 165S1179 123 1440 12V300H0Z" />
        <path fill="rgba(186, 230, 253, 0.35)" d="M0 285C267 320 469 224 720 235S1218 164 1440 93V300H0Z" />
      </Box>
      <ServicesCatalogue />
      <Container maxWidth={false} sx={{ px: { xs: 1.5, md: "18px" } }}>
        <Box sx={{
          bgcolor: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 0,
          boxShadow: "0 4px 20px rgba(15, 23, 42, 0.04)",
          py: { xs: 4, md: 6 }, px: { xs: 2, md: 5 },
        }}>
          <ModalitesSection integree />
          <Divider sx={{ my: { xs: 4, md: 5 } }} />
          <CtaBanner integre
            titre="Une offre vous intéresse ?"
            motCle="Demandez votre devis."
            description="Choisissez l'offre qui vous convient et décrivez votre besoin : nous revenons vers vous rapidement avec une proposition adaptée."
          />
        </Box>
      </Container>
    </Box>
  );
}
