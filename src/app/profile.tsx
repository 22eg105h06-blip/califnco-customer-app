import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "expo-router";
import { auth, db } from "../lib/firebase";

export default function Profile() {
  const router = useRouter();
  const [u, setU] = useState<any>(null);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    getDoc(doc(db, "users", uid)).then((s) => setU(s.data()));
  }, []);

  return (
    <View style={s.c}>
      <View style={s.top}>
        <TouchableOpacity onPress={() => router.replace("/shop")}><Text style={s.link}>← Shop</Text></TouchableOpacity>
        <Text style={s.h}>Profile</Text>
        <View style={{ width: 50 }} />
      </View>
      <View style={s.card}>
        <Text style={s.row}>Name: {u?.name ?? "-"}</Text>
        <Text style={s.row}>Email: {u?.email ?? auth.currentUser?.email}</Text>
        <Text style={s.row}>Role: {u?.role ?? "-"}</Text>
        {u?.role === "dealer" && <Text style={s.row}>Dealer status: {u?.dealerStatus}</Text>}
      </View>
      <TouchableOpacity style={s.btn} onPress={() => router.push("/orders")}>
        <Text style={{ color: "#fff", fontWeight: "700" }}>My orders</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[s.btn, { backgroundColor: "#c0392b", marginTop: 10 }]}
        onPress={async () => { await signOut(auth); router.replace("/"); }}
      >
        <Text style={{ color: "#fff", fontWeight: "700" }}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: "#f4f8fb", padding: 12, maxWidth: 700, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  h: { fontSize: 22, fontWeight: "700", color: "#0b6fb8" },
  link: { color: "#0b6fb8", fontWeight: "600" },
  card: { backgroundColor: "#fff", padding: 14, borderRadius: 8, marginBottom: 14 },
  row: { fontSize: 16, marginBottom: 6 },
  btn: { backgroundColor: "#0b6fb8", padding: 14, borderRadius: 8, alignItems: "center" },
});