import "@/styles/globals.css";
import AuthInitializer from "@/components/common/AuthInitializer";

export const metadata = {
  title: "TIMS - Training & Internship Management System",
  description: "Super Admin Dashboard for TIMS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthInitializer>{children}</AuthInitializer>
      </body>
    </html>
  );
}
