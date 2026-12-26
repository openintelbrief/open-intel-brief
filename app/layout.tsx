import type { Metadata } from "next";
import Shell from "@/components/Shell";
import "./globals.css";
export const metadata:Metadata={title:{default:"Open Intel Brief | Global intelligence",template:"%s | Open Intel Brief"},description:"Open-source country profiles, economic data, geopolitical and infrastructure monitoring."};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><head><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6228824112663664" crossOrigin="anonymous" /></head><body><Shell>{children}</Shell></body></html>;}
