function closeOnEscape(menu: HTMLDetailsElement): void {
  const button = menu.querySelector("summary");
  if (button === null) {
    throw new Error("The site menu has no summary button");
  }
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      button.focus();
    }
  });
}

document.querySelectorAll<HTMLDetailsElement>("details.site-menu").forEach(closeOnEscape);
