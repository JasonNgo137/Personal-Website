/* <volley-ship> : flat 2D ship that fires volleys. Transparent background.
   Attributes: interval (ms, 0 = only when fired), stars="off", fleet="off", color ("r,g,b" beam)
   CSS colors: --ship, --ship-light, --ship-dark, --ship-deep, --beam, --star,
               --fleet, --fleet-light, --fleet-dark, --fleet-deep
   Method:     el.fire("full" | "ripple" | "alternate")                     */
(() => {
  const PATTERNS = ["full", "ripple", "alternate"];
  const GUNS = [-59, -44, -29, -14, 14, 29, 44, 59];   // heights along the bow
  const line = (x, y1, y2) => `<path d="M${x} ${y1}V${y2}"/>`;

  // Side view, bow at x=0, keel line at y=0.
  const SHIP = `
    <g stroke="var(--ship-dark,#1c62c4)" stroke-width="5" stroke-linecap="round">
      ${line(300, -118, -50)}${line(342, -134, -50)}${line(420, -100, -45)}${line(444, -112, -45)}
      ${line(560, -138, -80)}${line(606, -156, -80)}${line(650, -128, -70)}${line(674, -140, -70)}
      ${line(310, 50, 122)}${line(356, 50, 112)}${line(424, 50, 118)}${line(448, 50, 104)}
      ${line(586, 80, 152)}${line(608, 80, 160)}${line(630, 80, 152)}
    </g>
    <g fill="var(--ship-dark,#1c62c4)">
      <path d="M270 50H500L484 72H400L390 64H350L340 76H290Z"/>
      <path d="M292 -66H372V-40H292Z"/>
      <path d="M536 -92H640V-60H536Z"/>
    </g>
    <path fill="var(--ship,#2e8bff)" d="M640 -52H984V-24H1000V24H984V46H640Z"/>
    <path fill="var(--ship-dark,#1c62c4)" d="M640 10H1000V24H984V46H640Z"/>
    <path fill="var(--ship-deep,#0a2147)" d="M760 -28H984V-23H760ZM760 24H984V29H760Z"/>
    <path fill="var(--ship,#2e8bff)" d="M100 -72L230 -66L330 -54H540V54H330L230 64L100 72Z"/>
    <path fill="var(--ship-dark,#1c62c4)" d="M100 26H540V54H330L230 64L100 72Z"/>
    <path fill="var(--ship,#2e8bff)" d="M520 -54L556 -82H650L722 -46V48L650 90H560L520 56Z"/>
    <path fill="var(--ship-dark,#1c62c4)" d="M520 26H722V48L650 90H560L520 56Z"/>
    <path fill="var(--ship,#2e8bff)" d="M60 -78H112V78H60Q40 78 40 58V-58Q40 -78 60 -78Z"/>
    <path fill="var(--ship-dark,#1c62c4)" d="M40 26H112V78H60Q40 78 40 58Z"/>
    <path fill="var(--ship-deep,#0a2147)" d="M112 -73H117V73H112Z"/>
    <g fill="var(--ship-deep,#0a2147)">
      ${GUNS.map(y => `<rect x="40" y="${y - 4}" width="20" height="8" rx="4"/>`).join("")}
      <rect x="300" y="-26" width="30" height="40" rx="3"/>
      <path d="M342 -18H366L384 -10H400V-22H440V-10H478V-2H440V10H400V-2H384L366 6H342Z"/>
      <rect x="548" y="-34" width="34" height="28" rx="3"/><rect x="548" y="4" width="34" height="28" rx="3"/>
    </g>
    <path fill="var(--ship-light,#e9f3ff)" d="M640 -18H668L684 -8H880V0H684L668 10H640Z"/>
    <rect fill="var(--ship-light,#e9f3ff)" x="190" y="-50" width="50" height="16" rx="3"/>
    <text x="150" y="15" fill="var(--ship-light,#e9f3ff)" font-size="36" font-weight="700"
      font-family="'Saira Extra Condensed','Arial Narrow',sans-serif" letter-spacing="2">144M</text>`;

  // Three fleet classes, drawn like the main ship: bow at x=0, 1000 long.
  const CLASSES = {
    // Mass-produced battleship: block bow, pinched neck, wedge hull, four-prong stern.
    line: `
      <path stroke="var(--fleet-dark,#38624f)" stroke-width="9" stroke-linecap="round" d="M500 -88L650 -262M548 -88L698 -262M352 -88V-138M778 -112V-150M812 -112L826 -148"/>
      <path fill="var(--fleet-dark,#38624f)" d="M432 40L446 196L462 206L456 40ZM470 40L496 200L512 210L494 40Z"/>
      <path fill="var(--fleet,#5f8f6c)" d="M404 -90L418 -134H444L430 -90ZM446 -90L460 -134H486L472 -90Z"/>
      <path fill="var(--fleet-dark,#38624f)" d="M880 -90H930V56H880Z"/>
      <path fill="var(--fleet,#5f8f6c)" d="M890 -112H1000V-86H890ZM890 -58H1000V-34H890Z"/>
      <path fill="var(--fleet-dark,#38624f)" d="M890 0H990V24H890ZM890 46H984V72H890Z"/>
      <path fill="var(--fleet-light,#93b893)" d="M590 -92Q592 -120 630 -120T670 -92Z"/>
      <path fill="var(--fleet,#5f8f6c)" d="M26 -88H222L262 -56L352 -92H560L700 -96L738 -116H905V76H722L700 56H440Q340 34 264 46L222 88H26Q0 88 0 62V-62Q0 -88 26 -88Z"/>
      <path fill="var(--fleet-dark,#38624f)" d="M0 30H905V76H722L700 56H440Q340 34 264 46L222 88H26Q0 88 0 62Z"/>
      <path fill="var(--fleet-light,#93b893)" d="M462 6L720 -62H905V-26L740 -4Z"/>
      <path fill="var(--fleet-deep,#142f33)" opacity=".55" d="M462 6L740 -4L905 -26V8L722 36Z"/>
      <path fill="var(--fleet-light,#93b893)" d="M26 -88H222L232 -80H8Q14 -88 26 -88Z"/>
      <path stroke="var(--fleet-deep,#142f33)" stroke-width="7" fill="none" d="M0 0H118M118 -86V86M224 -86V86M370 -90V40M800 -114V74"/>
      <path fill="var(--fleet-deep,#142f33)" d="M0 -56H34V-40H0ZM0 -28H34V-12H0ZM0 14H34V30H0ZM0 44H34V60H0Z"/>
      <rect fill="var(--ship-light,#e9f3ff)" x="136" y="14" width="74" height="24" opacity=".8"/>`,
    // Cruiser: long rounded bow, thin neck with guns slung under it, stepped stern.
    cruiser: `
      <path stroke="var(--fleet-light,#93b893)" stroke-width="13" d="M318 40V128M344 40V136M370 40V128"/>
      <path stroke="var(--fleet-dark,#38624f)" stroke-width="9" d="M560 -66V-128M600 -66V-112"/>
      <path fill="var(--fleet,#5f8f6c)" d="M34 -76H282L326 -44H430L476 -72H690L724 -50H930L1000 -26V26H900L858 60H560L520 34H320L286 62H34Q0 62 0 34V-46Q0 -76 34 -76Z"/>
      <path fill="var(--fleet-dark,#38624f)" d="M0 14H1000V26H900L858 60H560L520 34H320L286 62H34Q0 62 0 34Z"/>
      <path fill="var(--fleet-light,#93b893)" d="M34 -76H282L296 -66H10Q18 -76 34 -76ZM500 -40H690L716 -22H930V-12H700L680 -26H500Z"/>
      <path stroke="var(--fleet-deep,#142f33)" stroke-width="7" fill="none" d="M0 -8H70M250 -74V60M476 -70V32M780 -48V58"/>
      <path fill="var(--fleet-deep,#142f33)" d="M0 -50H30V-34H0ZM0 20H30V36H0ZM560 -8H600V14H560ZM620 -8H660V14H620Z"/>
      <rect fill="var(--ship-light,#e9f3ff)" x="172" y="-20" width="58" height="20" opacity=".8"/>`,
    // Heavy: the main ship's shape in fleet colours. Rare.
    heavy: `
      <path stroke="var(--fleet-dark,#38624f)" stroke-width="9" d="M300 -60V-126M342 -60V-142M560 -80V-146M606 -80V-164M650 -80V-136M356 50V118M424 50V122M586 80V156M620 80V164"/>
      <path fill="var(--fleet,#5f8f6c)" d="M24 -82H112V-72L230 -66L330 -54H520L556 -84H650L722 -50H984V-22H1000V24H984V46H722L650 90H560L520 56H330L230 64L112 72V82H24Q0 82 0 58V-58Q0 -82 24 -82Z"/>
      <path fill="var(--fleet-dark,#38624f)" d="M0 24H1000V24H984V46H722L650 90H560L520 56H330L230 64L112 72V82H24Q0 82 0 58Z"/>
      <path fill="var(--fleet-light,#93b893)" d="M640 -16H880V-4H640ZM24 -82H112V-74H8Q14 -82 24 -82Z"/>
      <path fill="var(--fleet-deep,#142f33)" d="M112 -74H120V74H112ZM0 -54H26V-40H0ZM0 -26H26V-12H0ZM0 12H26V26H0ZM0 40H26V54H0ZM300 -26H332V10H300ZM350 -14H470V2H350ZM548 -34H584V-6H548ZM548 6H584V32H548Z"/>
      <rect fill="var(--ship-light,#e9f3ff)" x="160" y="-20" width="70" height="22" opacity=".8"/>`,
  };

  // Squads: centre (% of banner), ship size vs. the main ship, opacity, and each
  // ship as [class, x, y] in ship lengths from the centre. Uneven on purpose.
  const SQUADS = [
    { x: 38, y: 15, size: .125, o: .95, ships: [["line", -.72, .03], ["line", .1, -.27], ["cruiser", .3, .3]] },
    { x: 80, y: 14, size: .14, o: .95, ships: [["heavy", -.75, -.02], ["line", .02, .3], ["line", .22, -.29], ["line", 1.02, .06]] },
    { x: 47, y: 85, size: .125, o: .95, ships: [["line", -1.3, .02], ["line", -.42, -.29], ["cruiser", -.3, .3], ["line", .62, -.05], ["line", .95, .37]] },
    { x: 86, y: 87, size: .095, o: .7, ships: [["cruiser", -.9, -.12], ["line", -.1, .3], ["line", .15, -.42], ["cruiser", .95, .05]] },
    { x: 11, y: 12, size: .06, o: .45, ships: [["line", -.7, .15], ["line", .25, -.3], ["line", .6, .4]] },
    { x: 13, y: 88, size: .055, o: .42, ships: [["line", -1.3, -.1], ["line", -.3, -.5], ["cruiser", -.1, .25], ["line", .9, -.2], ["line", 1.2, .5]] },
    { x: 60, y: 6, size: .055, o: .42, ships: [["cruiser", -1.1, .1], ["line", -.1, -.35], ["line", .2, .35], ["line", 1.2, 0]] },
  ];

  const CSS = `
    :host{display:block;position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;cursor:pointer;
      container-type:size}
    svg{position:absolute;overflow:visible}
    .stars{inset:0;width:100%;height:100%;fill:var(--star,#e9f3ff)}
    .ship{right:4%;top:50%;width:min(68cqw,235cqh);aspect-ratio:1000/340;transform:translateY(-50%)}
    .bob{animation:bob 6s ease-in-out infinite alternate}
    @keyframes bob{from{transform:translateY(-5px)}to{transform:translateY(5px)}}
    .beam{fill:var(--beam,#5cc8ff);opacity:0}
    .fleet{inset:0;width:100%;height:100%}
    @media (prefers-reduced-motion:reduce){.bob{animation:none}}`;

  class VolleyShip extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.build();
      this.calm = matchMedia("(prefers-reduced-motion: reduce)");
      this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; });
      this.io.observe(this);
      this.ro = new ResizeObserver(() => this.layout());
      this.ro.observe(this);
      this.layout();
      this.schedule(900);
    }
    disconnectedCallback() { clearTimeout(this.timer); this.io.disconnect(); this.ro.disconnect(); }

    build() {
      let seed = 7;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const stars = this.getAttribute("stars") === "off" ? "" : Array.from({ length: 46 }, () =>
        `<circle cx="${(rnd() * 100).toFixed(1)}%" cy="${(rnd() * 100).toFixed(1)}%" r="${rnd() < 0.2 ? 1.6 : 1}" opacity="${(0.2 + rnd() * 0.4).toFixed(2)}"/>`).join("");
      this.attachShadow({ mode: "open" }).innerHTML = `<style>${CSS}</style>
        <svg class="stars" aria-hidden="true">${stars}</svg>
        <svg class="fleet" aria-hidden="true"></svg>
        <svg class="ship" viewBox="0 -170 1000 340" role="img">
          <g class="bob"><g class="kick"><g class="beams"></g><g class="hull">${SHIP}</g></g></g></svg>`;
      const $ = q => this.shadowRoot.querySelector(q);
      this.svg = $(".ship"); this.kick = $(".kick"); this.beams = $(".beams"); 
      this.squads = this.getAttribute("fleet") === "off" ? [] : SQUADS.map((squad, i) => {
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("opacity", squad.o);
        g.innerHTML = `<g class="bob" style="animation-delay:${-i * 1.7}s">${squad.ships.map(([kind, x, y]) =>
          `<g transform="translate(${x * 1000 - 500} ${y * 1000})"><g class="shots"></g>${CLASSES[kind]}</g>`).join("")}</g>`;
        $(".fleet").append(g);
        return { ...squad, g, shots: [...g.querySelectorAll(".shots")] };
      });
      if (this.hasAttribute("color")) this.style.setProperty("--beam", `rgb(${this.getAttribute("color")})`);
      this.svg.setAttribute("aria-label", this.getAttribute("alt") || "Blue starship");
      this.next = 0;
      this.addEventListener("click", () => this.fire());
    }

    // Fleet positions are percentages of the banner; sizes follow the main ship.
    layout() {
      const main = this.svg.getBoundingClientRect().width;
      for (const q of this.squads) {
        q.left = q.x / 100 * this.clientWidth;
        q.scale = Math.max(main * q.size, q.size * 260) / 1000;
        q.g.setAttribute("transform", `translate(${q.left} ${q.y / 100 * this.clientHeight}) scale(${q.scale})`);
      }
    }

    schedule(wait) {
      clearTimeout(this.timer);
      const every = this.hasAttribute("interval") ? Number(this.getAttribute("interval")) : 3200;
      if (!(every > 0)) return;
      this.timer = setTimeout(() => {
        if (this.visible && !document.hidden && !this.calm.matches) this.fire();
        else this.schedule();
      }, wait ?? every);
    }

    // Adds a shape, animates it once, then removes it.
    play(parent, tag, attrs, frames, timing) {
      const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      parent.append(el);
      const done = () => el.remove();
      el.animate(frames, timing).finished.then(done, done);
    }

    fire(pattern) {
      const kind = pattern || PATTERNS[this.next++ % PATTERNS.length];
      // Distance from the bow to just past the left edge, in drawing units.
      const box = this.svg.getBoundingClientRect(), host = this.getBoundingClientRect();
      const travel = (box.left - host.left) / (box.width / 1000) + 260;
      GUNS.forEach((y, i) => {
        const delay = kind === "ripple" ? i * 60 : kind === "alternate" ? (i < 4 ? 0 : 260) : 0;
        // Starts hidden behind the hull, so it slides out of the bow.
        this.play(this.beams, "rect", { class: "beam", x: 50, y: y - 3, width: 200, height: 6, rx: 3 },
          [{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${-travel}px)`, opacity: 1 }],
          { duration: 260 + travel * 0.45, delay });
      });
      // Each squad answers with its own volley, ships a beat apart.
      for (const q of this.squads) {
        const order = Math.random() * 420;
        q.ships.forEach(([, x], i) => {
          const left = q.left + (x - .5) * 1000 * q.scale;
          const far = Math.max(0, left / q.scale) + 700, delay = 60 + order + Math.random() * 130;
          for (const y of q.o < .5 ? [0] : [-44, 0, 44]) this.play(q.shots[i], "rect",
            { class: "beam", x: 20, y: y - 6, width: 560, height: 12, rx: 6 },
            [{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${-far}px)`, opacity: 1 }],
            { duration: 350 + Math.max(0, left) * 1.1, delay });
        });
      }
      if (!this.calm.matches) this.kick.animate(
        [{ transform: "none" }, { transform: "translateX(9px)", offset: 0.2 }, { transform: "none" }],
        { duration: 520, easing: "ease-out" });
      this.schedule();
    }
  }
  customElements.define("volley-ship", VolleyShip);
})();
