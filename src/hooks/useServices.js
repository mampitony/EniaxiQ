"use client";

import { useCallback, useEffect, useState } from "react";
import { getServices } from "@/lib/firebase/services";

/**
 * Charge les services depuis Firestore.
 *
 * const { services, loading, error, recharger } = useServices();
 * - loading  : true pendant le chargement
 * - error    : message lisible, ou null
 * - recharger: relance le chargement
 */
export default function useServices({ inclureInactifs = false } = {}) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let annule = false;

    getServices({ inclureInactifs })
      .then((liste) => {
        if (!annule) setServices(liste);
      })
      .catch((e) => {
        console.error("[useServices]", e);
        if (!annule) {
          setError(
            e?.code === "permission-denied"
              ? "Accès refusé au catalogue (règles Firestore)."
              : "Impossible de charger les services pour le moment."
          );
        }
      })
      .finally(() => {
        if (!annule) setLoading(false);
      });

    // Évite de mettre à jour l'état si le composant est démonté entre-temps.
    return () => {
      annule = true;
    };
  }, [inclureInactifs, version]);

  const recharger = useCallback(() => {
    setLoading(true);
    setError(null);
    setVersion((v) => v + 1);
  }, []);

  return { services, loading, error, recharger };
}
