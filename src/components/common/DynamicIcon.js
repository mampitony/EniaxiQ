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
import HeadsetMicIcon from "@mui/icons-material/HeadsetMic";
import DnsIcon from "@mui/icons-material/Dns";
import DevicesIcon from "@mui/icons-material/Devices";
import BackupIcon from "@mui/icons-material/Backup";
import WindowIcon from "@mui/icons-material/Window";
import SettingsIcon from "@mui/icons-material/Settings";

// Associe les noms d'icônes stockés dans Firestore / constants.js à de vraies icônes MUI.
// Pour autoriser une nouvelle icône : l'importer ci-dessus et l'ajouter ici.
const ICONES = {
  headset: HeadsetMicIcon,
  microsoft: WindowIcon,
  server: DnsIcon,
  shield: ShieldIcon,
  devices: DevicesIcon,
  backup: BackupIcon,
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
  const Icone = Object.hasOwn(ICONES, name) ? ICONES[name] : SettingsIcon;
  return <Icone {...props} />;
}
