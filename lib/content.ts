export const wa = (n: string) => `https://wa.me/${n}`;
const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const shop = { world: "https://www.senimanshop.com", indonesia: "https://ind.senimanshop.com/" };

export const nav = [
  { href: "#roastery", label: "Roastery" },
  { href: "#origin", label: "Origin" },
  { href: "#studios", label: "Studios" },
  { href: "#bar-roker", label: "Bar Roker" },
  { href: "#bakery", label: "Bakery" },
  { href: "#workshops", label: "Workshops" },
  { href: "#book", label: "Book" },
  { href: "#art", label: "Art & records" },
];

export const studios = [
  {
    id: "ubud", name: "Ubud", img: "/img/ubud.webp", alt: "Two guests walking in through the timber and glass front of Seniman Ubud",
    address: "Jl. Sri Wedari No. 5, Banjar Taman Kelod, Ubud", hours: "Every day, 7:30 am to 10 pm", phone: "+62 812-8338-6641",
    note: "The original studio, a short walk from Ubud Palace and the art market. Bold espresso, clean filter brews and seasonal Indonesian lots.",
    map: map("Seniman Coffee Ubud Jl. Sri Wedari No. 5"),
  },
  {
    id: "sakah", name: "Sakah", img: "/img/sakah.webp", alt: "The glowing open-air bar at Seniman Sakah in the evening",
    address: "Jl. Raya Sakah, Sukawati, Gianyar", hours: "Every day, 7:30 am to 10 pm", phone: "+62 813-3797-5036",
    note: "Espresso bar and roastery hub. Stop in for a quick shot and see what came out of the roaster this week.",
    map: map("Seniman Coffee Sakah Jl. Raya Sakah Sukawati Gianyar"),
  },
  {
    id: "renon", name: "Renon", img: "/img/renon.webp", alt: "Brick entrance of Seniman Renon beside a wall painted with the words Imagine you know what you're doing",
    address: "Jl. Tukad Musi, Panjer, Denpasar", hours: "Every day, 7:30 am to 10 pm", phone: "+62 813-3092-1715",
    note: "An easygoing neighbourhood cafe close to the Bajra Sandhi Monument, with room for a laptop and a long sit.",
    map: map("Seniman Coffee Renon Jl. Tukad Musi Denpasar"),
  },
  {
    id: "trunojoyo", name: "Trunojoyo", img: "/img/trunojoyo.webp", alt: "Looking down on the courtyard fountain and tables at Seniman Trunojoyo",
    address: "Jl. Trunojoyo No. 81, Tegalsari, Surabaya", hours: "Every day, 7 am to 10 pm", phone: "+62 811-3070-7979",
    note: "Our Surabaya city-centre outpost. Espresso classics, signature drinks, mains, pastries and snacks.",
    map: map("Seniman Coffee Trunojoyo No. 81 Surabaya"),
  },
  {
    id: "manyar", name: "Manyar", img: "/img/manyar2.webp", alt: "A busy afternoon inside Seniman Manyar",
    address: "Jl. Manyar Kertoarjo V No. 19, Gubeng, Surabaya", hours: "Every day, 7 am to 10 pm", phone: "+62 811-3077-7512",
    note: "Cosy and artsy. Good for neighbourhood catch-ups and quiet downtime in East Surabaya.",
    map: map("Seniman Coffee Manyar Kertoarjo V No. 19 Surabaya"),
  },
];

export const chair = [
  { id: "front", label: "An everyday plastic chair", text: "Injection moulded, found on every street in Indonesia.", img: "/img/chair34.webp", alt: "White plastic armchair mounted on a teak rocking base, three-quarter view" },
  { id: "teak", label: "Reclaimed teak runners", text: "Handcrafted in Bali and curved for a gentle sway.", img: "/img/chairside.webp", alt: "Side view of the Bar Roker showing the curved teak runner" },
  { id: "joint", label: "Seniman in the stretcher", text: "Our name, carved into the front rail.", img: "/img/chairjoint.webp", alt: "Close view of the teak frame with the Seniman name carved into it" },
  { id: "rock", label: "It really rocks", text: "Weatherproof and stackable, for indoors or out.", img: "/img/chairrock.webp", alt: "The Bar Roker tipped back on its runners, casting a shadow on a white wall" },
  { id: "flat", label: "Ships flat", text: "The base packs down, then goes together at home.", img: "/img/chairtray.webp", alt: "Slatted teak parts of the Bar Roker beside an assembled chair" },
];

export const bakes = [
  { img: "/img/croissant.webp", w: 700, h: 397, name: "Croissant" },
  { img: "/img/sourdough.webp", w: 700, h: 501, name: "Multigrain sourdough" },
  { img: "/img/babka.webp", w: 700, h: 359, name: "Chocolate babka" },
  { img: "/img/canele.webp", w: 700, h: 567, name: "Kopi susu canelé" },
  { img: "/img/danish.webp", w: 700, h: 288, name: "Chocolate pain suisse" },
  { img: "/img/matchacake.webp", w: 700, h: 438, name: "Matcha pound cake" },
];

export const workshops = [
  { name: "Espresso fundamentals", img: "/img/espresso.webp", pos: "50% 60%", alt: "Barista pulling a shot on a lever espresso machine", points: ["Machines and grinders used in the industry", "Basic espresso theory", "Calibrating, then pulling your own shots"] },
  { name: "Milk and latte art", img: "/img/latte.webp", pos: "50% 50%", alt: "Hands holding a glass of coffee with rosetta latte art", points: ["Steaming a smooth, silky texture", "Speed, height and angle of the wand", "Pouring simple, then advanced patterns"] },
  { name: "Manual brewing", img: "/img/barista.webp", pos: "35% 50%", alt: "Smiling barista pouring water over a filter cone", points: ["Pour-over, Chemex, AeroPress, siphon and more", "Fixing common brewing problems", "Choosing the right beans"] },
];
