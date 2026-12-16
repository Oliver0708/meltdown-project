// Builds the Windows game: an installer (Setup .exe) and a single portable .exe.
// On Windows this is a plain electron-builder run. On Linux and macOS, electron-builder normally starts the
// installer under Wine to pull out the uninstaller; here its own built-in reader extracts it instead
// (the same path electron-builder uses on macOS Catalina), so no Wine is needed.
if (process.platform !== 'win32') require('app-builder-lib/out/util/macosVersion').isMacOsCatalina = () => true;
const { build, Platform } = require('electron-builder');
build({ publish: 'never', targets: Platform.WINDOWS.createTarget(['nsis', 'portable'], require('electron-builder').Arch.x64) })
  .then(files => console.log('built:\n' + files.map(f => '  ' + f).join('\n')))
  .catch(e => { console.error(e); process.exit(1); });
