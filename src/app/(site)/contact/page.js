import PageHeader from "@/components/common/PageHeader";
import ContactSection from "@/components/contact/ContactSection";

export const metadata = {
  title: "Contact & devis",
  description:
    "Contactez EniaxiQ par WhatsApp, téléphone ou email, ou demandez un devis gratuit pour vos besoins en support informatique, Microsoft 365 et cybersécurité.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        surtitre="Contact"
        titre="Parlons de votre"
        motCle="projet"
        description="Décrivez-nous votre besoin : nous revenons vers vous avec une proposition adaptée à votre entreprise."
      />
      <ContactSection />
    </>
  );
}
