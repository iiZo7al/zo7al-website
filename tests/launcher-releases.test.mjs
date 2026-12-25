import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_RELEASE, PLATFORMS, PLATFORM_FILES, detectPlatform, pickRelease } from '../src/components/launcher/releases.ts';

const asset = (name) => ({ name, browser_download_url: `https://github.com/iiZo7al/zo7al-launcher/releases/download/v2.0.0/${name}` });

test('each device gets its own file, never a signature or an update archive', () => {
  const names = [
    'latest.json', 'Zo7al-Launcher-Setup-2.0.0.exe.sig', 'Zo7al-Launcher-Linux-2.0.0.AppImage.sig', 'Zo7al-Launcher-Linux-2.0.0.deb.sig',
    'Zo7al-Launcher-Mac-Apple-Silicon-2.0.0.app.tar.gz', 'Zo7al-Launcher-Mac-Intel-2.0.0.app.tar.gz', 'Zo7al-Launcher-Sources-2.0.0.zip',
    ...Object.values(FALLBACK_RELEASE.files).map((url) => url.split('/').pop()),
  ];
  assert.deepEqual(pickRelease({ tag_name: 'v2.0.0', assets: names.map(asset) }), FALLBACK_RELEASE);
  for (const p of PLATFORMS) for (const f of PLATFORM_FILES[p]) assert.ok(FALLBACK_RELEASE.files[f]);
});

test('a release without files, or with links outside GitHub, is refused', () => {
  assert.equal(pickRelease({ tag_name: 'v3.0.0', assets: [] }), null);
  assert.equal(pickRelease({ tag_name: 'v3.0.0', assets: [{ name: 'a.exe', browser_download_url: 'https://evil.example/a.exe' }] }), null);
});

test('a cached answer older than the built-in links is ignored', () => {
  assert.equal(pickRelease({ tag_name: 'v1.5.0', assets: [asset('Zo7al-Launcher-Setup-1.5.0.exe')] }), null);
});

test('a newer release wins, and a device it has no file for keeps its last one', () => {
  const newer = pickRelease({ tag_name: 'v2.10.0', assets: [asset('Zo7al-Launcher-Setup-2.10.0.exe')] });
  assert.equal(newer.version, '2.10.0');
  assert.match(newer.files.windows, /Setup-2\.10\.0\.exe$/);
  assert.equal(newer.files.android, FALLBACK_RELEASE.files.android);
});

test('devices are recognised from the browser', () => {
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
  assert.equal(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0'), 'windows');
  assert.equal(detectPlatform('Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/140.0 Mobile'), 'android');
  assert.equal(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'), 'ios');
  assert.equal(detectPlatform(mac), 'mac');
  assert.equal(detectPlatform(mac, 5), 'ios');
  assert.equal(detectPlatform('Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0'), 'linux');
  assert.equal(detectPlatform('Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) Chrome/140.0'), null);
  assert.equal(detectPlatform(''), null);
});
