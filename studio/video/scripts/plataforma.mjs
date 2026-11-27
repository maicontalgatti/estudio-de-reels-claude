import fs from 'node:fs';

/** Chrome do sistema (QA de vídeo). Ajuste com a variável CHROME_PATH se estiver em outro lugar. */
export const CHROME = process.env.CHROME_PATH ?? [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => fs.existsSync(p));
/** Pasta do compositor do Remotion (traz ffmpeg/ffprobe) para esta plataforma. */
export const COMPOSITOR = '@remotion/compositor-' + (process.platform === 'win32' ? 'win32-x64-msvc' : process.platform === 'darwin' ? (process.arch === 'arm64' ? 'darwin-arm64' : 'darwin-x64') : process.arch === 'arm64' ? 'linux-arm64-gnu' : 'linux-x64-gnu');
export const EXE = process.platform === 'win32' ? '.exe' : '';
