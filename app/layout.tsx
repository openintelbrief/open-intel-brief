import type { Metadata } from "next";
import Shell from "@/components/Shell";
import PrivacyControls from "@/components/PrivacyControls";
import "./globals.css";
export const metadata:Metadata={
 metadataBase:new URL("https://openintelbrief.com"),
 title:{default:"Open Intel Brief | Global intelligence",template:"%s | Open Intel Brief"},
 description:"Open-source country profiles, economic data, geopolitical and infrastructure monitoring.",
 other:{"google-adsense-account":"ca-pub-6228824112663664"},
 verification:process.env.GOOGLE_SITE_VERIFICATION?{google:process.env.GOOGLE_SITE_VERIFICATION}:undefined
};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body><Shell>{children}</Shell><PrivacyControls/></body></html>;}
