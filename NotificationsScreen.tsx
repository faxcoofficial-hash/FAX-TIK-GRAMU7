import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../services/firebase";
import { colors } from "../../theme/colors";

export default function NotificationsScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "notifications", user.uid, "items"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [user]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notifications</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.text}>{item.type?.toUpperCase()}</Text>
            <Text style={styles.sub}>{JSON.stringify(item.payload)}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No notifications yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 48, paddingHorizontal: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: "700", marginBottom: 12 },
  card: { backgroundColor: colors.glass, borderRadius: 12, padding: 12, marginBottom: 10 },
  text: { color: colors.text, fontWeight: "600" },
  sub: { color: colors.textMuted, marginTop: 4, fontSize: 12 },
  empty: { color: colors.textMuted }
});

