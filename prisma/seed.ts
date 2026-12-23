import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// The seed wipes every table before inserting demo data. Refuse to run in
// production unless the operator explicitly opts in for a one-time reset.
if (process.env.NODE_ENV === "production" && process.env.ALLOW_DESTRUCTIVE_SEED !== "true") {
  console.error(
    [
      "Refusing to seed in production because prisma/seed.ts deletes all existing data.",
      "If you really intend to reset the production database, re-run with:",
      "  ALLOW_DESTRUCTIVE_SEED=true npm run db:seed",
      "Never set ALLOW_DESTRUCTIVE_SEED in Vercel or run db:seed from build/postinstall.",
    ].join("\n"),
  );
  process.exit(1);
}

const db = new PrismaClient();

const DEMO_PASSWORD = "Coffee123!";
const SALT_ROUNDS = 12;

type SeedGrind = "WHOLE_BEAN" | "EXTRA_FINE" | "FINE" | "MEDIUM" | "COARSE";
type SeedRoast = "LIGHT" | "MEDIUM" | "DARK";

type SeedItem = {
  slug: string;
  quantity: number;
  grindSize: SeedGrind;
  roastLevel: SeedRoast;
  weightGrams: number;
};

function unitPrice(pricePer250gCents: number, weightGrams: number): number {
  return Math.round((pricePer250gCents * weightGrams) / 250);
}

function shipping(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= 6000 ? 0 : 500;
}

function daysAgo(days: number, hours = 10): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(hours, 0, 0, 0);
  return date;
}

