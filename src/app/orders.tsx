import { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useRouter } from "expo-router";
import { auth, db } from "../lib/firebase";

export default function Orders() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const q = query(collection(db, "orders"), where("userId", "==", uid));
    return onSnapshot(q, (snap) =>
      setOrders(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a: any, b: any) => b.createdAt - a.createdAt)
      )
    );
  }, []);

  return (
    <View style={s.c}>
      <View style={s.top}>
        <TouchableOpacity onPress={() => router.replace("/shop")}><Text style={s.link}>← Shop</Text></TouchableOpacity>
        <Text style={s.h}>My orders</Text>
        <View style={{ width: 50 }} />
      </View>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={{ fontWeight: "700" }}>Order #{item.id.slice(0, 6)}</Text>
            <Text>{item.items.map((i: any) => i.name + " ×" + i.qty).join(", ")}</Text>
            <Text>Total: ₹{item.total}</Text>
            <Text style={s.status}>Status: {item.status}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ textAlign: "center", marginTop: 30 }}>No orders yet</Text>}
      />
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: "#f4f8fb", padding: 12, maxWidth: 700, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  h: { fontSize: 22, fontWeight: "700", color: "#0b6fb8" },
  link: { color: "#0b6fb8", fontWeight: "600" },
  card: { backgroundColor: "#fff", padding: 12, borderRadius: 8, marginBottom: 8 },
  status: { color: "#0b6fb8", fontWeight: "600", marginTop: 4 },
});