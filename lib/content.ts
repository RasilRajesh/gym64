/** Page copy and image paths. Swap the files in /public/images for real gym photos. */
export const nav = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#mindset" },
  { label: "Services", href: "#programs" },
  { label: "Gallery", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export const pillars = ["Strength", "Endurance", "Mobility", "Discipline"];
export const mindsetImage = "/images/training.jpg";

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
  { name: "CrossFit", line: "Varied, high-intensity work that builds all-round fitness.", image: "/images/crossfit.jpg", layout: "over", width: "34vw", inset: "0 0 0 0", crop: { position: "50% 60%", scale: 1.05 }, wipe: "left", drift: "x" },
  { name: "Weight Training", line: "Progressive loading with attention to clean technique.", image: "/images/weights.jpg", layout: "below", width: "26vw", inset: "7svh 0 0 0", crop: { position: "40% 55%", scale: 1.25 }, wipe: "up", drift: "y" },
  { name: "Personal Training", line: "One-to-one coaching shaped around your goal.", image: "/images/personal.jpg", layout: "side", width: "46vw", inset: "0 0 9svh 0", crop: { position: "60% 45%", scale: 1.1 }, wipe: "left", drift: "x" },
  { name: "Aerobics", line: "Rhythm-led cardio that keeps your heart working.", image: "/images/aerobics.jpg", layout: "above", width: "23vw", inset: "4svh 0 0 0", crop: { position: "50% 80%", scale: 1.15 }, wipe: "down", drift: "y" },
  { name: "Zumba", line: "Latin-inspired dance moves at workout pace.", image: "/images/zumba.jpg", layout: "over", width: "38vw", inset: "0 0 5svh 0", crop: { position: "50% 55%", scale: 1.2 }, wipe: "right", drift: "x" },
  { name: "Dance Fitness", line: "Learn the routine and forget you are exercising.", image: "/images/dance.jpg", layout: "spine", width: "28vw", inset: "8svh 0 0 0", crop: { position: "70% 50%", scale: 1.3 }, wipe: "up", drift: "x" },
  { name: "Yoga", line: "Breath, balance and range of motion.", image: "/images/yoga.jpg", layout: "above", width: "30vw", inset: "0 0 2svh 0", crop: { position: "50% 45%", scale: 1 }, wipe: "down", drift: "y" },
  { name: "Youth Sports", line: "Movement skills and confidence for young athletes.", image: "/images/youth.jpg", layout: "below", width: "24vw", inset: "0 0 10svh 0", crop: { position: "60% 60%", scale: 1.15 }, wipe: "left", drift: "x" },
  { name: "Adult Sports", line: "Games and drills that keep grown-ups quick and competitive.", image: "/images/adult.jpg", layout: "side", width: "44vw", inset: "6svh 0 0 0", crop: { position: "50% 35%", scale: 1.1 }, wipe: "right", drift: "y" },
  { name: "Nutrition Consulting", line: "Practical food habits that support your training.", image: "/images/nutrition.jpg", layout: "spine", width: "30vw", inset: "0 0 4svh 0", crop: { position: "50% 65%", scale: 1.1 }, wipe: "up", drift: "y" },
];

export const gallery = {
  main: "/images/floor.jpg",
  layers: ["/images/rig.jpg", "/images/chalk.jpg", "/images/kettlebells.jpg", "/images/ropes.jpg"],
};

export const reasons = [
  { title: ["Well-equipped", "training space"], line: "Bars, plates, rigs, kettlebells and open floor to use them." },
  { title: ["Supportive", "trainers"], line: "Trainers who show you the movement, scale it to you and keep you honest." },
  { title: ["Motivating", "programs"], line: "Ten ways to train, so the next session never feels like the last." },
  { title: ["Friendly and", "positive", "atmosphere"], line: "Start where you are. You are welcome here, and every rep counts." },
];

export const community = ["/images/community1.jpg", "/images/community2.jpg", "/images/community3.jpg", "/images/community4.jpg"];
