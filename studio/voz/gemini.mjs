// Cliente Gemini TTS (Interactions API) do Voice Studio — sem dependências (fetch nativo do Node).
// Doc conferida em 26/11/2026: https://aistudio.google.com/docs/speech-generation · preços: https://aistudio.google.com/docs/pricing
// A chave fica SÓ no servidor local (variável GEMINI_API_KEY ou studio/voz/.env) — nunca vai para o navegador.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const DIR = path.dirname(fileURLToPath(import.meta.url));
export const MARKETING = path.resolve(DIR, '..', '..');
const API = 'https://generativelanguage.googleapis.com/v1beta';

export function chave() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const env = path.join(DIR, '.env');
  if (fs.existsSync(env)) {
    const m = fs.readFileSync(env, 'utf8').match(/^\s*GEMINI_API_KEY\s*=\s*"?([^"\r\n]+)"?/m);
    if (m) return m[1].trim();
  }
  return null;
}

export const lerJson = (f, padrao) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : padrao);
export const gravarJson = (f, v) => {
  fs.mkdirSync(path.dirname(f), {recursive: true});
  fs.writeFileSync(f, JSON.stringify(v, null, 1) + '\n');
};

export const precos = () => lerJson(path.join(DIR, 'precos.json'));

/** Preço vigente (USD por 1M tokens) do modelo na data. */
export function precoVigente(modelo, data = new Date()) {
  const m = precos().modelos[modelo];
  if (!m) throw new Error(`modelo sem preço cadastrado: ${modelo}`);
  const faixa = m.faixas.find((f) => (!f.ate || data <= new Date(f.ate + 'T23:59:59')) && (!f.de || data >= new Date(f.de)));
  return {...faixa, gratis: m.nivelGratuito};
}

/** Estimativa ANTES de gerar: tokens de entrada (≈ 4 caracteres/token) e de saída (25 tokens/s de áudio). */
export function estimar({modelo, texto, estilo = '', velocidade = 5}) {
  const p = precoVigente(modelo);
  const tokensEntrada = Math.ceil((texto.length + estilo.length) / 4) + 20;
  const palavras = texto.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const pps = 2.5 * (0.8 + (velocidade / 10) * 0.5); // palavras/segundo conforme a velocidade pedida (0–10)
  const segundos = palavras / pps + 0.6;
  const tokensSaida = Math.ceil(segundos * precos().tokensPorSegundoAudio);
  const usd = (tokensEntrada * p.entrada + tokensSaida * p.saida) / 1e6;
  return {modelo, tokensEntrada, tokensSaida, segundos: +segundos.toFixed(1), usd: +usd.toFixed(5), precoEntrada: p.entrada, precoSaida: p.saida, nivelGratuito: p.gratis};
}

/** Custo real a partir do `usage` devolvido pela API. */
export function custoReal(modelo, usage = {}) {
  const p = precoVigente(modelo);
  const ent = usage.total_input_tokens ?? 0;
  const sai = usage.total_output_tokens ?? 0;
  return {tokensEntrada: ent, tokensSaida: sai, usd: +((ent * p.entrada + sai * p.saida) / 1e6).toFixed(5)};
}

export const hash = (o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12);

async function chamar(metodo, url, corpo) {
  const k = chave();
  if (!k) throw Object.assign(new Error('Chave GEMINI_API_KEY não configurada (crie studio/voz/.env com GEMINI_API_KEY=...).'), {status: 401});
  const r = await fetch(url, {method: metodo, headers: {'x-goog-api-key': k, 'Content-Type': 'application/json'}, body: corpo ? JSON.stringify(corpo) : undefined});
  const txt = await r.text();
  let json;
  try {
    json = JSON.parse(txt);
  } catch {
    json = {raw: txt};
  }
  if (!r.ok) throw Object.assign(new Error(json?.error?.message ?? `HTTP ${r.status}`), {status: r.status, detalhe: json});
  return json;
}

/**
 * Gera fala. Devolve {wav: Buffer, usage, pedido}. O idioma é detectado automaticamente pelo modelo;
 * tentamos `language: "pt-BR"` e, se a API recusar o campo, repetimos sem ele.
 */
