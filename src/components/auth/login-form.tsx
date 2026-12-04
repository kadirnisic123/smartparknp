"use client";

import Link from "next/link";
import { useState } from "react";
import { EMAIL_RE } from "@/lib/validation";
import { Field, LaunchNotice } from "./field";

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [done, setDone] = useState<null | "login" | "reset">(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) errs.email = "Unesite ispravnu email adresu.";
    if (mode === "login" && !password) errs.password = "Unesite lozinku.";
    setErrors(errs);
    if (Object.keys(errs).length === 0) setDone(mode);
  }

  if (done) {
    return (
      <LaunchNotice>
        <p className="font-medium">{done === "reset" ? "Resetovanje lozinke" : "Prijava"} još nije uključeno</p>
        <p className="mt-1 text-slate-600">
          Korisnički nalozi se aktiviraju u narednoj fazi platforme. Lokacije, raspored mesta i rezervaciju možete već sada isprobati u demo režimu.
        </p>
        <div className="mt-4 flex gap-2">
          <Link href="/parking" className="btn btn-primary btn-sm">Pronađi parking</Link>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDone(null)}>Nazad</button>
        </div>
      </LaunchNotice>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field id="email" type="email" label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
      {mode === "login" && (
        <Field id="password" type="password" label="Lozinka" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      )}
      <div className="flex justify-end">
        <button
          type="button"
          className="text-[13px] font-medium text-brand hover:underline"
          onClick={() => {
            setMode(mode === "login" ? "reset" : "login");
            setErrors({});
          }}
        >
          {mode === "login" ? "Zaboravili ste lozinku?" : "Nazad na prijavu"}
        </button>
      </div>
      <button type="submit" className="btn btn-dark w-full">
        {mode === "login" ? "Prijavi se" : "Pošalji link za novu lozinku"}
      </button>
    </form>
  );
}
