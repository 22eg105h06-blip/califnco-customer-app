import { useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, TextInput, StyleSheet } from "react-native";
import { addDoc, collection } from "firebase/firestore";
import { useRouter } from "expo-router";
import { auth, db } from "../lib/firebase";
import { useApp } from "../lib/app-context";

export default function Cart() {
  const router = useRouter();
  const { items, remove, clear, total, role, setQty, wholesale } = useApp();
  const [address, setAddress] = useState("");
  const [msg, setMsg] = useState("");

  const placeOrder = async () => {
    if (!items.length) return setMsg("Cart is empty");
    if (!address.trim()) return setMsg("Enter delivery address");
    try {
      await addDoc(collection(db, "orders"), {
        userId: auth.currentUser?.uid ?? "guest",
        userEmail: auth.currentUser?.email ?? "",
        role,
        orderType: wholesale ? "bulk" : "retail",
        items: items.map((i: any) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        total,
        status: "placed",
        paymentId: "COD",
        address: address.trim(),
        createdAt: Date.now(),
      });
      clear();
      router.replace("/orders");
    } catch (e: any) {
      setMsg(e.message);
    }
  };

  return (
    <View style={s.c}>
      <View style={s.top}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.link}>← Back</Text></TouchableOpacity>
        <Text style={s.h}>Cart</Text>
        <TouchableOpacity onPress={() => router.push("/orders")}><Text style={s.link}>Orders</Text></TouchableOpacity>
      </View>
      <FlatList
        data={items}
        keyExtractor={(i: any) => i.id}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Image source={{ uri: item.image }} style={s.img} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "600" }}>{item.name}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Text>₹{item.price}</Text>
                <TouchableOpacity onPress={() => setQty(item.id, item.qty - 1)}>
                  <Text style={{ fontSize: 20 }}>−</Text>
                </TouchableOpacity>
                <Text>{item.qty}</Text>
                <TouchableOpacity onPress={() => setQty(item.id, item.qty + 1)}>
                  <Text style={{ fontSize: 20 }}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity onPress={() => remove(item.id)}><Text style={{ color: "red" }}>Remove</Text></TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={{ textAlign: "center", marginTop: 30 }}>Your cart is empty</Text>}
      />
      <Text style={s.total}>Total: ₹{total}</Text>
      <TextInput style={s.in} placeholder="Delivery address" value={address} onChangeText={setAddress} multiline />
      <TouchableOpacity style={s.btn} onPress={placeOrder}>
        <Text style={{ color: "#fff", fontWeight: "700" }}>Place order</Text>
      </TouchableOpacity>
      {!!msg && <Text style={{ color: "red", textAlign: "center", marginTop: 8 }}>{msg}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: "#f4f8fb", padding: 12, maxWidth: 700, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  h: { fontSize: 22, fontWeight: "700", color: "#0b6fb8" },
  link: { color: "#0b6fb8", fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", padding: 8, borderRadius: 8, marginBottom: 8, gap: 10 },
  img: { width: 56, height: 56, borderRadius: 6 },
  total: { fontSize: 18, fontWeight: "700", marginVertical: 8 },
  in: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 10, marginBottom: 10 },
  btn: { backgroundColor: "#0b6fb8", padding: 14, borderRadius: 8, alignItems: "center" },
});