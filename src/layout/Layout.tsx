import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  AppBar,
  Typography,
  IconButton,
  Divider,
  Chip,
} from "@mui/material";
import {
  Dashboard,
  Inventory,
  Campaign,
  ShoppingCart,
  People,
  AccountBalance,
  Traffic,
  Warehouse,
  IntegrationInstructions,
  Settings as SettingsIcon,
  Menu,
  DarkMode,
  LightMode,
} from "@mui/icons-material";
import { useAppTheme } from "../theme/ThemeContext";

const DRAWER_WIDTH = 240;

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", path: "/", icon: <Dashboard /> },
    ],
  },
  {
    label: "Commerce",
    items: [
      { label: "Products", path: "/products", icon: <Inventory /> },
      { label: "Orders", path: "/orders", icon: <ShoppingCart /> },
      { label: "Customers", path: "/customers", icon: <People /> },
    ],
  },
  {
    label: "Marketing",
    items: [
      { label: "Campaigns", path: "/campaigns", icon: <Campaign /> },
      { label: "Traffic Sources", path: "/traffic", icon: <Traffic /> },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Profit & Loss", path: "/profit-loss", icon: <AccountBalance /> },
      { label: "Inventory", path: "/inventory", icon: <Warehouse /> },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Integrations", path: "/integrations", icon: <IntegrationInstructions /> },
      { label: "Settings", path: "/settings", icon: <SettingsIcon /> },
    ],
  },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings, setMode } = useAppTheme();
  const isDark = settings.mode === "dark";

  const drawer = (
    <Box sx={{ pt: 2 }}>
      {/* Branding */}
      <Box sx={{ px: 2.5, pb: 2 }}>
        <Typography variant="h6" fontWeight={700} sx={{ color: "primary.main", lineHeight: 1.2 }}>
          DreamzHub
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
          Dropshipping Analytics
        </Typography>
      </Box>

      <Divider sx={{ mx: 2, mb: 1.5, borderColor: "rgba(255,255,255,0.06)" }} />

      {/* Nav Sections */}
      {NAV_SECTIONS.map((section, sIdx) => (
        <Box key={section.label} sx={{ mb: sIdx < NAV_SECTIONS.length - 1 ? 1 : 0 }}>
          <Typography
            variant="caption"
            sx={{
              px: 2.5,
              py: 0.75,
              display: "block",
              color: "text.secondary",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: "0.6rem",
            }}
          >
            {section.label}
          </Typography>
          <List sx={{ px: 1 }}>
            {section.items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <ListItemButton
                  key={item.path}
                  selected={isActive}
                  onClick={() => {
                    navigate(item.path);
                    setMobileOpen(false);
                  }}
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.25,
                    minHeight: 38,
                    px: 1.5,
                    transition: "all 0.15s ease",
                    ...(isActive
                      ? {
                          bgcolor: "rgba(99, 102, 241, 0.15)",
                          color: "primary.light",
                          "&:hover": { bgcolor: "rgba(99, 102, 241, 0.2)" },
                          "& .MuiListItemIcon-root": { color: "primary.light" },
                        }
                      : {
                          "&:hover": { bgcolor: "rgba(255,255,255,0.04)" },
                        }),
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32, "& .MuiSvgIcon-root": { fontSize: "1.1rem" } }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: "0.8rem", fontWeight: isActive ? 600 : 400 }}
                  />
                  {isActive && (
                    <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "primary.main" }} />
                  )}
                </ListItemButton>
              );
            })}
          </List>
          {sIdx < NAV_SECTIONS.length - 1 && (
            <Divider sx={{ mx: 2, my: 0.5, borderColor: "rgba(255,255,255,0.04)" }} />
          )}
        </Box>
      ))}

      {/* Footer */}
      <Box sx={{ position: "absolute", bottom: 16, left: 0, right: 0, px: 2.5 }}>
        <Divider sx={{ mb: 1.5, borderColor: "rgba(255,255,255,0.06)" }} />
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Chip label="v0.1.0" size="small" variant="outlined" sx={{ fontSize: "0.6rem" }} />
          <IconButton
            size="small"
            onClick={() => setMode(isDark ? "light" : "dark")}
            sx={{
              width: 28, height: 28,
              color: "text.secondary",
              "&:hover": { color: "primary.main", bgcolor: "rgba(99,102,241,0.1)" },
            }}
          >
            {isDark ? <LightMode sx={{ fontSize: 16 }} /> : <DarkMode sx={{ fontSize: 16 }} />}
          </IconButton>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar
        position="fixed"
        color="default"
        elevation={0}
        sx={{
          bgcolor: "rgba(9, 9, 11, 0.8)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid",
          borderColor: "divider",
          display: { md: "none" },
        }}
      >
        <Toolbar sx={{ minHeight: "48px !important" }}>
          <IconButton edge="start" onClick={() => setMobileOpen(true)} size="small">
            <Menu fontSize="small" />
          </IconButton>
          <Typography variant="h6" fontWeight={700} sx={{ color: "primary.main", ml: 1, flex: 1 }}>
            DreamzHub
          </Typography>
          <IconButton
            size="small"
            onClick={() => setMode(isDark ? "light" : "dark")}
            sx={{ color: "text.secondary" }}
          >
            {isDark ? <LightMode sx={{ fontSize: 18 }} /> : <DarkMode sx={{ fontSize: 18 }} />}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            bgcolor: "#09090b",
            borderRight: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        {drawer}
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            bgcolor: "#09090b",
            borderRight: "1px solid",
            borderColor: "divider",
            overflowX: "hidden",
          },
        }}
      >
        <Toolbar sx={{ minHeight: "48px !important" }} />
        <Box sx={{ height: "calc(100% - 48px)", position: "relative", overflowY: "auto" }}>
          {drawer}
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: { xs: 6, md: 0 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          minHeight: "100vh",
          bgcolor: "background.default",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
