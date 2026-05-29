import { simplifyDebts, UserBalance } from "./balances.service";

describe("simplifyDebts", () => {
  it("returns empty for all-zero balances", () => {
    const net: UserBalance[] = [
      { userId: "a", name: "A", net: 0, currency: "USD" },
      { userId: "b", name: "B", net: 0, currency: "USD" },
    ];
    expect(simplifyDebts(net, "USD")).toEqual([]);
  });

  it("settles a single A owes B case", () => {
    const net: UserBalance[] = [
      { userId: "a", name: "A", net: -50, currency: "USD" },
      { userId: "b", name: "B", net: 50, currency: "USD" },
    ];
    const out = simplifyDebts(net, "USD");
    expect(out).toEqual([{ fromUserId: "a", toUserId: "b", amount: 50, currency: "USD" }]);
  });

  it("minimises transactions for 3-person trip", () => {
    // A paid 90, B paid 30, C paid 0; equal split = 40 each
    const net: UserBalance[] = [
      { userId: "a", name: "A", net: 50, currency: "USD" },
      { userId: "b", name: "B", net: -10, currency: "USD" },
      { userId: "c", name: "C", net: -40, currency: "USD" },
    ];
    const out = simplifyDebts(net, "USD");
    // Expect just 2 transactions: C -> A 40, B -> A 10
    expect(out.length).toBe(2);
    const total = out.reduce((s, d) => s + d.amount, 0);
    expect(total).toBeCloseTo(50, 2);
  });
});
