// Export the rendered document only. React has already escaped profile text.
export function exportReport(
  source: HTMLElement,
  newTab: boolean,
  book = false,
) {
  const copy = source.cloneNode(true) as HTMLElement;
  copy
    .querySelectorAll("[data-skip=true],select,button:not(.cell)")
    .forEach((el) => el.remove());
  copy.querySelectorAll(".cell").forEach((el) => {
    el.removeAttribute("onclick");
    el.setAttribute("disabled", "");
  });
  copy.querySelectorAll("script").forEach((el) => el.remove());
  const styles = [
    ...document.querySelectorAll<HTMLLinkElement | HTMLStyleElement>(
      'link[rel="stylesheet"], style',
    ),
  ]
    .map((link) => {
      try {
        return [...(link.sheet?.cssRules || [])]
          .map((rule) => rule.cssText)
          .join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");
  const html =
    '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Luận giải Tinh Bàn</title><style>' +
    styles.replace(/url\([^)]+\)/g, "none").replace(/<\/style/gi, "<\\/style") +
    (book
      ? "@media screen{.lbs-pages article[data-open]{display:block;margin:2em auto}.lbs-pages article[data-cover=true]{min-height:auto}.lbs-pages{overflow:visible}}"
      : "") +
    '</style><body><main class="lbs">' +
    copy.outerHTML +
    "</main></body></html>";
  const url = URL.createObjectURL(
    new Blob([html], { type: "text/html;charset=utf-8" }),
  );
  if (newTab) window.open(url, "_blank", "noopener,noreferrer");
  else {
    const link = document.createElement("a");
    link.href = url;
    link.download = book ? "menh-thu.html" : "luan-giai.html";
    link.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
