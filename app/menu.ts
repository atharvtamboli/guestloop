export const dishes = [
  {
    id: "bowl",
    name: "Garden bowl",
    description: "Seasonal greens, chickpeas and a citrus dressing.",
    category: "Mains",
    price: 14,
    gluten: false,
    tags: ["Plant-based"],
    allergens: [],
  },
  {
    id: "lemon",
    name: "Charred lemon chicken",
    description: "Herb-marinated chicken with roasted vegetables.",
    category: "Mains",
    price: 19,
    gluten: false,
    tags: [],
    allergens: [],
  },
  {
    id: "crispy",
    name: "Crispy chicken sandwich",
    description: "Buttermilk chicken, slaw and a toasted bun.",
    category: "Mains",
    price: 16,
    gluten: true,
    tags: [],
    allergens: ["wheat", "milk", "egg"],
  },
  {
    id: "toast",
    name: "Whipped ricotta toast",
    description: "Grilled sourdough, lemon ricotta and tomatoes.",
    category: "Starters",
    price: 9,
    gluten: true,
    tags: ["Vegetarian"],
    allergens: ["wheat", "milk"],
  },
  {
    id: "carrots",
    name: "Roasted carrots",
    description: "Charred carrots with parsley and lemon.",
    category: "Starters",
    price: 8,
    gluten: false,
    tags: ["Plant-based"],
    allergens: [],
  },
];
export type Dish = Omit<(typeof dishes)[number], "gluten" | "allergens"> & {
  gluten: boolean | null;
  allergens: string[] | null;
  photo?: string | null;
};
export const money = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
export function answerMenu(
  question: string,
  previous: string[],
  menu: Dish[] = dishes,
) {
  const q = question.toLowerCase();
  const named = menu.filter((d) => q.includes(d.name.toLowerCase()));
  const chicken = q.includes("chicken");
  const gluten = /gluten|celiac|coeliac/.test(q);
  const allergy = /allerg|nuts?|dairy|egg|milk|soy|sesame|wheat|shellfish/.test(
    q,
  );
  const confirmation =
    "Please confirm ingredients and cross-contact with staff.";
  if (allergy)
    return {
      text: "I can’t confirm that from the demo menu. " + confirmation,
      items: [],
    };
  let items = named.length
    ? named
    : chicken
      ? menu.filter((d) => d.name.toLowerCase().includes("chicken"))
      : [];
  if (gluten) {
    if (!items.length && /\b(dishes|items|options|menu|anything)\b/.test(q))
      items = menu;
    if (!items.length && /\b(it|that|those|they)\b/.test(q))
      items = menu.filter((d) => previous.includes(d.id));
    if (!items.length)
      return {
        text: "Which menu item do you mean? " + confirmation,
        items: [],
      };
    const matches = items.filter((d) => d.gluten === false);
    const contains = items.filter((d) => d.gluten === true);
    const details = [
      matches.length &&
        matches.map((d) => d.name).join(", ") +
          (matches.length === 1 ? " is marked" : " are marked") +
          " as having no gluten ingredients.",
      contains.length &&
        contains.map((d) => d.name).join(", ") +
          (contains.length === 1 ? " contains gluten." : " contain gluten."),
      items.some((d) => d.gluten === null) &&
        "I can’t confirm gluten ingredients for some dishes.",
      confirmation,
    ]
      .filter(Boolean)
      .join(" ");
    return { text: details, items: matches };
  }
  if (!items.length && /vegetarian|vegan|plant.based/.test(q))
    items = menu.filter(
      (d) =>
        d.tags.includes("Plant-based") ||
        (q.includes("vegetarian") && d.tags.includes("Vegetarian")),
    );
  if (!items.length && /recommend|popular|suggest/.test(q))
    items = menu.slice(0, 1);
  return {
    text: items.length
      ? "Here’s what I found on the Grove menu."
      : "I couldn’t find that in the menu. Try asking about chicken, vegetarian dishes, or gluten ingredients.",
    items,
  };
}
