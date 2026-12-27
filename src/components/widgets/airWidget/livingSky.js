const periods = [
  {
    start: 5,
    title: "Good\nmorning.",
    notes: [
      "Start your day\nwith fresh air.",
      "Open the window.\nLet the day in.",
      "A quiet moment\nbefore the rush.",
    ],
  },
  {
    start: 8,
    title: "Step\noutside.",
    notes: [
      "Enjoy the\nmorning light.",
      "Take the long\nway home.",
      "Find a little\npatch of sun.",
    ],
  },
  {
    start: 12,
    title: "Take\na break.",
    notes: [
      "A little walk\nsounds nice.",
      "Stretch your legs.\nLook at the sky.",
      "Give your eyes\na change of view.",
    ],
  },
  {
    start: 16,
    title: "Golden\nhour.",
    notes: [
      "Catch the last\nrays of sunshine.",
      "Watch the sky\nchange colors.",
      "One more stroll\nbefore dusk?",
    ],
  },
  {
    start: 19,
    title: "Slow\ndown.",
    notes: [
      "You’ve done\nenough for today.",
      "Leave a little time\nfor yourself.",
      "Let the day\nsettle quietly.",
    ],
  },
  {
    start: 22,
    title: "Sweet\ndreams.",
    notes: [
      "Tomorrow is a\nnew beginning.",
      "The rest can wait\nuntil morning.",
      "Time to turn\nthe lights down.",
    ],
  },
];

// Sky top, center, horizon, ridge, foreground, sun or moon.
const night = ["131538", "25305e", "3d4680", "2c325d", "141b3a", "f4faff"];
const noon = ["143270", "3669a4", "6fb8f5", "355681", "143153", "fffbea"];
// prettier-ignore
const frames = [
  [0, night],
  [4.5, night],
  [5.5, ["232251", "624e7b", "ba849a", "463a6a", "232345", "fff8ea"]],
  [6.5, ["303973", "91667e", "f2aaa2", "52466e", "292a4a", "fffcec"]],
  [8, ["243e76", "567ca9", "abceeb", "425c82", "1d3857", "fffdf2"]],
  [11, noon],
  [15, noon],
  [17, ["20396c", "5c6f98", "b3b8c7", "454976", "1f2b4b", "fffced"]],
  [18.5, ["3e2756", "945459", "f68d61", "5a3a60", "2d213d", "fffae6"]],
  [19.5, ["211b46", "633a61", "bc5e74", "3d3262", "1d1b3c", "fff0e5"]],
  [21, ["161842", "3f4076", "866ca0", "3b3869", "1b1f43", "fffcf6"]],
  [22.5, night],
  [24, night],
];

function getPalette(hour) {
  const next = frames.findIndex(([time]) => time > hour);
  const [from, start] = frames[next - 1];
  const [to, end] = frames[next];
  const progress = (hour - from) / (to - from);
  return start.map((color, index) => {
    const channels = [0, 2, 4].map((offset) => {
      const a = parseInt(color.slice(offset, offset + 2), 16);
      const b = parseInt(end[index].slice(offset, offset + 2), 16);
      return Math.round(a + (b - a) * progress);
    });
    return `rgb(${channels.join(", ")})`;
  });
}

export function getLivingSky(date) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const period = periods.reduce(
    (active, candidate) => (hour >= candidate.start ? candidate : active),
    periods[periods.length - 1],
  );
  // Start a new set of notes at dawn, keeping the same night across midnight.
  const day =
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000 -
    (hour < periods[0].start ? 1 : 0);
  const moon = hour < 5.5 || hour >= 20;
  const progress = moon ? ((hour + 4) % 24) / 9.5 : (hour - 5.5) / 14.5;
  const arc = Math.sin(Math.PI * progress);

  return {
    title: period.title,
    note: period.notes[day % period.notes.length],
    colors: getPalette(hour),
    moon,
    x: 137 + progress * 28,
    y: moon ? 126 - 91 * arc ** 0.53 : 125 - 90 * arc ** 0.79,
  };
}
