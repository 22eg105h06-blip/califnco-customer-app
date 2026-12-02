import { createContext, useContext, useState, ReactNode } from "react";

export type Item = { id: string; name: string; price: number; image: string; qty: number };
const Ctx = createContext<any>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState("customer");
  const [dealerStatus, setDealerStatus] = useState("none");
  const [items, setItems] = useState<Item[]>([]);
  const wholesale = role === "dealer" && dealerStatus === "approved";

  const add = (p: Item, n = 1) =>
    setItems((prev) => {
      const f = prev.find((i) => i.id === p.id);
      return f
        ? prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + n } : i))
        : [...prev, { ...p, qty: n }];
    });
  const setQty = (id: string, qty: number) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)));
  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clear = () => setItems([]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <Ctx.Provider
      value={{ role, setRole, dealerStatus, setDealerStatus, wholesale, items, add, setQty, remove, clear, total }}
    >
      {children}
    </Ctx.Provider>
  );
}
export const useApp = () => useContext(Ctx);