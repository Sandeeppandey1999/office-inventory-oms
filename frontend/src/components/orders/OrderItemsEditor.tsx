import { Box, Button, IconButton, MenuItem, TextField, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import AddIcon from '@mui/icons-material/Add';
import type { Item } from '../../types/item';

export interface ItemRow {
  itemId: number | '';
  quantity: number;
}

interface Props {
  rows: ItemRow[];
  catalog: Item[];
  onChange: (rows: ItemRow[]) => void;
}

export default function OrderItemsEditor({ rows, catalog, onChange }: Props) {
  function updateRow(index: number, patch: Partial<ItemRow>) {
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function removeRow(index: number) {
    onChange(rows.filter((_, i) => i !== index));
  }

  function addRow() {
    onChange([...rows, { itemId: '', quantity: 1 }]);
  }

  function availableOptions(currentItemId: number | '') {
    const selectedElsewhere = new Set(rows.map((r) => r.itemId).filter((id) => id !== '' && id !== currentItemId));
    return catalog.filter((item) => !selectedElsewhere.has(item.id));
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {rows.length === 0 && (
        <Typography color="text.secondary" variant="body2">
          No items added yet.
        </Typography>
      )}
      {rows.map((row, index) => (
        <Box key={index} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            select
            label="Item"
            value={row.itemId}
            onChange={(e) => updateRow(index, { itemId: Number(e.target.value) })}
            sx={{ flexGrow: 1 }}
            size="small"
          >
            {availableOptions(row.itemId).map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Quantity"
            type="number"
            value={row.quantity}
            onChange={(e) => updateRow(index, { quantity: Math.max(1, Number(e.target.value)) })}
            slotProps={{ htmlInput: { min: 1 } }}
            sx={{ width: 120 }}
            size="small"
          />
          <IconButton aria-label="Remove item" onClick={() => removeRow(index)}>
            <DeleteOutlineIcon />
          </IconButton>
        </Box>
      ))}
      <Button startIcon={<AddIcon />} onClick={addRow} sx={{ alignSelf: 'flex-start' }} disabled={rows.length >= catalog.length}>
        Add Item
      </Button>
    </Box>
  );
}
