// Progressive enhancement: registration is optional and is not an analytics event.
if (window.isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {
    // Unsupported or blocked browsers retain the ordinary website.
  });
}
