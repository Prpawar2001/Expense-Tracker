import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="text-5xl font-bold text-brand-600">Tabby</h1>
      <p className="mt-3 text-xl text-gray-700">
        Split bills and trips with friends. Unlimited expenses, free receipt scanning, no ads in the
        flow.
      </p>

      <div className="mt-8 flex gap-3">
        <Link href="/sign-in">
          <Button>Get started</Button>
        </Link>
        <Link href="#features">
          <Button variant="secondary">See features</Button>
        </Link>
      </div>

      <section id="features" className="mt-16 grid gap-4 md:grid-cols-2">
        <Feature title="No daily caps">
          Add as many expenses as you want, when you want. No delays, no upsell modals.
        </Feature>
        <Feature title="AI receipt scanning">
          Snap a receipt, assign lines to each person in one tap. (Coming v0.7.)
        </Feature>
        <Feature title="Simplify debts">
          We minimise the number of payments at trip end. Tap any number to see exactly why.
        </Feature>
        <Feature title="Real settle-up">
          Deep links to UPI, Venmo, PayPal, Apple Pay. Pay on the rails you already trust.
        </Feature>
      </section>

      <footer className="mt-16 text-sm text-gray-500">
        Tabby v0.1 (walking skeleton) · built on Next.js + NestJS + Postgres
      </footer>
    </main>
  );
}

function Feature({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="font-semibold text-brand-600">{title}</h3>
      <p className="mt-1 text-sm text-gray-700">{children}</p>
    </div>
  );
}
