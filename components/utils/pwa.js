let deferredPrompt = null;

// Listen for the browser’s install prompt
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Notify React that PWA can be installed
    window.dispatchEvent(new CustomEvent("pwa-install-ready"));
  });
}

export async function installPWA() {
  if (!deferredPrompt) return;

  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;

  console.log("User install choice:", choice);

  deferredPrompt = null;
}
