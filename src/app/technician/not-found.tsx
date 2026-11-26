import { NotFoundMessage } from "@/components/ui/not-found-message";

// Renders inside the technician layout so the sidebar stays visible.
export default function NotFound() {
  return <NotFoundMessage href="/technician/dashboard" />;
}
