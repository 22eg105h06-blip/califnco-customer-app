import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { addDoc, collection, onSnapshot, query, where } from "firebase/firestore";
import { useRouter } from "expo-router";
import { auth, db } from "../lib/firebase";

const TYPES = ["Installation", "Repair", "Filter change", "AMC"];

export default function Services() {
  const router = useRouter();
  const [type, setType] = useState(TYPES[0]);
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState("");
  const [list, setList] = useState<any[]>([]);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const q = query(collection(db, "services"), where("userId", "==", uid));
    return onSnapshot(q, (snap) =>
      setList(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => b.createdAt - a.createdAt))
    );
  }, []);

  const book = async () => {
    if (!date.trim()) return setMsg("Enter a preferred date (e.g. 2026-12-05)");
    try {
      await addDoc(collection(db, "services"), {
        userId: auth.currentUser?.uid ?? "guest",
        userEmail: auth.currentUser?.email ?? "",
        type,
        date: date.trim(),
        notes: notes.trim(),
        status: "requested",
        createdAt: Date.now(),
      });
      setDate("");
      setNotes("");
      setMsg("Service requested");
    } catch (e: any) {
      setMsg(e.message);
    }
  };

  return (
    <View style={s.c}>
      <View style={s.top}>
        <TouchableOpacity onPress={() => router.replace("/shop")}><Text style={s.link}>← Shop</Text></TouchableOpacity>
        <Text style={s.h}>Book service</Text>
        <View style={{ width: 50 }} />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
        {TYPES.map((t) => (
          <TouchableOpacity key={t} style={[s.chip, type === t && s.on]} onPress={() => setType(t)}>
            <Text style={type === t ? { color: "#fff" } : { color: "#0b6fb8" }}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput style={s.in} placeholder="Preferred date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
      <TextInput style={s.in} placeholder="Notes (problem, address)" value={notes} onChangeText={setNotes} multiline />
      <TouchableOpacity style={s.btn} onPress={book}>
        <Text style={{ color: "#fff", fontWeight: "700" }}>Request service</Text>
      </TouchableOpacity>
      {!!msg && <Text style={{ textAlign: "center", marginTop: 8 }}>{msg}</Text>}
      <Text style={[s.h, { marginTop: 16, fontSize: 18 }]}>My requests</Text>
      <FlatList
        data={list}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={{ fontWeight: "700" }}>{item.type} · {item.date}</Text>
            <Text>{item.notes}</Text>
            <Text style={{ color: "#0b6fb8", fontWeight: "600" }}>Status: {item.status}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ textAlign: "center", marginTop: 12 }}>No requests yet</Text>}
      />
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: "#f4f8fb", padding: 12, maxWidth: 700, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  h: { fontSize: 22, fontWeight: "700", color: "#0b6fb8" },
  link: { color: "#0b6fb8", fontWeight: "600" },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: "#0b6fb8", borderRadius: 20 },
  on: { backgroundColor: "#0b6fb8" },
  in: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 10, marginBottom: 10 },
  btn: { backgroundColor: "#0b6fb8", padding: 14, borderRadius: 8, alignItems: "center" },
  card: { backgroundColor: "#fff", padding: 12, borderRadius: 8, marginTop: 8 },
});