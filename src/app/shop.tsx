import { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, TextInput, StyleSheet } from "react-native";
import { collection, getDocs } from "firebase/firestore";
import { useRouter } from "expo-router";
import { db } from "../lib/firebase";
import { useApp } from "../lib/app-context";

const CATS = ["All", "Purifier", "Dispenser", "Pump", "Filter", "Spare"];

export default function Shop() {
  const router = useRouter();
  const { role, dealerStatus, wholesale, items, add } = useApp();
  const [products, setProducts] = useState<any[]>([]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");

  useEffect(() => {
    getDocs(collection(db, "products")).then((snap) =>
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }, []);

  const list = products.filter(
    (p) => (cat === "All" || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase())
  );
  const priceOf = (p: any) => (wholesale ? p.dealerPrice : p.price);
  const count = items.reduce((s: number, i: any) => s + i.qty, 0);
  const mk = (p: any) => ({ id: p.id, name: p.name, price: priceOf(p), image: p.image, qty: 1 });

  return (
    <View style={s.c}>
      <View style={s.top}>
        <Text style={s.h}>Califnco {wholesale ? "(Dealer)" : ""}</Text>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <TouchableOpacity onPress={() => router.push("/orders")}><Text style={s.cart}>Orders</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => router.push("/services")}><Text style={s.cart}>Service</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => router.push("/profile")}><Text style={s.cart}>Profile</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => router.push("/cart")}><Text style={s.cart}>Cart ({count})</Text></TouchableOpacity>
        </View>
      </View>

      {role === "dealer" && !wholesale && (
        <View style={s.banner}>
          <Text style={{ color: "#8a5a00" }}>
            Dealer account {dealerStatus}. Wholesale prices unlock after admin approval. Log in again after approval.
          </Text>
        </View>
      )}

      <TextInput style={s.in} placeholder="Search products" value={q} onChangeText={setQ} />
      <FlatList
        horizontal
        data={CATS}
        keyExtractor={(x) => x}
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, marginBottom: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={[s.chip, cat === item && s.on]} onPress={() => setCat(item)}>
            <Text style={cat === item ? { color: "#fff" } : { color: "#0b6fb8" }}>{item}</Text>
          </TouchableOpacity>
        )}
      />
      <FlatList
        data={list}
        numColumns={2}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Image source={{ uri: item.image }} style={s.img} />
            <Text numberOfLines={2} style={s.name}>{item.name}</Text>
            {wholesale && <Text style={s.mrp}>Retail ₹{item.price}</Text>}
            <Text style={s.price}>₹{priceOf(item)}</Text>
            <TouchableOpacity style={s.btn} onPress={() => add(mk(item), 1)}>
              <Text style={{ color: "#fff" }}>Add to cart</Text>
            </TouchableOpacity>
            {wholesale && (
              <TouchableOpacity style={[s.btn, { backgroundColor: "#1d8a4b", marginTop: 6 }]} onPress={() => add(mk(item), 10)}>
                <Text style={{ color: "#fff" }}>Bulk ×10</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: "#f4f8fb", padding: 12, paddingTop:45, maxWidth: 700, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  h: { fontSize: 22, fontWeight: "700", color: "#0b6fb8" },
  cart: { color: "#0b6fb8", fontWeight: "700" },
  banner: { backgroundColor: "#fff4d6", padding: 10, borderRadius: 8, marginBottom: 8 },
  in: { backgroundColor: "#fff", borderRadius: 8, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: "#ddd" },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: "#0b6fb8", borderRadius: 20, marginRight: 8 },
  on: { backgroundColor: "#0b6fb8" },
  card: { flex: 1, backgroundColor: "#fff", margin: 5, padding: 8, borderRadius: 10 },
  img: { width: "100%", aspectRatio: 1, borderRadius: 8 },
  name: { marginTop: 6, fontWeight: "600", minHeight: 36 },
  mrp: { color: "#999", textDecorationLine: "line-through", fontSize: 12 },
  price: { color: "#0b6fb8", fontWeight: "700", marginVertical: 4 },
  btn: { backgroundColor: "#0b6fb8", padding: 8, borderRadius: 6, alignItems: "center" },
});