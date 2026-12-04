import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Hero from "@/components/home/Hero";
import ServicesPreview from "@/components/home/ServicesPreview";
import WhyBft from "@/components/home/WhyBft";
import QuickContact from "@/components/home/QuickContact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesPreview />
      <Container
        maxWidth={false}
        disableGutters
        sx={{ bgcolor: "#f4f8fe", px: { xs: 1.5, md: "18px" }, py: { xs: 3, md: 4 } }}
      >
        <Box sx={{
          position: "relative",
          isolation: "isolate",
          overflow: "hidden",
          border: "1.5px solid #bfdbfe",
          borderRadius: 3,
          boxShadow: "0 12px 35px rgba(15, 23, 42, 0.06)",
          background: "linear-gradient(180deg, #eff6ff 0%, #f8fbff 50%, #e6f1fe 100%)",
        }}>
          <Box
            component="svg"
            aria-hidden="true"
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            sx={{
              position: "absolute", inset: "0 0 auto", width: "100%",
              height: { xs: 120, md: 220 }, zIndex: -1, pointerEvents: "none",
            }}
          >
            <path d="M0 0H670C340 12 171 143 0 161Z" fill="rgba(147, 197, 253, 0.25)" />
            <path d="M0 95C140 82 156 18 262 0H498C275 23 170 144 0 133Z" fill="rgba(59, 130, 246, 0.14)" />
            <path d="M1440 0H1250C1130 104 1020 161 847 184C1049 215 1177 177 1440 121Z" fill="rgba(147, 197, 253, 0.25)" />
            <path d="M1440 39C1294 45 1268 152 1062 190C1207 176 1311 155 1440 113Z" fill="rgba(59, 130, 246, 0.14)" />
          </Box>
          <Box
            component="svg"
            aria-hidden="true"
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            sx={{
              position: "absolute", inset: "auto 0 0", width: "100%",
              height: { xs: 90, md: 150 }, zIndex: -1, pointerEvents: "none",
            }}
          >
            <path d="M0 55C246 81 291 152 523 160H0ZM900 160C1111 134 1222 31 1440 12V160Z" fill="rgba(147, 197, 253, 0.25)" />
            <path d="M0 96C223 103 281 146 401 160H0ZM1153 160C1251 111 1312 53 1440 21V160Z" fill="rgba(59, 130, 246, 0.14)" />
          </Box>
          <WhyBft />
          <QuickContact />
        </Box>
      </Container>
    </>
  );
}
