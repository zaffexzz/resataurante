import { Stack } from "expo-router";

export default function MotoboyLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />;
}
