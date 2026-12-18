import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = {
  title: "AI Radar — оперативный центр",
  description: "Релизы, индексы и прогнозы развития AI-моделей",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
