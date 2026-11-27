import {loadFont} from '@remotion/fonts';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import marca from '../marca.json';

// Fontes da marca: arquivos .woff2 em public/fonts/, listados em src/marca.json → fontes.arquivos
// como [família, arquivo, peso]. Sem arquivos listados, valem as fontes do sistema (fallback do brand.ts).
const faces = (marca.fontes.arquivos ?? []) as Array<[string, string, string]>;

if (faces.length) {
  const handle = delayRender('Carregando fontes da marca');
  Promise.all(faces.map(([family, file, weight]) => loadFont({family, url: staticFile(`fonts/${file}`), weight})))
    .then(() => continueRender(handle))
    .catch((err) => cancelRender(err));
}

export const FONTES_CARREGADAS = true;
