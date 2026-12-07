try {
  if (sessionStorage.getItem('ioc-show-spoilers') === 'yes') {
    document.getElementById('reader-entry').open = true;
  }
} catch {
  // Native disclosure works without storage or JavaScript.
}
