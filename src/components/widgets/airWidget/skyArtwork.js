export function createSkyArtwork(id) {
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${id}" x2="0" y2="1">
        <stop stop-color="var(--air-high)"/>
        <stop offset=".35" stop-color="var(--air-mid)"/>
        <stop offset=".6" stop-color="var(--air-low)"/>
        <stop offset="1" stop-color="var(--air-near)"/>
      </linearGradient>
      <radialGradient id="glow-${id}">
        <stop stop-color="var(--air-sun)" stop-opacity=".75"/>
        <stop offset="1" stop-color="var(--air-sun)" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="shade-${id}">
        <stop stop-color="var(--air-sky-shade)" stop-opacity=".65"/>
        <stop offset=".68" stop-color="var(--air-sky-shade)" stop-opacity=".27"/>
        <stop offset="1" stop-color="var(--air-sky-shade)" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ridge-${id}" x2="0" y2="1">
        <stop stop-color="var(--air-middle)"/>
        <stop offset=".49" stop-color="var(--air-near)"/>
        <stop offset="1" stop-color="var(--air-ridge-shade)"/>
      </linearGradient>
      <linearGradient id="bottom-${id}" x2="0" y2="1">
        <stop offset=".56" stop-color="var(--air-bottom-shade)" stop-opacity="0"/>
        <stop offset=".79" stop-color="var(--air-bottom-shade)" stop-opacity=".5"/>
        <stop offset="1" stop-color="var(--air-bottom-shade)" stop-opacity=".68"/>
      </linearGradient>
      <mask id="moon-${id}">
        <circle r="14" fill="white"/>
        <circle cx="6" cy="-6" r="12" fill="black"/>
      </mask>
    </defs>
    <rect width="200" height="200" fill="url(#sky-${id})"/>
    <g class="air-sky__orb" fill="var(--air-sun)">
      <circle r="33" opacity=".21" fill="url(#glow-${id})"/>
      <circle class="air-sky__disc" r="12"/>
    </g>
    <path fill="var(--air-middle)" opacity=".64" d="M-4 103C57 89 99 151 204 79V205H-4Z"/>
    <path fill="url(#ridge-${id})" stroke="var(--air-low)" stroke-opacity=".29" stroke-width=".7" d="M-4 132C59 145 138 96 204 111V205H-4Z"/>
    <ellipse cx="0" cy="24" rx="164" ry="109" fill="url(#shade-${id})"/>
    <rect width="200" height="200" fill="url(#bottom-${id})"/>
  </svg>`;
}
