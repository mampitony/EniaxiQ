import Box from "@mui/material/Box";
import ContactSection from "@/components/contact/ContactSection";

export const metadata = {
  title: "Contact & devis",
  description:
    "Contactez Brothers of Future Tech par WhatsApp, téléphone ou email, ou demandez un devis gratuit pour vos besoins en support informatique, Microsoft 365 et cybersécurité.",
};

export default function ContactPage() {
  return (
    <Box sx={{ bgcolor: "#dde6f2", px: { xs: 1.5, md: 2 }, py: { xs: 2, md: 1.5 } }}>
      <ContactSection />
    </Box>
  );
}
