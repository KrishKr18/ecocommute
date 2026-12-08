import { Avatar, Style } from "@dicebear/core";
import lorelei from "@dicebear/styles/lorelei.json";

export type AvatarPreset = "masculine" | "feminine" | "neutral";
export type Gender = "male" | "female" | "other";

export function genderToAvatarPreset(gender: Gender): AvatarPreset {
  if (gender === "male") return "masculine";
  if (gender === "female") return "feminine";
  return "neutral";
}

export function resolvePostAvatarPreset(post: {
  gender?: Gender;
  avatarPreset?: AvatarPreset;
  author: string;
}): AvatarPreset {
  if (post.gender) return genderToAvatarPreset(post.gender);
  if (post.avatarPreset) return post.avatarPreset;
  return inferAvatarPresetFromName(post.author);
}

const avatarStyle = new Style(lorelei);

const PASTEL_BACKGROUNDS = [
  "b6e3f4",
  "c0aede",
  "d1d4f9",
  "ffd5dc",
  "ffdfbf",
  "c1e1c1",
  "fde4cf",
  "cdeac0",
] as const;

const MASCULINE_TAGS = [
  "hairLength",
  "hairLength:short",
  "facialHair",
  "!headwear",
  "!accessory:earrings",
  "mood:positive",
] as const;

const FEMININE_TAGS = [
  "hairLength",
  "hairLength:long",
  "hairLength:medium",
  "!facialHair",
  "!headwear",
  "mood:positive",
] as const;

const MASCULINE_NAMES = new Set([
  "aarav",
  "aditya",
  "akash",
  "aman",
  "amit",
  "anirudh",
  "ankit",
  "arjun",
  "arnav",
  "aryan",
  "ashwin",
  "ayush",
  "dev",
  "dhruv",
  "gaurav",
  "harsh",
  "ishaan",
  "kabir",
  "karan",
  "karthik",
  "krishna",
  "kunal",
  "manish",
  "mohit",
  "nikhil",
  "nitin",
  "om",
  "pranav",
  "prateek",
  "rahul",
  "raj",
  "rajesh",
  "rishi",
  "rohan",
  "rohit",
  "sahil",
  "samarth",
  "sanjay",
  "saurabh",
  "shivam",
  "shreyas",
  "siddharth",
  "sourabh",
  "subham",
  "surya",
  "tanmay",
  "tarun",
  "varun",
  "vedant",
  "vikram",
  "vishal",
  "vivek",
  "yash",
  "alex",
  "daniel",
  "david",
  "james",
  "john",
  "liam",
  "lucas",
  "michael",
  "noah",
  "oliver",
  "ryan",
  "sam",
]);

const FEMININE_NAMES = new Set([
  "aadhya",
  "aanya",
  "aditi",
  "aishwarya",
  "akanksha",
  "ananya",
  "anjali",
  "anushka",
  "aparna",
  "archana",
  "bhavna",
  "deepika",
  "divya",
  "diya",
  "esha",
  "gayatri",
  "harini",
  "ishita",
  "jahnvi",
  "kavya",
  "khushi",
  "kriti",
  "lakshmi",
  "mahima",
  "meera",
  "megha",
  "nandini",
  "neha",
  "nidhi",
  "nikita",
  "nisha",
  "palak",
  "pooja",
  "prachi",
  "pragya",
  "priya",
  "priyanka",
  "radhika",
  "rashmi",
  "rekha",
  "riya",
  "roshni",
  "sakshi",
  "sana",
  "sanya",
  "shreya",
  "shruti",
  "simran",
  "sneha",
  "sonali",
  "srishti",
  "swati",
  "tanvi",
  "tanya",
  "vaishnavi",
  "vidya",
  "alice",
  "chloe",
  "claire",
  "emily",
  "emma",
  "grace",
  "hannah",
  "maya",
  "olivia",
  "sarah",
  "sophia",
]);

export function inferAvatarPresetFromName(name: string): AvatarPreset {
  const firstName = name.trim().toLowerCase().split(/\s+/)[0] ?? "";
  if (!firstName) return "neutral";
  if (MASCULINE_NAMES.has(firstName)) return "masculine";
  if (FEMININE_NAMES.has(firstName)) return "feminine";
  if (/(ika|ita|ini|priya|shree|ya|na|ra|ha|sa)$/i.test(firstName)) {
    return "feminine";
  }
  return "neutral";
}

export function createAvatarDataUri(seed: string, preset: AvatarPreset = "neutral"): string {
  const options =
    preset === "masculine"
      ? {
          seed,
          size: 64,
          backgroundColor: PASTEL_BACKGROUNDS,
          tags: MASCULINE_TAGS,
          beardProbability: 35,
          earringsProbability: 0,
        }
      : preset === "feminine"
        ? {
            seed,
            size: 64,
            backgroundColor: PASTEL_BACKGROUNDS,
            tags: FEMININE_TAGS,
            beardProbability: 0,
            earringsProbability: 30,
          }
        : {
            seed,
            size: 64,
            backgroundColor: PASTEL_BACKGROUNDS,
            tags: ["mood:positive"] as const,
          };

  return new Avatar(avatarStyle, options).toDataUri();
}
