export const site = {
  name: "Ken's Flavor Forge",
  tagline: 'Spice, Sear & Savor!',
  description:
    'Serious home cooking and baking from Ken: Beef Wellington, sourdough, laminated pastry, and the Forge Cookie. Recipes in grams, written to be cooked.',
  twitch: {
    handle: 'MerlinReturned',
    url: 'https://www.twitch.tv/merlinreturned',
  },
  // short: the label on phones, where all four links share one row.
  nav: [
    { href: '/recipes', label: 'Recipes', no: '01' },
    { href: '/about', label: 'About', no: '02' },
    { href: '/live', label: 'Live', no: '03' },
    { href: '/contact', label: 'Work With Me', short: 'Contact', no: '04' },
  ],
};

/**
 * Forms. Paste your service's details here (step by step in the README).
 * action: the address the form posts to. Empty = not connected: the form says it opens soon.
 * hidden: extra hidden fields, for services that want a key inside the form.
 * mode: 'cors' for services that answer with JSON, 'no-cors' for ones that only redirect.
 */
type FormService = { action: string; hidden: Record<string, string>; mode: 'cors' | 'no-cors' };

/**
 * Work With Me. Uses Web3Forms automatically when WEB3FORMS_KEY is set in .env / Vercel, so leave
 * action empty for that. Fill these in only to use a different service (e.g. Formspree).
 */
export const contactForm: FormService = {
  action: '',
  hidden: {},
  mode: 'cors',
};

/**
 * Sunday Supper Club signup.
 * Buttondown: action 'https://buttondown.com/api/emails/embed-subscribe/YOUR_USERNAME', emailField 'email'.
 * Kit: action 'https://app.kit.com/forms/YOUR_FORM_ID/subscriptions', emailField 'email_address'.
 */
export const signupForm: FormService & { emailField: string } = {
  action: 'https://buttondown.com/api/emails/embed-subscribe/merlinreturn',
  hidden: {},
  mode: 'no-cors',
  emailField: 'email',
};

/**
 * Stream schedule for the Live page's shift board.
 * day: a weekday name ("Sunday"). start / end: 24-hour "HH:MM" in scheduleZone, your local clock,
 * and each visitor sees the slot converted to their own time zone. Or write anything else for start
 * ("Whenever I decide") and it shows as written. Anything in [BRACKETS] shows as a placeholder.
 * Sunday 18:00 to 21:00 matches the schedule on Twitch.
 */
export const scheduleZone = 'CET'; // Central European Time, follows summer time automatically
export const schedule: { day: string; start: string; end?: string; station: 'Cooking' | 'Gaming'; what: string }[] = [
  { day: 'Sunday', start: '18:00', end: '21:00', station: 'Cooking', what: 'Crazy baking streams' },
];

/** Off the Rack photo wall. Photos live in src/assets/images. Edit captions here. */
export const rack = [
  { image: 'beef-wellington-lattice.jpg', label: 'Wellington lattice', alt: 'Whole Beef Wellington with a scored lattice crust, glossy and golden, on a cooling rack', caption: 'Before the cut', position: '50% 40%' },
  { image: 'kouign-amann-rack.jpg', label: 'Kouign-amann', alt: 'A batch of spiral kouign-amann with caramelized edges on a wire rack', caption: 'Butter. Fold. Repeat.', position: '50% 50%' },
  { image: 'sourdough-crumb.jpg', label: 'Sourdough crumb', alt: 'Hand holding a cut sourdough loaf to show the crumb', caption: 'Crumb check', position: '45% 50%' },
  { image: 'pan-seared-steak.jpg', label: 'Pan-seared steak', alt: 'Seared steak sliced against the grain on a wooden board, pink in the middle', caption: 'Rest it. Then slice.', position: '50% 40%' },
  { image: 'pizza-ooni-oven.jpg', label: 'Pizza oven', alt: 'Pizza baking inside a glowing outdoor pizza oven', caption: 'Pizza night', position: '50% 25%' },
  { image: 'madeleines.jpg', label: 'Madeleines', alt: 'Madeleines on a wire rack, half dipped in chocolate with sliced almonds', caption: 'Dipped and dressed', position: '50% 40%' },
  { image: 'ratatouille.jpg', label: 'Ratatouille', alt: 'Ratatouille with rounds of squash and tomato in a large pan', caption: 'Garden in a pan', position: '50% 45%' },
  { image: 'empanadas.jpg', label: 'Empanadas', alt: 'Golden fried empanadas draining on a paper towel', caption: 'Fresh out of the fryer', position: '50% 40%' },
  { image: 'snickerdoodles.jpg', label: 'Snickerdoodles', alt: 'Snickerdoodle cookies cooling on a wire rack', caption: 'Snickerdoodle run', position: '50% 40%' },
];
