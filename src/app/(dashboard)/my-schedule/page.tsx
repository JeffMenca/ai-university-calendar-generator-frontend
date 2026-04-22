"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import StudentSelector from "@/components/student/StudentSelector";

export default function MyScheduleIndexPage() {
  const router = useRouter();

  return (
    <>
      <Header
        title="Mi Horario"
        subtitle="Selecciona un estudiante para generar o ver su horario personalizado"
      />
      <div className="mt-6 max-w-lg">
        <StudentSelector
          onSelect={(studentId) => router.push(`/my-schedule/${studentId}`)}
        />
      </div>
    </>
  );
}
