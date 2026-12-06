/**
 * Everything on the wedding card comes from this file.
 * Photos live in /public/wedding/photos (name.webp + name-sm.webp).
 * Leave a field "" to hide it (e.g. a time that isn't fixed yet).
 */

export type Celebration = {
  id: string;
  title: string;
  subtitle?: string;
  /** Bengali name shown under the title (optional). */
  bn?: string;
  /** YYYY-MM-DD */
  date: string;
  /** 24h "HH:MM", or "" while not decided. */
  time: string;
  venue: string;
  address: string;
  /** What Google Maps should search for. */
  mapQuery: string;
  photo: string;
  /** CSS object-position for the photo crop. */
  focus?: string;
  note?: string;
};

export const wedding = {
  groom: { name: "Sanjay", full: "Sanjay Banik" },
  bride: { name: "Moushami", full: "Moushami" },
  hosts: "The Banik Family",

  greeting: "শুভ বিবাহ",
  greetingEn: "Shubho Bibaho",
  blessing: "॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥",
  hashtag: "#SanjayWedsMoushami",

  invitation:
    "With the blessings of our elders, the Banik family joyfully invites you and your family to grace the wedding of",
  closing: "Your presence and blessings will make our celebration complete.",

  celebrations: [
    {
      id: "wedding",
      title: "The Wedding",
      bn: "বিবাহ",
      date: "2026-12-13",
      time: "",
      venue: "Kranti",
      address: "Opposite Kranti Govt. School, Kranti",
      mapQuery: "Kranti Govt School, Kranti, Jalpaiguri, West Bengal",
      photo: "laugh",
      focus: "50% 30%",
    },
    {
      id: "reception",
      title: "Reception",
      date: "2026-12-16",
      time: "",
      venue: "Banik House",
      address: "Ward No. 12, Mal Bazar",
      mapQuery: "Ward No 12, Malbazar, Jalpaiguri, West Bengal",
      photo: "heart",
      focus: "50% 40%",
    },
  ] as Celebration[],

  /** Gallery order, captions and tile shape (tall | wide | square). */
  gallery: [
    { src: "cheek", caption: "Forever, softly", shape: "tall", focus: "50% 30%" },
    { src: "embrace", caption: "Side by side", shape: "tall", focus: "50% 30%" },
    { src: "proposal", caption: "The question", shape: "wide", focus: "50% 55%" },
    { src: "glance", caption: "That look", shape: "tall", focus: "50% 30%" },
    { src: "ring", caption: "A promise in hand", shape: "tall", focus: "52% 50%" },
    { src: "heart", caption: "Better together", shape: "wide", focus: "50% 30%" },
    { src: "hands", caption: "Hand in hand", shape: "square", focus: "54% 50%" },
    { src: "together", caption: "Just us", shape: "square", focus: "50% 50%" },
  ],

  rsvp: {
    /** e.g. "10 December". "" hides the line. */
    deadline: "",
    /** People guests can call / WhatsApp. Phone with country code, e.g. "+919800000000". */
    contacts: [] as { name: string; relation: string; phone: string }[],
  },

  /** Optional background music, e.g. "/wedding/music.mp3". "" hides the music button. */
  music: "",
  madeBy: "Made with love by Suman, brother of the groom",
};
