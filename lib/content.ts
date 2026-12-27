/** Page copy and image paths. Every photo path lives in `images`. */
/** Version tag on the photo URLs. Bump it to force a fresh copy after replacing a file. */
const v = "?v=2";

export const images = {
  intro: `/images/intro.jpg${v}`,
  crossfit: `/images/crossfit.jpg${v}`,
  weights: `/images/weights.jpg${v}`,
  personalTraining: `/images/personal-training.jpg${v}`,
  aerobics: `/images/aerobics.jpg${v}`,
  zumba: `/images/zumba.jpg${v}`,
  dance: `/images/dance.jpg${v}`,
  yoga: `/images/yoga.jpg${v}`,
  nutrition: `/images/nutrition.jpg${v}`,
  youth: `/images/youth.jpg${v}`,
  adult: `/images/adult.jpg${v}`,
  interiorWide: `/images/interior-wide.jpg${v}`,
  equipment: `/images/equipment.jpg${v}`,
  crossfitArea: `/images/crossfit-area.jpg${v}`,
  group: `/images/group.jpg${v}`,
  coaching: `/images/coaching.jpg${v}`,
} as const;

export const nav = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#mindset" },
  { label: "Services", href: "#programs" },
  { label: "Gallery", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export const pillars = ["Strength", "Endurance", "Mobility", "Discipline"];
export const mindsetImage = images.intro;

export type Program = {
  name: string;
  line: string;
  image: string;
  /** Where the caption sits relative to the photo. */
  layout: "below" | "above" | "over" | "side" | "spine";
  /** Desktop card width. */
  width: string;
  /** Desktop vertical placement, which also sets the card height. */
  inset: string;
  crop: { position: string; scale: number };
  wipe: "left" | "right" | "up" | "down";
  drift: "x" | "y";
};

export const programs: Program[] = [
  { name: "CrossFit", line: "Varied, high-intensity work that builds all-round fitness.", image: images.crossfit, layout: "over", width: "34vw", inset: "0 0 0 0", crop: { position: "50% 35%", scale: 1.05 }, wipe: "left", drift: "x" },
  { name: "Weight Training", line: "Progressive loading with attention to clean technique.", image: images.weights, layout: "below", width: "26vw", inset: "7svh 0 0 0", crop: { position: "50% 55%", scale: 1.1 }, wipe: "up", drift: "y" },
  { name: "Personal Training", line: "One-to-one coaching shaped around your goal.", image: images.personalTraining, layout: "side", width: "46vw", inset: "0 0 9svh 0", crop: { position: "55% 40%", scale: 1.05 }, wipe: "left", drift: "x" },
  { name: "Aerobics", line: "Rhythm-led cardio that keeps your heart working.", image: images.aerobics, layout: "above", width: "23vw", inset: "4svh 0 0 0", crop: { position: "50% 40%", scale: 1.12 }, wipe: "down", drift: "y" },
  { name: "Zumba", line: "Latin-inspired dance moves at workout pace.", image: images.zumba, layout: "over", width: "38vw", inset: "0 0 5svh 0", crop: { position: "50% 35%", scale: 1.15 }, wipe: "right", drift: "x" },
  { name: "Dance Fitness", line: "Learn the routine and forget you are exercising.", image: images.dance, layout: "spine", width: "28vw", inset: "8svh 0 0 0", crop: { position: "50% 45%", scale: 1.2 }, wipe: "up", drift: "x" },
  { name: "Yoga", line: "Breath, balance and range of motion.", image: images.yoga, layout: "above", width: "30vw", inset: "0 0 2svh 0", crop: { position: "50% 45%", scale: 1.05 }, wipe: "down", drift: "y" },
  { name: "Nutrition Consulting", line: "Practical food habits that support your training.", image: images.nutrition, layout: "spine", width: "30vw", inset: "0 0 4svh 0", crop: { position: "50% 55%", scale: 1.05 }, wipe: "up", drift: "y" },
  { name: "Youth Sports", line: "Movement skills and confidence for young athletes.", image: images.youth, layout: "below", width: "24vw", inset: "0 0 10svh 0", crop: { position: "50% 50%", scale: 1.1 }, wipe: "left", drift: "x" },
  { name: "Adult Sports", line: "Games and drills that keep grown-ups quick and competitive.", image: images.adult, layout: "side", width: "44vw", inset: "6svh 0 0 0", crop: { position: "50% 40%", scale: 1.05 }, wipe: "right", drift: "y" },
];

export const gallery = {
  main: { image: images.interiorWide, alt: "The GYM64 training floor with machines and open space" },
  layers: [
    { image: images.equipment, alt: "Dumbbells, kettlebells and a jump rope on the gym floor" },
    { image: images.crossfitArea, alt: "CrossFit rig with climbing ropes and gymnastic rings" },
    { image: images.group, alt: "Members training together in a group workout" },
    { image: images.coaching, alt: "A coach guiding members through a group session" },
  ],
};

export const reasons = [
  { title: ["Well-equipped", "training space"], line: "Bars, plates, rigs, kettlebells and open floor to use them." },
  { title: ["Supportive", "trainers"], line: "Trainers who show you the movement, scale it to you and keep you honest." },
  { title: ["Motivating", "programs"], line: "Ten ways to train, so the next session never feels like the last." },
  { title: ["Friendly and", "positive", "atmosphere"], line: "Start where you are. You are welcome here, and every rep counts." },
];

/** One background photo for each value row in the community section. */
export const community = [
  { image: images.group, alt: "Members working out side by side", position: "50% 30%" },
  { image: images.coaching, alt: "A trainer supporting a member during a class", position: "50% 50%" },
  { image: images.group, alt: "A busy group training session", position: "50% 70%" },
  { image: images.coaching, alt: "Members training together under a coach", position: "40% 45%" },
];
