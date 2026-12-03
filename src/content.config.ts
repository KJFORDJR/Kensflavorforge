import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const num = z.number();

const recipes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recipes' }),
  schema: z.object({
    title: z.string(),
    type: z.enum(['mains', 'bakes', 'sweets', 'bread']),
    /** Position on The Menu (home page). Leave out to keep a recipe off the home page. */
    menuOrder: num.optional(),
    /** One plain line for menus and the recipe index. */
    blurb: z.string(),
    /** Two or three lines next to the photo. Falls back to the blurb. */
    intro: z.string().optional(),
    /** File name in src/assets/images. If the file isn't there, a labeled placeholder shows. */
    image: z.string(),
    imageAlt: z.string(),
    /** Extra photos of the same dish, for later use. */
    gallery: z.array(z.string()).default([]),
    houseSpecial: z.boolean().default(false),
    /** Credit line, e.g. "Gordon Ramsay's classic beef Wellington". */
    basedOn: z.string().optional(),
    published: z.coerce.date().optional(),

    // Yield. "Makes 16 (50 g scoops)" =
    //   servingsLabel: Makes, servings: 16, yieldNote: "50 g scoops"
    // One number, not a range: the servings counter scales every amount from it.
    servingsLabel: z.enum(['Serves', 'Makes']).default('Serves'),
    servings: num,
    servingsUnit: z.string().optional(),
    yieldNote: z.string().optional(),

    // Heat. ovenType: fan (default), conventional, stone (pizza oven) or oil (frying).
    ovenTemp: num.optional(),
    ovenType: z.enum(['fan', 'conventional', 'stone', 'oil']).default('fan'),

    // Times, written the way you'd say them: "10 to 12 min", "2 days (mix day 1, bake day 2)".
    bake: z.string().optional(),
    time: z.string().optional(),

    ingredients: z
      .array(
        z.object({
          group: z.string().optional(),
          /** Number, e.g. 250 or 0.5. Leave out for "Salt and black pepper". */
          amount: num.optional(),
          /** Upper end of a range: amount 6, max 8 = "6 to 8". */
          max: num.optional(),
          unit: z.string().default(''),
          item: z.string(),
        }),
      )
      .default([]),
  }),
});

export const collections = { recipes };
