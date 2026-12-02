import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DocuCraft AI — Intelligent PDF & Document Automation Platform',
  description: 'AI-powered document automation engine with integrated Gemini chat, intelligent typography, and high-fidelity PDF compilation.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#F4F6FA] text-[#1E293B] selection:bg-[#4F46E5] selection:text-white min-h-screen flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
