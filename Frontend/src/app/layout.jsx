import "@/styles/globals.css";

export const metadata = {
  title: "TIMS - Training & Internship Management System",
  description: "Super Admin Dashboard for TIMS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
