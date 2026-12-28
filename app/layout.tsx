import type { Metadata } from "next"; import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque"; import "@fontsource/noto-sans-ethiopic/400.css"; import "@fontsource/noto-sans-ethiopic/700.css"; import "./style.css";
import Shell from "@/components/Shell";
export const metadata: Metadata = { title: "Same Sun: agree on the same moment", description: "Three o’clock in Ethiopia is nine in the morning elsewhere. Send a time both people read as the same moment." };
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body><Shell>{children}</Shell></body></html>; }