async function main() {
  console.log("Clearing existing data…");
  await db.report.deleteMany();
  await db.notification.deleteMany();
  await db.review.deleteMany();
  await db.coffeeProfile.deleteMany();
  await db.orderEvent.deleteMany();
  await db.payment.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.cartItem.deleteMany();
  await db.cart.deleteMany();
  await db.wizardRule.deleteMany();
  await db.productFlavorNote.deleteMany();
  await db.originFlavorNote.deleteMany();
  await db.flavorNote.deleteMany();
  await db.flavorCategory.deleteMany();
  await db.product.deleteMany();
  await db.origin.deleteMany();
  await db.brewMethod.deleteMany();
  await db.contentBlock.deleteMany();
  await db.passwordResetToken.deleteMany();
  await db.user.deleteMany();

  // -------------------------------------------------------------------------
  // Users
  // -------------------------------------------------------------------------
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS);

  const admin = await db.user.create({
    data: {
      name: "Nadia Rahman",
      email: "admin@coffeehub.test",
      passwordHash,
      phone: "+1 503 555 0100",
      role: "ADMIN",
    },
  });

  const omar = await db.user.create({
    data: {
      name: "Omar Nasser",
      email: "customer@coffeehub.test",
      passwordHash,
      phone: "+1 503 555 0111",
      address: "88 Alder Street, Apt 4B, Portland, OR 97205",
    },
  });

  const maya = await db.user.create({
    data: {
      name: "Maya Chen",
      email: "maya@coffeehub.test",
      passwordHash,
      phone: "+1 503 555 0122",
      address: "12 Juniper Court, Portland, OR 97209",
    },
  });

  const daniel = await db.user.create({
    data: {
      name: "Daniel Ortiz",
      email: "daniel@coffeehub.test",
      passwordHash,
      phone: "+1 503 555 0133",
      address: "401 NW Marshall Street, Portland, OR 97209",
    },
  });

  const sara = await db.user.create({
    data: {
      name: "Sara Haddad",
      email: "sara@coffeehub.test",
      passwordHash,
      phone: "+1 503 555 0144",
      address: "77 SE Division Street, Portland, OR 97202",
    },
  });

  // -------------------------------------------------------------------------
  // Flavor wheel
  // -------------------------------------------------------------------------
  const flavorCategories = [
    {
      slug: "fruity",
      name: "Fruity",
      description: "Juicy, bright notes from berries, stone fruit, and citrus.",
      color: "#c2452d",
      sortOrder: 1,
      notes: [
        ["blackcurrant", "Blackcurrant"],
        ["blueberry", "Blueberry"],
        ["peach", "Peach"],
        ["red-apple", "Red apple"],
        ["grapefruit", "Grapefruit"],
        ["orange", "Orange"],
        ["dried-cherry", "Dried cherry"],
        ["hibiscus", "Hibiscus"],
      ],
    },
    {
      slug: "floral",
      name: "Floral",
      description: "Perfumed, tea-like aromatics that lift a cup.",
      color: "#b07aa1",
      sortOrder: 2,
      notes: [
        ["jasmine", "Jasmine"],
        ["bergamot", "Bergamot"],
        ["rose", "Rose"],
        ["orange-blossom", "Orange blossom"],
      ],
    },
    {
      slug: "sweet",
      name: "Sweet & sugary",
      description: "The sugars created during roasting, from honey to molasses.",
      color: "#d4a017",
      sortOrder: 3,
      notes: [
        ["honey", "Honey"],
        ["caramel", "Caramel"],
        ["brown-sugar", "Brown sugar"],
        ["molasses", "Molasses"],
      ],
    },
    {
      slug: "nutty-cocoa",
      name: "Nutty & cocoa",
      description: "Comforting notes of chocolate, nuts, and toasted seeds.",
      color: "#8b5e3c",
      sortOrder: 4,
      notes: [
        ["milk-chocolate", "Milk chocolate"],
        ["dark-chocolate", "Dark chocolate"],
        ["hazelnut", "Hazelnut"],
        ["almond", "Almond"],
        ["walnut", "Walnut"],
      ],
    },
    {
      slug: "spices",
      name: "Spices",
      description: "Warm, aromatic spice that lingers in the finish.",
      color: "#a0522d",
      sortOrder: 5,
      notes: [
        ["cardamom", "Cardamom"],
        ["cinnamon", "Cinnamon"],
        ["clove", "Clove"],
      ],
    },
    {
      slug: "roasted",
      name: "Roasted",
      description: "Notes born in the roaster: toast, smoke, and bittersweet depth.",
      color: "#5f4b3a",
      sortOrder: 6,
      notes: [
        ["toasted-bread", "Toasted bread"],
        ["smoky", "Smoky"],
        ["bittersweet", "Bittersweet"],
      ],
    },
    {
      slug: "earthy",
      name: "Earthy",
      description: "Grounding, savoury tones reminiscent of forest and tobacco.",
      color: "#6b705c",
      sortOrder: 7,
      notes: [
        ["cedar", "Cedar"],
        ["wet-earth", "Wet earth"],
        ["tobacco", "Tobacco"],
      ],
    },
    {
      slug: "sour-fermented",
      name: "Sour & fermented",
      description: "Bright acidity and winey, fermented complexity.",
      color: "#9c6b30",
      sortOrder: 8,
      notes: [
        ["citrus-zest", "Citrus zest"],
        ["winey", "Winey"],
      ],
    },
  ] as const;

  const noteIds = new Map<string, number>();

  for (const category of flavorCategories) {
    const createdCategory = await db.flavorCategory.create({
      data: {
        slug: category.slug,
        name: category.name,
        description: category.description,
        color: category.color,
        sortOrder: category.sortOrder,
      },
    });

    for (let index = 0; index < category.notes.length; index += 1) {
      const [slug, name] = category.notes[index]!;
      const note = await db.flavorNote.create({
        data: {
          slug,
          name,
          categoryId: createdCategory.id,
          sortOrder: index + 1,
        },
      });
      noteIds.set(slug, note.id);
    }
  }

  // -------------------------------------------------------------------------
  // Origins
  // -------------------------------------------------------------------------
  const originSeeds = [
    {
      slug: "ethiopia",
      country: "Ethiopia",
      region: "Yirgacheffe",
      summary: "Tea-like, jasmine-scented, and luminous with stone fruit.",
      description:
        "Ethiopia is the birthplace of coffee, and Yirgacheffe is its most celebrated highland. Smallholder farms dry and wash heirloom varieties at altitude, producing a cup with delicate florals, citrus, and a silky tea-like body. It is the reference point for everything we mean by a bright, aromatic coffee.",
      heritage:
        "Coffee has grown wild in Ethiopia's forests for centuries. Yirgacheffe's washed coffees became internationally prized for their clarity and perfume, and today the region remains a benchmark for floral, high-acidity profiles.",
      funFact:
        "Most Ethiopian coffees are grown by smallholders, often on less than a hectare of land.",
      acidity: 5,
      body: 2,
      accent: "#c46a3a",
      sortOrder: 1,
      notes: ["jasmine", "bergamot", "peach", "blueberry", "honey"],
    },
    {
      slug: "brazil",
      country: "Brazil",
      region: "Cerrado Mineiro",
      summary: "Chocolatey, nutty, and built for milk — the classic comfort cup.",
      description:
        "Brazil's Cerrado Mineiro produces the world's most recognisable 'daily coffee' profile: medium body, low acidity, and generous chocolate and nut sweetness. It is the backbone of countless espresso blends and the safest, most comforting choice for a milk drink.",
      heritage:
        "Brazil has been the world's largest coffee producer for over a century. Cerrado Mineiro was the first Brazilian region to earn a protected designation of origin, recognising its consistent terroir.",
      funFact:
        "The Cerrado is a vast tropical savanna — dry winters and rainy summers shape the bean's sugar development.",
      acidity: 2,
      body: 4,
      accent: "#a5643b",
      sortOrder: 2,
      notes: ["milk-chocolate", "hazelnut", "caramel", "almond"],
    },
    {
      slug: "yemen",
      country: "Yemen",
      region: "Haraz",
      summary: "Wild, spicy, and deep — coffee with centuries of history.",
      description:
        "Yemeni coffee from the Haraz mountains is grown on ancient stone terraces at extreme altitudes. The cup is layered and intense: dried fruit, cardamom, cocoa, and a winey depth that no other origin quite reproduces. It is not a subtle coffee, and that is precisely the point.",
      heritage:
        "Yemen is where coffee was first cultivated and traded in earnest, from the port of Mocha. The term 'mocha' originally referred to this port, not to chocolate.",
      funFact: "Haraz terraces are hand-irrigated and often accessible only by foot or donkey.",
      acidity: 4,
      body: 4,
      accent: "#8d4a32",
      sortOrder: 3,
      notes: ["dried-cherry", "cardamom", "dark-chocolate", "molasses"],
    },
    {
      slug: "colombia",
      country: "Colombia",
      region: "Huila",
      summary: "Balanced, red-fruited, and dependable in any brewer.",
      description:
        "Huila sits in Colombia's southern Andes, where warm days and cool nights slow cherry maturation. The result is a beautifully balanced coffee: red apple sweetness, soft caramel, and enough acidity to stay interesting without becoming sharp.",
      heritage:
        "Colombia's National Federation of Coffee Growers helped establish Huila as a specialty origin. Today the department is one of the country's most important quality-coffee regions.",
      funFact:
        "Huila's steep slopes mean most picking is still done by hand, selectively at peak ripeness.",
      acidity: 4,
      body: 3,
      accent: "#b8862f",
      sortOrder: 4,
      notes: ["red-apple", "caramel", "orange", "milk-chocolate"],
    },
    {
      slug: "kenya",
      country: "Kenya",
      region: "Nyeri",
      summary: "Blackcurrant intensity, sparkling acidity, and a juicy finish.",
      description:
        "Kenyan coffees from Nyeri are famous for their vivid blackcurrant acidity and dense sweetness. The SL28 and SL34 varieties, combined with high altitude and meticulous washing, create a cup that feels almost like a fruit juice — structured, bright, and unforgettable.",
      heritage:
        "The SL varieties were selected by Scott Laboratories in the 1930s for drought tolerance and cup quality. They remain the genetic backbone of Kenya's best lots.",
      funFact:
        "Kenyan coffee is often double-washed, a lengthy process that enhances clarity and brightness.",
      acidity: 5,
      body: 3,
      accent: "#7c5030",
      sortOrder: 5,
      notes: ["blackcurrant", "grapefruit", "brown-sugar", "hibiscus"],
    },
    {
      slug: "guatemala",
      country: "Guatemala",
      region: "Antigua",
      summary: "Cocoa, orange, and gentle spice from volcanic soil.",
      description:
        "Antigua's volcanic valleys produce a rounded, syrupy coffee with dark chocolate, orange, and a whisper of cinnamon. It bridges the gap between the brightness of East Africa and the comfort of Brazil — a versatile, food-friendly cup.",
      heritage:
        "Antigua was Guatemala's colonial capital and has been a coffee-growing centre since the 18th century. Volcanic ash replenishes the soil with minerals.",
      funFact: "The region is framed by three volcanoes, and ash falls regularly enrich the soil.",
      acidity: 3,
      body: 4,
      accent: "#8a5a3a",
      sortOrder: 6,
      notes: ["dark-chocolate", "orange", "cinnamon", "walnut"],
    },
  ] as const;

  const originIds = new Map<string, number>();

  for (const seed of originSeeds) {
    const origin = await db.origin.create({
      data: {
        slug: seed.slug,
        country: seed.country,
        region: seed.region,
        summary: seed.summary,
        description: seed.description,
        heritage: seed.heritage,
        funFact: seed.funFact,
        acidity: seed.acidity,
        body: seed.body,
        accent: seed.accent,
        sortOrder: seed.sortOrder,
        flavorNotes: {
          create: seed.notes.map((note) => ({ flavorNoteId: noteIds.get(note)! })),
        },
      },
    });
    originIds.set(seed.slug, origin.id);
  }

  // -------------------------------------------------------------------------
  // Brew methods
  // -------------------------------------------------------------------------
  const brewSeeds = [
    {
      slug: "espresso",
      name: "Espresso",
      description:
        "Pressure forces hot water through a compact puck of fine coffee. The result is concentrated, syrupy, and the base of every milk drink.",
      waterTempC: 93,
      ratio: "1:2 coffee to water",
      extractionTime: "25–30 seconds",
      sortOrder: 1,
    },
    {
      slug: "v60",
      name: "V60 / Pour-over",
      description:
        "A cone dripper and a slow spiral pour. Paper filtration highlights clarity, acidity, and aroma — the best way to taste a delicate single origin.",
      waterTempC: 94,
      ratio: "1:16 coffee to water",
      extractionTime: "2:30–3:00",
      sortOrder: 2,
    },
    {
      slug: "moka-pot",
      name: "Moka Pot",
      description:
        "Steam pressure pushes water through a fine bed in a stovetop brewer. Strong and rich, with more body than pour-over but less intensity than espresso.",
      waterTempC: 90,
      ratio: "1:10 coffee to water",
      extractionTime: "4–5 minutes",
      sortOrder: 3,
    },
    {
      slug: "turkish-cezve",
      name: "Turkish Cevze",
      description:
        "Very finely ground coffee simmered with water in a small cezve. Unfiltered, thick, and aromatic — serve it with the grounds settled.",
      waterTempC: 92,
      ratio: "1:10 coffee to water",
      extractionTime: "3–4 minutes",
      sortOrder: 4,
    },
    {
      slug: "french-press",
      name: "French Press",
      description:
        "Full immersion and a metal mesh filter keep the oils in the cup. Heavy, textured, and forgiving — ideal for chocolatey coffees.",
      waterTempC: 93,
      ratio: "1:15 coffee to water",
      extractionTime: "4 minutes",
      sortOrder: 5,
    },
    {
      slug: "cold-brew",
      name: "Cold Brew",
      description:
        "Coarse coffee steeped in cold water for hours. Low acidity, smooth body, and a natural sweetness that works beautifully over ice.",
      waterTempC: 20,
      ratio: "1:8 coffee to water",
      extractionTime: "12–16 hours",
      sortOrder: 6,
    },
  ] as const;

  const brewIds = new Map<string, number>();
  for (const seed of brewSeeds) {
    const method = await db.brewMethod.create({ data: seed });
    brewIds.set(seed.slug, method.id);
  }

  // -------------------------------------------------------------------------
  // Products
  // -------------------------------------------------------------------------
  const productSeeds = [
    {
      slug: "yirgacheffe-bloom",
      name: "Yirgacheffe Bloom",
      origin: "ethiopia",
      beanType: "ARABICA",
      roastLevel: "LIGHT",
      price: 2400,
      description:
        "Our flagship washed Ethiopian: jasmine on the nose, bergamot and peach on the palate, and a clean honey finish. Roasted light to protect every aromatic layer. Best as pour-over or filter.",
      notes: ["jasmine", "bergamot", "peach", "honey"],
      featured: true,
      sortOrder: 1,
    },
    {
      slug: "haraz-heritage",
      name: "Haraz Heritage",
      origin: "yemen",
      beanType: "ARABICA",
      roastLevel: "MEDIUM",
      price: 3200,
      description:
        "A rare, terraced-grown Yemeni coffee with dried cherry, cardamom, and dark chocolate. Medium roasted to balance its wild acidity with a deep, syrupy body.",
      notes: ["dried-cherry", "cardamom", "dark-chocolate", "molasses"],
      featured: true,
      sortOrder: 2,
    },
    {
      slug: "cerrado-chocolate",
      name: "Cerrado Chocolate",
      origin: "brazil",
      beanType: "ARABICA",
      roastLevel: "MEDIUM",
      price: 1900,
      description:
        "Milk chocolate, hazelnut, and soft caramel in a reassuringly sweet cup. The everyday Brazilian that shines in espresso, moka, and French press.",
      notes: ["milk-chocolate", "hazelnut", "caramel", "almond"],
      featured: true,
      sortOrder: 3,
    },
    {
      slug: "huila-red-apple",
      name: "Huila Red Apple",
      origin: "colombia",
      beanType: "ARABICA",
      roastLevel: "MEDIUM",
      price: 2100,
      description:
        "Red apple and caramel with a gentle citrus lift. A balanced, dependable Colombian that works in every brewer and flatters milk beautifully.",
      notes: ["red-apple", "caramel", "orange", "milk-chocolate"],
      featured: true,
      sortOrder: 4,
    },
    {
      slug: "nyeri-currant",
      name: "Nyeri Currant",
      origin: "kenya",
      beanType: "ARABICA",
      roastLevel: "LIGHT",
      price: 2600,
      description:
        "Blackcurrant, grapefruit, and brown sugar with a sparkling, juicy acidity. Roasted light; brewed as V60 it tastes closer to fruit juice than coffee.",
      notes: ["blackcurrant", "grapefruit", "brown-sugar", "hibiscus"],
      featured: false,
      sortOrder: 5,
    },
    {
      slug: "antigua-reserve",
      name: "Antigua Reserve",
      origin: "guatemala",
      beanType: "ARABICA",
      roastLevel: "DARK",
      price: 2200,
      description:
        "Dark chocolate, orange peel, and cinnamon from volcanic Antigua. Roasted darker for a rounded, bittersweet finish that stands up to milk and dessert.",
      notes: ["dark-chocolate", "orange", "cinnamon", "walnut"],
      featured: false,
      sortOrder: 6,
    },
    {
      slug: "midnight-moka",
      name: "Midnight Moka",
      origin: "yemen",
      beanType: "BLEND",
      roastLevel: "DARK",
      price: 2700,
      description:
        "A dark, syrupy blend anchored by Yemeni beans, with molasses, cardamom, and bittersweet cocoa. Built for moka pots, espresso, and cold nights.",
      notes: ["dark-chocolate", "molasses", "cardamom", "bittersweet"],
      featured: false,
      sortOrder: 7,
    },
    {
      slug: "espresso-no-9",
      name: "Espresso No. 9",
      origin: "brazil",
      beanType: "BLEND",
      roastLevel: "DARK",
      price: 2000,
      description:
        "Our house espresso blend: dark chocolate, toasted almond, and caramel, with a smoky edge that cuts through milk. Consistent and forgiving on any machine.",
      notes: ["dark-chocolate", "almond", "caramel", "smoky"],
      featured: false,
      sortOrder: 8,
    },
    {
      slug: "cloud-forest-decaf",
      name: "Cloud Forest Decaf",
      origin: "colombia",
      beanType: "ARABICA",
      roastLevel: "MEDIUM",
      price: 2300,
      description:
        "A sugar-cane decaf with none of the compromise: cocoa, red apple, and caramel in a rounded medium roast. Every bit as satisfying after dinner.",
      notes: ["milk-chocolate", "red-apple", "caramel"],
      featured: false,
      sortOrder: 9,
    },
    {
      slug: "kenya-cold-brew",
      name: "Kenya Cold Brew",
      origin: "kenya",
      beanType: "ARABICA",
      roastLevel: "MEDIUM",
      price: 2500,
      description:
        "Blackcurrant and brown sugar, roasted a touch deeper for cold extraction. Steep coarse and cold for a smooth, naturally sweet concentrate.",
      notes: ["blackcurrant", "brown-sugar", "milk-chocolate"],
      featured: false,
      sortOrder: 10,
    },
    {
      slug: "brazil-morning",
      name: "Brazil Morning",
      origin: "brazil",
      beanType: "ARABICA",
      roastLevel: "LIGHT",
      price: 1800,
      description:
        "A lighter, brighter Brazilian: hazelnut, honey, and a slice of orange. Easy-drinking and endlessly forgiving in a batch brewer.",
      notes: ["hazelnut", "honey", "orange"],
      featured: false,
      sortOrder: 11,
    },
    {
      slug: "yemeni-espresso",
      name: "Yemeni Espresso",
      origin: "yemen",
      beanType: "ARABICA",
      roastLevel: "DARK",
      price: 3400,
      description:
        "An intense, small-lot Yemeni roasted dark for espresso. Dried cherry, cardamom, and smoky chocolate — a shot with real gravitas.",
      notes: ["dark-chocolate", "cardamom", "dried-cherry", "smoky"],
      featured: false,
      sortOrder: 12,
    },
  ] as const;

  const productIds = new Map<string, number>();
  for (const seed of productSeeds) {
    const product = await db.product.create({
      data: {
        slug: seed.slug,
        name: seed.name,
        originId: originIds.get(seed.origin)!,
        beanType: seed.beanType,
        roastLevel: seed.roastLevel,
        pricePer250gCents: seed.price,
        description: seed.description,
        isFeatured: seed.featured,
        sortOrder: seed.sortOrder,
        flavorNotes: {
          create: seed.notes.map((note) => ({ flavorNoteId: noteIds.get(note)! })),
        },
      },
    });
    productIds.set(seed.slug, product.id);
  }

  // -------------------------------------------------------------------------
  // Wizard rules — 6 methods × 2 drink styles × 2 flavor preferences
  // -------------------------------------------------------------------------
  type RuleSeed = {
    method: string;
    drinkStyle: "BLACK" | "WITH_MILK";
    flavorPref: "FRUITY_ACIDIC" | "CLASSIC";
    origin: string;
    product: string;
    roastLevel: "LIGHT" | "MEDIUM" | "DARK";
    grindSize: "EXTRA_FINE" | "FINE" | "MEDIUM" | "COARSE";
    rationale: string;
  };

  const grindByMethod: Record<string, "EXTRA_FINE" | "FINE" | "MEDIUM" | "COARSE"> = {
    espresso: "FINE",
    v60: "MEDIUM",
    "moka-pot": "FINE",
    "turkish-cezve": "EXTRA_FINE",
    "french-press": "COARSE",
    "cold-brew": "COARSE",
  };

  const ruleSeeds: RuleSeed[] = [];

  const methodRationale: Record<string, string> = {
    espresso: "a fine grind and a short, concentrated shot",
    v60: "a medium grind and a slow spiral pour that preserves clarity",
    "moka-pot": "a fine grind and gentle steam pressure",
    "turkish-cezve": "an extra-fine grind simmered slowly in the cezve",
    "french-press": "a coarse grind and full immersion for body",
    "cold-brew": "a coarse grind and a long cold steep for smooth sweetness",
  };

  for (const method of brewSeeds) {
    const grind = grindByMethod[method.slug]!;
    ruleSeeds.push(
      {
        method: method.slug,
        drinkStyle: "BLACK",
        flavorPref: "FRUITY_ACIDIC",
        origin: "ethiopia",
        product: "yirgacheffe-bloom",
        roastLevel: "LIGHT",
        grindSize: grind,
        rationale: `Ethiopian Yirgacheffe gives you jasmine and stone fruit, and a light roast keeps that brightness intact. For ${method.name.toLowerCase()} we recommend ${methodRationale[method.slug]}.`,
      },
      {
        method: method.slug,
        drinkStyle: "BLACK",
        flavorPref: "CLASSIC",
        origin: "colombia",
        product: "huila-red-apple",
        roastLevel: "MEDIUM",
        grindSize: grind,
        rationale: `Huila balances red apple sweetness with soft caramel, so it stays interesting without overwhelming you. A medium roast and ${methodRationale[method.slug]} make it a dependable daily cup.`,
      },
      {
        method: method.slug,
        drinkStyle: "WITH_MILK",
        flavorPref: "FRUITY_ACIDIC",
        origin: "kenya",
        product: "kenya-cold-brew",
        roastLevel: "MEDIUM",
        grindSize: grind,
        rationale: `Kenyan blackcurrant acidity keeps its character alongside milk, and a medium roast adds enough sweetness to stop the cup turning sour. Use ${methodRationale[method.slug]}.`,
      },
      {
        method: method.slug,
        drinkStyle: "WITH_MILK",
        flavorPref: "CLASSIC",
        origin: "brazil",
        product: "cerrado-chocolate",
        roastLevel: "MEDIUM",
        grindSize: grind,
        rationale: `Brazilian chocolate and hazelnut are made for milk. A medium roast brings out caramel sweetness, and ${methodRationale[method.slug]} keeps the body rounded.`,
      },
    );
  }

  // Give espresso and moka a darker, more intense Yemeni option where it fits.
  ruleSeeds[0] = {
    ...ruleSeeds[0]!,
    origin: "kenya",
    product: "nyeri-currant",
    rationale:
      "Kenyan Nyeri is our most vivid black coffee: blackcurrant and grapefruit cut through a fine espresso grind. Pull it short to keep the fruit, not the bitterness.",
  };
  ruleSeeds[1] = {
    ...ruleSeeds[1]!,
    origin: "brazil",
    product: "espresso-no-9",
    roastLevel: "DARK",
    rationale:
      "Espresso No. 9 is built for pressure: dark chocolate, toasted almond, and a smoky edge. A fine grind and a slightly longer shot give a thick, classic espresso.",
  };

  for (const rule of ruleSeeds) {
    await db.wizardRule.create({
      data: {
        brewMethodId: brewIds.get(rule.method)!,
        drinkStyle: rule.drinkStyle,
        flavorPref: rule.flavorPref,
        originId: originIds.get(rule.origin)!,
        productId: productIds.get(rule.product)!,
        roastLevel: rule.roastLevel,
        grindSize: rule.grindSize,
        rationale: rule.rationale,
        priority: rule.method === "espresso" ? 10 : 0,
      },
    });
  }

  // -------------------------------------------------------------------------
  // Learning content
  // -------------------------------------------------------------------------
  const contentSeeds = [
    {
      key: "arabica-vs-robusta",
      group: "hub",
      title: "Arabica vs Robusta",
      sortOrder: 1,
      body: [
        "Arabica and Robusta are the two species that supply almost all of the world's coffee, and they behave very differently in the cup.",
        "Arabica grows at higher altitudes and ripens slowly. It tends to be more aromatic, more acidic, and lower in caffeine — the profile behind most specialty single origins.",
        "Robusta is hardier, higher in caffeine, and heavier in body. It tastes earthier and more bitter, and it is often used in espresso blends to add crema and punch.",
        "Neither is 'better'. Arabica offers nuance; Robusta offers strength. A blend can use both deliberately. Our products list the species so you can choose with intention.",
      ].join("\n\n"),
    },
    {
      key: "roast-levels",
      group: "learn",
      title: "Roast levels, without the guesswork",
      sortOrder: 1,
      body: [
        "Roasting turns dense green seeds into the aromatic beans we brew. The longer and hotter the roast, the more the origin's delicate acidity gives way to caramel, chocolate, and toast.",
        "Light roasts stop early. They keep the origin's fruit and florals, but can taste sharp or thin if the coffee is not brewed carefully. Best for pour-over and filter.",
        "Medium roasts sit in the sweet spot for most drinkers: balanced acidity, caramel sweetness, and enough body for espresso or milk. When in doubt, start here.",
        "Dark roasts push into bittersweet cocoa, molasses, and smoke. They are forgiving in espresso and milk drinks, but they mute the origin's distinct character.",
      ].join("\n\n"),
    },
    {
      key: "brewing-principles",
      group: "learn",
      title: "The four variables that matter",
      sortOrder: 2,
      body: [
        "Every brew is a negotiation between four variables. Change one at a time and taste the difference.",
        "Grind: finer increases contact and extraction; coarser slows it down. Match the grind to the brewer — fine for espresso, coarse for French press.",
        "Ratio: we use grams of coffee to grams of water. A 1:16 ratio means one part coffee to sixteen parts water. Stronger ratios suit milk; longer ratios suit delicate filter coffee.",
        "Temperature and time: hotter water and longer contact extract more. If a cup tastes sour, extract more; if it tastes bitter or drying, extract less.",
      ].join("\n\n"),
    },
    {
      key: "flavor-wheel-explained",
      group: "hub",
      title: "How to read the Flavor Wheel",
      sortOrder: 2,
      body: [
        "The Flavor Wheel is a vocabulary, not a test. Start in the centre with broad families — fruity, floral, sweet, nutty — then move outward to specific notes as your palate becomes more precise.",
        "Coffee does not need to taste like a list of ingredients to be good. The wheel simply gives you words for what you already taste, so you can describe a coffee you love and find another like it.",
        "Try this: brew a coffee, let it cool for a few minutes, and smell it again. Warmth hides aromatics; cooling reveals them.",
      ].join("\n\n"),
    },
    {
      key: "our-story",
      group: "about",
      title: "A store built around understanding",
      sortOrder: 1,
      body: [
        "Coffee Hub began with a simple frustration: buying coffee online usually means choosing between a hundred bags with no way to know what any of them will taste like in your kitchen.",
        "So we built the platform we wanted. An encyclopedia that compares origins side by side. A wizard that starts with the equipment you already own. A profile that remembers your grind and your favourite blend.",
        "We roast in small batches, publish the details that matter, and keep the language plain. No scores out of a hundred, no gatekeeping. Just coffee, explained.",
      ].join("\n\n"),
    },
    {
      key: "shipping-and-returns",
      group: "about",
      title: "Shipping, freshness, and returns",
      sortOrder: 2,
      body: [
        "Orders are roasted and packed within two business days. Shipping is $5, and free on orders over $60.",
        "Because coffee is a fresh food, we cannot accept returns on opened bags. If something arrives damaged, or if the coffee is not what you expected, contact us and we will make it right.",
        "All prices are in US dollars. Card details never touch our servers: payments are handled by our external gateway.",
      ].join("\n\n"),
    },
  ];

  for (const content of contentSeeds) {
    await db.contentBlock.create({ data: content });
  }

  // -------------------------------------------------------------------------
  // Demo orders
  // -------------------------------------------------------------------------
  type OrderSeed = {
    number: string;
    userId: number;
    items: SeedItem[];
    status:
      | "PENDING"
      | "CONFIRMED"
      | "PREPARING"
      | "SHIPPED"
      | "DELIVERED"
      | "CANCELLED"
      | "PAYMENT_FAILED";
    paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
    days: number;
    address: string;
    notes?: string;
    events: { status: OrderSeed["status"]; daysOffset: number }[];
    notify?: boolean;
  };

  const orderSeeds: OrderSeed[] = [
    {
      number: "CH-2026-00001",
      userId: omar.id,
      items: [
        {
          slug: "yirgacheffe-bloom",
          quantity: 1,
          grindSize: "MEDIUM",
          roastLevel: "LIGHT",
          weightGrams: 250,
        },
        {
          slug: "cerrado-chocolate",
          quantity: 1,
          grindSize: "COARSE",
          roastLevel: "MEDIUM",
          weightGrams: 500,
        },
      ],
      status: "DELIVERED",
      paymentStatus: "PAID",
      days: 21,
      address: "88 Alder Street, Apt 4B, Portland, OR 97205",
      notes: "Please leave with the concierge if I am out.",
      events: [
        { status: "PENDING", daysOffset: 21 },
        { status: "CONFIRMED", daysOffset: 20 },
        { status: "PREPARING", daysOffset: 19 },
        { status: "SHIPPED", daysOffset: 17 },
        { status: "DELIVERED", daysOffset: 14 },
      ],
      notify: false,
    },
    {
      number: "CH-2026-00002",
      userId: omar.id,
      items: [
        {
          slug: "haraz-heritage",
          quantity: 1,
          grindSize: "FINE",
          roastLevel: "MEDIUM",
          weightGrams: 250,
        },
      ],
      status: "SHIPPED",
      paymentStatus: "PAID",
      days: 4,
      address: "88 Alder Street, Apt 4B, Portland, OR 97205",
      events: [
        { status: "PENDING", daysOffset: 4 },
        { status: "CONFIRMED", daysOffset: 3 },
        { status: "PREPARING", daysOffset: 2 },
        { status: "SHIPPED", daysOffset: 1 },
      ],
    },
    {
      number: "CH-2026-00003",
      userId: maya.id,
      items: [
        {
          slug: "nyeri-currant",
          quantity: 2,
          grindSize: "MEDIUM",
          roastLevel: "LIGHT",
          weightGrams: 250,
        },
      ],
      status: "DELIVERED",
      paymentStatus: "PAID",
      days: 13,
      address: "12 Juniper Court, Portland, OR 97209",
      events: [
        { status: "PENDING", daysOffset: 13 },
        { status: "CONFIRMED", daysOffset: 12 },
        { status: "PREPARING", daysOffset: 11 },
        { status: "SHIPPED", daysOffset: 10 },
        { status: "DELIVERED", daysOffset: 7 },
      ],
      notify: false,
    },
    {
      number: "CH-2026-00004",
      userId: daniel.id,
      items: [
        {
          slug: "espresso-no-9",
          quantity: 2,
          grindSize: "FINE",
          roastLevel: "DARK",
          weightGrams: 500,
        },
        {
          slug: "cloud-forest-decaf",
          quantity: 1,
          grindSize: "WHOLE_BEAN",
          roastLevel: "MEDIUM",
          weightGrams: 250,
        },
      ],
      status: "PREPARING",
      paymentStatus: "PAID",
      days: 2,
      address: "401 NW Marshall Street, Portland, OR 97209",
      events: [
        { status: "PENDING", daysOffset: 2 },
        { status: "CONFIRMED", daysOffset: 1 },
        { status: "PREPARING", daysOffset: 1 },
      ],
    },
    {
      number: "CH-2026-00005",
      userId: sara.id,
      items: [
        {
          slug: "midnight-moka",
          quantity: 1,
          grindSize: "FINE",
          roastLevel: "DARK",
          weightGrams: 250,
        },
      ],
      status: "PAYMENT_FAILED",
      paymentStatus: "FAILED",
      days: 6,
      address: "77 SE Division Street, Portland, OR 97202",
      events: [{ status: "PAYMENT_FAILED", daysOffset: 6 }],
    },
    {
      number: "CH-2026-00006",
      userId: maya.id,
      items: [
        {
          slug: "antigua-reserve",
          quantity: 1,
          grindSize: "WHOLE_BEAN",
          roastLevel: "DARK",
          weightGrams: 250,
        },
        {
          slug: "brazil-morning",
          quantity: 1,
          grindSize: "MEDIUM",
          roastLevel: "LIGHT",
          weightGrams: 250,
        },
      ],
      status: "PENDING",
      paymentStatus: "PAID",
      days: 0,
      address: "12 Juniper Court, Portland, OR 97209",
      events: [{ status: "PENDING", daysOffset: 0 }],
    },
  ];

  for (const seed of orderSeeds) {
    const productRecords = await db.product.findMany({
      where: { slug: { in: seed.items.map((item) => item.slug) } },
      include: { origin: true },
    });

    let subtotal = 0;
    const itemRows = seed.items.map((item) => {
      const product = productRecords.find((record) => record.slug === item.slug)!;
      const unit = unitPrice(product.pricePer250gCents, item.weightGrams);
      const line = unit * item.quantity;
      subtotal += line;
      return {
        productId: product.id,
        productName: product.name,
        originCountry: product.origin.country,
        unitPriceCents: unit,
        quantity: item.quantity,
        grindSize: item.grindSize,
        roastLevel: item.roastLevel,
        weightGrams: item.weightGrams,
        lineTotalCents: line,
      };
    });

    const shippingCents = shipping(subtotal);
    const placedAt = daysAgo(seed.days);
    const isPaid = seed.paymentStatus === "PAID";

    const order = await db.order.create({
      data: {
        orderNumber: seed.number,
        userId: seed.userId,
        status: seed.status,
        subtotalCents: subtotal,
        shippingCents,
        totalCents: subtotal + shippingCents,
        deliveryAddress: seed.address,
        notes: seed.notes,
        placedAt,
        items: { create: itemRows },
        events: {
          create: seed.events.map((event) => ({
            status: event.status,
            createdAt: daysAgo(event.daysOffset, 11),
            note:
              event.status === "PENDING"
                ? "Order placed and payment initiated."
                : event.status === "DELIVERED"
                  ? "Delivered to the address on file."
                  : undefined,
          })),
        },
        payment: {
          create: {
            amountCents: subtotal + shippingCents,
            method: "card ···· 4242",
            provider: "sandbox",
            status: seed.paymentStatus,
            reference: isPaid ? `SBX-SEED-${seed.number.slice(-5)}` : null,
            failureReason:
              seed.paymentStatus === "FAILED" ? "The card was declined by the issuing bank." : null,
            paidAt: isPaid ? placedAt : null,
            createdAt: placedAt,
          },
        },
      },
    });

    if (seed.notify !== false) {
      await db.notification.create({
        data: {
          userId: seed.userId,
          orderId: order.id,
          type: "ORDER",
          title: `Order ${seed.number} · ${seed.status.replace("_", " ").toLowerCase()}`,
          message: `Your order ${seed.number} is now ${seed.status.toLowerCase().replace("_", " ")}.`,
          readAt: seed.status === "DELIVERED" ? placedAt : null,
          createdAt: placedAt,
        },
      });
    }
  }

  // -------------------------------------------------------------------------
  // Reviews (only from delivered orders)
  // -------------------------------------------------------------------------
  const deliveredOrders = await db.order.findMany({
    where: { status: "DELIVERED" },
    include: { items: true },
  });

  const reviewSeeds = [
    {
      userEmail: omar.email,
      productSlug: "yirgacheffe-bloom",
      rating: 5,
      comment:
        "Jasmine and peach, exactly as described. I brewed it as a V60 and it tasted like tea in the best way. Reordering immediately.",
    },
    {
      userEmail: omar.email,
      productSlug: "cerrado-chocolate",
      rating: 4,
      comment:
        "Very smooth and chocolatey in the French press. Not the most exciting coffee, but it is the one I keep reaching for on busy mornings.",
    },
    {
      userEmail: maya.email,
      productSlug: "nyeri-currant",
      rating: 5,
      comment:
        "The blackcurrant note is real. It is bright without being sour and made my whole kitchen smell like berries. Worth every cent.",
    },
  ];

  for (const seed of reviewSeeds) {
    const user = await db.user.findUnique({ where: { email: seed.userEmail } });
    const product = await db.product.findUnique({ where: { slug: seed.productSlug } });
    if (!user || !product) continue;

    const relatedOrder = deliveredOrders.find(
      (order) =>
        order.userId === user.id && order.items.some((item) => item.productId === product.id),
    );

    await db.review.create({
      data: {
        userId: user.id,
        productId: product.id,
        orderId: relatedOrder?.id ?? null,
        rating: seed.rating,
        comment: seed.comment,
        createdAt: daysAgo(5, 15),
      },
    });
  }

  // -------------------------------------------------------------------------
  // Saved coffee profiles
  // -------------------------------------------------------------------------
  await db.coffeeProfile.createMany({
    data: [
      {
        userId: omar.id,
        name: "Morning V60",
        productId: productIds.get("yirgacheffe-bloom")!,
        brewMethodId: brewIds.get("v60")!,
        roastLevel: "LIGHT",
        grindSize: "MEDIUM",
        weightGrams: 250,
        notes: "15g coffee, 240g water, 94°C.",
      },
      {
        userId: omar.id,
        name: "Weekend French Press",
        productId: productIds.get("cerrado-chocolate")!,
        brewMethodId: brewIds.get("french-press")!,
        roastLevel: "MEDIUM",
        grindSize: "COARSE",
        weightGrams: 500,
        notes: "30g coffee, 450g water, 4 minutes.",
      },
      {
        userId: maya.id,
        name: "Cold brew base",
        productId: productIds.get("kenya-cold-brew")!,
        brewMethodId: brewIds.get("cold-brew")!,
        roastLevel: "MEDIUM",
        grindSize: "COARSE",
        weightGrams: 1000,
        notes: "1:8 concentrate, steep 14 hours.",
      },
    ],
  });

  // -------------------------------------------------------------------------
  // A report to demonstrate the admin archive
  // -------------------------------------------------------------------------
  const reportStart = daysAgo(30, 0);
  const reportEnd = new Date();
  const reportOrders = await db.order.findMany({
    where: { placedAt: { gte: reportStart, lte: reportEnd } },
    include: {
      payment: { select: { status: true } },
      items: { select: { productName: true, quantity: true, lineTotalCents: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { placedAt: "asc" },
  });
  const reportPaid = reportOrders.filter(
    (order) => order.payment?.status === "PAID" || order.payment?.status === "REFUNDED",
  );
  const reportRefunded = reportOrders
    .filter((order) => order.payment?.status === "REFUNDED")
    .reduce((sum, order) => sum + order.totalCents, 0);
  const reportGross = reportPaid.reduce((sum, order) => sum + order.totalCents, 0);
  const reportUnits = reportPaid.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );
  const reportSeries = new Map<string, { label: string; revenueCents: number; orders: number }>();
  const reportProducts = new Map<string, { units: number; revenueCents: number }>();
  for (const order of reportPaid) {
    const label = order.placedAt.toISOString().slice(0, 10);
    const point = reportSeries.get(label) ?? { label, revenueCents: 0, orders: 0 };
    point.revenueCents += order.totalCents;
    point.orders += 1;
    reportSeries.set(label, point);
    for (const item of order.items) {
      const entry = reportProducts.get(item.productName) ?? { units: 0, revenueCents: 0 };
      entry.units += item.quantity;
      entry.revenueCents += item.lineTotalCents;
      reportProducts.set(item.productName, entry);
    }
  }
  const reportStatusLabels: Record<string, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    PREPARING: "Preparing",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
    PAYMENT_FAILED: "Payment failed",
  };
  const reportStatusCounts = new Map<string, number>();
  for (const order of reportOrders) {
    reportStatusCounts.set(order.status, (reportStatusCounts.get(order.status) ?? 0) + 1);
  }

  await db.report.create({
    data: {
      type: "SALES",
      title: `Sales report · ${reportStart.toISOString().slice(0, 10)} to ${reportEnd.toISOString().slice(0, 10)}`,
      rangeStart: reportStart,
      rangeEnd: reportEnd,
      dataJson: JSON.stringify({
        kind: "SALES",
        range: { start: reportStart.toISOString(), end: reportEnd.toISOString() },
        summary: {
          grossCents: reportGross,
          refundedCents: reportRefunded,
          netCents: reportGross - reportRefunded,
          successfulOrders: reportPaid.length,
          allOrders: reportOrders.length,
          averageOrderCents:
            reportPaid.length > 0 ? Math.round(reportGross / reportPaid.length) : 0,
          unitsSold: reportUnits,
        },
        series: [...reportSeries.values()].sort((a, b) => a.label.localeCompare(b.label)),
        topProducts: [...reportProducts.entries()]
          .map(([name, value]) => ({ name, ...value }))
          .sort((a, b) => b.units - a.units)
          .slice(0, 10),
        statuses: [...reportStatusCounts.entries()].map(([status, count]) => ({
          status,
          label: reportStatusLabels[status] ?? status,
          count,
        })),
        orders: reportOrders
          .slice(-25)
          .reverse()
          .map((order) => ({
            orderNumber: order.orderNumber,
            customer: order.user.name,
            email: order.user.email,
            placedAt: order.placedAt.toISOString(),
            totalCents: order.totalCents,
            status: order.status,
            paymentStatus: order.payment?.status ?? "—",
            items: order.items.reduce((sum, item) => sum + item.quantity, 0),
          })),
      }),
      generatedById: admin.id,
      generatedAt: daysAgo(1),
    },
  });

  console.log("Seed complete.");
  console.log(`Admin: admin@coffeehub.test / ${DEMO_PASSWORD}`);
  console.log(`Customer: customer@coffeehub.test / ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
