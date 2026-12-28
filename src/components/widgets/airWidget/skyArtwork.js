export function createSkyArtwork(id) {
  return `
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <filter id="${id}-blur" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="1"/>
        </filter>
        <filter id="${id}-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".88" numOctaves="3" stitchTiles="stitch"/>
        </filter>
      </defs>
      <g class="air-sky__light" filter="url(#${id}-blur)" fill="var(--air-light)">
        <path d="M0 14 35 9V58L0 64Z M40 8 92 0V48L40 57Z M0 69 35 63V131H0Z M40 62 92 53V135H40Z"/>
      </g>
      <rect width="100" height="100" filter="url(#${id}-grain)" opacity=".095" style="mix-blend-mode:overlay"/>
    </svg>
  `;
}
