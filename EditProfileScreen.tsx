import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../services/users";
import { colors } from "../../theme/colors";

export default function EditProfileScreen({ navigation }: any) {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");

  const save = async () => {
    if (!user) return;
    await updateProfile(user.uid, { displayName, bio });
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Edit Profile</Text>
      <TextInput style={styles.input} placeholder="Display name" placeholderTextColor={colors.textMuted} value={displayName} onChangeText={setDisplayName} />
      <TextInput style={[styles.input, styles.bio]} placeholder="Bio" placeholderTextColor={colors.textMuted} value={bio} onChangeText={setBio} multiline />
      <TouchableOpacity style={styles.primary} onPress={save}>
        <Text style={styles.primaryText}>Save</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 48, paddingHorizontal: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: "700", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.bgElevated,
    color: colors.text,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12
  },
  bio: { height: 120, textAlignVertical: "top" },
  primary: { backgroundColor: colors.neonPink, padding: 12, borderRadius: 12, alignItems: "center" },
  primaryText: { color: "#0B0B10", fontWeight: "700" }
});

