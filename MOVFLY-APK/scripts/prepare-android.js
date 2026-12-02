const fs = require('fs'), path = require('path');
const dir = 'android/app/src/main/java/com/movfly/app';
fs.mkdirSync(dir, { recursive: true });
for (const f of ['ExternalPlayer.java', 'MainActivity.java']) fs.copyFileSync(path.join('native', f), path.join(dir, f));
const mf = 'android/app/src/main/AndroidManifest.xml';
let x = fs.readFileSync(mf, 'utf8');
if (!x.includes('usesCleartextTraffic')) x = x.replace('<application', '<application android:usesCleartextTraffic="true"');
fs.writeFileSync(mf, x);
console.log('Android project prepared');
