import type { Metadata } from "next";
import { HydraView } from "@/components/HydraView";

export const metadata: Metadata = {
  title: "HYDRA — Your own AI hub on hardware you already own",
  description:
    "One gateway in front of free tiers such as Groq, Gemini and OpenRouter, or a local model. Run HYDRA on a Raspberry Pi, a laptop or an Android phone.",
  alternates: { canonical: "/hydra" },
  openGraph: {
    title: "HYDRA — Your own AI hub on hardware you already own",
    description:
      "One gateway, free tiers first, local models welcome, paid APIs only on request.",
    url: "/hydra",
    images: [{ url: "/og/gnzk-og.png", width: 1200, height: 630, alt: "GNZK — Small tools that do real work." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HYDRA — Your own AI hub on hardware you already own",
    description: "One gateway, free tiers first, local models welcome, paid APIs only on request.",
    images: ["/og/gnzk-og.png"],
  },
};

export default function HydraPage() {
  return <HydraView />;
}
