import { View, Text, StyleSheet } from "react-native";
import type { TideExtreme } from "../lib/tide";
import type { ThemeColors } from "../lib/theme";

export default function TideList({
  extremes,
  nextTime,
  colors,
}: {
  extremes: TideExtreme[];
  nextTime?: string;
  colors: ThemeColors;
}) {
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      {extremes.map((e, i) => (
        <View key={i} style={[styles.row, e.time === nextTime && styles.nextRow]}>
          <Text style={[styles.type, e.type === "HIGH" ? styles.high : styles.low]}>
            {e.type === "HIGH" ? "High tide" : "Low tide"}
          </Text>
          <Text style={styles.time}>
            {new Date(e.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
          <Text style={styles.height}>{e.height.toFixed(1)} m</Text>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  container: { marginTop: 20, paddingHorizontal: 16 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.moonlitIndigo,
  },
  nextRow: { backgroundColor: colors.moonlitIndigo, borderRadius: 8 },
  type: { flex: 1, fontWeight: "600" },
  high: { color: colors.moonlightBlue },
  low: { color: colors.silverMist },
  time: { flex: 1, textAlign: "center", color: colors.silverMist },
  height: { flex: 1, textAlign: "right", color: colors.silverMist },
  });
}