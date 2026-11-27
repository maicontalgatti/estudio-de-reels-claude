#!/usr/bin/env node
// Verificação do estúdio permanente de vídeo. NÃO reinstala nada por padrão.
//
//   node studio/video/scripts/verificar-ambiente.mjs            → só verifica (≈1 s, offline)
//   node studio/video/scripts/verificar-ambiente.mjs --reparar  → instala SOMENTE o que faltar (npm ci a partir dos lockfiles)
//
// O ambiente é instalado uma única vez, dentro do workspace:
//   studio/node_modules                         playwright-core (QA: decodifica o MP4 final no Chrome)
//   studio/video/node_modules                   Remotion, React, TypeScript (versões exatas, com package-lock)
//   studio/video/node_modules/.remotion/        Chrome Headless Shell do Remotion (baixado uma vez)
//   @remotion/compositor-win32-x64-msvc         ffmpeg.exe / ffprobe.exe
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {CHROME, COMPOSITOR, EXE} from './plataforma.mjs';

const video = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const studio = path.resolve(video, '..');
const marketing = path.resolve(studio, '..');
const reparar = process.argv.includes('--reparar');
const silencioso = process.argv.includes('--silencioso');

const checks = [];
const add = (grupo, nome, ok, dica = '', reparo = null) => checks.push({grupo, nome, ok, dica, reparo});
const exists = (...p) => fs.existsSync(path.join(...p));

// Node
const [maj] = process.versions.node.split('.').map(Number);
add('sistema', `Node ${process.versions.node} (≥ 20)`, maj >= 20, 'Instale Node 20+.');

// Dependências exatas declaradas = instaladas
const conferirDeps = (dir, rotulo) => {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const deps = {...pkg.dependencies, ...pkg.devDependencies};
  const faltando = [];
  for (const [d, v] of Object.entries(deps)) {
    const p = path.join(dir, 'node_modules', d, 'package.json');
    if (!fs.existsSync(p) || JSON.parse(fs.readFileSync(p, 'utf8')).version !== v) faltando.push(`${d}@${v}`);
  }
  add('dependências', `${rotulo}: ${Object.keys(deps).length} pacotes nas versões fixadas`, faltando.length === 0, faltando.length ? `faltando/divergente: ${faltando.join(', ')}` : '', faltando.length ? () => execFileSync('npm', ['ci', '--prefer-offline', '--no-audit', '--no-fund'], {cwd: dir, stdio: 'inherit', shell: true}) : null);
};
conferirDeps(studio, 'QA (studio/: playwright-core)');
conferirDeps(video, 'vídeo (studio/video/)');

// Binários e navegadores
const comp = path.join(video, 'node_modules', ...COMPOSITOR.split('/'));
add('binários', 'FFmpeg/FFprobe do Remotion', exists(comp, 'ffmpeg' + EXE) && exists(comp, 'ffprobe' + EXE), 'Rode com --reparar.');
const shellDir = path.join(video, 'node_modules', '.remotion', 'chrome-headless-shell');
add('binários', 'Chrome Headless Shell (render de vídeo)', exists(shellDir), 'Será baixado uma única vez.', async () => {
  const {ensureBrowser} = await import('@remotion/renderer');
  await ensureBrowser();
});
add('binários', 'Google Chrome do sistema (QA de vídeo)', !!CHROME, 'Instale o Google Chrome ou ajuste CHROME_PATH.');

// Recursos de marca (src/marca.json, gerado pela skill criar-estudio)
const marca = JSON.parse(fs.readFileSync(path.join(video, 'src', 'marca.json'), 'utf8'));
add('configuração', `src/marca.json: "${marca.nome}"`, marca.nome && marca.nome !== 'Sua Marca', 'Ainda é o exemplo neutro: responda QUESTIONARIO.md e rode a skill criar-estudio.');
for (const [familia, arquivo] of marca.fontes.arquivos ?? []) add('marca', `fonte ${familia} (${arquivo})`, exists(video, 'public', 'fonts', arquivo), 'Coloque o .woff2 em studio/video/public/fonts/.');
for (const [k, f] of Object.entries(marca.logos ?? {})) if (f) add('marca', `logo ${k} (${f})`, exists(video, 'public', f), 'Coloque o arquivo do logo em studio/video/public/.');

// Skills e memória do estúdio
add('skills', 'skill criar-estudio (bootstrap)', exists(marketing, '.claude', 'skills', 'criar-estudio', 'SKILL.md'), 'Faltando: clone o repositório de novo.');
const skillMarca = fs.existsSync(path.join(marketing, '.claude', 'skills')) ? fs.readdirSync(path.join(marketing, '.claude', 'skills')).filter((d) => d.endsWith('-reels')) : [];
add('configuração', `skill da marca (${skillMarca.join(', ') || 'ainda não gerada'})`, skillMarca.length > 0, 'Gerada pela skill criar-estudio depois do questionário.');
for (const f of ['preferencias.md', 'historico.md', path.join('studio', 'EVOLUCAO.md')])
  add('configuração', f, exists(marketing, f), 'Criado pela skill criar-estudio.');

