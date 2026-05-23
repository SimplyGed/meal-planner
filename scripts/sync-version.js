const fs = require('fs');
const path = require('path');

const pkgPath = path.resolve(__dirname, '../package.json');
const appPath = path.resolve(__dirname, '../app.json');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const app = JSON.parse(fs.readFileSync(appPath, 'utf8'));

if (app.expo.version !== pkg.version) {
  app.expo.version = pkg.version;
  fs.writeFileSync(appPath, JSON.stringify(app, null, 2) + '\n');
  console.log(`Synced app.json version to ${pkg.version}`);
} else {
  console.log(`Versions already in sync (${pkg.version})`);
}
