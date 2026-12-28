import { existsSync } from "node:fs";
import path from "node:path";
import { HomeView } from "@/components/HomeView";

export default function HomePage() {
  const hasKeyart = existsSync(path.join(process.cwd(), "public", "hero", "hero-keyart-a.webp"));
  return <HomeView hasKeyart={hasKeyart} />;
}
