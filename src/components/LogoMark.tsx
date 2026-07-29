import { View } from "react-native";
import { Eye } from "lucide-react-native";
import { colors } from "../theme";

// The VisionReach logo: a white rounded tile with a glowing cyan ring and an orange eye.
export function LogoMark({ size = 8 }: { size?: number }) {
  const px = size * 4;
  return (
    <View
      style={{
        width: px,
        height: px,
        borderRadius: px * 0.28,
        backgroundColor: colors.orange,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <Eye color={colors.white} strokeWidth={2.2} width={px * 0.5} height={px * 0.5} />
    </View>
  );
}
