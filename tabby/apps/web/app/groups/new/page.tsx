"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

const TYPES = ["trip", "household", "event", "other"] as const;
const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD"];

export default function NewGroupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("trip");
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setLoading(true);
    try {
      const g: any = await api.createGroup({ name, type, defaultCurrency });
      router.push(`/groups/${g.id}`);
    } catch (e) {
      setError(String(e));
      setLoading(false);
    }
  }

  return (
    <Card>
      <h1 className="text-xl font-bold">Create a group</h1>
      <p className="mt-1 text-sm text-gray-500">A trip, a household, an event — anywhere a bunch of you share costs.</p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="text-sm font-medium">Group name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Goa December trip"
            autoFocus
          />
        </div>

        <div>
          <label className="text-sm font-medium">Type</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`rounded-full border px-3 py-1 text-sm capitalize ${
                  type === t ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-300"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Default currency</label>
          <select
            value={defaultCurrency}
            onChange={(e) => setDefaultCurrency(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <Button onClick={submit} disabled={!name || loading}>
          {loading ? "Creating…" : "Create group"}
        </Button>
      </div>
    </Card>
  );
}
