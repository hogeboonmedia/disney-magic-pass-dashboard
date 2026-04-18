export const metadata = {
  title: 'MagicPass — Disney Trip Planner',
  description: 'AI-powered Disney World park day planner with live wait times, tips, and itinerary builder',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <meta name="theme-color" content="#1a0533" />
      </head>
      <body style={{ fontFamily: '"DM Sans", sans-serif', margin: 0 }}>{children}</body>
    </html>
  );
}
