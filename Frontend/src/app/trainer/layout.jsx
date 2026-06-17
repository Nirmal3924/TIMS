import Sidebar from "@/components/common/Sidebar";

export default function TrainerLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main className="transition-all duration-300 md:ml-20 lg:ml-64">
        <div className="p-4 md:p-6 lg:p-8 pt-16 md:pt-6">{children}</div>
      </main>
    </div>
  );
}
