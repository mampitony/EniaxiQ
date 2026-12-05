import Box from "@mui/material/Box";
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
      <Box sx={{ background: "linear-gradient(90deg, #87bef7 0%, #b5d8fb 38%, #dcecfd 72%, #f4f9ff 100%)" }}>
        <WhyBft afficherTitre={false} />
      </Box>
      <CtaBanner />
    </>
  );
}
