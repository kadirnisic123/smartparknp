import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Prijava" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Prijava"
      subtitle="Prijavite se da biste upravljali rezervacijama i vozilima."
      footer={<>Nemate nalog? <Link href="/registracija" className="font-medium text-brand hover:underline">Registrujte se</Link></>}
    >
      <LoginForm />
    </AuthShell>
  );
}
