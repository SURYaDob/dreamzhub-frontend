import { Stack, TextField, Button } from "@mui/material";
import { Clear } from "@mui/icons-material";

export interface DateRange {
  from: string;
  to: string;
}

interface DateRangeFilterProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  const hasFilter = value.from || value.to;

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <TextField
        label="From"
        type="date"
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
        value={value.from}
        onChange={(e) => onChange({ ...value, from: e.target.value })}
        sx={{ width: 160 }}
      />
      <TextField
        label="To"
        type="date"
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
        value={value.to}
        onChange={(e) => onChange({ ...value, to: e.target.value })}
        sx={{ width: 160 }}
      />
      {hasFilter && (
        <Button
          size="small"
          startIcon={<Clear />}
          onClick={() => onChange({ from: "", to: "" })}
        >
          Clear
        </Button>
      )}
    </Stack>
  );
}

export function isInDateRange(dateStr: string, range: DateRange): boolean {
  if (!range.from && !range.to) return true;
  const d = new Date(dateStr);
  if (range.from && d < new Date(range.from)) return false;
  if (range.to && d > new Date(range.to + "T23:59:59")) return false;
  return true;
}
