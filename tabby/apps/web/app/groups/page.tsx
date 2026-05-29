"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Receipt } from "lucide-react";

interface GroupListItem {
  id: string;
  name: string;
  type: string;
  defaultCurrency: string;
  _count?: { expenses: number; memberships: number };
}

export default function GroupsPage() {
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listGroups()
      .then((g: any) => setGroups(g))
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your groups</h1>
        <Link href="/groups/new">
          <Button>+ New group</Button>
        </Link>
      </div>

      {loading && <p className="text-sm text-gray-500">Loading…</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!loading && groups.length === 0 && (
        <Card className="text-center">
          <p className="text-gray-600">No groups yet. Create your first one to get started.</p>
        </Card>
      )}

      <ul className="space-y-2">
        {groups.map((g) => (
          <li key={g.id}>
            <Link href={`/groups/${g.id}`}>
              <Card className="hover:border-brand-500">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{g.name}</div>
                    <div className="text-xs text-gray-500 capitalize">
                      {g.type} · {g.defaultCurrency}
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <Users size={14} /> {g._count?.memberships ?? 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Receipt size={14} /> {g._count?.expenses ?? 0}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
