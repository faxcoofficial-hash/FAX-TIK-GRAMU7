import { DarkTheme as BaseDarkTheme } from "@react-navigation/native";
import { colors } from "./colors";

export const DarkTheme = {
  ...BaseDarkTheme,
  colors: {
    ...BaseDarkTheme.colors,
    background: colors.bg,
    card: colors.bgElevated,
    text: colors.text,
    border: colors.glassBorder,
    primary: colors.neonPink
  }
};