export async function sintetizar({modelo, voz, texto, estilo}) {
  const conteudo = {type: 'text', text: texto};
  if (estilo && estilo.trim()) conteudo.annotations = [{type: 'speech_metadata', style: estilo.trim()}];
  const corpo = (comIdioma) => ({
    model: modelo,
    stream: false,
    input: [{type: 'user_input', content: [conteudo]}],
    response_format: {type: 'audio', mime_type: 'audio/wav'},
    generation_config: {speech_config: [{voice: voz, ...(comIdioma ? {language: 'pt-BR'} : {})}]},
  });
  let resp;
  try {
    resp = await chamar('POST', `${API}/interactions`, corpo(true));
  } catch (e) {
    if (e.status === 400 && /language/i.test(e.message)) resp = await chamar('POST', `${API}/interactions`, corpo(false));
    else throw e;
  }
  const audio = (resp.steps ?? [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === 'audio')
    .pop();
  if (!audio?.data) throw new Error('A API não devolveu áudio (resposta sem steps[].content[type=audio]).');
  let wav = Buffer.from(audio.data, 'base64');
  if (wav.toString('ascii', 0, 4) !== 'RIFF') wav = pcmParaWav(wav, audio.sample_rate ?? 24000, audio.channels ?? 1);
  return {wav, usage: resp.usage ?? {}, pedido: corpo(false)};
}

export function pcmParaWav(pcm, sr = 24000, ch = 1) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(ch, 22);
  h.writeUInt32LE(sr, 24);
  h.writeUInt32LE(sr * ch * 2, 28);
  h.writeUInt16LE(ch * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Lista o catálogo de vozes da API (prebuilt). Paginado. */
export async function listarVozesApi() {
  const out = [];
  let token = '';
  for (let i = 0; i < 20; i++) {
    const q = new URLSearchParams({type: 'prebuilt', page_size: '1000', ...(token ? {page_token: token} : {})});
    const r = await chamar('GET', `${API}/voices?${q}`);
    out.push(...(r.voices ?? []));
    token = r.next_page_token;
    if (!token) break;
  }
  return out;
}

// ───────────── cache local de amostras (ouvir de novo não consome a API) ─────────────
export const DIR_AMOSTRAS = path.join(DIR, 'amostras');
const INDICE = path.join(DIR_AMOSTRAS, 'indice.json');
export const indice = () => lerJson(INDICE, {});
export const chaveAmostra = ({modelo, voz, texto, estilo}) => hash({modelo, voz, texto: texto.trim(), estilo: (estilo ?? '').trim()});

/** Gera (ou reaproveita do cache) e registra custo real no livro-caixa. */
export async function amostra({modelo, voz, texto, estilo, direcao, origem = 'voice-studio'}) {
  const id = chaveAmostra({modelo, voz, texto, estilo});
  const idx = indice();
  if (idx[id] && fs.existsSync(path.join(DIR_AMOSTRAS, idx[id].arquivo))) return {...idx[id], cache: true};
  const {wav, usage} = await sintetizar({modelo, voz, texto, estilo});
  const arquivo = `${voz}-${id}.wav`;
  fs.mkdirSync(DIR_AMOSTRAS, {recursive: true});
  fs.writeFileSync(path.join(DIR_AMOSTRAS, arquivo), wav);
  const custo = custoReal(modelo, usage);
  const reg = {id, arquivo, voz, modelo, texto, estilo, direcao, usage, custo, segundos: +((wav.length - 44) / 48000).toFixed(2), criadoEm: new Date().toISOString(), origem};
  idx[id] = reg;
  gravarJson(INDICE, idx);
  registrarCusto(reg);
  return {...reg, cache: false};
}

export const LIVRO = path.join(DIR, 'custos.json');
export function registrarCusto(reg) {
  const l = lerJson(LIVRO, {totalUsd: 0, chamadas: []});
  l.chamadas.push({quando: reg.criadoEm, voz: reg.voz, modelo: reg.modelo, origem: reg.origem, tokensEntrada: reg.custo.tokensEntrada, tokensSaida: reg.custo.tokensSaida, usd: reg.custo.usd});
  l.totalUsd = +(l.totalUsd + reg.custo.usd).toFixed(5);
  gravarJson(LIVRO, l);
}

// ───────────── perfis permanentes de voz ─────────────
export const PERFIS = path.join(MARKETING, 'marca', 'vozes', 'perfis.json');
export const perfis = () => lerJson(PERFIS, {'//': 'Perfis permanentes de voz. Definidos pela pessoa dona da marca no Voice Studio (studio/voz). Usados por sincronizar.mjs --voz e pelas skills.', perfis: {}});
