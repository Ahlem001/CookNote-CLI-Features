import { pick, saveDocuments, keepLocalCopy, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import { Dirs, FileSystem } from 'react-native-file-access';
import type { Recipe } from '@/types';
import { decodeRecipeFile, encodeRecipeFile } from '@/utils/portableRecipe';

export function isTransferCancellation(error: unknown) {
  return isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED;
}

export async function importRecipeFile() {
  const [selected] = await pick({ allowMultiSelection: false });
  if (!selected || (selected.size !== null && selected.size > 1024 * 1024)) throw new Error('Fichier JSON trop volumineux.');
  const [copy] = await keepLocalCopy({
    destination: 'cachesDirectory', files: [{ uri: selected.uri, fileName: 'cooknote-import.json' }],
  });
  if (copy.status !== 'success') throw new Error('Impossible de lire le fichier sélectionné.');
  const path = decodeURI(copy.localUri).replace(/^file:\/\//, '');
  try {
    const details = await FileSystem.stat(path);
    if (details.size > 1024 * 1024) throw new Error('Fichier JSON trop volumineux.');
    return decodeRecipeFile(await FileSystem.readFile(path, 'utf8'));
  } finally {
    await FileSystem.unlink(path).catch(() => {});
  }
}

export async function exportRecipeFile(recipes: readonly Recipe[]) {
  if (!recipes.length) throw new Error('Il n’y a aucune recette personnelle à exporter.');
  const path = Dirs.CacheDir + '/cooknote-recettes.json';
  const text = encodeRecipeFile(recipes);
  if (recipes.length > 100 || encodeURIComponent(text).replace(/%[0-9a-f]{2}/gi, 'X').length > 1024 * 1024) {
    throw new Error('La collection est trop volumineuse pour un seul fichier.');
  }
  await FileSystem.writeFile(path, text, 'utf8');
  try {
    const [saved] = await saveDocuments({
      sourceUris: [encodeURI('file://' + path)], mimeType: 'application/json', fileName: 'cooknote-recettes.json', copy: true,
    });
    if (saved.error) throw new Error(saved.error);
  } finally {
    await FileSystem.unlink(path).catch(() => {});
  }
}

