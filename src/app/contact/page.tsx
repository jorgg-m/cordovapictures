import type { Metadata } from "next";
import { ContactView } from "@/components/ContactView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Eduardo Cordova for photography commissions, editorial work and syndication.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactView />;
}
