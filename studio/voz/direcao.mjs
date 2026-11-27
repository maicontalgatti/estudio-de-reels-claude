// Direção artística → instrução de estilo do Gemini TTS (speech_metadata.style).
// Usado no navegador (Voice Studio) e no Node (sincronizar.mjs). A instrução vai em inglês porque é o idioma
// dos exemplos oficiais; o texto narrado continua em português e o sotaque pedido é brasileiro.

export const EIXOS = [
  {id: 'sarcasmo', rotulo: 'Sarcasmo', min: 'nenhum', max: 'ácido'},
  {id: 'humor', rotulo: 'Humor', min: 'sério', max: 'comédia'},
  {id: 'emocao', rotulo: 'Emoção', min: 'contida', max: 'exagerada'},
  {id: 'velocidade', rotulo: 'Velocidade', min: 'lenta', max: 'rápida'},
  {id: 'naturalidade', rotulo: 'Naturalidade', min: 'locução', max: 'conversa'},
  {id: 'pausas', rotulo: 'Pausas dramáticas', min: 'corridas', max: 'marcadas'},
  {id: 'entonacao', rotulo: 'Entonação', min: 'plana', max: 'expressiva'},
];

export const PRESETS = {
  storytelling: {nome: 'Storytelling com humor', sarcasmo: 5, humor: 7, emocao: 6, velocidade: 6, naturalidade: 8, pausas: 6, entonacao: 7, extras: 'storyteller of a short social video, like a friend telling a story'},
  institucional: {nome: 'Institucional', sarcasmo: 0, humor: 2, emocao: 4, velocidade: 5, naturalidade: 6, pausas: 4, entonacao: 5, extras: 'confident, modern tech brand narrator'},
  neutro: {nome: 'Neutro (sem direção)', sarcasmo: 0, humor: 0, emocao: 0, velocidade: 5, naturalidade: 5, pausas: 5, entonacao: 5, extras: '', vazio: true},
};

const nivel = (v, frases) => frases[Math.min(frases.length - 1, Math.floor((v / 10.0001) * frases.length))];

/** Monta a instrução de estilo a partir dos eixos (0–10). `vazio` = sem instrução (teste recomendado pela doc). */
export function montarEstilo(d) {
  if (d.vazio) return '';
  const p = ['Native Brazilian Portuguese speaker with a natural accent from Brazil'];
  const s = nivel(d.sarcasmo, ['', 'a hint of irony', 'noticeably sarcastic, dry ironic delivery', 'heavily sarcastic, deadpan and ironic, mocking tone']);
  const h = nivel(d.humor, ['serious', 'light and friendly', 'playful and humorous', 'comedic, with comic timing on punchlines']);
  const e = nivel(d.emocao, ['emotionally restrained', 'warm and engaged', 'expressive and lively', 'very dramatic and exaggerated emotions']);
  const v = nivel(d.velocidade, ['speaking slowly', 'relaxed pace', 'brisk pace', 'speaking rapidly, energetic social-media pace']);
  const n = nivel(d.naturalidade, ['polished announcer voice', 'clear narrator', 'natural and conversational', 'very casual, like talking to a friend, never robotic']);
  const pa = nivel(d.pausas, ['continuous flow with minimal pauses', 'short natural pauses', 'clear pauses between ideas', 'dramatic pauses before punchlines and twists']);
  const en = nivel(d.entonacao, ['flat, monotone intonation', 'moderate intonation', 'varied intonation', 'wide, playful pitch variation']);
  [h, s, e, v, n, pa, en].filter(Boolean).forEach((x) => p.push(x));
  if (d.extras && d.extras.trim()) p.push(d.extras.trim());
  return p.join('; ') + '.';
}
