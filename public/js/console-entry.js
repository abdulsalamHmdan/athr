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
  if (location.pathname === "/mobile-console/console" && location.hash) {
    addEventListener("pageshow", () => {
      if (!mode.matches || document.documentElement.hidden) return;
      const key = location.hash.slice(1);
      const button = Array.from(document.querySelectorAll("#athar-admin button[data-tab]"))
        .find((item) => item.dataset.tab === key && !item.hidden && !item.disabled);
      if (button && !button.classList.contains("selected")) button.click();
    }, {once:true});
  }
  mode.addEventListener("change", check);
  addEventListener("pageshow", check);
})();
