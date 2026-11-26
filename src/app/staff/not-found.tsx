import { NotFoundMessage } from "@/components/ui/not-found-message";

// Renders inside the staff layout so the sidebar stays visible.
export default function NotFound() {
  return <NotFoundMessage href="/staff/dashboard" />;
}
