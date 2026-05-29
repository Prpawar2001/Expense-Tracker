"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Member { userId: string; role: string; user: { id: string; name: string } }
interface Group {
  id: string;
  name: string;
  type: string;
  defaultCurrency: string;
  memberships: Member[];
}
interface Expense {
  id: string;
  amount: string | number;
  currency: string;
  splitMode: string;
  category: string | null;
  note: string | null;
  createdAt: string;
  createdBy: { name: string };
  payers: { userId: string; amount: string | number }[];
  splits: { userId: string; share: string | number }[];
}
interface Balance {
  netByUser: { userId: string; name: string; net: number; currency: string }[];
  simplified: { fromUserId: string; toUserId: string; amount: number; currency: string }[];
}

export default function GroupPage() {
  const params = useParams<{ id: string }>();
  const groupId = params.id;
  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balances, setBalances] = useState<Balance | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const [g, e, b] = await Promise.all([
      api.getGroup(groupId),
      api.listExpenses(groupId),
      api.getBalances(groupId),
    ]);
    setGroup(g as Group);
    setExpenses(e as Expense[]);
    setBalances(b as Balance);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  if (loading || !group) return <p className="text-sm text-gray-500">Loading…</p>;

  const nameById = new Map(group.memberships.map((m) => [m.userId, m.user.name]));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          <p className="text-xs text-gray-500 capitalize">
            {group.type} · {group.defaultCurrency} · {group.memberships.length} member(s)
          </p>
        </div>
        <Link href={`/groups/${groupId}/add-expense`}>
          <Button>+ Add expense</Button>
        </Link>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase text-gray-500">Balances</h2>
        <Card>
          {balances && balances.netByUser.length === 0 && (
            <p className="text-sm text-gray-500">No balances yet — add an expense.</p>
          )}
          <ul className="divide-y divide-gray-100">
            {balances?.netByUser.map((b) => (
              <li key={b.userId} className="flex justify-between py-2 text-sm">
                <span>{b.name}</span>
                <span
                  className={
                    b.net > 0
                      ? "font-semibold text-emerald-600"
                      : b.net < 0
                      ? "font-semibold text-red-600"
                      : "text-gray-500"
                  }
                >
                  {b.net > 0 ? "is owed " : b.net < 0 ? "owes " : "settled "}
                  {Math.abs(b.net).toFixed(2)} {b.currency}
                </span>
              </li>
            ))}
          </ul>
          {balances && balances.simplified.length > 0 && (
            <>
              <h3 className="mt-4 text-xs font-semibold uppercase text-gray-500">
                Simplified payments
              </h3>
              <ul className="mt-1 space-y-1 text-sm">
                {balances.simplified.map((d, i) => (
                  <li key={i}>
                    <span className="font-medium">{nameById.get(d.fromUserId)}</span> pays{" "}
                    <span className="font-medium">{nameById.get(d.toUserId)}</span>{" "}
                    <span className="font-semibold text-brand-600">
                      {d.amount.toFixed(2)} {d.currency}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase text-gray-500">Expenses</h2>
        {expenses.length === 0 && (
          <Card>
            <p className="text-sm text-gray-500">No expenses yet.</p>
          </Card>
        )}
        <ul className="space-y-2">
          {expenses.map((e) => (
            <li key={e.id}>
              <Card>
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">
                      {e.note || e.category || "Untitled expense"}
                    </div>
                    <div className="text-xs text-gray-500">
                      Added by {e.createdBy.name} · {new Date(e.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      {Number(e.amount).toFixed(2)} {e.currency}
                    </div>
                    <div className="text-xs text-gray-500 capitalize">{e.splitMode}</div>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
