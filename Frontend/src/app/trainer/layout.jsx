import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";

export default function TrainerLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="transition-all duration-300 md:ml-20 lg:ml-64">
        <Navbar />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
