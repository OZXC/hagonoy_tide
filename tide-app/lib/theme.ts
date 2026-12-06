export type ThemeMode = "dark" | "light";

export type ThemeColors = {
  lunarMidnight: string;
  deepTwilight: string;
  moonlitIndigo: string;
  moonlightBlue: string;
  silverMist: string;
  onInteractive: string;
  error: string;
};

export const themes: Record<ThemeMode, ThemeColors> = {
  dark: {
    lunarMidnight: "#101426",
    deepTwilight: "#202B49",
    moonlitIndigo: "#414C79",
    moonlightBlue: "#8298C9",
    silverMist: "#B8D9E8",
    onInteractive: "#101426",
    error: "#F1AAB5",
  },
  light: {
    lunarMidnight: "#F4F7FC",
    deepTwilight: "#FFFFFF",
    moonlitIndigo: "#E1E8F4",
    moonlightBlue: "#414C79",
    silverMist: "#202B49",
    onInteractive: "#FFFFFF",
    error: "#9B3444",
  },
};
