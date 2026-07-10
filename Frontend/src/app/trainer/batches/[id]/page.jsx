"use client";

import FeaturePage from "@/features/trainer/batches/detail";

export default function Page({ params }) {
  return <FeaturePage id={params.id} />;
}
