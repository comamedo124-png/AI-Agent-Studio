import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import WebsiteAssistantPage from "../../website-assistant/page";

export default async function DashboardWebsiteAssistantPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth/sign-in");
  return <WebsiteAssistantPage />;
}
