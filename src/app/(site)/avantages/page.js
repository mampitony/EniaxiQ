import WhyBft from "@/components/home/WhyBft";
import CtaBanner from "@/components/common/CtaBanner";

export const metadata = {
  title: "Nos avantages",
  description:
    "Expertise certifiée Microsoft, équipe réactive, solutions sur mesure et sécurité : découvrez pourquoi les entreprises choisissent BFT.",
};

export default function AvantagesPage() {
  return (
    <>
      <WhyBft afficherTitre={false} />
      <CtaBanner />
    </>
  );
}
