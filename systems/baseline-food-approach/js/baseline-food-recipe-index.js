(function(global){
  'use strict';

  /* Lightweight Food recipe registry.
     Category "Recipes" means an unheaded overview entry for a reviewed recipe.
     Recipe bodies are authored only in /recipes/*.html; the build projects them
     into the parent, and this index owns overview navigation and filtering. */
  global.BASELINE_FOOD_RECIPE_INDEX = Object.freeze([
  {
    "id": "r1",
    "slug": "tomato-and-herb-almond-pizza-base",
    "title": "Tomato & Herb Almond Pizza Base (Testing)",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/tomato-and-herb-almond-pizza-base",
    "ingredients": [
      "ing-almonds",
      "ing-almond-butter",
      "ing-tomatoes",
      "ing-flaxseed",
      "ing-guar-gum",
      "ing-lemon",
      "ing-nutritional-yeast",
      "ing-parsley",
      "ing-basil",
      "ing-sea-salt",
      "ing-peanut-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter"
    ]
  },
  {
    "id": "r2",
    "slug": "creamy-stovetop-polenta",
    "title": "Creamy Stovetop Polenta",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/creamy-stovetop-polenta",
    "ingredients": [
      "ing-polenta",
      "ing-water",
      "ing-tahini",
      "ing-herbes-de-provence",
      "ing-sea-salt",
      "ing-nutritional-yeast",
      "ing-tapioca-starch",
      "ing-avocado",
      "ing-lemon"
    ]
  },
  {
    "id": "r3",
    "slug": "pure-stovetop-chickpea-baked-beans",
    "title": "Chickpea Baked Beans",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/pure-stovetop-chickpea-baked-beans",
    "ingredients": [
      "ing-chickpeas",
      "ing-tomatoes",
      "ing-carrot",
      "ing-mushrooms",
      "ing-water",
      "ing-herbes-de-provence",
      "ing-sage",
      "ing-sea-salt",
      "ing-brazil-nut-butter",
      "ing-lemon",
      "ing-peanut-butter",
      "ing-almond-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter"
    ]
  },
  {
    "id": "r4",
    "slug": "hearty-oat-porridge-with-apple-pear-and-vanilla",
    "title": "Hearty Oat Porridge with Apple, Pear & Vanilla",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla",
    "ingredients": [
      "ing-apple",
      "ing-pear",
      "ing-water",
      "ing-jumbo-oats",
      "ing-vanilla-bean-powder",
      "ing-lemon",
      "ing-peanut-butter",
      "ing-ground-cinnamon",
      "ing-sea-salt",
      "ing-almond-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter",
      "ing-porridge-oats"
    ]
  },
  {
    "id": "r5",
    "slug": "creamy-mushroom-sauce",
    "title": "Creamy Mushroom Sauce",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/creamy-mushroom-sauce",
    "ingredients": [
      "ing-mushrooms",
      "ing-sea-salt",
      "ing-parsley",
      "ing-water",
      "ing-tahini",
      "ing-cornflour"
    ]
  },
  {
    "id": "r6",
    "slug": "mushroom-and-rosemary-oat-groats-risotto",
    "title": "Mushroom, Sage & Herb Oat Groats",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/mushroom-and-rosemary-oat-groats-risotto",
    "ingredients": [
      "ing-oat-groats",
      "ing-water",
      "ing-mushrooms",
      "ing-herbes-de-provence",
      "ing-sage",
      "ing-brazil-nut-butter",
      "ing-lemon",
      "ing-nutritional-yeast",
      "ing-sea-salt",
      "ing-peanut-butter",
      "ing-almond-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter"
    ]
  },
  {
    "id": "r7",
    "slug": "sattu-balanced-nut-butter-spread-base",
    "title": "Sattu-Balanced Nut Butter Spread Base",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/sattu-balanced-nut-butter-spread-base",
    "ingredients": [
      "ing-almond-butter",
      "ing-sattu",
      "ing-flaxseed",
      "ing-sea-salt",
      "ing-lemon",
      "ing-water",
      "ing-peanut-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter"
    ]
  },
  {
    "id": "r8",
    "slug": "sweet-potato-and-bell-pepper-sauce",
    "title": "Sweet Potato & Bell Pepper Sauce",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/sweet-potato-and-bell-pepper-sauce",
    "ingredients": [
      "ing-sweet-potato",
      "ing-red-pepper",
      "ing-cashews",
      "ing-cashew-butter",
      "ing-water",
      "ing-dried-herbs",
      "ing-lemon",
      "ing-sea-salt"
    ]
  },
  {
    "id": "r9",
    "slug": "aubergine-and-carrot-sauce",
    "title": "Aubergine & Carrot Sauce",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/aubergine-and-carrot-sauce",
    "ingredients": [
      "ing-aubergine",
      "ing-carrot",
      "ing-cashews",
      "ing-cashew-butter",
      "ing-water",
      "ing-parsley",
      "ing-lemon",
      "ing-sea-salt"
    ]
  },
  {
    "id": "r10",
    "slug": "tomato-and-red-pepper-sauce",
    "title": "Tomato & Red Pepper Sauce",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/tomato-and-red-pepper-sauce",
    "ingredients": [
      "ing-tomatoes",
      "ing-red-pepper",
      "ing-cashews",
      "ing-cashew-butter",
      "ing-water",
      "ing-basil",
      "ing-lemon",
      "ing-sea-salt"
    ]
  },
  {
    "id": "r11",
    "slug": "potato-and-carrot-vegan-cheese",
    "title": "Potato & Carrot Vegan Cheese",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/potato-and-carrot-vegan-cheese",
    "ingredients": [
      "ing-potato",
      "ing-carrot",
      "ing-water",
      "ing-nutritional-yeast",
      "ing-almond-butter",
      "ing-lemon",
      "ing-sea-salt",
      "ing-tapioca-starch",
      "ing-turmeric",
      "ing-peanut-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter"
    ]
  },
  {
    "id": "r12",
    "slug": "mung-bean-and-peanut-vegetable-hotpot",
    "title": "Mung Bean & Peanut Vegetable Hotpot",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/mung-bean-and-peanut-vegetable-hotpot",
    "ingredients": [
      "ing-potato",
      "ing-carrot",
      "ing-mung-beans",
      "ing-peas",
      "ing-sweetcorn",
      "ing-spinach",
      "ing-tomatoes",
      "ing-red-pepper",
      "ing-yellow-pepper",
      "ing-green-pepper",
      "ing-peanut-butter",
      "ing-dried-herbs",
      "ing-sea-salt",
      "ing-water",
      "ing-cornflour",
      "ing-tapioca-starch",
      "ing-lemon",
      "ing-almond-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter"
    ]
  },
  {
    "id": "r13",
    "slug": "creamy-maris-piper-peanut-potato-bake",
    "title": "Creamy Maris Piper & Peanut Potato Bake",
    "category": "Recipes",
    "href": "/baseline-food-approach/recipes/creamy-maris-piper-peanut-potato-bake",
    "ingredients": [
      "ing-potato",
      "ing-peanut-butter",
      "ing-water",
      "ing-cornflour",
      "ing-tapioca-starch",
      "ing-herbes-de-provence",
      "ing-lemon",
      "ing-sea-salt",
      "ing-almond-butter",
      "ing-cashew-butter",
      "ing-macadamia-butter"
    ]
  },
  {
    "id": "r14",
    "slug": "sweet-potato-oat-and-linseed-dog-treats",
    "title": "Sweet Potato, Oat & Linseed Dog Treats",
    "category": "Dog's",
    "href": "/baseline-food-approach/recipes/sweet-potato-oat-and-linseed-dog-treats",
    "ingredients": [
      "ing-jumbo-oats",
      "ing-guar-gum",
      "ing-flaxseed",
      "ing-sweet-potato",
      "ing-water"
    ]
  },
  {
    "id": "r15",
    "slug": "banana-buckwheat-and-peanut-butter-biscuits",
    "title": "Banana, Buckwheat & Peanut Butter Biscuits",
    "category": "Dog's",
    "href": "/baseline-food-approach/recipes/banana-buckwheat-and-peanut-butter-biscuits",
    "ingredients": [
      "ing-banana",
      "ing-buckwheat-flour",
      "ing-guar-gum",
      "ing-peanut-butter"
    ]
  }
]);
})(window);
