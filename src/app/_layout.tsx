import { Stack } from "expo-router";
import { AppProvider } from "../lib/app-context";

export default function RootLayout() {
  return (
    <AppProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AppProvider>
  );
}