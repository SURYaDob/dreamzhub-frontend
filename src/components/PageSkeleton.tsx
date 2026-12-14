import { Box, Skeleton, Stack, Card, CardContent } from "@mui/material";

export default function PageSkeleton() {
  return (
    <Box>
      <Skeleton variant="text" width={200} height={32} sx={{ mb: 1 }} />
      <Skeleton variant="text" width={300} height={20} sx={{ mb: 3 }} />

      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} sx={{ flex: 1 }}>
            <CardContent>
              <Skeleton variant="text" width="60%" height={16} />
              <Skeleton variant="text" width="40%" height={28} sx={{ mt: 0.5 }} />
              <Skeleton variant="rectangular" width="100%" height={40} sx={{ mt: 1, borderRadius: 1 }} />
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Card>
        <CardContent>
          <Skeleton variant="text" width="30%" height={24} sx={{ mb: 2 }} />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" width="100%" height={40} sx={{ mb: 0.5, borderRadius: 0.5 }} />
          ))}
        </CardContent>
      </Card>
    </Box>
  );
}
