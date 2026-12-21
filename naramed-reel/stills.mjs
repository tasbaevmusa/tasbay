import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const root = process.argv[2];
const frames = process.argv.slice(3).map(Number);
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'NaramedReel', browserExecutable});
for (const frame of frames) {
  await renderStill({serveUrl, composition, frame, output: path.join(root, `out/f${frame}.png`), scale: 0.5, browserExecutable});
  console.log('ok', frame);
}
