Photos now live in src/assets/images/ so Astro can resize them and convert them to WebP.
Drop new photos there and point to them by file name in the recipe file (image: "name.jpg")
or in src/data/site.ts (Off the Rack wall).

Files in this public/images folder are served as-is, without optimization.
