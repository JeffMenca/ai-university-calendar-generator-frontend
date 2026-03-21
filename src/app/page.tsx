import { redirect } from "next/navigation";

// Root redirects to /dashboard which is handled by the (dashboard) route group layout
export default function RootPage() {
  redirect("/dashboard");
}
