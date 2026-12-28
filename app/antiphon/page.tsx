import type { Metadata } from "next";
import { AntiphonView } from "@/components/AntiphonView";

export const metadata: Metadata = {
  title: "Antiphon — Real-device Android test automation",
  description:
    "Write the scenario in YAML, assign a caller and a receiver, and Antiphon runs the calls on real Android devices, keeps the results and shows the evidence. Free Public Preview for Windows and Linux.",
  alternates: { canonical: "/antiphon" },
  openGraph: {
    title: "Antiphon — Real-device Android test automation",
    description:
      "YAML scenarios, MO / MT calls, Night Run and an evidence timeline for real-device Android testing.",
    url: "/antiphon",
    images: [{ url: "/og/gnzk-og.png", width: 1200, height: 630, alt: "GNZK — Small tools that do real work." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Antiphon — Real-device Android test automation",
    description: "YAML scenarios, MO / MT calls, Night Run and an evidence timeline for real-device Android testing.",
    images: ["/og/gnzk-og.png"],
  },
};

export default function AntiphonPage() {
  return <AntiphonView />;
}
