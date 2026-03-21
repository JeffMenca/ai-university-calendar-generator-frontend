import { Header } from "@/components/layout/Header";
import EntityTabs from "@/components/data/EntityTabs";

export default function DataPage() {
  return (
    <>
      <Header
        title="Gestión de Datos"
        subtitle="Administra carreras, áreas, cursos, docentes y salones"
      />
      <div className="mt-6">
        <EntityTabs />
      </div>
    </>
  );
}
