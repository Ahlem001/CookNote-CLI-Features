import { groupShopping, type ShoppingGroup } from '@/utils/groupShopping';
import { useMemo, useState } from 'react';
import { Alert, Pressable, SectionList, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useUserId } from '@/hooks/useUserId';
import { purchasedCount, useShoppingStore } from '@/store/useShoppingStore';
import type { ShoppingItem } from '@/types';
import { useTheme } from '@/theme';
export function Shopping() {
  const user = useUserId();
  const theme = useTheme();
  const [merged, setMerged] = useState(false);
  const { items, count, toggle, setChecked, removeChecked, clear } = useShoppingStore(useShallow(state => ({
    items: state.byUser[user], count: purchasedCount(state, user), toggle: state.toggle, setChecked: state.setChecked, removeChecked: state.removeChecked, clear: state.clear,
  })));
  const sections = useMemo(() => {
    if (merged) return items?.length ? [{ key: 'merged', title: 'Ingrédients regroupés', data: groupShopping(items) }] : [];
    const groups = (items ?? []).reduce<Record<string, { title: string; data: (ShoppingItem | ShoppingGroup)[] }>>((result, item) => {
      const group = result[item.recipeId] ?? { title: item.recipeTitle, data: [] };
      group.data.push(item);
      result[item.recipeId] = group;
      return result;
    }, {});
    return Object.entries(groups).map(([key, group]) => ({ key, ...group }));
  }, [items, merged]);
  return <AppLayout scroll={false}><SectionList sections={sections} stickySectionHeadersEnabled={false} keyExtractor={item => item.id}
    contentContainerStyle={{ padding: 18, gap: 8 }}
    ListHeaderComponent={<View style={{ gap: 10 }}>
      <Header title="Liste de courses" subtitle={count + ' / ' + (items?.length ?? 0) + ' articles achetés'} />
      <Button label={merged ? "Afficher par recette" : "Fusionner les ingrédients identiques"} secondary onPress={() => setMerged(current => !current)} />
      <Button label="Supprimer les cochés" secondary disabled={!count} onPress={() => removeChecked(user)} />
      <Button label="Tout vider" secondary disabled={!items?.length} onPress={() => Alert.alert('Vider la liste ?', 'Tous les articles seront supprimés.', [
        { text: 'Annuler', style: 'cancel' }, { text: 'Vider', style: 'destructive', onPress: () => clear(user) },
      ])} />
    </View>}
    ListEmptyComponent={<Text muted>Ajoutez les ingrédients depuis une recette.</Text>}
    renderSectionHeader={({ section }) => <Header title={section.title} />}
    renderItem={({ item }) => <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: item.checked }} onPress={() => { if ('memberIds' in item) setChecked(user, item.memberIds, !item.checked); else toggle(user, item.id); }}
      style={{ padding: 12, borderRadius: 12, backgroundColor: theme.card }}>
      <Text>{item.checked ? '☑' : '☐'}  {item.name} · {item.quantity} {item.unit}</Text>
    </Pressable>}
  /></AppLayout>;
}
