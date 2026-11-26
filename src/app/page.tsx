import { redirect } from "next/navigation";

// TODO: redirect logged-in users to their role dashboard instead.
export default function Home() {
  redirect("/login");
}
