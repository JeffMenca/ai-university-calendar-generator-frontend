"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import StudentSelector from "@/components/student/StudentSelector";

export default function AnalyticsIndexPage() {
  const router = useRouter();

  return (
    <>
      <Header
        title="Analítica Académica"
        subtitle="Selecciona un estudiante para ver su rendimiento y estadísticas"
      />
      <div className="mt-6 max-w-lg">
        <StudentSelector
          onSelect={(studentId) => router.push(`/analytics/${studentId}`)}
        />
      </div>
    </>
  );
}
