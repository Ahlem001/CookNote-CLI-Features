import type { ShoppingItem } from '@/types';

export type ShoppingGroup = ShoppingItem & { memberIds: string[] };

function normalize(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('fr');
}

export function groupShopping(items: readonly ShoppingItem[]): ShoppingGroup[] {
  const groups = new Map<string, ShoppingGroup>();
  for (const item of items) {
    const key = JSON.stringify([normalize(item.name), normalize(item.unit)]);
    const group = groups.get(key);
    if (group) {
      group.quantity += item.quantity;
      group.checked = group.checked && item.checked;
      group.memberIds.push(item.id);
    } else {
      groups.set(key, { ...item, id: key, memberIds: [item.id] });
    }
  }
  return [...groups.values()].map(group => ({ ...group, quantity: Math.round(group.quantity * 100) / 100 }));
}

