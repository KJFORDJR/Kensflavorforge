"""Split Ken's single recipes Markdown file into one content-collection file per recipe."""
import json, re, sys, pathlib

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(sys.argv[2])

# Recipes in the notes file that stay off the site (not made yet). Remove a name to publish it.
SKIP = {
 "Ember Pumpkin Sourdough Boule",
 "Pumpkin Spice Petit Gâteau",
 "Pistachio White Chocolate Petit Gâteau",
 "Everything Bagels",
}

# Per-recipe choices that aren't in the source file: slug, site type, home-page order, alt text,
# a short menu line where the source has none, and heat/bake where it's only inside the method.
META = {
 "Beef Wellington": dict(slug="beef-wellington", type="mains", menuOrder=1,
   alt="Beef Wellington cut open on a cooling rack, showing a pink center inside mushroom duxelles and lattice-scored pastry",
   blurb="Beef fillet, mushroom duxelles, Parma ham, puff pastry. The big one.",
   oven=(180, "fan"), bake="30 to 35 min"),
 "Spiced Pear Pie (Holiday Pear Cream Pie)": dict(slug="spiced-pear-pie", type="bakes", menuOrder=3, title="Spiced Pear Pie",
   alt="Spiced pear pie topped with cream, sliced almonds and a dusting of spice",
   oven=(160, "fan"), bake="9 min (crust)"),
 "The Forge Cookie": dict(slug="forge-cookie", type="sweets", menuOrder=2, houseSpecial=True, servings=16,
   alt="Rows of Forge Cookies with dark chocolate chunks cooling on a wire rack",
   blurb="Brown butter and dark chocolate chunks. The house cookie."),
 "Ember Pumpkin Loaf": dict(slug="ember-pumpkin-loaf", type="bakes",
   alt="Ember Pumpkin Loaf cooling on a wire rack"),
 "Country Sourdough": dict(slug="country-sourdough", type="bread", menuOrder=5,
   alt="Golden country sourdough loaf cooling on a wire rack",
   blurb="Flour, water, salt, starter, and patience.",
   oven=(230, "fan"), bake="40 to 45 min"),
 "Kouign-Amann": dict(slug="kouign-amann", type="bakes", menuOrder=4,
   alt="A batch of spiral kouign-amann with caramelized edges on a wire rack"),
 "Bûche de Noël": dict(slug="buche-de-noel", type="sweets", menuOrder=7,
   alt="Bûche de Noël with white chocolate glaze and bark marks, on a round plate"),
 "Pan-Seared Steak": dict(slug="pan-seared-steak", type="mains",
   alt="Seared steak sliced against the grain on a wooden board, pink in the middle",
   blurb="Hard sear, butter baste, rest, slice."),
 "Tarte Tatin": dict(slug="tarte-tatin", type="bakes", menuOrder=6,
   alt="Tarte tatin turned out onto a plate, apples glazed in dark caramel",
   blurb="Apples cooked in caramel, flipped out of the pan."),
 "Carrot Cake": dict(slug="carrot-cake", type="bakes",
   alt="Carrot cake with cream cheese frosting and chopped pecans on top",
   blurb="Two layers, cream cheese frosting, pecans on top."),
 "The Avalon Venison Burger": dict(slug="avalon-venison-burger", type="mains",
   alt="Venison burger with melted brie and blackberry BBQ aioli on a toasted brioche bun",
   blurb="Venison, brie, crispy bacon and blackberry Crown Royal aioli on brioche."),
 "Ooni Pizza": dict(slug="ooni-pizza", type="mains",
   alt="Pizza baking inside a glowing Ooni pizza oven",
   blurb="Cold-fermented dough, raw tomato sauce, 90 seconds in the Ooni."),
 "Madeleines": dict(slug="madeleines", type="sweets",
   alt="Madeleines on a wire rack, half dipped in chocolate with sliced almonds",
   blurb="Hump-backed little cakes, half dipped in chocolate."),
 "Skillet Ratatouille": dict(slug="skillet-ratatouille", type="mains",
   alt="Skillet ratatouille with rounds of squash and tomato over a tomato base",
   blurb="Sliced vegetables baked in circles over a tomato base."),
 "Macarons": dict(slug="macarons", type="sweets", menuOrder=8,
   alt="Green macaron shells lined up on parchment, some filled and sandwiched",
   blurb="Almond shells with strawberry buttercream. Fussy, and worth it."),
 "Slow Cooker Chili": dict(slug="slow-cooker-chili", type="mains",
   alt="Three-bean beef chili in a slow cooker",
   blurb="Three-bean beef chili, low and slow."),
 "Fried Plantains": dict(slug="fried-plantains", type="mains",
   alt="Plantain slices frying golden in a pan",
   blurb="Ripe plantains, fried until the edges caramelize."),
 "Beef Empanadas": dict(slug="beef-empanadas", type="mains",
   alt="Golden fried empanadas draining on a paper towel",
   blurb="Spiced beef and olives in a butter crust, fried golden.",
   oven=(175, "oil")),
 "Snickerdoodles": dict(slug="snickerdoodles", type="sweets",
   alt="Snickerdoodle cookies cooling on a wire rack",
   blurb="Cinnamon sugar outside, soft and tangy inside."),
}

UNITS = ["tbsp", "tsp", "kg", "ml", "g", "l"]
NUM = r"(\d+/\d+|\d+(?:\.\d+)?)"

def num(s):
    if "/" in s:
        a, b = s.split("/"); return round(int(a) / int(b), 4)
    f = float(s); return int(f) if f.is_integer() else f

