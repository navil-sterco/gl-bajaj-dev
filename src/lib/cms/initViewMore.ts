export function InitViewMore(root: HTMLElement): () => void {
  const LIMIT = 240;
  const cleanups: (() => void)[] = [];

  root.querySelectorAll<HTMLElement>(".view_more_btn:not([data-viewmore-init])").forEach((btn) => {
    const description = btn.parentElement?.querySelector<HTMLElement>(".vm-description");
    if (!description) return;

    // don't collapse if only a line or two would be hidden
    if (description.scrollHeight <= LIMIT + 48) {
      btn.style.display = "none";
      return;
    }

    btn.setAttribute("data-viewmore-init", "1");
    btn.setAttribute("aria-expanded", "false");
    description.style.maxHeight = `${LIMIT}px`;
    description.classList.add("is-collapsed");

    const handler = () => {
      const expanded = btn.classList.toggle("expanded");
      btn.setAttribute("aria-expanded", String(expanded));
      description.classList.toggle("is-collapsed", !expanded);
      description.style.maxHeight = expanded ? `${description.scrollHeight}px` : `${LIMIT}px`;
    };

    btn.addEventListener("click", handler);
    cleanups.push(() => {
      btn.removeEventListener("click", handler);
      btn.removeAttribute("data-viewmore-init");
      btn.classList.remove("expanded");
    });
  });

  return () => cleanups.forEach((fn) => fn());
}