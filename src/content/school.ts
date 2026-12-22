/** Every fact about the school lives here. Change it once, it changes everywhere. */
export const school = {
  name: "Moon ’N’ Stars",
  fullName: "Moon Stars Scholars Academy",
  founded: 1995,
  street: "8 Jazz Avenue, Iba New Site",
  city: "Lagos, Nigeria",
  phone: "0808 141 8543",
  phoneHref: "tel:+2348081418543",
  email: "info@moonstarsacademy.com",
} as const;

export const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${school.street}, ${school.city}`)}`;

/** CONFIRM WITH THE SCHOOL: the old site never listed the classes on offer. */
export const levels = [
  "Nursery 1", "Nursery 2",
  "Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6",
  "JSS 1", "JSS 2", "JSS 3", "SSS 1", "SSS 2", "SSS 3",
] as const;

export const relationships = ["Mother", "Father", "Guardian", "Other relative"] as const;
export const enquiryTopics = ["Admissions", "Visiting the school", "Current pupil", "Something else"] as const;

/** School years start in September. Families can apply for this year or the next. */
export function openSessions(now = new Date()): string[] {
  const start = now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  return [start, start + 1].map((y) => `${y}/${y + 1}`);
}

export const facilities = [
  { name: "Library", text: "A working library, open to every class.", icon: "online-library" },
  { name: "Laboratories", text: "Proper laboratories for practical science.", icon: "laboratory" },
  { name: "Playground", text: "All work and no play makes Jack… you know the rest.", icon: "playground" },
  { name: "Health centre", text: "A fully equipped health centre for our pupils.", icon: "healthcare" },
  { name: "Counselling", text: "Trained counsellors for the days that are harder.", icon: "discussion" },
  { name: "Clean, calm grounds", text: "A tidy, quiet place that makes it easy to learn.", icon: "city" },
] as const;

export const achievements = [
  { name: "Academics", text: "High standards, kept year after year, and pupils who achieve outstanding results in their studies." },
  { name: "Sport", text: "School teams that have brought home championship titles, and learned teamwork and sportsmanship on the way." },
  { name: "Community", text: "Service projects that make a difference to our neighbours and teach pupils to look after more than themselves." },
  { name: "STEM", text: "Pupils enter science, technology, engineering and maths competitions, and solve problems in ways of their own." },
] as const;

export const applicationSteps = [
  { name: "Create an account", text: "One account per family, for as many children as you like." },
  { name: "Fill in the form", text: "Your child’s details, the class you want, and anything we should know to look after them." },
  { name: "We review it", text: "The school office reads every application and invites your child for an assessment." },
  { name: "You get a decision", text: "Follow each step from your family page, with notes from the office." },
] as const;

export const faqs = [
  { q: "Can I apply for more than one child?", a: "Yes. Create one account, then send a separate form for each child." },
  { q: "How will I know what is happening?", a: "Sign in and open the application. It shows the current step and any note the office has written for you." },
  { q: "Can I change an application after sending it?", a: "Not online. Call or write to the office with your reference number and we will correct it." },
  { q: "What if we change our minds?", a: "You can withdraw an application from your family page at any time." },
] as const;
