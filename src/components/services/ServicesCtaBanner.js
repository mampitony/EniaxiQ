"use client";

import CtaBanner from "@/components/common/CtaBanner";
import { useModalites } from "@/hooks/useSiteSettings";

export default function ServicesCtaBanner() {
  const { donnees } = useModalites();

  return (
    <CtaBanner
      integre
      surTitre=""
      titre={donnees.ctaTitre}
      motCle=""
      description={donnees.ctaSousTitre}
    />
  );
}
