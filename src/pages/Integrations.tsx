import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Stack,
  Divider,
  Chip,
  Alert,
} from "@mui/material";
import { useAppStore } from "../store";
import type { IntegrationStatus } from "../types";

function IntegrationCard({
  title,
  description,
  connected,
  fields,
  values,
  onChange,
  onConnect,
  onDisconnect,
  onSync,
}: {
  title: string;
  description: string;
  connected: boolean;
  fields: { key: string; label: string; type?: string }[];
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
  onConnect: () => void;
  onDisconnect: () => void;
  onSync: () => void;
}) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
          <Chip
            label={connected ? "Connected" : "Disconnected"}
            size="small"
            color={connected ? "success" : "default"}
            variant="outlined"
          />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {description}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Stack spacing={2}>
          {fields.map((f) => (
            <TextField
              key={f.key}
              label={f.label}
              fullWidth
              size="small"
              type={f.type || "text"}
              value={values[f.key] || ""}
              onChange={(e) => onChange(f.key, e.target.value)}
              disabled={connected}
            />
          ))}
          <Box sx={{ display: "flex", gap: 1 }}>
            {connected ? (
              <>
                <Button variant="outlined" color="error" size="small" onClick={onDisconnect}>
                  Disconnect
                </Button>
                <Button variant="outlined" size="small" onClick={onSync}>
                  Sync Now
                </Button>
              </>
            ) : (
              <Button variant="contained" size="small" onClick={onConnect}>
                Connect
              </Button>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function Integrations() {
  const integrations = useAppStore((s) => s.integrations);
  const setIntegrations = useAppStore((s) => s.setIntegrations);
  const [snackbar, setSnackbar] = useState("");

  useEffect(() => {
    if (!snackbar) return;
    const t = setTimeout(() => setSnackbar(""), 3000);
    return () => clearTimeout(t);
  }, [snackbar]);

  const [shopifyValues, setShopifyValues] = useState({
    shop: integrations.shopify?.shop || "",
    apiKey: integrations.shopify?.apiKey || "",
  });
  const [googleValues, setGoogleValues] = useState({
    customerId: integrations.googleAds?.customerId || "",
    refreshToken: integrations.googleAds?.refreshToken || "",
  });
  const [metaValues, setMetaValues] = useState({
    adAccountId: integrations.metaAds?.adAccountId || "",
    accessToken: integrations.metaAds?.accessToken || "",
  });

  const update = (i: IntegrationStatus) => {
    setIntegrations(i);
  };

  const connectShopify = () => {
    update({
      ...integrations,
      connected: true,
      lastSync: new Date().toISOString(),
      shopify: { shop: shopifyValues.shop, apiKey: shopifyValues.apiKey },
    });
    setSnackbar("Shopify connected");
  };

  const connectGoogle = () => {
    update({
      ...integrations,
      connected: true,
      lastSync: new Date().toISOString(),
      googleAds: {
        customerId: googleValues.customerId,
        refreshToken: googleValues.refreshToken,
      },
    });
    setSnackbar("Google Ads connected");
  };

  const connectMeta = () => {
    update({
      ...integrations,
      connected: true,
      lastSync: new Date().toISOString(),
      metaAds: {
        adAccountId: metaValues.adAccountId,
        accessToken: metaValues.accessToken,
      },
    });
    setSnackbar("Meta Ads connected");
  };

  // Disconnect recomputes the top-level flag from the remaining connections
  // instead of leaving a stale `connected: true` behind.
  const disconnect = (patch: Partial<IntegrationStatus>) => {
    const next = { ...integrations, ...patch };
    const anyConnected = !!(next.shopify || next.googleAds || next.metaAds);
    update({ ...next, connected: anyConnected });
  };

  const syncNow = () => {
    update({ ...integrations, lastSync: new Date().toISOString() });
    setSnackbar("Sync complete");
  };

  const disconnectAll = () => {
    update({
      connected: false,
      lastSync: undefined,
      shopify: undefined,
      googleAds: undefined,
      metaAds: undefined,
    });
    setSnackbar("All integrations disconnected");
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Integrations
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Connect your stores and ad platforms
        </Typography>
      </Box>

      {integrations.lastSync && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Last synced: {new Date(integrations.lastSync).toLocaleString()}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: 2,
        }}
      >
        <IntegrationCard
          title="Shopify"
          description="Sync products, orders, and inventory from your Shopify store."
          connected={!!integrations.shopify}
          fields={[
            { key: "shop", label: "Shop Domain (e.g., dreamzhub.myshopify.com)" },
            { key: "apiKey", label: "API Key", type: "password" },
          ]}
          values={shopifyValues}
          onChange={(k, v) => setShopifyValues({ ...shopifyValues, [k]: v })}
          onConnect={connectShopify}
          onDisconnect={() => disconnect({ shopify: undefined })}
          onSync={syncNow}
        />

        <IntegrationCard
          title="Google Ads"
          description="Import campaign data, track ROAS, and optimize ad spend."
          connected={!!integrations.googleAds}
          fields={[
            { key: "customerId", label: "Customer ID (without dashes)" },
            { key: "refreshToken", label: "Refresh Token", type: "password" },
          ]}
          values={googleValues}
          onChange={(k, v) => setGoogleValues({ ...googleValues, [k]: v })}
          onConnect={connectGoogle}
          onDisconnect={() => disconnect({ googleAds: undefined })}
          onSync={syncNow}
        />

        <IntegrationCard
          title="Meta Ads"
          description="Track Facebook and Instagram ad performance and conversions."
          connected={!!integrations.metaAds}
          fields={[
            { key: "adAccountId", label: "Ad Account ID" },
            { key: "accessToken", label: "Access Token", type: "password" },
          ]}
          values={metaValues}
          onChange={(k, v) => setMetaValues({ ...metaValues, [k]: v })}
          onConnect={connectMeta}
          onDisconnect={() => disconnect({ metaAds: undefined })}
          onSync={syncNow}
        />
      </Box>

      {integrations.connected && (
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Button variant="outlined" color="error" size="small" onClick={disconnectAll}>
            Disconnect All
          </Button>
        </Box>
      )}

      {snackbar && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {snackbar}
        </Alert>
      )}
    </Box>
  );
}
