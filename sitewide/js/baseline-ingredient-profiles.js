/* Baseline Lifestyle — Ingredient Profiles
   Central reference for converting between:
   - weight (g)
   - volume (ml)
   - measuring cups/spoons
   - count-based “units” (e.g., 1 tomato, 2 apples)
   - drops (e.g., essential oils)

   Notes:
   - Every profile has a density anchor; published references identify their preparation and source.
   - Working anchors remain explicitly unverified reference values, not measured product densities.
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

  const BAKING_WEIGHT_CHART='https://www.kingarthurbaking.com/learn/ingredient-weight-chart';
  const FAO_DENSITY='https://www.fao.org/4/ap815e/ap815e.pdf';
  const WATER_DENSITY='https://www.usgs.gov/water-science-school/science/water-density';
  // The source amount is retained independently of the site's measuring set.
  function referenceDensity(value, preparation, source=FAO_DENSITY){
    return {kind:'published-reference',anchor:'g_per_ml',value,source,preparation};
  }
  function referenceCup(grams, preparation){
    return {kind:'published-reference',anchor:'g_per_cup',value:grams,cupMl:240,source:BAKING_WEIGHT_CHART,preparation};
  }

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
      g_per_ml: 96 / 240,
      conversionReference: referenceCup(96, "ground almonds, fine almond flour"),
      notes: "Published baking reference: 96 g per 240 ml cup for ground almonds, fine almond flour; packing and brand may vary."
    }),
    "ing-guar-gum": withDerived({
      label: "Food-grade guar gum powder",
      g_per_tsp: 3.0,
      notes: "Practical level-spoon anchor: 1 tsp 3.0 g. Prefer precise gram measurements."
    }),
    "ing-flaxseed": withDerived({
      label: "Linseed (ground)",
      g_per_ml: 100 / 240,
      conversionReference: referenceCup(100, "ground flaxseed meal"),
      notes: "Published baking reference: 100 g per 240 ml cup for ground flaxseed meal; packing and brand may vary."
    }),
    "ing-nutritional-yeast": withDerived({
      label: "Nutritional yeast flakes",
      g_per_tbsp: 2.5,
      notes: "Common label serving: 2 tbsp 5 g."
    }),
    "ing-polenta": withDerived({
      label: "Polenta (dry)",
      g_per_ml: 0.64,
      conversionReference: referenceDensity(0.64, "dry maize meal", FAO_DENSITY),
      notes: "Published reference: 0.64 g/ml for dry maize meal; the actual product or preparation may vary."
    }),
    "ing-tahini": withDerived({
      label: "Tahini",
      g_per_ml: 256 / 240,
      conversionReference: referenceCup(256, "stirred tahini paste"),
      notes: "Published baking reference: 256 g per 240 ml cup for stirred tahini paste; packing and brand may vary."
    }),
    "ing-peanut-butter": withDerived({
      label: "Peanut butter",
      g_per_ml: 270 / 240,
      conversionReference: referenceCup(270, "peanut butter"),
      notes: "Published baking reference: 270 g per 240 ml cup for peanut butter; packing and brand may vary."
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
      g_per_ml: 89 / 240,
      conversionReference: referenceCup(89, "rolled oats"),
      notes: "Published baking reference: 89 g per 240 ml cup for rolled oats; packing and brand may vary."
    }),
    "ing-porridge-oats": withDerived({
      label: "Porridge oats (quick)",
      g_per_ml: 89 / 240,
      conversionReference: referenceCup(89, "quick-cooking oats"),
      notes: "Published baking reference: 89 g per 240 ml cup for quick-cooking oats; packing and brand may vary."
    }),
    "ing-oat-groats": withDerived({
      label: "Oat groats (gluten-free)",
      g_per_cup: 180,
      notes: "Wholegrain oat base; 1 metric cup 180 g (approx.)."
    }),
    "ing-cashews": withDerived({
      label: "Cashews",
      g_per_ml: 113 / 240,
      conversionReference: referenceCup(113, "whole cashews"),
      notes: "Published baking reference: 113 g per 240 ml cup for whole cashews; packing and brand may vary."
    }),
    "ing-dried-herbs": withDerived({
      label: "Dried mixed herbs",
      g_per_tsp: 1.0,
      notes: "Generic dried mixed herb blend; 1 tsp 1 g (approx.)."
    }),
    "ing-ground-cinnamon": withDerived({
      label: "Ground cinnamon",
      g_per_ml: 0.56,
      conversionReference: referenceDensity(0.56, "ground cinnamon", FAO_DENSITY),
      notes: "Published reference: 0.56 g/ml for ground cinnamon; the actual product or preparation may vary."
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
      g_per_ml: 112 / 240,
      conversionReference: referenceCup(112, "cornstarch"),
      notes: "Published baking reference: 112 g per 240 ml cup for cornstarch; packing and brand may vary."
    }),
    "ing-buckwheat-flour": withDerived({
      label: "Buckwheat flour",
      g_per_ml: 120 / 240,
      conversionReference: referenceCup(120, "buckwheat flour"),
      notes: "Published baking reference: 120 g per 240 ml cup for buckwheat flour; packing and brand may vary."
    }),
    "ing-cassava-flour": withDerived({
      label: "Cassava flour",
      g_per_ml: 0.55,
      conversionReference: referenceDensity(0.55, "cassava flour", FAO_DENSITY),
      notes: "Published reference: 0.55 g/ml for cassava flour; the actual product or preparation may vary."
    }),
    "ing-almond-butter": withDerived({
      label: "Almond butter",
      g_per_ml: 272 / 240,
      conversionReference: referenceCup(272, "almond butter"),
      notes: "Published baking reference: 272 g per 240 ml cup for almond butter; packing and brand may vary."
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
      g_per_ml: 1,
      conversionReference: referenceDensity(1, "water, rounded kitchen reference; temperature dependent", WATER_DENSITY),
      notes: "Near room temperature, water is close to 1 g/ml; the rounded kitchen reference is retained."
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
      g_per_ml: 142 / 240,
      g_per_unit: 150,
      conversionReference: referenceCup(142, "fresh chopped sweet pepper"),
      notes: "Reference bulk measure for chopped pepper; individual pepper mass still varies."
    }),
    "ing-sweet-potato": withDerived({
      label: "Sweet potato",
      g_per_ml: 0.65,
      g_per_unit: 180,
      conversionReference: referenceDensity(0.65, "boiled sweet potato, not mashed", FAO_DENSITY),
      notes: "Boiled sweet potato bulk reference; mashed and whole piece measurements differ."
    }),
    "ing-aubergine": withDerived({
      label: "Aubergine",
      g_per_ml: 95 / 240,
      g_per_unit: 300,
      conversionReference: referenceDensity(95 / 240, "cooked aubergine, USDA cup reference 95 g", "https://www.ars.usda.gov/ARSUserFiles/80400530/pdf/fped/FPED_1516.pdf"),
      notes: "Cooked aubergine reference; raw aubergine and individual pieces vary."
    }),
    "ing-avocado": withDerived({
      label: "Avocado",
      g_per_cup: 230,
      g_per_unit: 150,
      notes: "Approx. 1 metric cup mashed avocado 230 g. 1 medium avocado edible portion 150 g."
    }),
    "ing-tomatoes": withDerived({
      label: "Tomatoes",
      g_per_ml: 180 / 237,
      g_per_unit: 120,
      conversionReference: {kind:"published-reference",anchor:"g_per_cup",value:180,cupMl:237,source:"https://www.ars.usda.gov/ARSUserFiles/oc/np/NutritiveValueofFoods/NutritiveValueofFoods.pdf",preparation:"raw chopped or sliced tomatoes"},
      notes: "Published USDA bulk measure; cut and individual size vary."
    }),
    "ing-carrot": withDerived({
      label: "Carrots",
      g_per_ml: 142 / 240,
      g_per_unit: 61,
      conversionReference: referenceCup(142, "raw diced carrots"),
      notes: "Diced carrot bulk reference; individual carrot mass varies."
    }),
    "ing-mushrooms": withDerived({
      label: "Mushrooms (fresh, sliced)",
      g_per_ml: 78 / 240,
      g_per_unit: 18,
      conversionReference: referenceCup(78, "fresh sliced mushrooms"),
      notes: "Published baking reference: 78 g per 240 ml cup for fresh sliced mushrooms; packing and brand may vary."
    }),
    "ing-white-mushroom": withDerived({
      label: "White mushrooms (fresh, sliced)",
      g_per_ml: 78 / 240,
      g_per_unit: 18,
      conversionReference: referenceCup(78, "fresh sliced mushrooms"),
      notes: "Published baking reference: 78 g per 240 ml cup for fresh sliced mushrooms; packing and brand may vary."
    }),
    "ing-apple": withDerived({
      label: "Apples",
      g_per_ml: 125 / 237,
      g_per_unit: 182,
      conversionReference: {kind:"published-reference",anchor:"g_per_cup",value:125,cupMl:237,source:"https://www.ars.usda.gov/ARSUserFiles/80400530/pdf/mped/mped1_doc.pdf",preparation:"raw quartered or chopped apple"},
      notes: "Published USDA bulk measure; cut and individual size vary."
    }),
    "ing-banana": withDerived({
      label: "Banana (mashed, peeled)",
      g_per_unit: 118,
      g_per_ml: 227 / 240,
      conversionReference: referenceCup(227, "mashed peeled banana"),
      notes: "Cup and spoon measurements use mashed flesh; individual banana mass varies."
    }),
    "ing-pear": withDerived({
      label: "Pears",
      g_per_ml: 163 / 240,
      g_per_unit: 178,
      conversionReference: referenceCup(163, "peeled diced pear"),
      notes: "Diced pear bulk reference; individual pear mass varies."
    }),
    "ing-potato": withDerived({
      label: "Potato",
      g_per_ml: 0.59,
      g_per_unit: 170,
      conversionReference: referenceDensity(0.59, "boiled potato pieces", FAO_DENSITY),
      notes: "Boiled potato bulk reference; mashed potatoes and whole pieces differ."
    }),
    "ing-mung-beans": withDerived({
      label: "Dried mung beans",
      g_per_ml: 0.79,
      conversionReference: referenceDensity(0.79, "dried raw mung beans", FAO_DENSITY),
      notes: "Published reference: 0.79 g/ml for dried raw mung beans; the actual product or preparation may vary."
    }),
    "ing-peas": withDerived({
      label: "Frozen peas",
      g_per_cup: 145,
      notes: "Approx. 1 metric cup frozen peas 145 g; practical kitchen conversion."
    }),
    "ing-sweetcorn": withDerived({
      label: "Frozen sweetcorn",
      g_per_ml: 152 / 240,
      conversionReference: referenceCup(152, "fresh or frozen corn kernels"),
      notes: "Published baking reference: 152 g per 240 ml cup for fresh or frozen corn kernels; packing and brand may vary."
    }),
    "ing-spinach": withDerived({
      label: "Frozen spinach",
      g_per_cup: 150,
      notes: "Approx. 1 metric cup frozen chopped spinach 150 g; packing and water content vary."
    }),
    "ing-green-pepper": withDerived({
      label: "Green pepper",
      g_per_ml: 142 / 240,
      g_per_unit: 150,
      conversionReference: referenceCup(142, "fresh chopped sweet pepper"),
      notes: "Reference bulk measure for chopped pepper; individual pepper mass still varies."
    }),
    "ing-yellow-pepper": withDerived({
      label: "Yellow pepper",
      g_per_ml: 142 / 240,
      g_per_unit: 150,
      conversionReference: referenceCup(142, "fresh chopped sweet pepper"),
      notes: "Reference bulk measure for chopped pepper; individual pepper mass still varies."
    }),
    "ing-tapioca-starch": withDerived({
      label: "Tapioca starch",
      g_per_ml: 113 / 240,
      conversionReference: referenceCup(113, "tapioca starch/flour"),
      notes: "Published baking reference: 113 g per 240 ml cup for tapioca starch/flour; packing and brand may vary."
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
      conversionReference: referenceDensity(0.91, "unrefined shea butter at 25\u00b0C", "https://www.camdengrey.com/mm5/graphics/00000001/shea-butter-yellow-sds.pdf"),
      notes: "Solid material reference, not loosely packed pieces; use grams for repeatability."
    }),
    "ing-shea-butter": withDerived({
      label: "Shea butter",
      g_per_ml: 0.91,
      conversionReference: referenceDensity(0.91, "unrefined shea butter at 25\u00b0C", "https://www.camdengrey.com/mm5/graphics/00000001/shea-butter-yellow-sds.pdf"),
      notes: "Solid material reference, not loosely packed pieces; use grams for repeatability."
    }),
    "ing-carnauba": withDerived({
      label: "Carnauba wax",
      g_per_ml: 0.97,
      conversionReference: referenceDensity(0.97, "solid carnauba wax, published batch value at 20\u00b0C", "https://www.bayhousearomatics.com/mwdownloads/download/link/id/1011"),
      notes: "Solid material density, not the loose volume of flakes or pellets; weigh for repeatability."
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
      conversionReference: referenceDensity(0.98, "solid candelilla wax, JECFA approximate specific gravity", "https://www.fao.org/fileadmin/templates/agns/pdf/jecfa/cta/65/candelillla_wax.pdf"),
      notes: "Solid material reference, not loose pellets or flakes; weigh for repeatability."
    }),
    "ing-calendula": withDerived({
      label: "Calendula infused oil",
      g_per_ml: 0.92,
      notes: "Treated as a carrier oil for conversion purposes."
    }),
    "ing-coconut": withDerived({
      label: "Coconut oil",
      g_per_ml: 0.924,
      conversionReference: referenceDensity(0.924, "liquid coconut oil", FAO_DENSITY),
      notes: "Liquid oil reference; solid or loosely packed oil occupies a different volume."
    }),
    "ing-extra-virgin-coconut-oil": withDerived({
      label: "Extra virgin coconut oil",
      g_per_ml: 0.924,
      conversionReference: referenceDensity(0.924, "liquid coconut oil", FAO_DENSITY),
      notes: "Liquid oil reference; variation with temperature and supplier."
    }),
    "ing-olive-squalane": withDerived({
      label: "Olive squalane",
      g_per_ml: 0.81,
      conversionReference: referenceDensity(0.81, "olive-derived squalane at 15\u00b0C", "https://www.greenoleo.com/en/product-list/other-products/greensmooth-7194/"),
      notes: "Published supplier density at 15\u00b0C; actual supplier and temperature may vary."
    }),

    /* Carrier oils */
    "ing-safflower": withDerived({
      label: "Safflower oil",
      g_per_ml: 0.92,
      notes: "Carrier-oil conversion; practical density varies slightly by cultivar, processing and temperature."
    }),
    "ing-olive": withDerived({ label: "Olive oil", g_per_ml: 0.918,
      conversionReference: referenceDensity(0.918, "olive oil", FAO_DENSITY),
      notes: "Published reference: 0.918 g/ml for olive oil; the actual product or preparation may vary."
    }),
    "ing-avocado": withDerived({ label: "Avocado oil", g_per_ml: 0.91 }),
    "ing-apricot-kernel-oil": withDerived({
      label: "Apricot kernel oil",
      g_per_ml: 0.916,
      conversionReference: referenceDensity(0.916, "refined apricot kernel oil; midpoint of relative density 0.913\u20130.919 at 20\u00b0C", "https://www.specialchem.com/media/documents/pdf/36720419.pdf"),
      notes: "Published reference: 0.916 g/ml for refined apricot kernel oil; midpoint of relative density 0.913–0.919 at 20°C; the actual product or preparation may vary."
    }),
    "ing-red-raspberry-seed-oil": withDerived({
      label: "Red raspberry seed oil",
      g_per_ml: 0.92,
      notes: "Seed-oil conversion; practical density varies slightly with supplier and temperature."
    }),
    "ing-argan": withDerived({ label: "Argan oil", g_per_ml: 0.913,
      conversionReference: referenceDensity(0.913, "argan oil; midpoint of supplier relative density 0.908\u20130.918 at 20\u00b0C", "https://www.ellementalpro.com/download/M-1656_TDS_S.pdf"),
      notes: "Published reference: 0.913 g/ml for argan oil; midpoint of supplier relative density 0.908–0.918 at 20°C; the actual product or preparation may vary."
    }),
    "ing-jojoba": withDerived({ label: "Jojoba oil", g_per_ml: 0.8665,
      conversionReference: referenceDensity(0.8665, "jojoba oil; midpoint of density 0.860\u20130.873 g/ml at 20\u00b0C", "https://www.karaoglukimya.com.tr/kksrc/file/specs-jojoba-oil_ok-fubd.pdf"),
      notes: "Published reference: 0.8665 g/ml for jojoba oil; midpoint of density 0.860–0.873 g/ml at 20°C; the actual product or preparation may vary."
    }),
    "ing-jojoba-oil": withDerived({ label: "Jojoba oil", g_per_ml: 0.8665,
      conversionReference: referenceDensity(0.8665, "jojoba oil; midpoint of density 0.860\u20130.873 g/ml at 20\u00b0C", "https://www.karaoglukimya.com.tr/kksrc/file/specs-jojoba-oil_ok-fubd.pdf"),
      notes: "Published reference: 0.8665 g/ml for jojoba oil; midpoint of density 0.860–0.873 g/ml at 20°C; the actual product or preparation may vary."
    }),
    "ing-watermelon": withDerived({ label: "Watermelon seed oil", g_per_ml: 0.92 }),
    "ing-fractionated-coconut": withDerived({
      label: "Fractionated coconut oil",
      g_per_ml: 0.945,
      conversionReference: referenceDensity(0.945, "caprylic/capric triglycerides; midpoint of 0.930\u20130.960 g/ml at 20\u00b0C", "https://www.wilmar-international.com/oleochemicals/products/personal-care/detail/caprylic-capric-triglycerides"),
      notes: "Published reference: 0.945 g/ml for caprylic/capric triglycerides; midpoint of 0.930–0.960 g/ml at 20°C; the actual product or preparation may vary."
    }),
    "ing-mct": withDerived({ label: "MCT oil", g_per_ml: 0.945,
      conversionReference: referenceDensity(0.945, "caprylic/capric triglycerides; midpoint of 0.930\u20130.960 g/ml at 20\u00b0C", "https://www.wilmar-international.com/oleochemicals/products/personal-care/detail/caprylic-capric-triglycerides"),
      notes: "Published reference: 0.945 g/ml for caprylic/capric triglycerides; midpoint of 0.930–0.960 g/ml at 20°C; the actual product or preparation may vary."
    }),
    "ing-castor": withDerived({ label: "Castor oil", g_per_ml: 0.9585,
      conversionReference: referenceDensity(0.9585, "castor oil; midpoint of relative density 0.952\u20130.965 at 20\u00b0C", "https://bradechem.com/assets/product-files/Castor-Oil-TDS-Bradechem.pdf"),
      notes: "Published reference: 0.9585 g/ml for castor oil; midpoint of relative density 0.952–0.965 at 20°C; the actual product or preparation may vary."
    }),
    "ing-castor-oil": withDerived({ label: "Castor oil", g_per_ml: 0.9585,
      conversionReference: referenceDensity(0.9585, "castor oil; midpoint of relative density 0.952\u20130.965 at 20\u00b0C", "https://bradechem.com/assets/product-files/Castor-Oil-TDS-Bradechem.pdf"),
      notes: "Published reference: 0.9585 g/ml for castor oil; midpoint of relative density 0.952–0.965 at 20°C; the actual product or preparation may vary."
    }),

    /* Actives + additions */
    "ing-glycerin": withDerived({ label: "Vegetable glycerin", g_per_ml: 1.2613,
      conversionReference: referenceDensity(1.2613, "anhydrous glycerol at 20\u00b0C", "https://pubchem.ncbi.nlm.nih.gov/compound/glycerol"),
      notes: "Published reference: 1.2613 g/ml for anhydrous glycerol at 20°C; the actual product or preparation may vary."
    }),
    "ing-vitamin-e": withDerived({ label: "Vitamin E (tocopherol)", g_per_ml: 0.95 }),

    /* Hydrosols / waters */
    "ing-water": withDerived({ label: "Water", g_per_ml: 1,
      conversionReference: referenceDensity(1, "water, rounded kitchen reference; temperature dependent", WATER_DENSITY),
      notes: "Near room temperature, water is close to 1 g/ml; the rounded kitchen reference is retained."
    }),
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

  const chartProfile=(grams,preparation,unitGrams)=>bookProfile(grams,unitGrams,{
    kind:'published-reference',anchor:'g_per_cup',value:grams,cupMl:BOOK_MEASURES.ml_per_cup,
    source:BAKING_WEIGHT_CHART,preparation
  });
  const densityProfile=(density,preparation,unitGrams,source=FAO_DENSITY)=>bookProfile(
    {g_per_ml:density,conversionReference:referenceDensity(density,preparation,source)},unitGrams
  );
  // First argument is grams per book cup or the corresponding Food profile.
  // Optional second argument is grams per item, slice, square or recipe batch.
  // Reference measures, not product assays. Sources for baking and bulk measures:
  // https://www.kingarthurbaking.com/learn/ingredient-weight-chart
  // https://www.fao.org/4/ap815e/ap815e.pdf
  // Prepared mixtures and variable portions use working kitchen values.
  const CUPBOARD = {
    "molasses": chartProfile(340,"regular molasses"),
    "apple-juice": densityProfile(1.04,"unsweetened bottled apple juice"),
    "grape-juice": densityProfile(1.06,"unsweetened bottled grape juice"),
    "agave": chartProfile(336,"agave syrup"),
    "almond": densityProfile(1.009,"almond drink at 20\u00b0C",undefined,"https://www.mdpi.com/2306-5710/11/1/24"),
    "almond-essence": bookProfile(216),
    "almonds": chartProfile(142,"whole unblanched almonds"),
    "ground-almonds": bookProfile(FOOD["ing-almonds"]),
    "angelica-and-crystallised-flowers": bookProfile(100),
    "apples": bookProfile(FOOD["ing-apple"]),
    "applesauce": chartProfile(255,"applesauce"),
    "apricots": chartProfile(128,"dried diced apricots"),
    "aquafaba": bookProfile(240),
    "arrowroot": bookProfile(128),
    "baking-margarine": densityProfile(0.96,"margarine, butter-type fat"),
    "bananas": bookProfile(150, 118),
    "berries": chartProfile(142,"frozen mixed berries"),
    "blackberries": bookProfile(144),
    "blend": bookProfile(120),
    "bourbon": densityProfile(0.95,"40% ABV spirits"),
    "brandy": densityProfile(0.95,"40% ABV spirits"),
    "bread": bookProfile(45, 40),
    "breadcrumbs": chartProfile(84,"fresh breadcrumbs"),
    "broccoli": bookProfile(71,undefined,{kind:"published-reference",anchor:"g_per_cup",value:71,cupMl:240,source:"https://www.ars.usda.gov/ARSUserFiles/80400530/pdf/fped/FPED_1516.pdf",preparation:"raw broccoli florets"}),
    "brown": chartProfile(213,"packed brown sugar"),
    "butter": chartProfile(226,"butter, 113 g per half cup"),
    "butter-icing": bookProfile(230),
    "carob": bookProfile(170),
    "carrotjuice": bookProfile(236),
    "carrots": chartProfile(142,"diced carrots"),
    "cashews": bookProfile(FOOD["ing-cashews"]),
    "caster-sugar": chartProfile(190,"superfine caster sugar"),
    "cheese": chartProfile(113,"grated cheddar or similar hard cheese"),
    "cherries": chartProfile(200,"glac\u00e9/candied cherries"),
    "chicken": bookProfile(140),
    "chickpeas": bookProfile(164),
    "chips": chartProfile(170,"regular chocolate chips"),
    "chocolate": chartProfile(170,"chopped chocolate", 5),
    "chocolateice": bookProfile(132),
    "choux-pastry": chartProfile(120,"plain flour; Be-Ro pastry flour basis"), // Be-Ro quantity is the flour basis, not dough mass.
    "cider": densityProfile(1.007,"dry cider"),
    "cinnamon": bookProfile(FOOD["ing-ground-cinnamon"]),
    "coating-white-sauce": bookProfile(250),
    "cocoa": chartProfile(84,"unsweetened cocoa powder"),
    "coconut": bookProfile(240, 13.5 * 28.349523125),
    "coconut-oil": densityProfile(0.924,"liquid coconut oil"),
    "coconut-whipped-cream": bookProfile(120),
    "colour": bookProfile(240),
    "cookie-icing": bookProfile(288),
    "cordial": bookProfile(250),
    "cornflour": bookProfile(FOOD["ing-cornflour"]),
    "cranberries": chartProfile(114,"dried cranberries"),
    "cream": densityProfile(0.96,"liquid whipping cream, about 40% fat"),
    "creme-anglaise": bookProfile(250),
    "currants": chartProfile(142,"dried currants"),
    "curry-powder": bookProfile(96),
    "dairy-ice": densityProfile(0.61,"dairy ice cream"),
    "dairy-milk": densityProfile(1.03,"fluid cow milk"),
    "dates": chartProfile(149,"chopped dates"),
    "demerara-sugar": chartProfile(220,"demerara sugar"),
    "desiccated-coconut": chartProfile(85,"unsweetened desiccated coconut"),
    "double-piecrust": bookProfile(260, 660.5),
    "drinking": bookProfile(120),
    "egg": bookProfile(243, 50),
    "evaporated-milk": densityProfile(1.07,"evaporated milk"),
    "extract": bookProfile(216),
    "filo": bookProfile(120),
    "flaky-pastry": chartProfile(120,"plain flour; Be-Ro pastry flour basis"), // Be-Ro quantity is the flour basis, not dough mass.
    "flavouring": bookProfile(216),
    "flour": chartProfile(120,"plain all-purpose flour"),
    "fritter-batter": bookProfile(240),
    "fruit": bookProfile(150),
    "fruit-jam": densityProfile(1.333,"fruit jam"),
    "fudge": bookProfile(200, 15),
    "glace-icing": bookProfile(288),
    "gluten-free-piecrust": bookProfile(260, 317.6),
    "golden-syrup": bookProfile(343.2),
    "gram-flour": chartProfile(85,"chickpea flour"),
    "ground-ginger": bookProfile(86.4),
    "ground-rice": bookProfile(160),
    "ice": bookProfile(140),
    "icing": chartProfile(113,"unsifted icing sugar"),
    "jam": densityProfile(1.333,"fruit jam"),
    "juice": densityProfile(1.06,"fruit juice"),
    "lard": densityProfile(0.919,"lard"),
    "lemon": bookProfile(FOOD["ing-lemon"]),
    "lemon-essence": bookProfile(216),
    "linseed": bookProfile(FOOD["ing-flaxseed"]),
    "made-mustard": bookProfile(240),
    "mandarins": bookProfile(180),
    "maple": densityProfile(1.32,"maple syrup"),
    "margarine": densityProfile(0.96,"margarine, butter-type fat"),
    "marmalade": bookProfile(320),
    "mascarpone": chartProfile(227,"mascarpone cheese"),
    "medium-oats": bookProfile(120),
    "meringue": bookProfile(35, 10),
    "milk": densityProfile(1.021,"soya drink at 20\u00b0C",undefined,"https://www.mdpi.com/2306-5710/11/1/24"),
    "milk-chocolate-icing": bookProfile(270),
    "mincemeat": bookProfile(300),
    "mint": bookProfile(25),
    "mushrooms": bookProfile(FOOD["ing-mushrooms"]),
    "mustard-powder": densityProfile(0.26,"dry mustard powder"),
    "nutmeg": bookProfile(105),
    "nuts": bookProfile(125),
    "oat-milk": densityProfile(1.023,"oat drink at 20\u00b0C",undefined,"https://www.mdpi.com/2306-5710/11/1/24"),
    "oatmeal": chartProfile(92,"oat flour"),
    "oats": chartProfile(89,"old-fashioned or quick-cooking rolled oats"),
    "oil": densityProfile(0.92,"vegetable oil other than palm oil"),
    "onion": bookProfile(115, 110),
    // These recipes use the grated zest or thin peel only.
    "orange": bookProfile(96, 6),
    "orangeextract": bookProfile(216),
    "orangejuice": densityProfile(1.038,"orange juice"),
    "paprika": bookProfile(110.4),
    "parsley": bookProfile(60),
    "peaches": chartProfile(170,"peeled diced peaches", 150),
    "peanut": bookProfile(FOOD["ing-peanut-butter"]),
    "peanuts": chartProfile(142,"whole shelled peanuts"),
    "pecans": chartProfile(105,"whole pecans"),
    "peel": bookProfile(160),
    "pepper": bookProfile(110.4),
    "pistachios": densityProfile(0.646,"raw shelled pistachio kernels"),
    "plant-milk": densityProfile(1.021,"soya drink at 20\u00b0C (default plant milk)",undefined,"https://www.mdpi.com/2306-5710/11/1/24"),
    "poppy": chartProfile(144,"poppy seeds"),
    "potatoes": bookProfile(FOOD["ing-potato"]),
    "pouring-batter": bookProfile(240, 459),
    "pouring-white-sauce": bookProfile(245),
    "powder": chartProfile(192,"baking powder, 4 g per tsp"),
    "prawns": densityProfile(0.77,"whole boiled shelled prawns"),
    "raisins": chartProfile(149,"loosely filled raisins"),
    "raspberries": chartProfile(120,"fresh raspberries"),
    "rice": densityProfile(1.036,"rice drink, measured at 20\u00b0C",undefined,"https://vegconomist.com/wp-content/uploads/sites/3/Anton-Paar_E-book_Future-of-Plant-based-Food-Analysis_January-2024.pdf"),
    "rich-almond-paste": bookProfile(288),
    "rum": densityProfile(0.95,"40% ABV spirits"),
    "salt": chartProfile(288,"table salt, 18 g per tablespoon"),
    "sauces": bookProfile(285),
    "sausages": bookProfile(225),
    "seasoning": bookProfile(240),
    "self-raising": chartProfile(113,"self-raising flour"),
    "shortcrust-pastry": chartProfile(120,"plain flour; Be-Ro pastry flour basis"), // Be-Ro quantity is the flour basis, not dough mass.
    "shortening": chartProfile(184,"vegetable shortening"),
    "shredded": chartProfile(53,"unsweetened shredded coconut"),
    "single-piecrust": bookProfile(260, 330.25),
    "soda": chartProfile(288,"bicarbonate of soda, 3 g per half teaspoon"),
    "soya-yoghurt": bookProfile(240),
    "spice": bookProfile(110),
    "spread": densityProfile(0.96,"margarine, butter-type fat"),
    "sprinkles": bookProfile(160),
    "strawberries": chartProfile(167,"sliced fresh strawberries"),
    "suet-pastry": chartProfile(120,"plain flour; Be-Ro pastry flour basis"), // Be-Ro quantity is the flour basis, not dough mass.
    "sugar": chartProfile(198,"white granulated sugar"),
    "sultanas": bookProfile(149),
    "tartar": bookProfile(144),
    "thyme": bookProfile(38.4),
    "toasted-coconut": chartProfile(85,"toasted coconut"),
    "tofu": bookProfile(248),
    "tomatoes": bookProfile(FOOD["ing-tomatoes"]),
    "toppings": bookProfile(145),
    "unsweetened": bookProfile(170),
    "vanilla": bookProfile(192),
    "vanilla-essence": bookProfile(216),
    "vanilla-frosting": bookProfile(230),
    "vanilla-ice-cream": densityProfile(0.61,"dairy ice cream"),
    "vegan-butter": bookProfile(226),
    "vegan-cheddar": bookProfile(113),
    "vegan-cheese": bookProfile(227),
    "vegan-chocolate": chartProfile(170,"chopped chocolate", 5),
    "vegan-cream": bookProfile(238),
    "vegan-ice": densityProfile(0.51,"non-dairy ice cream"),
    "vegan-sausages": bookProfile(225),
    "vegetable-suet": bookProfile(110),
    "victoria-sandwich": bookProfile(210, 400),
    "vinegar": bookProfile(240),
    "walnuts": chartProfile(113,"chopped walnuts"),
    "water": bookProfile(FOOD["ing-water"]),
    "white-fish": bookProfile(150),
    "whole": chartProfile(113,"wholemeal wheat flour"),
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
