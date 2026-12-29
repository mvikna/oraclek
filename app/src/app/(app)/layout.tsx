import { AppShell } from "@/components/app-shell";
import { getPageUser, isPublicDemo } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getPageUser();
  return (
    <AppShell demo={isPublicDemo()} username={user.username} role={user.role}>
      {children}
    </AppShell>
  );
}
