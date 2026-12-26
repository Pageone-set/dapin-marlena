import { loadFont } from "@remotion/google-fonts/Urbanist";

// Warna dari design/project/tokens.json (Dapin Marlena).
export const C = {
  void: "#151419",
  lava: "#F56E0F",
  lavaText: "#B54C05",
  gluon: "#1B1B1E",
  slate: "#262626",
  dusty: "#878787",
  snow: "#FBFBFB",
  white: "#FFFFFF",
  sunken: "#F2F2F3",
  line: "#E6E6E8",
  ink: "#151419",
  inkMuted: "#5F5F66",
  inkMutedDark: "#A6A6AB",
  lavaSoft: "#FEEDE0",
  success: "#1E7A4C",
  successSoft: "#E4F4EA",
  successDark: "#4ADE91",
};

export const { fontFamily } = loadFont("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
