import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardTypeOptions } from "react-native";
import { LucideIcon, Eye } from "lucide-react-native";
import { colors } from "../theme";

export function InputField({
  label,
  value,
  onChangeText,
  icon: Icon,
  placeholder,
  secure,
  showToggle,
  keyboardType,
  editable = true,
}: {
  label?: string;
  value: string;
  onChangeText?: (v: string) => void;
  icon: LucideIcon;
  placeholder?: string;
  secure?: boolean;
  showToggle?: boolean;
  keyboardType?: KeyboardTypeOptions;
  editable?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);

  return (
    <View style={{ gap: 6 }}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrap,
          focused && { borderColor: colors.cyan, backgroundColor: "#5cc8f00d" },
          !editable && { opacity: 0.5 },
        ]}
      >
        <Icon color={colors.mutedForeground} strokeWidth={1.75} width={16} height={16} style={styles.leftIcon} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          editable={editable}
          autoCapitalize="none"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, showToggle && { paddingRight: 38 }]}
        />
        {showToggle && (
          <Pressable onPress={() => setHidden((h) => !h)} style={styles.rightIcon} hitSlop={8}>
            <Eye color={colors.mutedForeground} strokeWidth={1.75} width={16} height={16} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.mutedForeground,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  inputWrap: {
    position: "relative",
    justifyContent: "center",
    backgroundColor: "#f3f4f680",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  leftIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
  },
  rightIcon: {
    position: "absolute",
    right: 12,
    zIndex: 1,
  },
  input: {
    paddingLeft: 36,
    paddingRight: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.foreground,
  },
});
