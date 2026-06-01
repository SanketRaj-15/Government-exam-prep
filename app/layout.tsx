import React from 'react';

export const metadata = {
  title: 'BPSC Prep Engine',
  description: 'AI Powered Learning System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
