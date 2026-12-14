import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";
import { createTheme, type Theme } from "@mui/material";

interface ThemeSettings {
  mode: "dark" | "light";
  accentColor: string;
}

interface ThemeContextValue {
  settings: ThemeSettings;
  setMode: (mode: "dark" | "light") => void;
  setAccentColor: (color: string) => void;
  theme: Theme;
}

const STORAGE_KEY = "dreamzhub_theme";

const ACCENT_COLORS: Record<string, { main: string; light: string; dark: string }> = {
  indigo: { main: "#6366f1", light: "#818cf8", dark: "#4f46e5" },
  cyan: { main: "#06b6d4", light: "#22d3ee", dark: "#0891b2" },
  emerald: { main: "#10b981", light: "#34d399", dark: "#059669" },
  rose: { main: "#f43f5e", light: "#fb7185", dark: "#e11d48" },
  amber: { main: "#f59e0b", light: "#fbbf24", dark: "#d97706" },
  violet: { main: "#8b5cf6", light: "#a78bfa", dark: "#7c3aed" },
};

function loadSettings(): ThemeSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ThemeSettings;
  } catch { /* ignore */ }
  return { mode: "dark", accentColor: "indigo" };
}

function buildTheme(settings: ThemeSettings): Theme {
  const accent = ACCENT_COLORS[settings.accentColor] || ACCENT_COLORS.indigo;
  const isDark = settings.mode === "dark";

  return createTheme({
    palette: {
      mode: settings.mode,
      primary: accent,
      secondary: { main: "#06b6d4", light: "#22d3ee", dark: "#0891b2" },
      success: { main: "#10b981", light: "#34d399", dark: "#059669" },
      warning: { main: "#f59e0b", light: "#fbbf24", dark: "#d97706" },
      error: { main: "#ef4444", light: "#f87171", dark: "#dc2626" },
      info: { main: "#3b82f6", light: "#60a5fa", dark: "#2563eb" },
      background: isDark
        ? { default: "#09090b", paper: "#18181b" }
        : { default: "#f4f4f5", paper: "#ffffff" },
      divider: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)",
      text: isDark
        ? { primary: "#fafafa", secondary: "#a1a1aa" }
        : { primary: "#18181b", secondary: "#71717a" },
    },
    typography: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: 13,
      h4: { fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.01em" },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 600, fontSize: "0.95rem" },
      subtitle2: { fontWeight: 500, fontSize: "0.85rem" },
      body2: { fontSize: "0.8rem" },
      caption: { fontSize: "0.7rem" },
    },
    shape: { borderRadius: 10 },
    shadows: [
      "none",
      "0 1px 2px rgba(0,0,0,0.3)",
      "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          "*::-webkit-scrollbar": { width: 6, height: 6 },
          "*::-webkit-scrollbar-track": { background: "transparent" },
          "*::-webkit-scrollbar-thumb": { background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.15)", borderRadius: 3 },
          "*::-webkit-scrollbar-thumb:hover": { background: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.25)" },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"}`,
            backgroundImage: "none",
            transition: "border-color 0.2s ease",
            "&:hover": { borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.15)" },
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: "none", fontWeight: 600, borderRadius: 8, fontSize: "0.8rem" },
          contained: { boxShadow: "none", "&:hover": { boxShadow: `0 2px 8px ${accent.main}44` } },
          outlined: { borderWidth: "1px", "&:hover": { borderWidth: "1px" } },
        },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 500, fontSize: "0.7rem" }, outlined: { borderWidth: 1 } } },
      MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, fontSize: "0.8rem", minHeight: 40 } } },
      MuiTableCell: {
        styleOverrides: {
          root: { fontSize: "0.8rem", padding: "10px 14px", borderColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)" },
          head: { fontWeight: 600, color: isDark ? "#a1a1aa" : "#71717a", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em" },
        },
      },
      MuiTextField: {
        styleOverrides: { root: { "& .MuiOutlinedInput-root": { borderRadius: 8, fontSize: "0.8rem" } } },
      },
      MuiDialog: {
        styleOverrides: { paper: { border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)"}` } },
      },
    },
  });
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(loadSettings);

  const setMode = useCallback((mode: "dark" | "light") => {
    setSettings((prev) => {
      const next = { ...prev, mode };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setAccentColor = useCallback((accentColor: string) => {
    setSettings((prev) => {
      const next = { ...prev, accentColor };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const theme = useMemo(() => buildTheme(settings), [settings]);

  const value = useMemo(() => ({ settings, setMode, setAccentColor, theme }), [settings, setMode, setAccentColor, theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useAppTheme must be used within ThemeProvider");
  return ctx;
}

export { ACCENT_COLORS };
export type { ThemeSettings };