def parse_ingredient(line, group):
    d = {}
    if group: d["group"] = group
    m = re.match(rf"^{NUM}(?:\s+to\s+{NUM})?\s+(.*)$", line)
    if m:
        d["amount"] = num(m.group(1))
        if m.group(2): d["max"] = num(m.group(2))
        rest = m.group(3)
        u = re.match(rf"^({'|'.join(UNITS)})\s+(.*)$", rest)
        if u: d["unit"], rest = u.group(1), u.group(2)
        d["item"] = rest
    else:
        d["item"] = line
    return d

def parse_yield(label, s):
    out = {"servingsLabel": label}
    note = re.search(r"\(([^)]*)\)", s)
    if note: out["yieldNote"] = note.group(1)
    core = re.sub(r"\s*\([^)]*\)", "", s).strip()
    m = re.match(rf"^(about\s+)?{NUM}(?:\s+to\s+{NUM})?\s*(.*)$", core)
    if m:
        # One number, not a range: the servings counter scales from it. A range uses its low end.
        out["servings"] = num(m.group(2))
        if m.group(4): out["servingsUnit"] = m.group(4)
    return out

LONG_NOTE = 14  # bracketed notes longer than this move from the ingredient line to Ken's Notes

def split_long_note(ing):
    """'warm water (plus 20 ml to add with the salt)' -> item 'warm water', note 'Warm water: plus 20 ml ...'"""
    m = re.search(r"\s*\(([^)]*)\)", ing["item"])
    if not m or len(m.group(1)) <= LONG_NOTE: return None
    ing["item"] = (ing["item"][:m.start()] + ing["item"][m.end():]).strip()
    name = ing["item"].split(",")[0].strip()
    note = m.group(1).strip()
    return f"**{name[0].upper() + name[1:]}:** {note[0].upper() + note[1:]}."

def parse_bake(s):
    """'170°C fan, 10 to 12 min' -> (170, 'fan', '10 to 12 min')"""
    m = re.match(r"^(?:Ooni at\s+)?(\d+)°C(?:\s+(fan|stone))?,\s*(.*)$", s)
    if not m: return None
    return int(m.group(1)), (m.group(2) or "fan"), m.group(3)

text = SRC.read_text(encoding="utf-8")
blocks = re.split(r"^## (?!#)", text, flags=re.M)[1:]
written = []
for block in blocks:
    lines = block.strip().split("\n")
    name = lines[0].strip()
    if name in SKIP: continue
    meta = META[name]
    fm = {"title": meta.get("title", name), "type": meta["type"]}
    if "menuOrder" in meta: fm["menuOrder"] = meta["menuOrder"]

    info, desc, section, group = {}, [], None, None
    ingredients, steps, notes = [], [], []
    for raw in lines[1:]:
        line = raw.rstrip()
        if line.startswith("### "):
            section = line[4:].strip().lower(); group = None; continue
        if line.strip() in ("", "---"): continue
        if section is None:
            m = re.match(r"^- \*\*(.+?):\*\*\s*(.*)$", line)
            if m: info[m.group(1).lower()] = m.group(2); continue
            if line.startswith(">"): continue  # private note to Ken, not for the site
            desc.append(line.strip())
        elif section == "ingredients":
            g = re.match(r"^\*\*(.+)\*\*$", line.strip())
            if g: group = g.group(1); continue
            if line.startswith("- "): ingredients.append(parse_ingredient(line[2:].strip(), group))
        elif section == "method":
            if re.match(r"^\d+\.\s", line): steps.append(re.sub(r"^\d+\.\s+", "", line))
        elif section.startswith("ken"):
            if line.startswith("- ") and "[Your notes]" not in line: notes.append(line[2:].strip())

    description = " ".join(desc).strip()
    fm["blurb"] = meta.get("blurb") or description
    if description: fm["intro"] = description

    photos = []
    if "photo" in info and "[none" not in info["photo"]:
        photos = [p.strip().split(" ")[0] for p in info["photo"].split(",")]
    fm["image"] = photos[0] if photos else f"{meta['slug']}.jpg"
    if len(photos) > 1: fm["gallery"] = photos[1:]
    fm["imageAlt"] = meta["alt"]
    if meta.get("houseSpecial"): fm["houseSpecial"] = True
    if "based on" in info: fm["basedOn"] = info["based on"]

    if "serves" in info: fm.update(parse_yield("Serves", info["serves"]))
    if "makes" in info: fm.update(parse_yield("Makes", info["makes"]))
    if "servings" in meta: fm["servings"] = meta["servings"]

    moved = [n for n in (split_long_note(i) for i in ingredients) if n]
    notes = moved + notes

    if "bake" in info:
        b = parse_bake(info["bake"])
        fm["ovenTemp"], fm["ovenType"], fm["bake"] = b
    if "oven" in meta: fm["ovenTemp"], fm["ovenType"] = meta["oven"]
    if "bake" in meta: fm["bake"] = meta["bake"]
    if "time" in info: fm["time"] = info["time"]
    fm["ingredients"] = ingredients

    # ---- write ----
    out = ["---"]
    for k, v in fm.items():
        if k == "ingredients":
            out.append("ingredients:")
            for ing in v:
                out.append("  - { " + ", ".join(f"{a}: {json.dumps(b, ensure_ascii=False)}" for a, b in ing.items()) + " }")
        else:
            out.append(f"{k}: {json.dumps(v, ensure_ascii=False)}")
    out.append("---")
    out.append("")
    out.append("## Steps")
    out.append("")
    out += [f"{i}. {s}" for i, s in enumerate(steps, 1)]
    if notes:
        out += ["", "## Ken's Notes", ""] + [f"- {n}" for n in notes]
    out.append("")
    with open(OUT / f"{meta['slug']}.md", "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(out))
    written.append((meta["slug"], len(ingredients), len(steps), len(notes)))

for w in written: print(*w)
print(len(written), "recipes")