// Narração local (opcional)
let voz = false;
try {
  voz = execFileSync('powershell', ['-NoProfile', '-Command', 'Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices() | % { $_.VoiceInfo.Culture.Name }'], {timeout: 15000}).toString().includes('pt-BR');
} catch {}
add('opcional', 'voz pt-BR do Windows (narração de rascunho)', voz, 'Sem voz pt-BR: narração local indisponível (não bloqueia).');

// Vozes neurais locais (Piper + Kokoro, opcionais) — instaladas em studio/video/vozes/
const V = path.join(video, 'vozes');
add('opcional', 'vozes: ambiente Python local (venv com piper-tts + kokoro-onnx)', fs.existsSync(path.join(V, 'venv', process.platform === 'win32' ? 'Scripts' : 'bin', process.platform === 'win32' ? 'python.exe' : 'python')) && fs.existsSync(path.join(V, 'venv')) && fs.existsSync(path.join(V, 'venv')), 'Recriar: cd studio/video/vozes && python -m venv venv && venv\\Scripts\\python -m pip install piper-tts kokoro-onnx soundfile');
add('opcional', 'vozes: modelos Piper pt-BR (faber, cadu, jeff)', ['faber', 'cadu', 'jeff'].every((v) => fs.existsSync(path.join(V, 'piper', 'vozes', `pt_BR-${v}-medium.onnx`))), 'Baixar de huggingface.co/rhasspy/piper-voices (pt/pt_BR/<voz>/medium).');
add('opcional', 'vozes: modelo Kokoro (kokoro-v1.0.onnx + voices-v1.0.bin)', ['kokoro-v1.0.onnx', 'voices-v1.0.bin'].every((f) => fs.existsSync(path.join(V, 'kokoro', f))), 'Baixar de github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0).');
add('opcional', 'Voice Studio (studio/voz: servidor, interface, catálogo, preços)', ['servidor.mjs', 'gemini.mjs', 'direcao.mjs', 'catalogo.json', 'precos.json', 'ui/index.html'].every((f) => fs.existsSync(path.join(studio, 'voz', f))), 'Arquivos do Voice Studio ausentes em studio/voz/.');
add('opcional', 'Voice Studio: chave GEMINI_API_KEY (ambiente ou studio/voz/.env)', !!process.env.GEMINI_API_KEY || (fs.existsSync(path.join(studio, 'voz', '.env')) && /GEMINI_API_KEY\s*=\s*\S+/.test(fs.readFileSync(path.join(studio, 'voz', '.env'), 'utf8')) && !/cole_sua_chave/.test(fs.readFileSync(path.join(studio, 'voz', '.env'), 'utf8'))), 'Crie studio/voz/.env com GEMINI_API_KEY=... (copie de .env.exemplo).');
add('opcional', 'sincronia de legendas: faster-whisper no venv de vozes', fs.existsSync(path.join(V, 'venv')), 'Instalar: studio\\video\\vozes\\venv\\Scripts\\python -m pip install faster-whisper (sem isso as legendas ficam estimadas).');
add('opcional', 'vozes: catálogo vozes.json', fs.existsSync(path.join(V, 'vozes.json')), 'Catálogo ausente em studio/video/vozes/vozes.json.');

// Execução
const naoBloqueia = (g) => g === 'opcional' || g === 'configuração';
const bloqueantes = checks.filter((c) => !c.ok && !naoBloqueia(c.grupo));
const pendentesConfig = checks.filter((c) => !c.ok && c.grupo === 'configuração');
if (reparar && bloqueantes.length) {
  for (const c of bloqueantes) {
    if (!c.reparo) continue;
    console.log(`↻ reparando: ${c.nome}`);
    await c.reparo();
  }
  console.log('Reparo concluído. Rode a verificação novamente.');
  process.exit(0);
}
if (!silencioso || bloqueantes.length) {
  let g = '';
  for (const c of checks) {
    if (c.grupo !== g) console.log(`\n[${(g = c.grupo)}]`);
    console.log(`  ${c.ok ? '✓' : c.grupo === 'opcional' ? '–' : c.grupo === 'configuração' ? '○' : '✗'} ${c.nome}${c.ok ? '' : `  → ${c.dica}`}`);
  }
  console.log(
    bloqueantes.length
      ? `\n${bloqueantes.length} item(ns) faltando. Rode: node studio/video/scripts/verificar-ambiente.mjs --reparar`
      : pendentesConfig.length
        ? '\nInstalação OK. Próximo passo: responda o QUESTIONARIO.md e peça ao Claude "crie meu estúdio" (skill criar-estudio).'
        : '\nEstúdio pronto. Nada a instalar.',
  );
}
process.exit(bloqueantes.length ? 1 : 0);
