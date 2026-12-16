"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import MuiLink from "@mui/material/Link";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import { BFT_COLORS } from "@/themes/theme";
import useSiteSettings, { useWhatsAppLien } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/context/LanguageContext";

const linkSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: 0.75,
  color: "rgba(255, 255, 255, 0.85)",
  fontSize: "0.8125rem",
  transition: "color 0.2s",
  "&:hover": { color: BFT_COLORS.gold },
};

export default function TopBar() {
  const { general, liens } = useSiteSettings();
  const whatsappHref = useWhatsAppLien();
  const { t } = useLanguage();

  return (
    <Box
      sx={{
        bgcolor: BFT_COLORS.navy,
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ minHeight: 44 }}
        >
          <Stack direction="row" alignItems="center" spacing={{ xs: 1.5, sm: 3 }}>
            <MuiLink
              href={whatsappHref || liens.whatsappLien}
              target="_blank"
              rel="noopener noreferrer"
              underline="none"
              aria-label={t("topbar.whatsapp")}
              sx={linkSx}
            >
              <WhatsAppIcon sx={{ fontSize: 18, color: BFT_COLORS.gold }} />
              {general.whatsapp}
            </MuiLink>

            <MuiLink
              href={liens.emailLien}
              underline="none"
              aria-label={`${t("topbar.email")} ${general.email}`}
              sx={linkSx}
            >
              <EmailOutlinedIcon sx={{ fontSize: 18, color: BFT_COLORS.gold }} />
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                {general.email}
              </Box>
            </MuiLink>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
