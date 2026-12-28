(() => {
  const mode = matchMedia("(display-mode: standalone)");
  function check() {
    if (
      !mode.matches ||
      !(
        /Android/i.test(navigator.userAgent) ||
        navigator.userAgentData?.platform === "Android"
      )
    ) {
      document.documentElement.hidden = true;
      location.replace("/app");
    }
  }
  check();
  mode.addEventListener("change", check);
  addEventListener("pageshow", check);
})();
