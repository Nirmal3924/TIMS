"use client";

import { Suspense } from "react";
import AdmissionForm from "@/pages/student/AdmissionForm";

export default function Page() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-650"></div></div>}>
      <AdmissionForm />
    </Suspense>
  );
}

