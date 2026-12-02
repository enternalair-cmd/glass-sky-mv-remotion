import { Config } from '@remotion/cli/config';
import fs from 'node:fs';
import path from 'node:path';

const localHeadless = path.resolve(
  process.cwd(),
  '.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe',
);
if (fs.existsSync(localHeadless)) {
  Config.setBrowserExecutable(localHeadless);
}

Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
