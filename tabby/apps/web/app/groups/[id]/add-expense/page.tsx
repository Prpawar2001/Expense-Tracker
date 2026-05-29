"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

interface Member { userId: string; user: { id: string; name: string } }
interface Group { id: string; defaultCurrency: string; memberships: Member[] }

export default function AddExpensePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const groupId = params.id;

  const [group, setGroup] = useState<Group | null>(null);
  const [me, setMe] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [payerId, setPayerId] = useState<string>("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getGroup(groupId), api.me()]).then(([g, m]: [any, any]) => {
      setGroup(g);
      setMe(m);
      setPayerId(m.id);
      setSelected(new Set(g.memberships.map((mm: Member) => mm.userId)));
    });
  }, [groupId]);

  function toggle(uid: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(uid) ? next.delete(uid) : next.add(uid);
      return next;
    });
  }

  async function submit() {
    setError(null);
    setSubmitting(true);
    const amt = parseFloat(amount);
    if (!group || !payerId || Number.isNaN(amt) || amt <= 0 || selected.size === 0) {
      setError("Please enter a valid amount and pick at least one participant.");
      setSubmitting(false);
      return;
    }
    try {
      await api.createExpense(groupId, {
        amount: amt,
        currency: group.defaultCurrency,
        splitMode: "equal",
        note: note || undefined,
        payerBreakdown: [{ userId: payerId, amount: amt }],
        participantSplit: Array.from(selected).map((userId) => ({ userId })),
      });
      router.push(`/groups/${groupId}`);
    } catch (e) {
      setError(String(e));
      setSubmitting(false);
    }
  }

  if (!group || !me) return <p className="text-sm text-gray-500">Loading…</p>;

  return (
    <Card>
      <h1 className="text-xl font-bold">Add expense</h1>
      <div className="mt-4 space-y-4">
        <div>
          <label className="text-sm font-medium">Amount ({group.defaultCurrency})</label>
          <Input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            autoFocus
          />
        </div>

        <div>
          <label className="text-sm font-medium">Note (optional)</label>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Dinner at Olive Garden"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Paid by</label>
          <select
            value={payerId}
            onChange={(e) => setPayerId(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {group.memberships.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.user.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium">Split equally between</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {group.memberships.map((m) => (
              <button
                key={m.userId}
                type="button"
                onClick={() => toggle(m.userId)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  selected.has(m.userId)
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-gray-300 text-gray-500"
                }`}
              >
                {m.user.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {selected.size} selected · each owes{" "}
            {amount && selected.size > 0
              ? (parseFloat(amount || "0") / selected.size).toFixed(2)
              : "0.00"}{" "}
            {group.defaultCurrency}
          </p>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <Button onClick={submit} disabled={submitting} className="w-full">
          {submitting ? "Saving…" : "Add expense"}
        </Button>
      </div>
    </Card>
  );
}
