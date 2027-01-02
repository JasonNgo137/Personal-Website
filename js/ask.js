// A question box on the page. Browser popups (confirm) can be blocked, and then a click seems to do nothing.
// choices: { value: label }. Resolves to the chosen value, or null if closed with Esc or Cancel.
export function ask(question, choices) {
  return new Promise(resolve => {
    const box = document.createElement("dialog"), text = document.createElement("p"), row = document.createElement("div");
    box.className = "ask"; text.textContent = question; text.id = "ask-text"; box.setAttribute("aria-labelledby", "ask-text"); row.className = "controls";
    for (const [value, label] of [...Object.entries(choices), ["", "Cancel"]]) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = () => box.close(value); row.append(b);
    }
    box.append(text, row); document.body.append(box);
    box.onclose = () => { box.remove(); resolve(box.returnValue || null); };
    box.showModal();
  });
}
