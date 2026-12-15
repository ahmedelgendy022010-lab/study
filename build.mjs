import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('www',{recursive:true});
for (const file of ['index.html','styles.css','app.js','manifest.webmanifest','sw.js']) await copyFile(file,'www/'+file);
console.log('Web assets copied to www/ for Capacitor.');
