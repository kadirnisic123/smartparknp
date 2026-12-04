import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Registracija" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Napravite nalog"
      subtitle="Sačuvajte vozila i pratite rezervacije i parkiranje na jednom mestu."
      footer={<>Već imate nalog? <Link href="/prijava" className="font-medium text-brand hover:underline">Prijavite se</Link></>}
    >
      <RegisterForm />
    </AuthShell>
  );
}
