import type { Metadata } from "next";
import Shell from "@/components/Shell";
import "./globals.css";
export const metadata:Metadata={title:{default:"Open Intel Brief | Global intelligence",template:"%s | Open Intel Brief"},description:"Open-source country profiles, economic data, geopolitical and infrastructure monitoring."};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body><Shell>{children}</Shell></body></html>;}
