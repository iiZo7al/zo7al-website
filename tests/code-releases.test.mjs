import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLATFORMS, PLATFORM_FILES } from '../src/components/launcher/releases.ts';
import { pickCodeRelease } from '../src/components/code/releases.ts';

const base = 'https://github.com/iiZo7al/zo7al-code/releases/download/v0.2.0/';
const asset = (name) => ({ name, browser_download_url: base + name });

test('each device gets its own Zo7al Code file, never a signature or an update archive', () => {
  const release = pickCodeRelease({ tag_name: 'v0.2.0', assets: [
    'latest.json', 'Zo7al-Code-Setup-0.2.0.exe.sig', 'Zo7al-Code-Linux-0.2.0.AppImage.sig', 'Zo7al-Code-Linux-0.2.0.deb.sig',
    'Zo7al-Code-Mac-Apple-Silicon-0.2.0.app.tar.gz', 'Zo7al-Code-Mac-Intel-0.2.0.app.tar.gz',
    'Zo7al-Code-Setup-0.2.0.exe', 'Zo7al-Code-Mac-Apple-Silicon-0.2.0.zip', 'Zo7al-Code-Mac-Intel-0.2.0.zip',
    'Zo7al-Code-Linux-0.2.0.AppImage', 'Zo7al-Code-Linux-0.2.0.deb', 'Zo7al-Code-Android-0.2.0.apk', 'Zo7al-Code-iPhone-0.2.0.ipa',
  ].map(asset) });
  assert.equal(release.version, '0.2.0');
  assert.deepEqual(release.files, {
    windows: `${base}Zo7al-Code-Setup-0.2.0.exe`, android: `${base}Zo7al-Code-Android-0.2.0.apk`, ios: `${base}Zo7al-Code-iPhone-0.2.0.ipa`,
    macArm: `${base}Zo7al-Code-Mac-Apple-Silicon-0.2.0.zip`, macIntel: `${base}Zo7al-Code-Mac-Intel-0.2.0.zip`,
    appImage: `${base}Zo7al-Code-Linux-0.2.0.AppImage`, deb: `${base}Zo7al-Code-Linux-0.2.0.deb`,
  });
  for (const p of PLATFORMS) for (const f of PLATFORM_FILES[p]) assert.ok(release.files[f]);
});

test('without files, or with links outside GitHub, there is no release', () => {
  assert.equal(pickCodeRelease({ tag_name: 'v0.2.0', assets: [] }), null);
  assert.equal(pickCodeRelease({ tag_name: 'v0.2.0', assets: [{ name: 'a.apk', browser_download_url: 'https://evil.example/a.apk' }] }), null);
});
