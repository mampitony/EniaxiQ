"use client";

import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import CloudIcon from "@mui/icons-material/Cloud";
import SecurityIcon from "@mui/icons-material/Security";
import VerifiedIcon from "@mui/icons-material/Verified";
import GroupsIcon from "@mui/icons-material/Groups";
import TuneIcon from "@mui/icons-material/Tune";
import ShieldIcon from "@mui/icons-material/Shield";
import HandshakeIcon from "@mui/icons-material/Handshake";
import BoltIcon from "@mui/icons-material/Bolt";
import SpeedIcon from "@mui/icons-material/Speed";
import SettingsIcon from "@mui/icons-material/Settings";

// Associe les noms d'icônes stockés dans Firestore / constants.js à de vraies icônes MUI.
// Pour autoriser une nouvelle icône : l'importer ci-dessus et l'ajouter ici.
const ICONES = {
  SupportAgent: SupportAgentIcon,
  Cloud: CloudIcon,
  Security: SecurityIcon,
  Verified: VerifiedIcon,
  Groups: GroupsIcon,
  Tune: TuneIcon,
  Shield: ShieldIcon,
  Handshake: HandshakeIcon,
  Bolt: BoltIcon,
  Speed: SpeedIcon,
};

export default function DynamicIcon({ name, ...props }) {
  const Icone = ICONES[name] ?? SettingsIcon;
  return <Icone {...props} />;
}
