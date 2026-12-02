import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useRouter } from "expo-router";
import { auth, db } from "../lib/firebase";
import { useApp } from "../lib/app-context";

export default function Index() {
  const router = useRouter();
  const { setRole: setAppRole, setDealerStatus } = useApp();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "dealer">("customer");
  const [msg, setMsg] = useState("");

  const submit = async () => {
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await setDoc(doc(db, "users", cred.user.uid), {
          name,
          email: email.trim(),
          role,
          dealerStatus: role === "dealer" ? "pending" : "none",
          createdAt: Date.now(),
        });
        setMsg("Account created for " + email.trim() + " as " + role);
        setAppRole(role);
        setDealerStatus(role === "dealer" ? "pending" : "none");
        router.replace("/shop");
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const snap = await getDoc(doc(db, "users", cred.user.uid));
        const data = snap.data();
        setMsg("Logged in as " + (data?.role ?? "unknown"));
        setAppRole(data?.role ?? "customer");
        setDealerStatus(data?.dealerStatus ?? "none");
        router.replace("/shop");
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
      setMsg(e.message);
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>Califnco Water</Text>
      <Text style={s.sub}>{mode === "login" ? "Login" : "Create account"}</Text>

      {mode === "signup" && (
        <TextInput style={s.input} placeholder="Name" value={name} onChangeText={setName} />
      )}
      <TextInput
        style={s.input}
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={s.input}
        placeholder="Password (min 6)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {mode === "signup" && (
        <View style={s.row}>
          {(["customer", "dealer"] as const).map((r) => (
            <TouchableOpacity
              key={r}
              style={[s.chip, role === r && s.chipOn]}
              onPress={() => setRole(r)}
            >
              <Text style={role === r ? s.chipTextOn : s.chipText}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <TouchableOpacity style={s.btn} onPress={submit}>
        <Text style={s.btnText}>{mode === "login" ? "Login" : "Sign up"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setMode(mode === "login" ? "signup" : "login")}>
        <Text style={s.link}>
          {mode === "login" ? "New here? Sign up" : "Have an account? Login"}
        </Text>
      </TouchableOpacity>

      {!!msg && <Text style={s.msg}>{msg}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff", maxWidth: 420, width: "100%", alignSelf: "center" },
  title: { fontSize: 30, fontWeight: "700", color: "#0b6fb8", textAlign: "center" },
  sub: { fontSize: 18, textAlign: "center", marginVertical: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginBottom: 12 },
  row: { flexDirection: "row", gap: 10, marginBottom: 12 },
  chip: { flex: 1, padding: 10, borderWidth: 1, borderColor: "#0b6fb8", borderRadius: 8, alignItems: "center" },
  chipOn: { backgroundColor: "#0b6fb8" },
  chipText: { color: "#0b6fb8" },
  chipTextOn: { color: "#fff" },
  btn: { backgroundColor: "#0b6fb8", padding: 14, borderRadius: 8, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "600" },
  link: { color: "#0b6fb8", textAlign: "center", marginTop: 16 },
  msg: { textAlign: "center", marginTop: 16, color: "#333" },
});