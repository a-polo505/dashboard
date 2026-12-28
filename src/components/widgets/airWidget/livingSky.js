const periods = [
  {
    start: 5,
    name: "dawn",
    frame: { hour: 6.5, x: 55, angle: -32, blur: 2, opacity: 0.84 },
    surface: 0xd7b799,
    ink: 0x302119,
    light: 0xffe7b9,
    title: "Good\nmorning.",
    note: "Start your day\nwith fresh air.",
  },
  {
    start: 8,
    name: "morning",
    frame: { hour: 9, x: 38, angle: -21, blur: 1.3, opacity: 0.92 },
    surface: 0xd6d0bd,
    ink: 0x292d28,
    light: 0xfff8da,
    title: "Step\noutside.",
    note: "Enjoy the\nmorning light.",
  },
  {
    start: 12,
    name: "noon",
    frame: { hour: 13, x: 23, angle: -9, blur: 1, opacity: 0.82 },
    surface: 0xc3ccc9,
    ink: 0x182820,
    light: 0xfffef2,
    title: "Take\na break.",
    note: "A little walk\nsounds nice.",
  },
  {
    start: 16,
    name: "afternoon",
    frame: { hour: 17.5, x: 33, angle: 24, blur: 1.6, opacity: 0.85 },
    surface: 0xcca17b,
    ink: 0x331f17,
    light: 0xffdb98,
    title: "Golden\nhour.",
    note: "Catch the last\nrays of sunshine.",
  },
  {
    start: 19,
    name: "evening",
    frame: { hour: 20.5, x: 49, angle: 32, blur: 2.5, opacity: 0.29 },
    surface: 0x343844,
    ink: 0xfcf3df,
    light: 0xd2bda4,
    title: "Slow\ndown.",
    note: "You’ve done\nenough for today.",
  },
  {
    start: 22,
    name: "night",
    frame: { hour: 23, x: 57, angle: 38, blur: 3, opacity: 0.22 },
    surface: 0x202831,
    ink: 0xe2ecfa,
    light: 0x95abc7,
    title: "Sweet\ndreams.",
    note: "Tomorrow is a\nnew beginning.",
  },
];

function channels(hex) {
  return [hex >> 16, (hex >> 8) & 255, hex & 255];
}

function blend(from, to, progress) {
  return from.map((value, i) => Math.round(value + (to[i] - value) * progress));
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getPalette(from, to, progress) {
  // Hold the night colors until 03:30, then fade into dawn.
  const dawn = from.name === "night";
  const t = dawn ? Math.max(0, (progress - 0.6) / 0.4) : progress;
  const weight = t * t * (3 - 2 * t);
  const color = (key) => blend(channels(from[key]), channels(to[key]), weight);
  const surface = color("surface");
  let ink = color("ink");

  // Switch text polarity near mid-grey instead of fading through the background.
  if (from !== to && (dawn || from.name === "afternoon")) {
    const brightness = luminance(surface);
    const day = dawn ? to : from;
    const night = dawn ? from : to;
    const darkText = brightness > 0.18;
    ink = blend(
      darkText ? [2, 3, 3] : [255, 255, 255],
      channels(darkText ? day.ink : night.ink),
      Math.min(1, Math.abs(brightness - 0.18) / 0.16),
    );
  }

  const rgb = (values) => `rgb(${values.join(", ")})`;
  return { surface: rgb(surface), light: rgb(color("light")), ink: rgb(ink) };
}

export function getSkyAtHour(hour, smooth = true) {
  const last = periods[periods.length - 1];
  const period = periods.reduce(
    (active, candidate) => (hour >= candidate.start ? candidate : active),
    last,
  );
  const next = periods.findIndex(({ frame }) => frame.hour > hour);
  const from = periods[next - 1] ?? last;
  const to = periods[next] ?? periods[0];
  const elapsed = (hour - from.frame.hour + 24) % 24;
  const duration = (to.frame.hour - from.frame.hour + 24) % 24;
  const progress = elapsed / duration;
  const mix = (key) =>
    from.frame[key] + (to.frame[key] - from.frame[key]) * progress;

  return {
    period: period.name,
    title: period.title,
    note: period.note,
    palette: smooth
      ? getPalette(from, to, progress)
      : getPalette(period, period, 0),
    light: {
      x: mix("x"),
      angle: mix("angle"),
      blur: mix("blur"),
      opacity: mix("opacity"),
    },
  };
}

export function getLivingSky(date) {
  return getSkyAtHour(date.getHours() + date.getMinutes() / 60);
}
