export const metadata = {
  title: "Spatial AI • A‑Frame + Vercel",
  description: "A‑Frame scene with AI object recognition via Vercel AI SDK."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;600;700&display=swap" rel="stylesheet" />
        <link href="/styles/globals.css" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
