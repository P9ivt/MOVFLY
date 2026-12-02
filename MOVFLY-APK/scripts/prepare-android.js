const fs = require('fs'), path = require('path');
const dir = 'android/app/src/main/java/com/movfly/app';
fs.mkdirSync(dir, { recursive: true });
for (const f of ['ExternalPlayer.java', 'MainActivity.java', 'PlayerActivity.java']) fs.copyFileSync(path.join('native', f), path.join(dir, f));
const mf = 'android/app/src/main/AndroidManifest.xml';
let x = fs.readFileSync(mf, 'utf8');
if (!x.includes('usesCleartextTraffic')) x = x.replace('<application', '<application android:usesCleartextTraffic="true"');
if (!x.includes('PlayerActivity')) x = x.replace('</application>', '    <activity android:name=".PlayerActivity" android:exported="false" android:theme="@style/AppTheme.NoActionBar" android:screenOrientation="sensorLandscape" android:configChanges="orientation|screenSize|keyboardHidden|smallestScreenSize|screenLayout|uiMode" />\n    </application>');
fs.writeFileSync(mf, x);
const g = 'android/app/build.gradle';
let b = fs.readFileSync(g, 'utf8');
if (!b.includes('media3')) {
  b = b.replace(/dependencies\s*\{/, m => m + '\n    implementation "androidx.media3:media3-exoplayer:1.3.1"\n    implementation "androidx.media3:media3-exoplayer-hls:1.3.1"\n    implementation "androidx.media3:media3-exoplayer-dash:1.3.1"\n    implementation "androidx.media3:media3-ui:1.3.1"');
  fs.writeFileSync(g, b);
}
if (!b.includes('useLegacyPackaging')) {
  b = fs.readFileSync(g, 'utf8').replace(/android\s*\{/, m => m + '\n    packaging { jniLibs { useLegacyPackaging true } }');
  fs.writeFileSync(g, b);
}
console.log('Android project prepared');
// Optional torrent engine (TorrServer) bundled as a native executable; the build continues if it can't be fetched
const isElf = b => b.length > 1e6 && b[0] === 0x7f && b[1] === 0x45 && b[2] === 0x4c && b[3] === 0x46;
(async () => {
  let assets = [];
  try {
    const r = await fetch('https://api.github.com/repos/YouROK/TorrServer/releases/latest', { headers: { 'User-Agent': 'movfly-build', Accept: 'application/vnd.github+json' } });
    const j = await r.json();
    assets = (j.assets || []).map(a => ({ n: a.name, u: a.browser_download_url }));
    console.log('release:', j.tag_name, '| assets:', assets.map(a => a.n).join(', '));
  } catch (e) { console.log('release lookup failed:', e.message); }
  const targets = [
    ['arm64-v8a', [/android.*arm64/i, /linux.*arm64/i], 'TorrServer-android-arm64'],
    ['armeabi-v7a', [/android.*arm7/i, /linux.*arm7/i], 'TorrServer-android-arm7']
  ];
  for (const [abi, res, fb] of targets) {
    const urls = [...res.flatMap(re => assets.filter(a => re.test(a.n)).map(a => a.u)), 'https://github.com/YouROK/TorrServer/releases/latest/download/' + fb];
    let done = false;
    for (const url of urls) {
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const buf = Buffer.from(await r.arrayBuffer());
        if (!isElf(buf)) throw new Error('not an ELF binary (' + buf.length + ' bytes)');
        const d = 'android/app/src/main/jniLibs/' + abi;
        fs.mkdirSync(d, { recursive: true });
        fs.writeFileSync(d + '/libtorrserver.so', buf);
        console.log('torrent engine ok:', abi, buf.length, 'bytes', url);
        done = true; break;
      } catch (e) { console.log('torrent engine try failed:', abi, e.message, url); }
    }
    if (!done) console.log('torrent engine skipped:', abi);
  }
})();
