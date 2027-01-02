/* global document,navigator,location,setTimeout */
for (const block of document.querySelectorAll("pre")) {
  const button = document.createElement("button");
  button.textContent = "Copy";
  button.setAttribute("aria-live", "polite");
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(
        block.querySelector("code").textContent,
      );
      button.textContent = "✓ Copied";
    } catch {
      button.textContent = "Copy manually";
    }
    setTimeout(() => {
      button.textContent = "Copy";
    }, 2000);
  };
  block.append(button);
}
const section = document.getElementById(location.hash.slice(1));
if (section?.tagName === "DETAILS") section.open = true;
