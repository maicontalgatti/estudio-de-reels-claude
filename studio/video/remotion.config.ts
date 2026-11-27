import {Config} from '@remotion/cli/config';

// Usado pelo Remotion Studio / CLI. O pipeline de produção (scripts/produzir.mjs) define as mesmas opções via API.
Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setOverwriteOutput(true);
