import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Container } from "@/components/ui/container";
import { getAdminSession } from "@/server/auth/admin-session";

export const metadata: Metadata = {
  title: "Administrator sign in · The Invitation Atelier",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <main id="main-content">
      <Container className="py-16 sm:py-24">
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-8">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              The Invitation Atelier
            </p>
            <h1 className="font-display text-headline text-ink">
              Administrator sign in
            </h1>
            <p className="text-base text-ink">
              For the platform administrator only. Couples and guests do
              not need an account.
            </p>
          </div>
          <LoginForm />
        </div>
      </Container>
    </main>
  );
}