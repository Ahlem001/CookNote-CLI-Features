import { useRef, useState } from 'react';
import { Linking, Modal, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevice, useCameraPermission, useCodeScanner } from 'react-native-vision-camera';
import { launchImageLibrary } from 'react-native-image-picker';
import { Dirs, FileSystem } from 'react-native-file-access';
import { randomUUID } from 'react-native-quick-crypto';
import { Button, Text } from '@/components/atoms';
import { RecipeImage } from '@/components/molecules';
import { useTheme } from '@/theme';
async function keepPhoto(uri: string) {
  const folder = Dirs.DocumentDir + '/cooknote-photos';
  if (!(await FileSystem.exists(folder))) await FileSystem.mkdir(folder);
  const suffix = uri.match(/\.(jpe?g|png|webp|heic|heif)(?:\?.*)?$/i)?.[1] ?? 'jpg';
  const target = folder + '/' + randomUUID() + '.' + suffix;
  await FileSystem.cp(uri.startsWith('file://') ? uri.slice(7) : uri, target);
  return 'file://' + target;
}
function CameraView({ mode, close, onPhoto, onCode }: {
  mode: 'photo' | 'qr'; close: () => void; onPhoto: (photo: string) => void; onCode: (code: string) => void;
}) {
  const theme = useTheme();
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const camera = useRef<Camera>(null);
  const handling = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scanner = useCodeScanner({ codeTypes: ['qr'], onCodeScanned(codes) {
    const value = codes.find(item => !!item.value)?.value;
    if (value && !handling.current) { handling.current = true; onCode(value); }
  } });
  async function capture() {
    if (!camera.current || handling.current) return;
    handling.current = true;
    setBusy(true);
    try {
      const photo = await camera.current.takePhoto();
      onPhoto(await keepPhoto('file://' + photo.path));
    } catch { setError('Impossible d’enregistrer la photo.'); }
    finally { handling.current = false; setBusy(false); }
  }
  return <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg, padding: 16, gap: 12 }}>
    <Button label="Fermer" onPress={close} disabled={busy} secondary />
    {!hasPermission ? <>
      <Text>Autorisez l’accès à la caméra pour continuer.</Text>
      <Button label="Autoriser la caméra" onPress={() => void requestPermission().then(granted => { if (!granted) setError('Permission refusée. Vous pouvez modifier ce réglage.'); }).catch(() => setError('Permission indisponible.'))} />
      <Button label="Ouvrir les réglages" secondary onPress={() => void Linking.openSettings().catch(() => setError('Réglages indisponibles.'))} />
    </> : device ? <>
      <View style={{ flex: 1, overflow: 'hidden', borderRadius: 14 }}>
        <Camera ref={camera} device={device} isActive photo={mode === 'photo'} codeScanner={mode === 'qr' ? scanner : undefined}
          style={StyleSheet.absoluteFill} onError={event => setError(event.message)} />
      </View>
      {mode === 'photo' ? <Button label={busy ? 'Enregistrement…' : 'Prendre la photo'} disabled={busy} onPress={() => void capture()} />
        : <Text>Cadrez le QR code CookNote.</Text>}
    </> : <Text>Aucune caméra arrière disponible.</Text>}
    {!!error && <Text danger>{error}</Text>}
  </SafeAreaView>;
}
export function Scanner({ close, onCode }: { close: () => void; onCode: (code: string) => void }) {
  return <CameraView mode="qr" close={close} onCode={onCode} onPhoto={() => {}} />;
}
export function MediaPicker({ image, change }: { image: string; change: (uri: string) => void }) {
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function gallery() {
    setBusy(true);
    setError('');
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', quality: .8, selectionLimit: 1 });
      const asset = result.assets?.[0];
      if (result.errorCode) throw new Error(result.errorCode);
      if (!result.didCancel && asset?.uri) change(await keepPhoto(asset.uri));
    } catch { setError('Impossible d’ouvrir ou de copier cette image.'); }
    finally { setBusy(false); }
  }
  return <View style={{ gap: 8 }}>
    {!!image && <RecipeImage image={image} />}
    <Button label="Caméra" onPress={() => setCamera(true)} secondary disabled={busy} />
    <Button label={busy ? 'Copie en cours…' : 'Choisir dans la galerie'} onPress={() => void gallery()} secondary disabled={busy} />
    {!!error && <Text danger>{error}</Text>}
    {camera && <Modal animationType="slide" onRequestClose={() => setCamera(false)}>
      <CameraView mode="photo" close={() => setCamera(false)} onPhoto={uri => { change(uri); setCamera(false); }} onCode={() => {}} />
    </Modal>}
  </View>;
}

