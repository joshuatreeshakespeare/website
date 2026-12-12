function closeOnEscape(menu: HTMLDetailsElement, button: HTMLElement): void {
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      button.focus();
    }
  });
}

// Focus leaving the drawer would land on links it covers, so the drawer closes.
function closeWhenFocusLeaves(menu: HTMLDetailsElement): void {
  menu.addEventListener("focusout", (event) => {
    if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget)) {
      menu.open = false;
    }
  });
}

function closeOnEscapeAndWhenFocusLeaves(menu: HTMLDetailsElement): void {
  const button = menu.querySelector("summary");
  if (button === null) {
    throw new Error("The site menu has no summary button");
  }
  closeOnEscape(menu, button);
  closeWhenFocusLeaves(menu);
}

document.querySelectorAll<HTMLDetailsElement>("details.site-menu").forEach(closeOnEscapeAndWhenFocusLeaves);
