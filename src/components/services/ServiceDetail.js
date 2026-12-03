"use client";

import { useId, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Collapse from "@mui/material/Collapse";
import useMediaQuery from "@mui/material/useMediaQuery";
import Divider from "@mui/material/Divider";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import CheckIcon from "@mui/icons-material/Check";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DynamicIcon from "@/components/common/DynamicIcon";
import { BFT_COLORS, softShadow } from "@/themes/theme";
import { ROUTES } from "@/lib/constants";

/**
 * Accepte les deux schémas possibles d'un document Firestore :
 *  - { prestations: [...], sousCategories: [{ titre, prestations }] }
 *  - { categories: [{ sous_titre, prestations }] }
 * et renvoie toujours { prestations, sousCategories: [{ titre, prestations }] }.
 * Une catégorie sans titre est ajoutée à la liste simple des prestations.
 */
function normaliserService(service) {
  const brutes =
    service.sousCategories?.length > 0 ? service.sousCategories : service.categories ?? [];

  const prestations = [...(service.prestations ?? [])];
  const sousCategories = [];

  brutes.forEach((cat) => {
    const titre = cat.titre ?? cat.sous_titre ?? "";
    const liste = cat.prestations ?? [];
    if (titre.trim()) sousCategories.push({ titre, prestations: liste });
    else prestations.push(...liste);
  });

  return { prestations, sousCategories };
}

function effetCascade(ouvert, index) {
  return {
    opacity: ouvert ? 1 : 0,
    transform: ouvert ? "translateX(0)" : "translateX(-10px)",
    transition: "opacity 0.35s ease, transform 0.35s ease",
    transitionDelay: ouvert ? `${index * 70}ms` : "0ms",
    "@media (prefers-reduced-motion: reduce)": { transition: "none", transform: "none" },
  };
}

function ListePrestations({ prestations, ouvert, depart = 0, sombre = false }) {
  const IconePrestation = sombre ? CheckIcon : CheckCircleIcon;

  return (
    <Stack component="ul" spacing={sombre ? 0 : 1.75} sx={{ listStyle: "none", p: 0, m: 0, ...(sombre && { flex: 1 }) }}>
      {prestations.map((prestation, i) => (
        <Stack
          component="li"
          key={`${i}-${prestation}`}
          sx={{
            ...effetCascade(ouvert, depart + i),
            ...(sombre && {
              py: { xs: 2, lg: 1.25, xl: 1.5 },
              flex: "1 0 auto",
              borderRadius: 1.5,
              transition: "background-color 0.25s ease, color 0.25s ease",
              transitionDelay: "0ms",
              "@media (hover: hover) and (pointer: fine)": {
                pr: "8px",
                "&:hover": {
                  bgcolor: "rgba(56, 189, 248, 0.08)",
                  color: "#ffffff",
                  "& .prestation-contenu": { transform: "translateX(8px)" },
                  "& .prestation-coche": { filter: "drop-shadow(0 0 6px rgba(56, 189, 248, 0.8))" },
                },
              },
              "@media (prefers-reduced-motion: reduce)": {
                transition: "none",
                transform: "none",
                "&:hover .prestation-contenu": { transform: "none" },
              },
              "@keyframes apparitionPrestation": {
                from: { opacity: 0, transform: "translateX(-10px)" },
                to: { opacity: 1, transform: "translateX(0)" },
              },
              "@media (prefers-reduced-motion: no-preference)": {
                animation: `apparitionPrestation 0.35s ease ${(depart + i) * 70}ms both`,
              },
              "& + li": { borderTop: "1px solid rgba(255, 255, 255, 0.1)" },
            }),
          }}
        >
          <Stack
            className="prestation-contenu"
            direction="row"
            spacing={1.5}
            alignItems={sombre ? "center" : "flex-start"}
            sx={{
              minWidth: 0,
              ...(sombre && {
                transition: "all 0.25s ease",
                "@media (prefers-reduced-motion: reduce)": { transition: "none" },
              }),
            }}
          >
            <IconePrestation
              className="prestation-coche"
              sx={{
                fontSize: 22,
                mt: "1px",
                color: sombre ? "#38bdf8" : "primary.main",
                flexShrink: 0,
                ...(sombre && {
                  transition: "filter 0.25s ease",
                  "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                }),
              }}
            />
            <Typography sx={{
              minWidth: 0,
              overflowWrap: "anywhere",
              ...(sombre && { fontSize: { xs: "1.05rem", lg: "0.9rem", xl: "1rem" } }),
            }}>{prestation}</Typography>
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}

function MicrosoftCloud3D() {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  const contour = "M89 221 C45 222 24 193 31 158 C38 126 64 106 95 107 C104 60 143 26 188 34 C221 40 247 65 250 96 C291 87 325 112 329 147 C335 183 308 207 270 212 Z";
  const interieur = "M91 205 C59 208 40 186 46 161 C52 135 77 119 107 122 C116 76 148 46 185 51 C217 57 237 80 237 115 C276 101 308 117 313 148 C318 174 296 194 269 196 Z";

  return (
    <Box
      component="svg"
      viewBox="0 0 380 270"
      aria-hidden="true"
      focusable="false"
      sx={{ display: "block", width: { xs: 250, md: 340 }, maxWidth: "100%", height: "auto", mx: { xs: "auto", md: 0 }, mb: 2 }}
    >
      <defs>
        <linearGradient id={`${id}-metal`} x1="9%" y1="100%" x2="74%" y2="0%">
          <stop stopColor="#38bdf8" />
          <stop offset=".19" stopColor="#081b40" />
          <stop offset=".37" stopColor="#1d63dc" />
          <stop offset=".48" stopColor="#dcecff" />
          <stop offset=".54" stopColor="#849cbc" />
          <stop offset=".65" stopColor="#142d5b" />
          <stop offset=".83" stopColor="#1d63dc" />
          <stop offset="1" stopColor="#aeeaff" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x2="65%" y2="100%">
          <stop stopColor="#f1f9ff" />
          <stop offset=".22" stopColor="#60a5fa" />
          <stop offset=".54" stopColor="#123775" />
          <stop offset=".78" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#bcf3ff" />
        </linearGradient>
        <radialGradient id={`${id}-glass`} cx="73%" cy="96%" r="95%">
          <stop stopColor="#38bdf8" stopOpacity=".68" />
          <stop offset=".42" stopColor="#1d63dc" stopOpacity=".48" />
          <stop offset=".72" stopColor="#081735" />
          <stop offset="1" stopColor="#142a4d" />
        </radialGradient>
        <radialGradient id={`${id}-floor`}>
          <stop stopColor="#7dd3fc" stopOpacity=".65" />
          <stop offset=".4" stopColor="#1d63dc" stopOpacity=".38" />
          <stop offset="1" stopColor="#1d63dc" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-glass-edge`}><path d={interieur} /></clipPath>
      </defs>

      <ellipse cx="188" cy="232" rx="178" ry="29" fill={paint("floor")} />
      <ellipse cx="198" cy="226" rx="104" ry="9" fill={paint("floor")} />
      <g transform="rotate(-5 180 130)" style={{ filter: "drop-shadow(0 9px 13px rgba(29, 99, 220, .65))" }}>
        <path d={contour} transform="translate(20 -16)" fill={paint("metal")} stroke="#60a5fa" strokeWidth="2" />
        <path
          d="M89 221 L109 205 L290 196 L270 212 Z M250 96 L270 80 C311 71 345 96 349 131 C352 152 342 168 329 178 L309 194 C322 182 332 165 329 147 C325 112 291 87 250 96 Z"
          fill={paint("metal")}
        />
        <path d={contour} fill={paint("rim")} stroke="#38bdf8" strokeWidth="1.6" />
        <path d={interieur} fill={paint("glass")} stroke="#9de7ff" strokeOpacity=".65" />
        <g clipPath={paint("glass-edge")}>
          <path d="M29 210 Q160 194 330 103 L341 122 Q201 214 64 238 Z" fill="#38bdf8" opacity=".2" />
          <path d="M35 204 Q183 186 327 98" fill="none" stroke="#a5e9ff" strokeWidth="1.5" opacity=".61" />
          <path d="M59 216 Q190 198 323 133" fill="none" stroke="#38bdf8" strokeWidth="3" opacity=".53" />
        </g>
        <path d="M97 105 C112 55 149 28 188 34 C210 38 229 52 239 68 M36 149 C49 120 71 110 91 110"
          fill="none" stroke="#f0f9ff" strokeWidth="3" strokeLinecap="round" opacity=".84" />
        <path d="M88 217 L270 208 C301 203 324 184 327 163" fill="none"
          stroke="#b5f5ff" strokeWidth="3" strokeLinecap="round" />
        <path d="M128 49 L149 33 M135 45 L155 29 M145 41 L164 25 M308 105 L328 89 M313 110 L333 94"
          fill="none" stroke="#dbeafe" strokeWidth=".7" opacity=".55" />
      </g>
    </Box>
  );
}

function SupportHeadset3D() {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  const arceau = "M88 166 C71 100 109 37 163 31 C221 24 269 75 270 150";

  return (
    <Box component="svg" viewBox="0 0 380 270" aria-hidden="true" focusable="false"
      sx={{ display: "block", width: { xs: 250, md: 340 }, maxWidth: "100%", height: "auto", mx: { xs: "auto", md: 0 }, mb: 2 }}>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0%" y1="82%" x2="85%" y2="12%">
          <stop stopColor="#0b1c42" />
          <stop offset=".22" stopColor="#1d63dc" />
          <stop offset=".39" stopColor="#e7f4ff" />
          <stop offset=".49" stopColor="#8fa7c4" />
          <stop offset=".62" stopColor="#19355f" />
          <stop offset=".84" stopColor="#aac5e1" />
          <stop offset="1" stopColor="#142a4a" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="12%" y1="90%" x2="90%" y2="14%">
          <stop stopColor="#38bdf8" stopOpacity=".9" />
          <stop offset=".27" stopColor="#0b2a64" />
          <stop offset=".59" stopColor="#1d63dc" stopOpacity=".58" />
          <stop offset=".8" stopColor="#10264c" />
          <stop offset="1" stopColor="#b4f0ff" />
        </linearGradient>
        <radialGradient id={`${id}-pad`} cx="52%" cy="50%" r="57%">
          <stop offset=".46" stopColor="#020817" />
          <stop offset=".73" stopColor="#132e5b" />
          <stop offset=".92" stopColor="#08192e" />
          <stop offset="1" stopColor="#41628a" />
        </radialGradient>
        <radialGradient id={`${id}-floor`}>
          <stop stopColor="#7dd3fc" stopOpacity=".72" />
          <stop offset=".44" stopColor="#1d63dc" stopOpacity=".4" />
          <stop offset="1" stopColor="#1d63dc" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="183" cy="235" rx="161" ry="23" fill={paint("floor")} />
      <ellipse cx="257" cy="233" rx="66" ry="10" fill={paint("floor")} />
      <g transform="rotate(-7 183 135)" style={{ filter: "drop-shadow(0 8px 12px rgba(29, 99, 220, .65))" }}>
        <path d={arceau} transform="translate(16 -7)" fill="none" stroke={paint("metal")} strokeWidth="25" />
        <path d={arceau} fill="none" stroke={paint("glass")} strokeWidth="22" />
        <path d="M77 167 C60 102 100 34 160 20 C221 7 277 66 281 148"
          fill="none" stroke="#6edfff" strokeWidth="1.5" opacity=".84" />
        <path d="M94 151 C84 97 116 50 165 43 C214 36 250 78 257 144"
          fill="none" stroke="#acd9ff" strokeWidth="2" opacity=".6" />
        <g transform="rotate(-14 108 174)">
          <ellipse cx="99" cy="173" rx="38" ry="51" fill={paint("glass")} stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="115" cy="172" rx="31" ry="47" fill={paint("pad")} stroke="#42699d" strokeWidth="2" />
          <path d="M74 148 C66 171 73 197 88 213" fill="none" stroke="#8be8ff" strokeWidth="2" />
        </g>
        <g transform="rotate(19 249 179)">
          <ellipse cx="239" cy="177" rx="44" ry="56" fill={paint("pad")} stroke="#3e649b" strokeWidth="2" />
          <ellipse cx="252" cy="177" rx="43" ry="55" fill={paint("glass")} stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="262" cy="177" rx="33" ry="47" fill={paint("metal")} stroke="#abedff" strokeWidth="2" />
          <path d="M263 177 L240 148 M263 177 L279 139 M263 177 L291 190 M263 177 L251 217"
            fill="none" stroke="#eef8ff" strokeWidth=".8" opacity=".45" />
          <path d="M274 131 C291 140 298 163 293 187" fill="none" stroke="#d8f9ff" strokeWidth="2" />
        </g>
        <path d="M237 201 C204 221 154 240 90 228"
          fill="none" stroke={paint("glass")} strokeWidth="10" strokeLinecap="round" />
        <path d="M236 198 C201 221 150 235 92 225"
          fill="none" stroke="#90ecff" strokeWidth="2" strokeLinecap="round" />
        <rect x="66" y="215" width="34" height="18" rx="9" fill={paint("metal")} stroke="#38bdf8" strokeWidth="1.5" />
      </g>
    </Box>
  );
}

function InfrastructureNetwork3D() {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  const cables = "M159 152 L159 171 L191 189 M218 136 L218 158 L203 168 L203 183 M81 154 L106 169 L139 169 L177 190 M272 213 L235 207 M308 155 L272 176 L254 176 L224 191";

  return (
    <Box component="svg" viewBox="0 0 380 270" aria-hidden="true" focusable="false"
      sx={{ display: "block", width: { xs: 250, md: 340 }, maxWidth: "100%", height: "auto", mx: { xs: "auto", md: 0 }, mb: 2 }}>
      <defs>
        <linearGradient id={`${id}-metal`} x2="85%" y2="100%">
          <stop stopColor="#edfaff" />
          <stop offset=".48" stopColor="#8eb9e8" />
          <stop offset="1" stopColor="#244779" />
        </linearGradient>
        <linearGradient id={`${id}-screen`} x2="75%" y2="100%">
          <stop stopColor="#10285c" />
          <stop offset=".6" stopColor="#1d63dc" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <radialGradient id={`${id}-floor`}>
          <stop stopColor="#38bdf8" stopOpacity=".36" />
          <stop offset=".55" stopColor="#1d63dc" stopOpacity=".26" />
          <stop offset="1" stopColor="#1d63dc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="192" cy="202" rx="182" ry="55" fill={paint("floor")} />
      <path d={cables} fill="none" stroke="#1d63dc" strokeWidth="7" opacity=".45"
        style={{ filter: "blur(4px)" }} />
      <path d={cables} fill="none" stroke="#68dcff" strokeWidth="1.5" strokeLinejoin="round" />
      {[[81,154], [139,169], [159,171], [218,158], [272,213], [308,155]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.6" fill="#a5f3fc" />
      ))}

      {[[174, 20], [115, 36]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}
          style={{ filter: "drop-shadow(0 5px 7px rgba(29, 99, 220, .55))" }}>
          <path d="M0 17 L34 0 L65 16 L31 35 Z" fill="#cae4ff" stroke="#edfaff" />
          <path d="M0 17 L31 35 V122 L0 105 Z" fill={paint("metal")} stroke="#8ec5fc" />
          <path d="M31 35 L65 16 V105 L31 122 Z" fill="#10244a" stroke="#7dd3fc" strokeWidth="1.7" />
          <path d="M4 105 L31 119 L62 103" fill="none" stroke="#38bdf8" strokeWidth="2.3" />
          <path d="M7 35 L23 44 M7 40 L23 49 M7 45 L23 54" stroke="#315c93" />
          {[0, 1, 2, 3, 4].map((rang) => (
            <g key={rang} transform={`translate(0 ${rang * 14})`}>
              <path d="M36 39 L60 26 V36 L36 49 Z" fill="#183c73" stroke="#3468aa" />
              <path d="M43 41 L56 34" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
              <circle cx="39" cy="43" r="1" fill="#b6faff" />
            </g>
          ))}
        </g>
      ))}

      <g>
        <path d="M52 142 L66 135 L71 145 L86 151 L66 162 L49 154 Z" fill={paint("metal")} />
        <path d="M19 100 L99 65 L105 69 V124 L23 160 L19 155 Z" fill={paint("metal")} stroke="#d7edff" strokeWidth="2" />
        <path d="M26 105 L98 74 V120 L26 151 Z" fill={paint("screen")} />
        <path d="M33 135 L44 120 L55 122 L67 109 L78 111 L91 92" fill="none" stroke="#b6faff" strokeWidth="1.8" />
        {[[44,120], [67,109], [91,92]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="2" fill="#e8ffff" />)}
      </g>

      <g>
        <path d="M280 119 L290 72 Q292 69 296 71 L356 100 L346 147 Z" fill={paint("metal")} stroke="#d7edff" strokeWidth="2" />
        <path d="M284 116 L293 75 L352 103 L343 141 Z" fill={paint("screen")} />
        <path d="M280 119 L346 147 L322 167 L255 137 Z" fill="#bcd7f3" stroke="#d7edff" strokeWidth="2" />
        <path d="M280 123 L335 146 L325 154 L271 132 Z" fill="#143059" stroke="#759dc9" />
        <path d="M276 130 L329 152 M282 127 L333 149 M288 127 L280 135 M296 130 L288 138 M305 134 L297 142 M313 137 L305 145 M322 141 L314 149"
          fill="none" stroke="#7daddc" strokeWidth=".7" />
      </g>

      <g>
        <path d="M260 203 L280 192 L312 206 V216 L290 228 L260 214 Z" fill={paint("metal")} stroke="#38bdf8" />
        <path d="M260 203 L280 192 L312 206 L290 217 Z" fill="#cce5ff" />
        <path d="M270 204 Q281 196 294 204 M275 206 Q281 201 289 206" fill="none" stroke="#1d63dc" strokeWidth="1.7" />
        <circle cx="282" cy="208" r="1.5" fill="#1d63dc" />
        <path d="M303 213 L307 211" stroke="#67e8f9" strokeWidth="2" />
      </g>

      <g transform="translate(127 168)">
        <path d="M0 32 L75 0 L117 21 L42 56 Z" fill={paint("metal")} stroke="#b7dcff" />
        <path d="M0 32 L42 56 V68 L0 44 Z" fill="#4275a8" stroke="#8ac9fc" />
        <path d="M42 56 L117 21 V34 L42 68 Z" fill="#112c59" stroke="#38bdf8" strokeWidth="1.4" />
        {[0, 1, 2, 3, 4, 5].map((port) => (
          <path key={port} transform={`translate(${port * 10} ${port * -4.65})`}
            d="M50 55 L57 52 V59 L50 62 Z" fill="#06152f" stroke="#6de5ff" />
        ))}
      </g>
    </Box>
  );
}

function CybersecurityShield3D() {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  const circuits = "M83 177 L111 192 L133 180 L160 193 M220 193 L245 179 L264 190 L317 164";

  return (
    <Box component="svg" viewBox="0 0 380 270" aria-hidden="true" focusable="false"
      sx={{ display: "block", width: { xs: 250, md: 340 }, maxWidth: "100%", height: "auto", mx: { xs: "auto", md: 0 }, mb: 2 }}>
      <defs>
        <linearGradient id={`${id}-metal`} x2="88%" y2="100%">
          <stop stopColor="#f5fbff" />
          <stop offset=".38" stopColor="#c4e1ff" />
          <stop offset=".69" stopColor="#658fbe" />
          <stop offset="1" stopColor="#d3f6ff" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x2="80%" y2="100%">
          <stop stopColor="#143a79" />
          <stop offset=".42" stopColor="#061935" />
          <stop offset=".76" stopColor="#1d63dc" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <radialGradient id={`${id}-floor`}>
          <stop stopColor="#38bdf8" stopOpacity=".5" />
          <stop offset=".52" stopColor="#1d63dc" stopOpacity=".24" />
          <stop offset="1" stopColor="#1d63dc" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="190" cy="211" rx="176" ry="45" fill={paint("floor")} />
      <path d={circuits} fill="none" stroke="#1d63dc" strokeWidth="7" style={{ filter: "blur(4px)" }} />
      <path d={circuits} fill="none" stroke="#7deaff" strokeWidth="1.5" strokeLinejoin="round" />
      {[[83, 177], [111, 192], [245, 179], [287, 178], [317, 164]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.7" fill="#a5f3fc" />
      ))}

      <path d="M129 190 L187 164 L247 188 V205 Q247 210 240 214 L196 235 Q190 238 183 235 L136 214 Q129 211 129 205 Z"
        fill="#235392" stroke="#6edfff" strokeWidth="2" />
      <path d="M130 201 L184 227 Q190 230 197 227 L246 202"
        fill="none" stroke="#38bdf8" strokeWidth="4" />
      <path d="M133 182 L181 160 Q188 157 195 160 L242 181 Q251 186 243 191 L195 215 Q190 218 183 215 L134 192 Q125 187 133 182 Z"
        fill={paint("metal")} stroke="#d9f2ff" strokeWidth="2" />

      <g style={{ filter: "drop-shadow(0 7px 10px rgba(29, 99, 220, .7))" }}>
        <path d="M182 21 Q208 34 242 40 L253 51 Q252 122 224 156 L193 185 L177 179 Q135 157 123 111 Q117 86 116 57 Z"
          fill={paint("metal")} stroke="#c9ecff" strokeWidth="2" />
        <path d="M193 33 Q217 46 253 51 Q250 110 227 147 Q209 173 193 185 Q157 170 144 146 Q128 114 128 66 Q168 51 193 33 Z"
          fill={paint("metal")} stroke="#ecf9ff" strokeWidth="2" />
        <path d="M193 46 Q215 57 242 61 Q238 112 218 143 Q204 163 192 171 Q164 159 153 137 Q140 109 139 74 Q171 62 193 46 Z"
          fill={paint("glass")} stroke="#38bdf8" strokeWidth="3" />
        <path d="M143 76 Q174 64 193 50 Q216 60 238 64" fill="none" stroke="#a5f3fc" strokeWidth="1.5" />
        <path d="M176 99 V91 Q176 76 191 72 Q206 69 206 85 V94"
          fill="none" stroke="#c8f7ff" strokeWidth="5" />
        <path d="M173 99 L209 90 Q215 89 215 95 V122 Q215 127 209 129 L173 139 Q168 140 168 134 V105 Q168 101 173 99 Z"
          fill={paint("metal")} stroke="#a5f3fc" strokeWidth="1.7" />
        <path d="M191 107 A5 5 0 0 1 193 117 L193 125 L187 127 L188 118 A5 5 0 0 1 191 107 Z"
          fill="#0b3061" />
      </g>

      <path d="M20 103 L87 73 Q91 71 92 76 L104 133 L34 170 Z"
        fill={paint("metal")} stroke="#e1f5ff" strokeWidth="2" />
      <path d="M26 106 L87 79 L98 131 L38 162 Z" fill={paint("glass")} />
      <path d="M50 113 Q61 106 67 103 Q74 106 79 102 Q82 123 69 133 Q56 130 50 113 Z"
        fill="none" stroke="#a5f3fc" strokeWidth="1.8" />
      <path d="M60 119 L66 122 L73 111" fill="none" stroke="#d8fbff" strokeWidth="1.8" />
      <path d="M34 170 L104 133 L127 148 L58 187 Z" fill={paint("metal")} stroke="#d7edff" strokeWidth="2" />
      <path d="M43 169 L104 139 L114 146 L54 177 Z" fill="#10346b" />
      <path d="M48 171 L108 142 M53 174 L111 145 M60 161 L67 168 M72 155 L79 162 M84 149 L91 155 M96 143 L103 149"
        fill="none" stroke="#719dce" strokeWidth=".75" />

      <path d="M282 81 L355 106 Q361 109 361 115 V176 L355 180 L280 151 Z"
        fill="#6e98c8" stroke="#a0cfff" />
      <path d="M276 85 Q276 81 281 82 L351 108 Q355 110 355 115 V176 Q355 181 350 179 L281 153 Q276 151 276 146 Z"
        fill={paint("metal")} stroke="#d7edff" strokeWidth="1.7" />
      <ellipse cx="296" cy="116" rx="8" ry="10" transform="rotate(-15 296 116)" fill="#1d63dc" />
      <path d="M284 139 Q284 124 297 130 Q310 135 310 149 Z" fill="#1d63dc" />
      <path d="M319 122 L342 130 M319 133 L342 141 M319 144 L336 150"
        fill="none" stroke="#248dcc" strokeWidth="3" strokeLinecap="round" />
      <path d="M305 78 Q305 74 310 76 L321 80 V104 L305 98 Z" fill="#f5b800" stroke="#ffdf65" />
      <ellipse cx="313" cy="86" rx="3" ry="4" fill="#10244a" stroke="#fff2aa" />
    </Box>
  );
}

function FleetManagement3D() {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  const circuits = "M87 186 L113 202 Q120 206 127 202 L154 190 M234 193 L265 207 Q272 210 279 205 L324 180";

  return (
    <Box component="svg" viewBox="0 0 380 270" aria-hidden="true" focusable="false"
      sx={{ display: "block", width: { xs: 250, md: 340 }, maxWidth: "100%", height: "auto", mx: { xs: "auto", md: 0 }, mb: 2 }}>
      <defs>
        <linearGradient id={`${id}-metal`} x2="80%" y2="100%">
          <stop stopColor="#f4fbff" />
          <stop offset=".48" stopColor="#cee6ff" />
          <stop offset="1" stopColor="#5e8cbf" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x2="80%" y2="100%">
          <stop stopColor="#061837" />
          <stop offset=".62" stopColor="#1454a1" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <radialGradient id={`${id}-floor`}>
          <stop stopColor="#38bdf8" stopOpacity=".53" />
          <stop offset=".48" stopColor="#1d63dc" stopOpacity=".3" />
          <stop offset="1" stopColor="#1d63dc" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="190" cy="210" rx="178" ry="44" fill={paint("floor")} />
      <path d={circuits} fill="none" stroke="#1d63dc" strokeWidth="7" style={{ filter: "blur(4px)" }} />
      <path d={circuits} fill="none" stroke="#7eeaff" strokeWidth="1.5" />
      {[[87, 186], [113, 202], [278, 206], [300, 194], [324, 180]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.7" fill="#a5f3fc" />
      ))}

      <path d="M128 188 L200 158 L263 180 V201 Q263 207 255 211 L192 240 Q184 244 176 240 L136 222 Q128 219 128 213 Z"
        fill="#1d4d91" stroke="#609cf7" strokeWidth="1.8" />
      <path d="M129 210 L177 232 Q184 236 192 232 L260 202" fill="none" stroke="#38bdf8" strokeWidth="4" />
      <path d="M132 184 L197 156 Q203 154 209 157 L258 178 Q267 183 258 189 L192 220 Q184 224 176 220 L133 201 Q122 196 132 184 Z"
        fill={paint("metal")} stroke="#e3f4ff" strokeWidth="1.7" />
      <path d="M168 180 L207 163 L229 176 L189 195 Z" fill="#8db6e2" />
      <path d="M171 177 L207 161 L225 172 L189 190 Z" fill="#d9edff" />
      <path d="M183 175 L183 150 L208 139 L208 164 Z" fill={paint("metal")} />

      <g transform="matrix(1 -.29 0 1 119 70)" style={{ filter: "drop-shadow(0 5px 8px rgba(29, 99, 220, .56))" }}>
        <rect x="-6" y="-4" width="154" height="118" rx="8" fill="#7eafd9" />
        <rect width="153" height="116" rx="7" fill={paint("metal")} stroke="#edf8ff" strokeWidth="2" />
        <rect x="6" y="6" width="141" height="99" rx="4" fill={paint("glass")} />
        <rect x="11" y="12" width="31" height="86" rx="4" fill="#123b70" />
        {[23, 36, 49, 62].map((y) => (
          <path key={y} d={`M16 ${y} H35`} stroke={y === 23 ? "#a5f3fc" : "#38bdf8"} strokeWidth="3" strokeLinecap="round" />
        ))}
        {[27, 54, 81].map((y) => (
          <g key={y}>
            <rect x="47" y={y - 10} width="94" height="21" rx="3" fill="#051b3a" opacity=".57" />
            <rect x="54" y={y - 4} width="11" height="8" rx="1" fill="none" stroke="#c7f3ff" />
            <path d={`M53 ${y + 6} H66 M74 ${y} H111`} stroke="#91daf6" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="130" cy={y} r="6" fill="none" stroke="#38bdf8" />
            <path d={`M127 ${y} l2 2 4 -4`} fill="none" stroke="#72edff" strokeWidth="1.6" />
          </g>
        ))}
      </g>

      <path d="M24 126 L84 104 L92 151 L33 177 Z" fill={paint("metal")} stroke="#e5f5ff" strokeWidth="2" />
      <path d="M29 129 L81 110 L87 149 L36 170 Z" fill={paint("glass")} />
      <path d="M33 177 L92 151 L116 169 L57 195 Z" fill={paint("metal")} stroke="#e5f5ff" strokeWidth="1.7" />
      <path d="M43 177 L92 155 L106 166 L58 187 Z" fill="#14335f" />
      <path d="M48 179 L97 158 M53 183 L101 162 M64 168 L75 179 M76 163 L87 174 M87 158 L98 169"
        stroke="#729bc7" strokeWidth=".75" />
      <circle cx="58" cy="141" r="9" fill="none" stroke="#8cf1ff" />
      <path d="M54 141 L57 144 L63 137" fill="none" stroke="#8cf1ff" strokeWidth="2" />

      <g transform="matrix(1 .35 0 1 306 101)">
        <rect x="4" width="36" height="68" rx="6" fill="#6e93bf" />
        <rect width="36" height="68" rx="6" fill={paint("metal")} stroke="#ebf8ff" strokeWidth="1.8" />
        <rect x="4" y="6" width="27" height="53" rx="3" fill={paint("glass")} />
        <circle cx="18" cy="34" r="8" fill="none" stroke="#8cf1ff" />
        <path d="M14 34 L17 37 L22 31" fill="none" stroke="#8cf1ff" strokeWidth="2" />
        <circle cx="18" cy="63" r="1.5" fill="#1d63dc" />
      </g>

      <g transform="rotate(-22 255 229)">
        <path d="M246 205 Q254 194 261 205" fill="none" stroke="#f5b800" strokeWidth="2" />
        <path d="M243 215 L250 207 H261 L269 215 V252 H243 Z" fill="#f5b800" stroke="#ffe590" strokeWidth="1.5" />
        <circle cx="256" cy="215" r="3" fill="#163057" />
        <path d="M249 226 H263 M249 232 H263 M249 238 H258" stroke="#59430d" strokeWidth="2" strokeLinecap="round" />
      </g>
    </Box>
  );
}

function BackupContinuity3D() {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  const circuit = "M236 191 L298 173 Q313 169 313 156 V131";

  return (
    <Box component="svg" viewBox="0 0 380 270" aria-hidden="true" focusable="false"
      sx={{ display: "block", width: { xs: 250, md: 340 }, maxWidth: "100%", height: "auto", mx: { xs: "auto", md: 0 }, mb: 2 }}>
      <defs>
        <linearGradient id={`${id}-silver`} x2="82%" y2="100%">
          <stop stopColor="#f8fcff" />
          <stop offset=".47" stopColor="#d2e9ff" />
          <stop offset="1" stopColor="#6f9ed4" />
        </linearGradient>
        <linearGradient id={`${id}-blue`} x2="76%" y2="100%">
          <stop stopColor="#091a3d" />
          <stop offset=".6" stopColor="#134183" />
          <stop offset="1" stopColor="#1d63dc" />
        </linearGradient>
        <linearGradient id={`${id}-cyan`} x2="80%" y2="100%">
          <stop stopColor="#d0faff" />
          <stop offset=".5" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#1d63dc" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x2="85%" y2="100%">
          <stop stopColor="#fff1ad" />
          <stop offset=".5" stopColor="#ffce45" />
          <stop offset="1" stopColor="#f5b800" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor="#38bdf8" stopOpacity=".52" />
          <stop offset=".52" stopColor="#1d63dc" stopOpacity=".28" />
          <stop offset="1" stopColor="#1d63dc" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="171" cy="228" rx="166" ry="30" fill={paint("halo")} />
      <path d={circuit} fill="none" stroke="#1d63dc" strokeWidth="8" style={{ filter: "blur(4px)" }} />
      <path d={circuit} fill="none" stroke="#7eeaff" strokeWidth="2" />
      <circle cx="280" cy="178" r="3.5" fill="#a5f3fc" />
      <circle cx="313" cy="131" r="3.5" fill="#a5f3fc" />

      <g style={{ filter: "drop-shadow(0 4px 8px #1d63dc)" }}>
        <path d="M278 128 C257 123 258 100 277 96 C279 77 302 69 317 82 C324 86 327 92 328 99 C347 95 360 116 346 130 C342 134 336 135 329 135 Z"
          transform="translate(6 -4)" fill="#79a4d5" />
        <path d="M278 128 C257 123 258 100 277 96 C279 77 302 69 317 82 C324 86 327 92 328 99 C347 95 360 116 346 130 C342 134 336 135 329 135 Z"
          fill={paint("silver")} stroke="#edfaff" strokeWidth="1.5" />
        <g fill="none" stroke="#147cba" strokeWidth="2">
          <ellipse cx="307" cy="103" rx="10" ry="4" />
          <path d="M297 103 V119 C297 125 317 125 317 119 V103 M297 111 C297 117 317 117 317 111" />
        </g>
      </g>

      <g style={{ filter: "drop-shadow(0 6px 9px rgba(29, 99, 220, .65))" }}>
        <path d="M40 191 L166 146 L246 170 V196 Q246 205 236 210 L112 246 Q104 249 96 245 L46 220 Q40 217 40 209 Z"
          fill="#194680" stroke="#5095d7" strokeWidth="2" />
        <path d="M41 208 L96 237 Q104 241 112 238 L240 201" fill="none" stroke="#38bdf8" strokeWidth="4" />
        <path d="M40 163 L170 129 L246 158 V191 Q246 199 237 203 L113 237 Q105 240 96 236 L47 211 Q40 208 40 202 Z"
          fill={paint("silver")} stroke="#cceaff" strokeWidth="2" />
        <path d="M45 151 L164 121 Q172 119 179 122 L240 148 Q252 153 242 160 L115 196 Q105 199 96 194 L46 168 Q33 161 45 151 Z"
          fill={paint("silver")} stroke="#eefaff" strokeWidth="2" />
        <path d="M111 199 L235 165 Q241 163 241 170 V190 Q241 195 234 197 L114 231 Q108 233 108 226 V206 Q108 201 111 199 Z"
          fill={paint("blue")} stroke="#94c9ff" />
        <path d="M48 177 L88 197 M48 184 L88 204 M48 191 L88 211" stroke="#16447a" strokeWidth="3" strokeLinecap="round" />
        <g transform="matrix(1 -.27 0 1 171 198)" fill="none" stroke="#a5f3fc" strokeWidth="2">
          <ellipse rx="13" ry="4.5" />
          <path d="M-13 0 V15 C-13 21 13 21 13 15 V0 M-13 8 C-13 14 13 14 13 8" />
        </g>
        <circle cx="216" cy="185" r="3.5" fill="#38bdf8" />
        <circle cx="228" cy="182" r="3.5" fill="#67e8f9" />
      </g>

      <g fill={paint("cyan")} stroke="#88efff" strokeWidth="1"
        style={{ filter: "drop-shadow(0 0 7px #38bdf8)" }}>
        <path d="M56 143 C36 122 41 88 65 68 L59 61 L84 63 L79 87 L73 79 C57 94 51 119 61 139 Z" />
        <path d="M185 60 C211 67 227 90 224 115 L233 116 L215 137 L203 112 L212 113 C215 94 204 73 185 60 Z" />
      </g>
      <path d="M87 91 V38 Q87 33 93 31 L115 24 Q121 23 124 27 L130 34 L175 22 Q182 20 183 26 V75 Z"
        fill="#c78b09" stroke="#ffe683" strokeWidth="2" />
      <path d="M95 87 L93 43 L177 24 L183 65 Z" fill="#e9f4ff" />
      <path d="M88 88 L98 51 Q100 46 106 45 L184 26 Q190 25 189 32 L180 70 Q179 77 173 79 L96 101 Q88 103 88 88 Z"
        fill={paint("gold")} stroke="#ffec9c" strokeWidth="2" />
    </Box>
  );
}

/**
 * Affiche une proposition complète du catalogue.
 *  - service         : document Firestore (numero, titre, objectif, prestations ou categories/sousCategories…)
 *  - index           : position dans la liste (alterne fond gris clair / blanc)
 */
export default function ServiceDetail({ service, index = 0 }) {
  const support = service.id === "support-informatique" || Number(service.ordre) === 1;
  const microsoft = service.id === "microsoft-365" || Number(service.ordre) === 2;
  const ordre = Number(service.ordre);
  const titreNormalise = service.titre?.normalize("NFD").replace(/\p{M}/gu, "") ?? "";
  const cybersecurite = ordre === 4 || /cybersecurite|securisation/i.test(titreNormalise);
  const infrastructure = ordre === 3 || /infrastructure/i.test(titreNormalise);
  const parc = ordre === 5 || /parc informatique|terminaux/i.test(titreNormalise);
  const sauvegarde = ordre === 6 || /sauvegarde|continuite/i.test(titreNormalise);
  const carteSombre = support || microsoft || infrastructure || cybersecurite || parc || sauvegarde;
  const Illustration = support ? SupportHeadset3D
    : microsoft ? MicrosoftCloud3D
      : sauvegarde && ![3, 4, 5].includes(ordre) ? BackupContinuity3D
        : ordre === 5 || (parc && ordre !== 3 && ordre !== 4) ? FleetManagement3D
          : cybersecurite ? CybersecurityShield3D : InfrastructureNetwork3D;
  const titre = microsoft && !support
    ? service.titre?.match(/^(.*?)(Microsoft\s+365.*)$/i)
    : carteSombre && (service.titre?.match(/^(.+?)(\s+(?:&|et)\s+.+)$/i)
      ?? service.titre?.match(/^(.+)(\s+\S+)$/));
  const [survole, setSurvole] = useState(false);
  const [ouvertureManuelle, setOuvertureManuelle] = useState(null);
  const mouvementReduit = useMediaQuery("(prefers-reduced-motion: reduce)");
  const ouvert = carteSombre || (ouvertureManuelle ?? survole);
  const panneauId = `${service.id}-prestations`;

  const fondCarte = index % 2 === 0 ? "#ffffff" : BFT_COLORS.light;

  const { prestations, sousCategories } = normaliserService(service);

  const debutsCategories = [];
  let nombrePrestations = prestations.length;
  for (const categorie of sousCategories) {
    debutsCategories.push(nombrePrestations);
    nombrePrestations += categorie.prestations.length;
  }

  const aDesDetails = Boolean(prestations.length || sousCategories.length);

  const carteSx = {
    p: { xs: 3, md: 4 },
    borderRadius: 4,
    bgcolor: fondCarte,
    border: "1px solid #e2e8f0",
    boxShadow: softShadow,
  };

  const panneauSombreSx = carteSombre ? {
    px: { xs: 2, md: 3, lg: 1.5, xl: 2 },
    py: { xs: 2.5, md: 3, lg: 2 },
    boxSizing: "border-box",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    bgcolor: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    borderRadius: 3,
    backdropFilter: "blur(12px)",
  } : {};
  const groupeSx = carteSombre ? {
    p: 0,
    bgcolor: "transparent",
    color: "inherit",
    display: "flex",
    flexDirection: "column",
    flex: "1 0 auto",
  } : carteSx;
  const ColonnePrestations = carteSombre ? Box : Collapse;

  return (
    <Box
      component="section"
      id={service.id}
      aria-labelledby={`${service.id}-titre`}
      sx={{ minWidth: 0, height: "100%" }}
    >
      <Paper
        elevation={0}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setSurvole(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          setSurvole(false);
          setOuvertureManuelle((valeur) => valeur === false ? null : valeur);
        }}
        sx={{
          ...carteSx,
          ...(carteSombre && {
            color: "#ffffff",
            background: support || !microsoft
              ? "radial-gradient(ellipse at 95% 4%, rgba(13, 59, 142, 0.42), transparent 60%), linear-gradient(135deg, #020817 0%, #041338 60%, #0a2563 100%)"
              : "radial-gradient(ellipse at 95% 4%, rgba(13, 59, 142, 0.42), transparent 60%), #020817",
            border: "none",
            boxShadow: "0 24px 64px rgba(2, 8, 23, 0.45)",
          }),
          overflowWrap: "anywhere",
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          p: { xs: 2.5, md: 3, lg: 2.5, xl: 3 },
          transform: "scale(1)",
          transition: mouvementReduit ? "none" : "all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1)",
          ...(!carteSombre && survole && {
            borderColor: BFT_COLORS.gold,
            boxShadow: "0 20px 48px rgba(3, 14, 41, 0.22), 0 0 16px rgba(245, 184, 0, 0.28)",
            transform: mouvementReduit ? "none" : "scale(1.025)",
          }),
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: { xs: 3, md: 4, lg: 2, xl: 3 },
          alignItems: "stretch",
        }}
      >
        <Box sx={{
          minWidth: 0,
          flex: { md: aDesDetails ? "5 1 0" : "1 1 0" },
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}>
          <Box>
            {carteSombre ? (
              <Illustration />
            ) : (
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: 3,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "rgba(29, 99, 220, 0.1)",
                    color: "primary.main",
                  }}
                >
                  <DynamicIcon name={service.icone} />
                </Box>
                <Typography
                  variant="overline"
                  sx={{ color: "primary.main", fontWeight: 700, letterSpacing: "0.12em" }}
                >
                  Proposition {service.numero}
                </Typography>
              </Stack>

            )}

            <Typography
              id={`${service.id}-titre`}
              variant="h2"
              component="h2"
              sx={carteSombre
                ? { color: "#fff", fontWeight: 800, fontSize: { xs: "1.85rem", md: "2.3rem", lg: "1.4rem", xl: "1.7rem" }, lineHeight: 1.15 }
                : { fontSize: { xs: "1.6rem", md: "2rem" } }}
            >
              {titre?.[1]?.trim() ? (
                <>
                  {titre[1].trimEnd()}{" "}
                  <Box component="span" sx={{ display: "block", color: "#bae6fd" }}>
                    {titre[2].trimStart()}
                  </Box>
                </>
              ) : service.titre}
            </Typography>
            {service.sousTitre && (
              <Typography color={carteSombre ? "#cbd5e1" : "text.secondary"} sx={{ mt: 1, ...(carteSombre && { mb: 3 }) }}>{service.sousTitre}</Typography>
            )}

            {carteSombre && service.objectif && (
              <Typography sx={{ color: "#cbd5e1", mt: 1, mb: 3 }}>
                {service.objectif}
              </Typography>
            )}

            {!carteSombre && (
              <Box sx={{ width: 56, height: 4, borderRadius: 2, bgcolor: BFT_COLORS.gold, my: 2.5 }} />
            )}

            {!carteSombre && service.objectif && (
              <>
                <Typography
                  variant="overline"
                  sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: "0.1em" }}
                >
                  Objectif
                </Typography>
                <Typography sx={{ color: "text.secondary", mb: 3.5 }}>{service.objectif}</Typography>
              </>
            )}

          </Box>

          <Button
            variant="contained"
            color="secondary"
            size="large"
            endIcon={carteSombre ? <NorthEastIcon /> : <ArrowForwardIcon />}
            component={Link}
            href={`${ROUTES.contact}?service=${service.id}`}
            sx={{
              fontWeight: 700,
              alignSelf: "flex-start",
              mt: "auto",
              width: { xs: "100%", sm: "auto" },
              ...(carteSombre && { bgcolor: "#f5b800", color: "#030e29", "&:hover": { bgcolor: "#ffca28" } }),
            }}
          >
            {carteSombre ? "Demander un devis" : "Demander un devis pour cette offre"}
          </Button>
          {!carteSombre && aDesDetails && (
            <Box sx={{ mt: 1 }}>
              <Button
                type="button"
                aria-expanded={ouvert}
                aria-controls={panneauId}
                onClick={() => setOuvertureManuelle(!ouvert)}
              >
                {ouvert ? "Masquer les prestations" : "Voir les prestations"}
              </Button>
            </Box>
          )}
        </Box>

        {aDesDetails && (
          <ColonnePrestations
            id={panneauId}
            {...(carteSombre ? {} : {
              in: ouvert,
              timeout: mouvementReduit ? 0 : 350,
              easing: "ease",
              "aria-hidden": !ouvert,
            })}
            sx={{
              minWidth: 0,
              flex: { md: "7 1 0" },
              ...(carteSombre && { display: "flex", flexDirection: "column" }),
            }}
          >
            <Box sx={{
              pb: carteSombre ? 0 : 1,
              overflowWrap: "anywhere",
              ...(carteSombre && { display: "flex", flexDirection: "column", flex: 1 }),
            }}>
              <Box sx={panneauSombreSx}>
                <Typography variant="h5" component="h3" sx={{ mb: { xs: 3, lg: 1.5 }, ...(carteSombre && { color: "#fff", fontWeight: 800, fontSize: { lg: "1.12rem", xl: "1.3rem" } }) }}>
                  Prestations proposées
                </Typography>

                <Stack spacing={3} sx={carteSombre ? { flex: 1 } : undefined}>
                  {prestations.length > 0 && (
                    <Paper elevation={0} sx={groupeSx}>
                      <ListePrestations prestations={prestations} ouvert={ouvert} sombre={carteSombre} />
                    </Paper>
                  )}

                  {sousCategories.map((categorie, i) => (
                    <Paper key={`${i}-${categorie.titre}`} elevation={0} sx={groupeSx}>
                      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                        <Box
                          aria-hidden="true"
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                            bgcolor: BFT_COLORS.gold,
                            color: BFT_COLORS.navy,
                            fontWeight: 800,
                          }}
                        >
                          {i + 1}
                        </Box>
                        <Typography variant="h6" component="h4">
                          {categorie.titre}
                        </Typography>
                      </Stack>
                      <Divider sx={{ mb: 2.5, ...(carteSombre && { borderColor: "rgba(255, 255, 255, 0.1)" }) }} />
                      <ListePrestations
                        prestations={categorie.prestations}
                        ouvert={ouvert}
                        sombre={carteSombre}
                        depart={debutsCategories[i]}
                      />
                    </Paper>
                  ))}
                </Stack>
              </Box>
            </Box>
          </ColonnePrestations>
        )}
      </Paper>
    </Box>
  );
}
