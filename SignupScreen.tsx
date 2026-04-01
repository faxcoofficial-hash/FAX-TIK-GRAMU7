import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { signupWithEmail } from "../../services/auth";
import { colors } from "../../theme/colors";

export default function SignupScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setLoading(true);
    try {
      await signupWithEmail(email.trim(), password);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create your profile</Text>
      <TextInput style={styles.input} placeholder="Email" placeholderTextColor={colors.textMuted} value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Password" placeholderTextColor={colors.textMuted} secureTextEntry value={password} onChangeText={setPassword} />
      <TouchableOpacity style={styles.primary} onPress={handleSignup} disabled={loading}>
        <Text style={styles.primaryText}>{loading ? "Creating..." : "Sign Up"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: "center" },
  title: { color: colors.text, fontSize: 28, fontWeight: "700", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.bgElevated,
    color: colors.text,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12
  },
  primary: { backgroundColor: colors.neonCyan, padding: 14, borderRadius: 12, alignItems: "center", marginTop: 4 },
  primaryText: { color: "#0B0B10", fontWeight: "700" },
  link: { color: colors.textMuted, marginTop: 12, textAlign: "center" }
});

