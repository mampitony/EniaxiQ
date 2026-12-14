"use client";

import CtaBanner from "@/components/common/CtaBanner";
import { useModalites } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/context/LanguageContext";

export default function ServicesCtaBanner() {
  const { donnees } = useModalites();
  const { pickLang } = useLanguage();

  return (
    <CtaBanner
      integre
      surTitre=""
      titre={pickLang(donnees, "ctaTitre")}
      motCle=""
      description={pickLang(donnees, "ctaSousTitre")}
    />
  );
}
