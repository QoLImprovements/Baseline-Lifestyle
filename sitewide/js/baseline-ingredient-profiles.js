/* Baseline Lifestyle — Ingredient Profiles
   Central reference for converting between:
   - weight (g)
   - volume (ml)
   - measuring cups/spoons
   - count-based “units” (e.g., 1 tomato, 2 apples)
   - drops (e.g., essential oils)

   Notes:
   - These are *practical kitchen/skincare approximations* intended for consistent UI output.
   - Real-world weights vary by brand, grind size, moisture content, and produce size.
*/

(function(){
  "use strict";

  /* Common measuring tools (metric set; aligns with 5 ml tsp / 15 ml tbsp) */
  const MEASURES = {
    ml_per_tsp: 5,
    ml_per_tbsp: 15,
    ml_per_cup: 250,
    ml_per_drop: 0.05 // ~20 drops per ml (approx.)
  };

  /* Helpers for creating complete “volume ↔ weight ↔ kitchen measure” support. */
  function withDerived(profile){
    const p = Object.assign({}, profile);
    // All mass/volume relationships are anchored to a particular preparation.
    // The numeric unit conversions are exact relative to that anchor.
    const anchor = ['g_per_ml','g_per_cup','g_per_tbsp','g_per_tsp','g_per_drop'].find(key=>Number.isFinite(p[key]));
    p.conversionReference = p.conversionReference || {kind:'working-reference',anchor,value:p[anchor]};
    const tbsp_per_cup = MEASURES.ml_per_cup / MEASURES.ml_per_tbsp; // 250/15 16.6667

    // Establish the drop volume first so a drop-weight anchor can also supply density.
    if(typeof p.ml_per_drop !== "number") p.ml_per_drop = MEASURES.ml_per_drop;

    // Derive density from whichever reliable anchor the ingredient provides.
    if(typeof p.g_per_ml !== "number"){
      if(typeof p.g_per_cup === "number"){
        p.g_per_ml = p.g_per_cup / MEASURES.ml_per_cup;
      }else if(typeof p.g_per_tbsp === "number"){
        p.g_per_ml = p.g_per_tbsp / MEASURES.ml_per_tbsp;
      }else if(typeof p.g_per_tsp === "number"){
        p.g_per_ml = p.g_per_tsp / MEASURES.ml_per_tsp;
      }else if(typeof p.g_per_drop === "number" && p.ml_per_drop > 0){
        p.g_per_ml = p.g_per_drop / p.ml_per_drop;
      }
    }

    // Density makes all standard metric measuring tools available.
    if(typeof p.g_per_ml === "number"){
      if(typeof p.g_per_tsp !== "number") p.g_per_tsp = p.g_per_ml * MEASURES.ml_per_tsp;
      if(typeof p.g_per_tbsp !== "number") p.g_per_tbsp = p.g_per_ml * MEASURES.ml_per_tbsp;
      if(typeof p.g_per_cup !== "number") p.g_per_cup = p.g_per_ml * MEASURES.ml_per_cup;
    }

    // If cup exists but tbsp/tsp are missing, derive them.
    if(typeof p.g_per_cup === "number" && typeof p.g_per_tbsp !== "number"){
      p.g_per_tbsp = p.g_per_cup / tbsp_per_cup;
    }
    if(typeof p.g_per_tbsp === "number" && typeof p.g_per_tsp !== "number"){
      p.g_per_tsp = p.g_per_tbsp / 3;
    }

    // If tsp-only is provided, derive tbsp/cup.
    if(typeof p.g_per_tsp === "number" && typeof p.g_per_tbsp !== "number"){
      p.g_per_tbsp = p.g_per_tsp * 3;
    }
    if(typeof p.g_per_tbsp === "number" && typeof p.g_per_cup !== "number"){
      p.g_per_cup = p.g_per_tbsp * tbsp_per_cup;
    }

    // Count anchors become bi-directional whenever density is known.
    if(typeof p.g_per_ml === "number" && p.g_per_ml > 0){
      if(typeof p.g_per_unit === "number" && typeof p.ml_per_unit !== "number"){
        p.ml_per_unit = p.g_per_unit / p.g_per_ml;
      }else if(typeof p.ml_per_unit === "number" && typeof p.g_per_unit !== "number"){
        p.g_per_unit = p.ml_per_unit * p.g_per_ml;
      }
    }

    // Drops: derive grams per drop if density is known.
    if(typeof p.g_per_drop !== "number" && typeof p.g_per_ml === "number"){
      p.g_per_drop = p.g_per_ml * p.ml_per_drop;
    }

    return p;
  }

  const FOOD = {
    /* Pantry + powders */
    "ing-almonds": withDerived({
      label: "Ground almonds",
      g_per_cup: 100,
      notes: "Ground almond flour: 96 g per US cup (King Arthur Baking weight chart), approximately 100 g per metric cup; grind and packing vary. Weigh for repeatability."
    }),
    "ing-guar-gum": withDerived({
      label: "Food-grade guar gum powder",
      g_per_tsp: 3.0,
      notes: "Practical level-spoon anchor: 1 tsp 3.0 g. Prefer precise gram measurements."
    }),
    "ing-flaxseed": withDerived({
      label: "Linseed (ground)",
      g_per_cup: 110,
      notes: "Approx. 1 metric cup ground linseed 110 g."
    }),
    "ing-nutritional-yeast": withDerived({
      label: "Nutritional yeast flakes",
      g_per_tbsp: 2.5,
      notes: "Common label serving: 2 tbsp 5 g."
    }),
    "ing-polenta": withDerived({
      label: "Polenta (dry)",
      g_per_cup: 155,
      notes: "Dry polenta/cornmeal varies by grind; 1 metric cup 155 g."
    }),
    "ing-tahini": withDerived({
      label: "Tahini",
      g_per_tbsp: 15,
      notes: "Thick paste; 1 tbsp 15 g (approx.)."
    }),
    "ing-peanut-butter": withDerived({
      label: "Peanut butter",
      g_per_tbsp: 16,
      notes: "Typical: 1 tbsp 16 g."
    }),
    "ing-cashew-butter": withDerived({
      label: "Cashew butter",
      g_per_tbsp: 16,
      notes: "Typical: 1 tbsp 16 g (approx.)."
    }),
    "ing-brazil-nut-butter": withDerived({
      label: "Brazil nut butter",
      g_per_tbsp: 16,
      notes: "Typical: 1 tbsp 16 g (approx.)."
    }),
    "ing-macadamia-butter": withDerived({
      label: "Macadamia butter",
      g_per_tbsp: 14,
      notes: "Practical product-label anchor: 2 tbsp 28 g; natural nut butters vary slightly by grind and oil separation."
    }),
    "ing-jumbo-oats": withDerived({
      label: "Jumbo oats (rolled)",
      g_per_cup: 90,
      notes: "Rolled oats vary by brand; 1 metric cup 90 g."
    }),
    "ing-porridge-oats": withDerived({
      label: "Porridge oats (quick)",
      g_per_cup: 90,
      notes: "Porridge/quick oats vary by brand; 1 metric cup 90 g."
    }),
    "ing-oat-groats": withDerived({
      label: "Oat groats (gluten-free)",
      g_per_cup: 180,
      notes: "Wholegrain oat base; 1 metric cup 180 g (approx.)."
    }),
    "ing-cashews": withDerived({
      label: "Cashews",
      g_per_cup: 130,
      notes: "Approx. 1 metric cup whole cashews 130 g (varies)."
    }),
    "ing-dried-herbs": withDerived({
      label: "Dried mixed herbs",
      g_per_tsp: 1.0,
      notes: "Generic dried mixed herb blend; 1 tsp 1 g (approx.)."
    }),
    "ing-ground-cinnamon": withDerived({
      label: "Ground cinnamon",
      g_per_tsp: 2.6,
      notes: "Typical: 1 tsp 2.6 g."
    }),
    "ing-vanilla-bean-powder": withDerived({
      label: "Vanilla bean powder",
      g_per_tsp: 2.0,
      notes: "Highly variable; 1 tsp 2 g (approx.)."
    }),
    "ing-parsley": withDerived({
      label: "Dried parsley",
      g_per_tsp: 0.5,
      notes: "Light herb; 1 tsp 0.5 g (approx.)."
    }),
    "ing-rosemary": withDerived({
      label: "Rosemary (dried)",
      g_per_tsp: 1,
      notes: "Aromatic dried herb; 1 tsp 1 g (approx.)."
    }),
    "ing-basil": withDerived({
      label: "Dried basil",
      g_per_tsp: 0.7,
      notes: "Light herb; 1 tsp 0.7 g (approx.)."
    }),
    "ing-sage": withDerived({
      label: "Dried sage",
      g_per_tsp: 0.7,
      notes: "Typical: 1 tsp 0.7 g (approx.)."
    }),
    "ing-herbes-de-provence": withDerived({
      label: "Herbes de Provence",
      g_per_tsp: 1.0,
      notes: "Blend; 1 tsp 1 g (approx.)."
    }),
    "ing-dead-sea-salt": withDerived({
      label: "Dead Sea salt",
      g_per_tsp: 6.0,
      notes: "Practical fine-crystal estimate; crystal size and packing can change spoon weight, so gram measurements remain preferred for precise cosmetic batches."
    }),
    "ing-sea-salt": withDerived({
      label: "Sea salt / salt",
      g_per_tsp: 6.0,
      g_per_pinch: 0.35,
      notes: "Salt grain size varies. 1 tsp 6 g; 1 pinch 0.35 g (approx.)."
    }),
    "ing-cornflour": withDerived({
      label: "Cornflour / cornstarch",
      g_per_tbsp: 8.0,
      notes: "Typical: 1 tbsp 8 g."
    }),
    "ing-buckwheat-flour": withDerived({
      label: "Buckwheat flour",
      g_per_cup: 127,
      notes: "King Arthur Baking weight chart: 120 g per US cup, approximately 127 g per metric cup. Flour packing and grind vary; weigh for repeatability."
    }),
    "ing-cassava-flour": withDerived({
      label: "Cassava flour",
      g_per_cup: 120,
      notes: "Varies by brand; 1 metric cup 120 g."
    }),
    "ing-almond-butter": withDerived({
      label: "Almond butter",
      g_per_tbsp: 16,
      notes: "Typical: 1 tbsp 16 g (approx.)."
    }),
    "ing-sattu": withDerived({
      label: "Sattu (roasted gram flour)",
      g_per_cup: 120,
      notes: "Roasted gram flour; 1 metric cup 120 g (approx.)."
    }),
    "ing-nut-butter": withDerived({
      label: "Nut butter",
      g_per_tbsp: 16,
      notes: "Typical: 1 tbsp 16 g."
    }),

    /* Liquids */
    "ing-water": withDerived({
      label: "Water",
      g_per_ml: 1.0,
      notes: "1 ml water 1 g."
    }),
    "ing-lemon": withDerived({
      label: "Lemon (juice)",
      g_per_ml: 1.03,
      ml_per_unit: 45,
      notes: "Assumes ~45 ml juice per 1 lemon (variable)."
    }),

    /* Produce (count → grams) */
    "ing-red-pepper": withDerived({
      label: "Red pepper",
      g_per_cup: 150,
      g_per_unit: 150,
      notes: "Approx. 1 metric cup chopped red pepper 150 g. 1 medium red pepper 150 g (varies)."
    }),
    "ing-sweet-potato": withDerived({
      label: "Sweet potato",
      g_per_cup: 200,
      g_per_unit: 180,
      notes: "Approx. 1 metric cup cooked sweet potato 200 g. 1 medium sweet potato edible portion 180 g (varies)."
    }),
    "ing-aubergine": withDerived({
      label: "Aubergine",
      g_per_cup: 90,
      g_per_unit: 300,
      notes: "Approx. 1 metric cup cooked aubergine 90 g. 1 medium aubergine 300 g (varies)."
    }),
    "ing-avocado": withDerived({
      label: "Avocado",
      g_per_cup: 230,
      g_per_unit: 150,
      notes: "Approx. 1 metric cup mashed avocado 230 g. 1 medium avocado edible portion 150 g."
    }),
    "ing-tomatoes": withDerived({
      label: "Tomatoes",
      g_per_cup: 210,
      g_per_unit: 120,
      notes: "Approx. 1 metric cup chopped tomatoes 210 g. 1 medium tomato 120 g (varies)."
    }),
    "ing-carrot": withDerived({
      label: "Carrots",
      g_per_cup: 130,
      g_per_unit: 61,
      notes: "Approx. 1 metric cup sliced/chopped carrots 130 g. 1 medium carrot 61 g (varies)."
    }),
    "ing-mushrooms": withDerived({
      label: "Mushrooms (fresh, sliced)",
      g_per_cup: 80,
      g_per_unit: 18,
      notes: "Approx. 1 metric cup sliced mushrooms 80 g. 1 medium button mushroom 18 g (varies)."
    }),
    "ing-white-mushroom": withDerived({
      label: "White mushrooms (fresh, sliced)",
      g_per_cup: 80,
      g_per_unit: 18,
      notes: "Alias profile for the White Mushroom ingredient page; uses the same practical conversion as ing-mushrooms."
    }),
    "ing-apple": withDerived({
      label: "Apples",
      g_per_cup: 125,
      g_per_unit: 182,
      notes: "Approx. 1 metric cup chopped apple 125 g. 1 medium apple 182 g (varies)."
    }),
    "ing-banana": withDerived({
      label: "Banana (mashed, peeled)",
      g_per_unit: 118,
      g_per_cup: 240,
      notes: "King Arthur Baking weight chart: 227 g mashed banana per US cup, approximately 240 g per metric cup. Weigh peeled banana; cup and spoon conversions assume mashed flesh."
    }),
    "ing-pear": withDerived({
      label: "Pears",
      g_per_cup: 170,
      g_per_unit: 178,
      notes: "Approx. 1 metric cup chopped pear 170 g. 1 medium pear 178 g (varies)."
    }),
    "ing-potato": withDerived({
      label: "Potato",
      g_per_cup: 160,
      g_per_unit: 170,
      notes: "Approx. 1 metric cup cooked potato 160 g. 1 medium potato edible portion 170 g (varies)."
    }),
    "ing-mung-beans": withDerived({
      label: "Dried mung beans",
      g_per_cup: 200,
      notes: "Approx. 1 metric cup dried mung beans 200 g; bean size and packing vary."
    }),
    "ing-peas": withDerived({
      label: "Frozen peas",
      g_per_cup: 145,
      notes: "Approx. 1 metric cup frozen peas 145 g; practical kitchen conversion."
    }),
    "ing-sweetcorn": withDerived({
      label: "Frozen sweetcorn",
      g_per_cup: 165,
      notes: "Approx. 1 metric cup frozen sweetcorn kernels 165 g; practical kitchen conversion."
    }),
    "ing-spinach": withDerived({
      label: "Frozen spinach",
      g_per_cup: 150,
      notes: "Approx. 1 metric cup frozen chopped spinach 150 g; packing and water content vary."
    }),
    "ing-green-pepper": withDerived({
      label: "Green pepper",
      g_per_cup: 150,
      g_per_unit: 150,
      notes: "Approx. 1 metric cup chopped green pepper 150 g. 1 medium green pepper 150 g (varies)."
    }),
    "ing-yellow-pepper": withDerived({
      label: "Yellow pepper",
      g_per_cup: 150,
      g_per_unit: 150,
      notes: "Approx. 1 metric cup chopped yellow pepper 150 g. 1 medium yellow pepper 150 g (varies)."
    }),
    "ing-tapioca-starch": withDerived({
      label: "Tapioca starch",
      g_per_tbsp: 8,
      notes: "Approx. 1 tbsp tapioca starch 8 g (varies slightly by brand and packing)."
    }),
    "ing-turmeric": withDerived({
      label: "Turmeric (ground)",
      g_per_tsp: 2.2,
      notes: "Ground turmeric is potent in colour; 1 tsp 2.2 g (approx.)."
    }),
    "ing-chickpeas": withDerived({
      label: "Dried chickpeas",
      g_per_cup: 200,
      notes: "Approx. 1 metric cup dried chickpeas 200 g (varies by size)."
    })
  };

  const SKIN = {
    /* Butters / waxes */
    "ing-shea": withDerived({
      label: "Shea butter",
      g_per_ml: 0.91,
      notes: "Solid butter; density varies with temperature. Conversions assume melted/level measures for consistent UI output."
    }),
    "ing-shea-butter": withDerived({
      label: "Shea butter",
      g_per_ml: 0.91,
      notes: "Alias profile for the Shea Butter ingredient route."
    }),
    "ing-carnauba": withDerived({
      label: "Carnauba wax",
      g_per_ml: 0.97,
      notes: "Typically measured by weight (g). Density is provided so Volume mode can still render consistently."
    }),
    "ing-cocoa-butter": withDerived({
      label: "Cocoa butter",
      g_per_ml: 0.91,
      notes: "Solid butter; practical conversion is approximate and assumes melted/level volume. Weigh grams for repeatable balm formulation."
    }),
    "ing-mango-butter": withDerived({
      label: "Mango butter",
      g_per_ml: 0.915,
      notes: "Solid butter; practical conversion uses an approximate midpoint density. Weigh grams for repeatable balm formulation."
    }),
    "ing-kokum-butter": withDerived({
      label: "Kokum butter",
      g_per_ml: 0.91,
      notes: "Hard solid butter; volume conversion is approximate. Weigh grams for repeatable balm formulation."
    }),
    "ing-candelilla-wax": withDerived({
      label: "Candelilla wax",
      g_per_ml: 0.98,
      notes: "Hard plant wax; density/packing varies by flake or pellet form. Weigh grams for repeatable balm structure."
    }),
    "ing-calendula": withDerived({
      label: "Calendula infused oil",
      g_per_ml: 0.92,
      notes: "Treated as a carrier oil for conversion purposes."
    }),
    "ing-coconut": withDerived({
      label: "Coconut oil",
      g_per_ml: 0.92,
      notes: "Semi-solid; density varies with temperature."
    }),
    "ing-extra-virgin-coconut-oil": withDerived({
      label: "Extra virgin coconut oil",
      g_per_ml: 0.92,
      notes: "Unrefined semi-solid coconut oil; density and physical state vary with temperature."
    }),
    "ing-olive-squalane": withDerived({
      label: "Olive squalane",
      g_per_ml: 0.81,
      notes: "Lightweight olive-derived squalane; practical density can vary slightly by supplier and temperature."
    }),

    /* Carrier oils */
    "ing-safflower": withDerived({
      label: "Safflower oil",
      g_per_ml: 0.92,
      notes: "Carrier-oil conversion; practical density varies slightly by cultivar, processing and temperature."
    }),
    "ing-olive": withDerived({ label: "Olive oil", g_per_ml: 0.91 }),
    "ing-avocado": withDerived({ label: "Avocado oil", g_per_ml: 0.91 }),
    "ing-apricot-kernel-oil": withDerived({
      label: "Apricot kernel oil",
      g_per_ml: 0.91,
      notes: "Carrier-oil conversion; practical density varies slightly with supplier and temperature."
    }),
    "ing-red-raspberry-seed-oil": withDerived({
      label: "Red raspberry seed oil",
      g_per_ml: 0.92,
      notes: "Seed-oil conversion; practical density varies slightly with supplier and temperature."
    }),
    "ing-argan": withDerived({ label: "Argan oil", g_per_ml: 0.91 }),
    "ing-jojoba": withDerived({ label: "Jojoba oil", g_per_ml: 0.87 }),
    "ing-jojoba-oil": withDerived({ label: "Jojoba oil", g_per_ml: 0.87, notes: "Alias profile for the Jojoba Oil ingredient route." }),
    "ing-watermelon": withDerived({ label: "Watermelon seed oil", g_per_ml: 0.92 }),
    "ing-fractionated-coconut": withDerived({
      label: "Fractionated coconut oil",
      g_per_ml: 0.95,
      notes: "Light liquid coconut fraction with quick spread and a cleaner finish than regular coconut oil."
    }),
    "ing-mct": withDerived({ label: "MCT oil", g_per_ml: 0.95 }),
    "ing-castor": withDerived({ label: "Castor oil", g_per_ml: 0.96 }),
    "ing-castor-oil": withDerived({ label: "Castor oil", g_per_ml: 0.96, notes: "Alias profile for the Castor Oil ingredient route." }),

    /* Actives + additions */
    "ing-glycerin": withDerived({ label: "Vegetable glycerin", g_per_ml: 1.26 }),
    "ing-vitamin-e": withDerived({ label: "Vitamin E (tocopherol)", g_per_ml: 0.95 }),

    /* Hydrosols / waters */
    "ing-water": withDerived({ label: "Water", g_per_ml: 1.0 }),
    "ing-witchhazel": withDerived({ label: "Witch hazel", g_per_ml: 1.0 }),
    "ing-rosewater": withDerived({ label: "Rose water", g_per_ml: 1.0 }),
    "ing-cucumber-hydrosol": withDerived({ label: "Cucumber hydrosol", g_per_ml: 1.0 }),
    "ing-cucumber": withDerived({
      label: "Cucumber seed oil",
      g_per_ml: 0.922,
      notes: "Cucumis sativus seed oil. Practical density uses the midpoint of a 0.915–0.930 relative-density specification at 25°C; 240 ml is approximately 221.3 g."
    }),
    "ing-cucumber-seed-oil": withDerived({
      label: "Cucumber seed oil",
      g_per_ml: 0.922,
      notes: "Alias profile for the Cucumber Seed Oil ingredient route."
    }),

    /* Powders / thickeners */
    "ing-slipperyelm": withDerived({
      label: "Slippery elm powder",
      g_per_tbsp: 5.0,
      notes: "Powder density varies; tbsp conversion is approximate."
    }),
    "ing-guar-gum": withDerived({
      label: "Guar gum powder",
      g_per_tsp: 3.0,
      notes: "Practical level-spoon anchor: 1 tsp 3.0 g. Weigh grams for the most repeatable gel texture."
    }),
    "ing-white-kaolin": withDerived({
      label: "Superfine white kaolin clay",
      g_per_ml: 0.50,
      notes: "Practical loose bulk-density anchor for fine cosmetic kaolin; packing varies, so grams remain preferred for repeatable powder formulas."
    }),
    "ing-sage-leaf-powder": withDerived({
      label: "Finely powdered sage leaf",
      g_per_ml: 0.34,
      notes: "Practical loose bulk-density anchor for fine sage leaf powder; grind and packing can change spoon weight."
    }),
    "ing-peppermint-leaf-powder": withDerived({
      label: "Finely powdered peppermint leaf",
      g_per_ml: 0.45,
      notes: "Uses the midpoint of a 0.30–0.60 g/ml loose bulk-density range for fine peppermint leaf powder; grams are preferred where precision matters."
    }),
    "ing-colloidal-oatmeal": withDerived({
      label: "Colloidal oatmeal",
      g_per_tsp: 3.2,
      notes: "Practical recipe anchor: 4 g 1¼ tsp; powder packing varies, so gram measurement remains the repeatable reference."
    }),
    "ing-marshmallow-root-powder": withDerived({
      label: "Marshmallow root powder",
      g_per_ml: 0.50,
      notes: "Uses the midpoint of a 0.40–0.60 g/ml loose bulk-density range for fine marshmallow root powder."
    }),
    "ing-inulin-powder": withDerived({
      label: "Chicory-root inulin powder",
      g_per_tsp: 2.5,
      notes: "Practical product anchor: 1 tsp 2.5 g; brands and powder structure can vary."
    }),
    "ing-sunflower-lecithin-powder": withDerived({
      label: "Sunflower lecithin powder",
      g_per_tsp: 2.5,
      notes: "Practical product-label anchor: 1 tsp 2.5 g; packing and manufacturer can vary."
    }),

    /* Salts / household */
    "ing-dead-sea-salt": withDerived({
      label: "Dead Sea salt",
      g_per_tsp: 6.0,
      notes: "Practical fine-crystal estimate; crystal size and packing can change spoon weight, so gram measurements remain preferred for precise cosmetic batches."
    }),
    "ing-epsom": withDerived({
      label: "Epsom salt",
      g_per_tbsp: 15,
      notes: "Crystal size varies."
    }),
    "ing-vinegar": withDerived({ label: "Apple cider vinegar", g_per_ml: 1.01 }),

    /* Essential oils */
    "ing-lavender": withDerived({
      label: "Lavender essential oil",
      g_per_ml: 0.88,
      conversionReference: {kind:"published-reference",anchor:"g_per_ml",value:0.88,source:"https://www.ellisons.co.uk/content/ellisons/products/datasheets/OP1208_Essential_oil_lavender_10ml_Datasheet.pdf",preparation:"Lavender essential oil; reference specific gravity 0.875–0.888 at 25°C"},
      notes: "Reference density 0.88 g/ml. Drop volume varies by dropper; 0.05 ml per drop is a reference, not a calibrated measurement. Weigh for repeatability."
    })
  };

  // The Cupboard's books use a 240 ml cup. Food and Personal Care use 250 ml.
  // Reuse the density for matching preparations, never the other cup size.
  const BOOK_MEASURES = { ...MEASURES, ml_per_cup: 240 };
  function bookProfile(source, unitGrams, reference){
    const density = typeof source === "number" ? source / BOOK_MEASURES.ml_per_cup : source.g_per_ml;
    const profile = withDerived({
      g_per_ml: density,
      g_per_unit: unitGrams ?? source.g_per_unit,
      conversionReference: reference || (typeof source==='number'
        ? {kind:'working-reference',anchor:'g_per_cup',value:source,cupMl:BOOK_MEASURES.ml_per_cup}
        : source.conversionReference)
    });
    profile.g_per_cup = density * BOOK_MEASURES.ml_per_cup;
    return profile;
  }

  const BAKING_WEIGHT_CHART='https://www.kingarthurbaking.com/learn/ingredient-weight-chart';
  const chartProfile=(grams,preparation,unitGrams)=>bookProfile(grams,unitGrams,{
    kind:'published-reference',anchor:'g_per_cup',value:grams,cupMl:BOOK_MEASURES.ml_per_cup,
    source:BAKING_WEIGHT_CHART,preparation
  });
  // First argument is grams per book cup or the corresponding Food profile.
  // Optional second argument is grams per item, slice, square or recipe batch.
  // Reference measures, not product assays. Sources for baking and bulk measures:
  // https://www.kingarthurbaking.com/learn/ingredient-weight-chart
  // https://www.fao.org/4/ap815e/ap815e.pdf
  // Prepared mixtures and variable portions use working kitchen values.
  const CUPBOARD = {
    "red-wine-vinegar": bookProfile(240),
    "kidney-beans": bookProfile(177),
    "almond-butter": bookProfile(256),
    "soya-cream": bookProfile(240),
    "hot-sauce": bookProfile(245),
    "safflower-oil": bookProfile(218),
    "northern-beans": bookProfile(180),
    "green-chillies": bookProfile(135),
    "brown-rice": bookProfile(185),
    "tamari": bookProfile(255),
    "corn-tortilla": bookProfile(100,50),
    "artichokes": bookProfile(168,397),
    "asparagus": bookProfile(134),
    "avocado": bookProfile(150,150),
    "bacon-bits": bookProfile(100),
    "balsamic": bookProfile(255),
    "barley": bookProfile(200),
    "basil": bookProfile(24),
    "bay": bookProfile(14,0.2),
    "black-olives": bookProfile(135),
    "blueberries": bookProfile(148),
    "cannellini": bookProfile(180),
    "capers": bookProfile(140),
    "cayenne": bookProfile(86),
    "celery": bookProfile(101,40),
    "celery-salt": bookProfile(230),
    "chilli-flakes": bookProfile(80),
    "chilli-powder": bookProfile(128),
    "chives": bookProfile(48),
    "coriander": bookProfile(16),
    "courgette": bookProfile(124,196),
    "cucumber": bookProfile(104,300),
    "cumin": bookProfile(96),
    "dairy-free-ranch-dressing": bookProfile(236),
    "dill": bookProfile(9),
    "dried-tomatoes": bookProfile(54),
    "firm-tofu": bookProfile(248,340),
    "fried-onions": bookProfile(56),
    "frying-oil": bookProfile(218),
    "garlic": bookProfile(136,3),
    "garlic-powder": bookProfile(155),
    "granola": bookProfile(108),
    "green-beans": bookProfile(100),
    "green-olives": bookProfile(134),
    "hollandaise": bookProfile(240),
    "homemade-tahini": bookProfile(240),
    "hot-dogs": bookProfile(155,45),
    "italian-herbs": bookProfile(40),
    "jalapeno": bookProfile(90,14),
    "ketchup": bookProfile(270),
    "lettuce": bookProfile(72,540),
    "macaroni": bookProfile(140),
    "marjoram": bookProfile(29),
    "nutritional-yeast": bookProfile(64),
    "olive-oil": bookProfile(216),
    "onion-powder": bookProfile(115),
    "oregano": bookProfile(48),
    "orzo": bookProfile(185),
    "peas": bookProfile(145),
    "pine-nuts": bookProfile(135),
    "quick-and-easy-vegan-biscuits": bookProfile(145,487),
    "red-onion": bookProfile(160,110),
    "red-peppers": bookProfile(150),
    "refried": bookProfile(250,425),
    "relish": bookProfile(245),
    "rosemary": bookProfile(55),
    "sage": bookProfile(35),
    "salsa": bookProfile(255),
    "sesame": bookProfile(144),
    "sesame-oil": bookProfile(218),
    "soy-sauce": bookProfile(255),
    "spinach": bookProfile(180),
    "spring-onions": bookProfile(100,15),
    "stock": bookProfile(240),
    "sun-dried-tomato-pesto": bookProfile(230),
    "sweetcorn": bookProfile(165,90),
    "taco": bookProfile(250),
    "tortilla": bookProfile(100,50),
    "tortilla-chips": bookProfile(32,3),
    "turmeric": bookProfile(144),
    "vegan-mayonnaise": bookProfile(220),
    "vegetables": bookProfile(150),
    "molasses": chartProfile(340,"regular molasses"),
    "apple-juice": bookProfile(248),
    "grape-juice": bookProfile(253),
    "agave": chartProfile(336,"agave syrup"),
    "almond": bookProfile(240),
    "almond-essence": bookProfile(216),
    "almonds": chartProfile(142,"whole unblanched almonds"),
    "ground-almonds": bookProfile(FOOD["ing-almonds"]),
    "angelica-and-crystallised-flowers": bookProfile(100),
    "apples": bookProfile(FOOD["ing-apple"]),
    "applesauce": chartProfile(255,"applesauce"),
    "apricots": bookProfile(128),
    "aquafaba": bookProfile(240),
    "arrowroot": bookProfile(128),
    "bananas": bookProfile(150, 118),
    "berries": bookProfile(140),
    "blackberries": bookProfile(144),
    "blend": bookProfile(120),
    "white-rice-flour": chartProfile(142,"white rice flour"),
    "sorghum-flour": chartProfile(138,"sorghum flour"),
    "tapioca-starch": chartProfile(113,"tapioca starch"),
    "psyllium": bookProfile(80),
    "bourbon": bookProfile(228),
    "brandy": bookProfile(228),
    "bread": bookProfile(45, 40),
    "breadcrumbs": bookProfile(60),
    "broccoli": bookProfile(71),
    "brown": chartProfile(213,"packed brown sugar"),
    "butter": chartProfile(226,"butter, 113 g per half cup"),
    "butter-icing": bookProfile(230),
    "carob": bookProfile(170),
    "carrotjuice": bookProfile(236),
    "carrots": bookProfile(110,61),
    "cashews": bookProfile(FOOD["ing-cashews"]),
    "caster-sugar": chartProfile(190,"superfine caster sugar"),
    "cheese": bookProfile(113),
    "cherries": bookProfile(200),
    "chicken": bookProfile(140),
    "chickpeas": bookProfile(164),
    "chips": chartProfile(170,"regular chocolate chips"),
    "chocolate": bookProfile(170, 5),
    "chocolateice": bookProfile(132),
    "choux-pastry": bookProfile(120), // Be-Ro quantity is the flour basis, not dough mass.
    "cider": bookProfile(240),
    "cinnamon": bookProfile(FOOD["ing-ground-cinnamon"]),
    "coating-white-sauce": bookProfile(250),
    "cocoa": chartProfile(84,"unsweetened cocoa powder"),
    "coconut": bookProfile(240, 13.5 * 28.349523125),
    "coconut-oil": bookProfile(220.8),
    "coconut-whipped-cream": bookProfile(120),
    "colour": bookProfile(240),
    "cookie-icing": bookProfile(288),
    "cordial": bookProfile(250),
    "cornflour": bookProfile(FOOD["ing-cornflour"]),
    "cranberries": bookProfile(114),
    "cream": bookProfile(238),
    "creme-anglaise": bookProfile(250),
    "currants": chartProfile(142,"dried currants"),
    "curry-powder": bookProfile(96),
    "dairy-ice": bookProfile(132),
    "dairy-milk": bookProfile(247.2),
    "dates": chartProfile(149,"chopped dates",7),
    "demerara-sugar": chartProfile(220,"demerara sugar"),
    "desiccated-coconut": chartProfile(85,"unsweetened desiccated coconut"),
    "double-piecrust": bookProfile(260, 660.5),
    "drinking": bookProfile(120),
    "egg": bookProfile(243, 50),
    "evaporated-milk": bookProfile(252),
    "extract": bookProfile(216),
    "filo": bookProfile(120),
    "flaky-pastry": bookProfile(120), // Be-Ro quantity is the flour basis, not dough mass.
    "flavouring": bookProfile(216),
    "seasoning": bookProfile(240),
    "toppings": bookProfile(145),
    "grapes": bookProfile(151),
    "flour": chartProfile(120,"plain all-purpose flour"),
    "fritter-batter": bookProfile(240, 272),
    "fruit": bookProfile(150),
    "fruit-jam": bookProfile(320),
    "fudge": bookProfile(200, 15),
    "glace-icing": bookProfile(288),
    "gluten-free-piecrust": bookProfile(260, 317.6),
    "golden-syrup": bookProfile(343.2),
    "gram-flour": bookProfile(85),
    "ground-ginger": bookProfile(86.4),
    "ground-rice": bookProfile(160),
    "ice": bookProfile(140,15),
    "icing": chartProfile(113,"unsifted icing sugar"),
    "jam": bookProfile(320),
    "juice": bookProfile(244.8),
    "lard": bookProfile(205),
    "lemon": bookProfile(FOOD["ing-lemon"]),
    "lemon-essence": bookProfile(216),
    "linseed": bookProfile(FOOD["ing-flaxseed"]),
    "made-mustard": bookProfile(240),
    "mandarins": bookProfile(180),
    "maple": bookProfile(319.2),
    "margarine": bookProfile(226),
    "marmalade": bookProfile(320),
    "mascarpone": bookProfile(227),
    "medium-oats": bookProfile(120),
    "meringue": bookProfile(35, 10),
    "milk": bookProfile(240),
    "milk-chocolate-icing": bookProfile(270),
    "mincemeat": bookProfile(300),
    "mint": bookProfile(25),
    "mushrooms": bookProfile(FOOD["ing-mushrooms"]),
    "mustard-powder": bookProfile(96),
    "nutmeg": bookProfile(105),
    "nuts": bookProfile(125),
    "oat-milk": bookProfile(240),
    "oatmeal": chartProfile(92,"oat flour"),
    "oats": chartProfile(89,"old-fashioned or quick-cooking rolled oats"),
    "oil": bookProfile(220.8),
    "onion": bookProfile(115, 110),
    // These recipes use the grated zest or thin peel only.
    "orange": bookProfile(96, 6),
    "orangeextract": bookProfile(216),
    "orangejuice": bookProfile(248),
    "paprika": bookProfile(110.4),
    "parsley": bookProfile(60),
    "peaches": bookProfile(154, 150),
    "peanut": bookProfile(FOOD["ing-peanut-butter"]),
    "peanuts": chartProfile(142,"whole shelled peanuts"),
    "pecans": bookProfile(109),
    "peel": bookProfile(160),
    "pepper": bookProfile(110.4),
    "pistachios": bookProfile(122.4),
    "plant-milk": bookProfile(240),
    "poppy": bookProfile(144),
    "potatoes": bookProfile(FOOD["ing-potato"]),
    "pouring-batter": bookProfile(240, 459),
    "pouring-white-sauce": bookProfile(245),
    "powder": chartProfile(192,"baking powder, 4 g per tsp"),
    "prawns": bookProfile(145),
    "raisins": bookProfile(149),
    "raspberries": bookProfile(120),
    "rice": bookProfile(240),
    "rich-almond-paste": bookProfile(288),
    "rum": bookProfile(228),
    "salt": bookProfile(288),
    "sauces": bookProfile(285),
    "sausages": bookProfile(225),
    "self-raising": chartProfile(113,"self-raising flour"),
    "shortcrust-pastry": bookProfile(120), // Be-Ro quantity is the flour basis, not dough mass.
    "shortening": bookProfile(192),
    "shredded": chartProfile(53,"unsweetened shredded coconut"),
    "single-piecrust": bookProfile(260, 330.25),
    "soda": bookProfile(230.4),
    "soya-yoghurt": bookProfile(240),
    "spice": bookProfile(110),
    "sprinkles": bookProfile(160),
    "strawberries": bookProfile(152),
    "suet-pastry": bookProfile(120), // Be-Ro quantity is the flour basis, not dough mass.
    "sugar": chartProfile(198,"white granulated sugar"),
    "sultanas": bookProfile(149),
    "tartar": bookProfile(144),
    "thyme": bookProfile(38.4),
    "toasted-coconut": chartProfile(85,"toasted coconut"),
    "tofu": bookProfile(248,340),
    "tomatoes": bookProfile(FOOD["ing-tomatoes"]),
    "unsweetened": bookProfile(170),
    "vanilla": bookProfile(192),
    "vanilla-essence": bookProfile(216),
    "vanilla-frosting": bookProfile(230),
    "vanilla-ice-cream": bookProfile(132),
    "vegan-butter": bookProfile(226),
    "vegan-cheddar": bookProfile(113,20),
    "vegan-cheese": bookProfile(227),
    "vegan-chocolate": bookProfile(170, 5),
    "vegan-cream": bookProfile(238),
    "vegan-ice": bookProfile(132),
    "vegan-sausages": bookProfile(225),
    "vegetable-suet": bookProfile(110),
    "victoria-sandwich": bookProfile(210, 400),
    "vinegar": bookProfile(240),
    "walnuts": bookProfile(117),
    "water": bookProfile(FOOD["ing-water"]),
    "white-fish": bookProfile(150),
    "whole": bookProfile(113),
    "xanthan": bookProfile(144),
    "yeast": bookProfile(148.8),
    "yoghurt": bookProfile(227),
    "zest": bookProfile(96),
  };

  const isCupboard = typeof document !== 'undefined' && document.body?.dataset?.app === 'recipe-box';
  window.BASELINE_MEASURE_CONSTANTS = isCupboard ? BOOK_MEASURES : MEASURES;
  window.BASELINE_INGREDIENT_PROFILES = { food: FOOD, skin: SKIN, 'recipe-box': CUPBOARD };

  /* Keep testing powder ingredients wired into the shared conversion engine.
     These ingredients now use canonical ingredient-library links; the fallback
     name map remains for older cached markup and legacy copies. */
  function wireTestingPowderIngredients(){
    const mappings = {
      r9: {
        "superfine food/pharmaceutical-grade white kaolin clay": "ing-white-kaolin",
        "very finely powdered sage leaf": "ing-sage-leaf-powder",
        "very finely powdered peppermint leaf": "ing-peppermint-leaf-powder"
      },
      r11: {
        "colloidal oatmeal": "ing-colloidal-oatmeal",
        "marshmallow root powder": "ing-marshmallow-root-powder",
        "chicory-root inulin": "ing-inulin-powder",
        "sunflower lecithin powder": "ing-sunflower-lecithin-powder"
      }
    };

    Object.keys(mappings).forEach(function(recipeId){
      const recipe = document.getElementById(recipeId);
      if(!recipe) return;
      recipe.querySelectorAll("li").forEach(function(li){
        const link = li.querySelector('a.ing-link[data-ingredient]');
        if(link){
          li.dataset.ingredient = String(link.getAttribute('data-ingredient') || '').trim();
          return;
        }
        const strong = li.querySelector("strong");
        if(!strong) return;
        const key = String(strong.textContent || "").trim().toLowerCase();
        const ingredientId = mappings[recipeId][key];
        if(ingredientId) li.dataset.ingredient = ingredientId;
      });
    });
  }

  if(!isCupboard && typeof document !== 'undefined') wireTestingPowderIngredients();
})();
