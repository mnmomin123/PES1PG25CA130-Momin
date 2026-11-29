import "./globals.css";

export const metadata = {
  title: "Weather Information App",
  description: "Search a city and see the current weather",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
