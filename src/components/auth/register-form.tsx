"use client";

import Link from "next/link";
import { useState } from "react";
import { EMAIL_RE, passwordIssues } from "@/lib/validation";
import { Field, LaunchNotice } from "./field";

type Values = { firstName: string; lastName: string; email: string; password: string; confirm: string };
type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.firstName.trim().length < 2) e.firstName = "Unesite ime.";
  if (v.lastName.trim().length < 2) e.lastName = "Unesite prezime.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Unesite ispravnu email adresu.";
  const pw = passwordIssues(v.password);
  if (pw) e.password = pw;
  if (!v.confirm) e.confirm = "Potvrdite lozinku.";
  else if (v.confirm !== v.password) e.confirm = "Lozinke se ne poklapaju.";
  return e;
}

export function RegisterForm() {
  const [v, setV] = useState<Values>({ firstName: "", lastName: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV((p) => ({ ...p, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length === 0) setSubmitted(true);
  }

  if (submitted) {
    return (
      <LaunchNotice>
        <p className="font-medium">Podaci su ispravni, {v.firstName.trim()}.</p>
        <p className="mt-1 text-slate-600">
          Otvaranje korisničkih naloga uključujemo u narednoj fazi platforme. Do tada možete pregledati lokacije i isprobati izbor mesta i rezervaciju u demo režimu.
        </p>
        <Link href="/parking" className="btn btn-primary btn-sm mt-4">Pronađi parking</Link>
      </LaunchNotice>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field id="firstName" label="Ime" autoComplete="given-name" value={v.firstName} onChange={set("firstName")} error={errors.firstName} />
        <Field id="lastName" label="Prezime" autoComplete="family-name" value={v.lastName} onChange={set("lastName")} error={errors.lastName} />
      </div>
      <Field id="email" type="email" label="Email" autoComplete="email" value={v.email} onChange={set("email")} error={errors.email} />
      <Field id="password" type="password" label="Lozinka" autoComplete="new-password" value={v.password} onChange={set("password")} error={errors.password} />
      <Field id="confirm" type="password" label="Potvrda lozinke" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} error={errors.confirm} />
      <p className="text-xs text-muted">Najmanje 8 karaktera, slova i bar jedna cifra.</p>
      <button type="submit" className="btn btn-dark w-full">Napravi nalog</button>
    </form>
  );
}
