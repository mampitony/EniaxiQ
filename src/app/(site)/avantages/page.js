import WhyBft from "@/components/home/WhyBft";
import CtaBanner from "@/components/common/CtaBanner";

export const metadata = {
  title: "Nos avantages",
  description:
    "Découvrez l’approche EniaxiQ : comprendre, intervenir, sécuriser et suivre.",
};

export default function AvantagesPage() {
  return (
    <>
      <WhyBft afficherTitre={false} />
      <CtaBanner />
    </>
  );
}
