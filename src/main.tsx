import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { ThemeProvider as AppThemeProvider } from "./theme/ThemeContext";
import { useAppTheme } from "./theme/ThemeContext";
import App from "./App";

function ThemedApp() {
  const { theme } = useAppTheme();
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppThemeProvider>
      <ThemedApp />
    </AppThemeProvider>
  </React.StrictMode>
);
