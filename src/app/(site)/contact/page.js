import Box from "@mui/material/Box";
import ContactSection from "@/components/contact/ContactSection";

export const metadata = {
  title: "Contact & devis",
  description:
    "Contactez Brothers of Future Tech par WhatsApp, téléphone ou email, ou demandez un devis gratuit pour vos besoins en support informatique, Microsoft 365 et cybersécurité.",
};

export default function ContactPage() {
  return (
    <Box sx={{ bgcolor: "#f8fbff", px: { xs: 1.5, md: "18px" }, py: 1.5 }}>
      <Box sx={{
        bgcolor: "#eff6ff",
        border: "1.5px solid #93c5fd",
        borderRadius: 3,
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
        px: { xs: 2.5, md: 4.5 },
        py: { xs: 2, md: 2.5 },
      }}>
        <ContactSection />
      </Box>
    </Box>
  );
}
