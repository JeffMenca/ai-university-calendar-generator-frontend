// Redirects to /dashboard — avoids URL "/" conflict with app/page.tsx
import { redirect } from "next/navigation";

export default function DashboardGroupIndex() {
  redirect("/dashboard");
}
