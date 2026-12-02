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
// Optional torrent engine (TorrServer) bundled as a native executable; the build continues if the download fails
(async () => {
  for (const [abi, asset] of [['arm64-v8a', 'TorrServer-android-arm64'], ['armeabi-v7a', 'TorrServer-android-arm7']]) {
    try {
      const r = await fetch('https://github.com/YouROK/TorrServer/releases/latest/download/' + asset);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = 'android/app/src/main/jniLibs/' + abi;
      fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(d + '/libtorrserver.so', Buffer.from(await r.arrayBuffer()));
      console.log('torrent engine ok:', abi);
    } catch (e) { console.log('torrent engine skipped:', abi, e.message); }
  }
})();
