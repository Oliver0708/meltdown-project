// Keep movement events intact. Electron's window menu is removed in main.cjs.
exports.shortcut = ({type,code,control,alt,meta,shift,isAutoRepeat}) => {
 if (type !== 'keyDown' && type !== 'rawKeyDown') return
 if (code === 'F10') return isAutoRepeat ? 'block' : 'settings'
 if (code === 'F5' || (control && code === 'KeyR')) return 'block'
 if (code === 'F11' || (alt && !control && !meta && !shift && code === 'Enter'))
  return isAutoRepeat ? 'block' : 'fullscreen'
}
