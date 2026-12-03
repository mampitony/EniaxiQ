import ServicesCatalogue from "@/components/services/ServicesCatalogue";

// La page reste un composant serveur pour pouvoir définir le titre et la description (SEO).
export const metadata = {
  title: "Nos services",
  description:
    "Support informatique externalisé, administration Microsoft 365 et sécurisation des postes, des identités et de la messagerie : découvrez le catalogue EniaxiQ.",
};

export default function ServicesPage() {
  return <ServicesCatalogue />;
}
