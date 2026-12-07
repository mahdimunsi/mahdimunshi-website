// Documents opened from disk use the same application with locally embedded data.
// HTTP deployments use the readable ES modules and canonical JSON directly.
const entry = document.createElement('script');
if (location.protocol === 'file:') {
  entry.src = 'js/offline.js';
} else {
  entry.type = 'module';
  entry.src = 'js/app.js';
}
entry.onerror = () => {
  const box = document.getElementById('load-error');
  box.hidden = false;
  box.textContent =
    'The application files could not be opened. Extract the complete project folder and open index.html again.';
};
document.body.appendChild(entry);
