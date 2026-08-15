export const THEMES = [
  { id: "ultimate", name: "Gift Journey", tagline: "All interactive modules", price: 99, premium: true, icon: "✦", className: "theme-ultimate", accent: "#c084fc", accent2: "#ec4899", defaultSong: { title: "Your soundtrack", url: "" } },
  {
    id: "piano-heart",
    name: "Piano / Heart",
    tagline: "Soft, dreamy & romantic",
    price: 49,
    premium: false,
    icon: "♥",
    className: "theme-piano",
    accent: "#ff77b7",
    accent2: "#8b7cff",
    defaultSong: { title: "Happy Birthday · Soft Piano", url: "https://www.youtube.com/watch?v=4QbPKGBYZcw" }
  },
  {
    id: "spider-man",
    name: "Spider-Man",
    tagline: "Comic-book energy",
    price: 79,
    premium: true,
    icon: "🕷",
    className: "theme-spider",
    accent: "#ff3048",
    accent2: "#3f6fff",
    defaultSong: { title: "Spider-Man Theme", url: "https://www.youtube.com/watch?v=0Ac4xamCIgY" }
  },
  {
    id: "anime",
    name: "Anime",
    tagline: "Sakura, glass & sparkle",
    price: 79,
    premium: true,
    icon: "✦",
    className: "theme-anime",
    accent: "#ff75ba",
    accent2: "#8c82ff",
    defaultSong: { title: "SAKURA · Instrumental", url: "https://www.youtube.com/watch?v=4LJKl2c44ug" }
  },
  {
    id: "minimal-elegant",
    name: "Minimal Elegant",
    tagline: "Timeless & sophisticated",
    price: 49,
    premium: false,
    icon: "✧",
    className: "theme-minimal",
    accent: "#d6c4a6",
    accent2: "#8e8b85",
    defaultSong: { title: "Happy Birthday · Piano", url: "https://www.youtube.com/watch?v=4QbPKGBYZcw" }
  },
  {
    id: "retro-bollywood",
    name: "Retro Bollywood",
    tagline: "Filmy, warm & nostalgic",
    price: 79,
    premium: true,
    icon: "★",
    className: "theme-retro",
    accent: "#ff9b48",
    accent2: "#e84d65",
    defaultSong: { title: "Retro Bollywood · Search", url: "https://www.youtube.com/results?search_query=retro+bollywood+instrumental" }
  }
];

export function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) || THEMES[0];
}
