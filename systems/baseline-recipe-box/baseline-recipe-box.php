<?php
declare(strict_types=1);

require __DIR__ . '/../../sitewide/api/config.php';

bl_session_start();
bl_no_cache_headers();

header('X-Robots-Tag: noindex, nofollow, noarchive', true);

$path = rtrim((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$libraryPath = '/baseline-recipe-box/ingredient-library';
$slug = strpos($path, $libraryPath . '/') === 0 ? substr($path, strlen($libraryPath) + 1) : '';
$library = $path === $libraryPath || $slug !== '';
// Library records are shared by the catalogue and the ingredient selectors.
$records = [
  'regular-molasses' => ['molasses','Regular molasses','Sweetener','Provides caramel depth in soft brown sugar.','A concentrated sugar syrup.','Retains moisture and adds colour.','Mix into granulated sugar until evenly coated.','Use regular molasses, not blackstrap.'],
  'apple-juice' => ['apple-juice','Apple juice','Fruit juice','Adds fruit notes without spirits.','Pressed apple juice.','Adds moisture and gentle acidity.','Measure in place of the spirit.','Choose unsweetened juice.'],
  'white-grape-juice' => ['grape-juice','White grape juice','Fruit juice','Adds a mellow fruit sweetness.','Pressed white grape juice.','Adds moisture without the warmth of spirits.','Measure in place of the spirit.','Use unsweetened juice.'],
  'lemon-extract' => ['extract', 'Lemon extract', 'Flavouring', 'Flavours the muffin batter.', 'Concentrated lemon flavouring.', 'Adds aroma without much liquid.', 'Whisk into the wet ingredients.', 'Keep tightly capped away from heat.'],
  'poppy-seeds' => ['poppy', 'Poppy seeds', 'Seed', 'Give lemon muffins a fine crunch.', 'Small oil-rich seeds.', 'Stay speckled throughout the crumb.', 'Fold in just before baking.', 'Store airtight in a cool place.'],
  'filo-pastry' => ['filo', 'Filo pastry', 'Pastry', 'Forms the crisp layers of baklava.', 'Thin sheets of wheat dough.', 'Dries quickly when exposed.', 'Thaw as directed and trim to the tin.', 'Cover unused sheets while assembling.'],
  'pistachios' => ['pistachios', 'Pistachios', 'Nut', 'Add colour and crunch to baklava.', 'Oil-rich green kernels.', 'Firm with a mild sweetness.', 'Shell before measuring and chop coarsely.', 'Keep cool and airtight.'],
  'rolled-oats' => ['oats', 'Rolled oats', 'Grain', 'Give a pressed piecrust texture.', 'Flattened oat grains.', 'Grind into a coarse meal.', 'Process with almonds until fine.', 'Choose certified gluten-free oats for a gluten-free crust.'],
  'almonds' => ['almonds', 'Almonds', 'Nut', 'Enrich the oat crust.', 'Kernels containing oil and protein.', 'Become a meal when finely ground.', 'Pulse with oats to avoid making nut butter.', 'Store cool and sealed.'],
  'oat-flour' => ['oatmeal', 'Oat flour', 'Flour', 'Binds the oat and almond crust.', 'Finely milled oats.', 'Absorbs moisture from the syrup.', 'Combine with the dry ingredients before adding oil.', 'Choose certified gluten-free oat flour for a gluten-free crust.'],
  'maple-syrup' => ['maple', 'Maple syrup', 'Sweetener', 'Sweetens the pressed crust.', 'Concentrated maple sap.', 'Sticky and pourable.', 'Pulse with oil into the dry mixture.', 'Refrigerate after opening.'],
  'shredded-coconut' => ['shredded', 'Shredded coconut', 'Fruit', 'Makes a toasted topping.', 'Fine strands of coconut flesh.', 'Browns quickly at the edges.', 'Spread evenly and turn often.', 'Freeze extra toasted coconut once cool.'],
  'nuts' => ['nuts', 'Nuts', 'Nut', 'A choice of nuts for toasting.', 'Oil-rich kernels of varying sizes.', 'Develop a stronger aroma when toasted.', 'Toast similar sizes together in a single layer.', 'Remove from the hot tray promptly to limit further cooking.'],
  'unsweetened-chocolate' => ['unsweetened', 'Unsweetened chocolate', 'Chocolate', 'Used in Fudge Frosting.', 'Pure cocoa solids and cocoa butter.', 'Deep bitterness balances icing sugar.', 'Melt gently with margarine.', 'Store wrapped in a cool cupboard.'],
  'raw-cashews' => ['cashews', 'Raw cashews', 'Nut', 'Used in Crème Anglaise.', 'Oil-rich kernels.', 'Blend to a creamy texture.', 'Soften before blending in a standard blender.', 'Drain after soaking.'],
  'raspberries' => ['raspberries', 'Raspberries', 'Fruit', 'Used in Raspberry Sauce, Chocolate Raspberry Shake, Yoga Cupcakes.', 'Soft berries with small seeds.', 'Add tartness and colour.', 'Blend frozen or sieve cooked fruit.', 'Chill fresh berries and wash just before use.'],
  'ice' => ['ice', 'Ice', 'Water', 'Used in Peanut Butter Chocolate Chip Milkshake.', 'Frozen water.', 'Thickens shakes briefly.', 'Blend until smooth.', 'Keep covered in the freezer.'],
  'dairy-free-chocolate-ice-cream' => ['chocolateice', 'Dairy-free chocolate ice cream', 'Frozen dessert', 'Used in Chocolate Raspberry Shake.', 'Plant-based chocolate dessert.', 'Adds body to shakes.', 'Blend with fruit and plant milk.', 'Keep frozen until needed.'],
  'wholemeal-flour' => ['whole', 'Wholemeal flour', 'Flour', 'Used in PUPcakes and Healthy Apricot Slices.', 'Milled whole wheat.', 'Bran gives a coarse crumb.', 'Whisk with raising agents.', 'Store sealed and cool.'],
  'unsweetened-apple-sauce' => ['applesauce', 'Unsweetened apple sauce', 'Fruit', 'Used in PUPcakes and Healthy Apricot Slices.', 'Cooked puréed apples.', 'Adds moisture.', 'Whisk into the wet mix.', 'Refrigerate after opening.'],
  'vegan-carob-chips' => ['carob', 'Vegan carob chips', 'Baking', 'Used in PUPcakes and Healthy Apricot Slices.', 'Chips made with carob powder.', 'Melt quickly.', 'Heat gently and stir often.', 'Choose dog-friendly chips for PUPcakes.'],
  'ground-nutmeg' => ['nutmeg', 'Ground nutmeg', 'Spice', 'Used in Maple-Glazed Carrot Cupcakes.', 'Ground nutmeg seed.', 'Warm and aromatic.', 'Mix with dry ingredients.', 'Keep tightly sealed.'],
  'carrot-juice' => ['carrotjuice', 'Carrot juice', 'Juice', 'Used in Maple-Glazed Carrot Cupcakes.', 'Pressed carrots.', 'Gives the batter sweetness and colour.', 'Whisk with oil.', 'Refrigerate once opened.'],
  'carrots' => ['carrots', 'Carrots', 'Vegetable', 'Used in Maple-Glazed Carrot Cupcakes.', 'Moist root vegetable.', 'Soften in the oven.', 'Peel and grate before measuring.', 'Store chilled.'],
  'raisins' => ['raisins', 'Raisins', 'Dried fruit', 'Used in Maple-Glazed Carrot Cupcakes.', 'Dried grapes.', 'Add chewy sweetness.', 'Fold through the batter.', 'Seal against moisture.'],
  'orange' => ['orange', 'Orange', 'Fruit', 'Used in Chocolate Orange Cupcakes with Candied Orange Peel.', 'Citrus fruit with aromatic peel.', 'Zest is fragrant and pith is bitter.', 'Wash before zesting.', 'Use firm fruit with sound skin.'],
  'orange-juice' => ['orangejuice', 'Orange juice', 'Juice', 'Used in Chocolate Orange Cupcakes with Candied Orange Peel.', 'Pressed citrus fruit.', 'Adds acidity and fragrance.', 'Add gradually to buttercream.', 'Keep chilled after opening.'],
  'pure-orange-extract' => ['orangeextract', 'Pure orange extract', 'Flavouring', 'Used in Chocolate Orange Cupcakes with Candied Orange Peel.', 'Concentrated orange flavour.', 'Strong citrus aroma.', 'Whisk into ganache or frosting.', 'Keep capped away from heat.'],
  'bananas' => ['bananas', 'Bananas', 'Fruit', 'Used in Banana Bread Cobbler.', 'Soft starchy fruit.', 'Ripe fruit sweetens the cobbler.', 'Slice evenly.', 'Ripen at room temperature.'],
  'peaches' => ['peaches', 'Peaches', 'Fruit', 'Used in Peach Cobbler.', 'Juicy stone fruit.', 'Soften as they bake.', 'Peel and remove stones before slicing.', 'Use ripe fruit or frozen slices.'],
  'apples' => ['apples', 'Apples', 'Fruit', 'Used in Easy Apple Pie.', 'Firm orchard fruit.', 'Thin slices soften evenly.', 'Peel and slice before coating.', 'Store cool and dry.'],
  'vanilla-ice-cream' => ['vanilla-ice-cream', 'Vanilla Ice Cream', 'Prepared recipe', 'A churned coconut and vanilla dessert.', 'See the linked recipe for the complete ingredient list.', 'One US quart. Chill for 3 hours before churning.', 'Open Vanilla Ice Cream for quantities and method.', 'Keep frozen.'],
  'vanilla-frosting' => ['vanilla-frosting', 'Vanilla Frosting', 'Prepared recipe', 'A whipped vanilla and icing sugar topping.', 'See the linked recipe for the complete ingredient list.', 'Enough for 24 cupcakes or a two-layer cake.', 'Open Vanilla Frosting for quantities and method.', 'Keep refrigerated until needed.'],
  'single-piecrust' => ['single-piecrust', 'Single Piecrust', 'Prepared recipe', 'One pastry base for a 9-inch pie.', 'See the linked recipe for the complete ingredient list.', 'Prepare separately before assembling the pie.', 'Open Single Piecrust for quantities and method.', 'Prepare the base before adding filling.'],
  'gluten-free-piecrust' => ['gluten-free-piecrust', 'Gluten-Free Piecrust', 'Prepared recipe', 'A pressed oat and almond crust.', 'See the linked recipe for the complete ingredient list.', 'Prepare separately before assembling the pie.', 'Open Gluten-Free Piecrust for quantities and method.', 'Prepare the base before adding filling.'],
  'double-piecrust' => ['double-piecrust', 'Double Piecrust', 'Prepared recipe', 'Two discs for a covered pie.', 'See the linked recipe for the complete ingredient list.', 'Prepare separately before assembling the pie.', 'Open Double Piecrust for quantities and method.', 'Prepare the base before adding filling.'],
  'coconut-whipped-cream' => ['coconut-whipped-cream', 'Coconut Whipped Cream', 'Prepared recipe', 'Chilled coconut solids whipped with icing sugar.', 'See the linked recipe for the complete ingredient list.', 'About 1½ cups. Chill for 3 hours or overnight.', 'Open Coconut Whipped Cream for quantities and method.', 'Keep refrigerated until needed.'],
  'toasted-coconut' => ['toasted-coconut', 'Toasted Coconut', 'Prepared recipe', 'Golden shredded coconut for garnishing.', 'See the linked recipe for the complete ingredient list.', 'Prepare separately before assembling the pie.', 'Open Toasted Coconut for quantities and method.', 'Cool before storing airtight.'],
  'creme-anglaise' => ['creme-anglaise', 'Crème Anglaise', 'Prepared recipe', 'A pourable cashew and coconut custard.', 'See the linked recipe for the complete ingredient list.', 'Makes 2 cups. Chill for 3 hours or overnight.', 'Open Crème Anglaise for quantities and method.', 'Keep refrigerated until needed.'],
  'agave-syrup' => ['agave', 'Agave syrup', 'Sweetener', 'Sweetens chocolate cake and adds moisture.', 'A liquid sweetener made from the agave plant.', 'Blends readily into the wet ingredients.', 'Measure in a cup and whisk with the plant milk and oil.', 'Choose plain agave syrup, also sold as agave nectar.'],
  'thyme-leaves' => ['thyme', 'Thyme leaves', 'Herb', 'Adds a herbal note to lemon tea cookies.', 'The leaves contain aromatic oils.', 'Fresh thyme balances the sweetness of the icing sugar.', 'Strip the leaves from the stems and chop before measuring.', 'Choose fresh sprigs and discard woody stems.'],
  'oat-milk' => [
    'oat-milk', 'Oat milk', 'Plant milk',
    'An alternative to soya milk where the recipe offers a choice.',
    'Made from oats and water. Ingredients vary by brand.',
    'Choose an unsweetened, unflavoured variety for savoury dishes.',
    'Use the full milk quantity once. Shake before measuring.',
    'For gluten-free recipes choose oat milk labelled gluten-free.'
  ],
  'almond-milk' => [
    'almond', 'Almond milk',
    'Plant milk',
    'One of the milk choices for dough, brownies and chocolate fudge.',
    'Water and ground almonds form the base. Added sugar varies by brand.',
    'Its light nutty flavour works with cocoa.',
    'Use it in place of the soya or rice milk, measuring the full milk quantity just once.',
    'Choose an unflavoured carton and shake before measuring.'
  ],
  'bicarbonate-of-soda' => [
    'soda', 'Bicarbonate of soda',
    'Raising agent',
    'Helps cookies spread and brown as they bake.',
    'Sodium bicarbonate is also sold as baking soda.',
    'It reacts with acidic ingredients and gives off gas.',
    'Level the spoon and disperse it through the dry ingredients before adding liquid.',
    'Store tightly closed and dry. Baking powder is a different mixture.'
  ],
  'cocoa-powder' => [
    'cocoa', 'Cocoa powder',
    'Unsweetened cocoa',
    'Adds chocolate flavour to wafers, fudge, brownies and babka filling.',
    'Ground cocoa solids contain fibre and some cocoa butter.',
    'The powder absorbs moisture and adds bitterness to balance the sweet filling.',
    'Break up lumps before mixing with flour and sugar.',
    'Choose unsweetened cocoa rather than a sweetened drinking chocolate mix.'
  ],
  'seedless-grapes' => ['grapes', 'Seedless grapes', 'Fruit', 'A juicy topping for fruit tartlets.', 'Fresh table grapes.', 'Cut surfaces release juice.', 'Halve and pat dry before topping the tartlets.', 'Choose firm fruit and refrigerate until needed.'],
  'white-rice-flour' => ['white-rice-flour', 'White rice flour', 'Flour', 'A mild base for gluten-free cakes and pastry.', 'Finely milled white rice.', 'A fine grind helps avoid a gritty crumb.', 'Sift with the listed starches.', 'Choose very fine rice flour, not sweet or glutinous rice flour.'],
  'sorghum-flour' => ['sorghum-flour', 'Sorghum flour', 'Flour', 'Adds wholegrain flavour to biscuits and crumbles.', 'Milled sorghum grain.', 'Gives a slightly nuttier, darker crumb than white rice flour.', 'Rub the cool fat into the dry ingredients for a crumble.', 'Choose finely milled, certified gluten-free sorghum.'],
  'tapioca-starch' => ['tapioca-starch', 'Tapioca starch', 'Starch', 'Helps pastry hold together.', 'Starch extracted from cassava.', 'Adds elasticity when hydrated and heated.', 'Mix into the dry ingredients before adding liquid.', 'Use starch, not whole cassava flour or pearls.'],
  'whole-psyllium-husk' => ['psyllium', 'Whole psyllium husk', 'Fibre', 'Helps the babka dough hold its shape.', 'Fibre from the seed husk.', 'Forms a gel with water.', 'Whisk into the measured water and leave for five minutes.', 'Use whole husks, not powdered psyllium.'],
  'gluten-free-plain-flour-blend' => [
    'blend', 'Gluten-free plain flour blend', 'Alternative flour',
    'A starting mixture for cakes and biscuits.',
    'For 100 g, combine 60 g fine white rice flour, 25 g cornflour and 15 g tapioca starch.',
    'Rice flour provides body, cornflour softens the crumb and tapioca adds elasticity.',
    'Whisk the powders together before adding liquids. Use the individual weights in each recipe.',
    'The base contains no raising agent or gum. Add only those listed for the selected recipe.'
  ],
  'icing-sugar' => [
    'icing', 'Icing sugar',
    'Finely powdered sugar',
    'Sweetens fillings and fudge, and dusts the finished babka.',
    'Finely ground sugar may include a little starch to prevent clumping.',
    'Its fine texture gives the filling a smooth finish.',
    'Mix into the whipped fats at low speed before beating until light.',
    'Keep dry and sift out any hard lumps before mixing.'
  ],
  'plain-flour' => [
    'flour', 'Plain flour',
    'Wheat flour',
    'Forms the structure of cookies, bars and bread dough.',
    'Wheat flour contains starch and gluten-forming proteins.',
    'Moisture binds the flour into a dough that can be shaped.',
    'Spoon into the cup and level the top without packing down.',
    'Choose plain or all-purpose flour. Self-raising flour includes extra raising agents.'
  ],
  'rice-milk' => [
    'rice', 'Rice milk',
    'Plant milk',
    'A mild alternative to soya or almond milk in dough, brownies and fudge.',
    'Rice drinks contain water and carbohydrates from rice.',
    'The thin consistency distributes easily through the dough.',
    'Use the listed milk amount once, choosing rice in place of almond or soya.',
    'Choose an unflavoured drink and check whether sugar has been added.'
  ],
  'salt' => [
    'salt', 'Salt',
    'Seasoning',
    'Balances sweetness in dough, batter and pastry.',
    'Table salt consists mainly of sodium chloride.',
    'Fine grains disperse evenly in a small batch.',
    'Level the spoon and mix with the flour and cocoa.',
    'Use fine salt for the recorded spoon measure. Coarse flakes pack differently.'
  ],
  'soya-milk' => [
    'milk', 'Soya milk',
    'Plant milk',
    'Adds moisture to dough, brownies and chocolate fudge.',
    'Soya drinks provide water and soya protein.',
    'A plain drink moistens the mixture without adding another flavour.',
    'Use one of the listed milk options for the full amount.',
    'Shake the carton first and follow its instructions after opening.'
  ],
  'sugar' => [
    'sugar', 'Sugar',
    'Granulated sugar',
    'Sweetens dough and batter and helps cookie edges crisp.',
    'Granulated sugar is primarily sucrose.',
    'The crystals affect spread and texture as the biscuits bake.',
    'Combine with the other dry ingredients in the food processor.',
    'Keep in a dry container. Reserve the finer icing sugar for the filling.'
  ],
  'vanilla-extract' => [
    'vanilla', 'Vanilla extract',
    'Flavouring',
    'Flavours cookies, bars, fudge and babka dough.',
    'Extract carries aromatic compounds from vanilla beans in a liquid base.',
    'Its aroma softens the bitter edge of cocoa.',
    'Measure the dough and filling portions separately. Add the second portion with the icing sugar.',
    'Choose pure extract for the book version and keep the bottle tightly closed.'
  ],
  'margarine' => [
    'margarine', 'Margarine', 'Fat',
    'Adds fat to dough, batter and fillings.',
    'A blend of oils and water. The fat content varies by product.',
    'A firm block holds its shape better than a soft spread.',
    'Use a full-fat block for baking. For vegan recipes choose a block labelled vegan.',
    'Soften for creaming or chill for pastry. Store as directed on the pack.'
  ],
  'vegetable-shortening' => [
    'shortening', 'Vegetable shortening',
    'Solid vegetable fat',
    'Gives the whipped filling enough body to hold its shape.',
    'Shortening is mostly fat, with less water than margarine.',
    'It traps air when beaten and gives the filling a light texture.',
    'Beat with the filling portion of margarine before adding the icing sugar.',
    'Look for non-hydrogenated shortening and store as directed on the pack.'
  ],
  'xanthan-gum' => [
    'xanthan', 'Xanthan gum',
    'Binder',
    'Binds gluten-free cookie dough and crumb cake batter.',
    'A carbohydrate produced by fermentation that thickens liquids.',
    'A small amount helps the gluten-free dough hold together.',
    'Mix evenly with the gluten-free flour blend before adding the liquids. Omit for plain wheat flour.',
    'Use a level measuring spoon and keep the powder dry.'
  ],
  'lemon-juice' => ['juice', 'Lemon juice', 'Fruit juice', 'Gives the lemon filling its tang.', 'Contains water and citric acid.', 'Balances the sweetness of the filling.', 'Strain out pips before measuring.', 'Zest fresh lemons before squeezing them.'],
  'lemon-zest' => ['zest', 'Lemon zest', 'Fruit peel', 'Flavours lemon bars and tea cookies.', 'The yellow peel contains aromatic oils.', 'Gives a fresh citrus aroma.', 'Grate the yellow part only and stir in off the heat.', 'Wash and dry the lemons before zesting.'],
  'natural-food-colouring' => ['colour', 'Natural food colouring', 'Decoration', 'Optional colour for icing and lemon bars.', 'Pigments and carriers vary by product.', 'A few drops can tint a whole batch.', 'Add gradually. Use yellow for lemon bars.', 'Choose a suitable vegan colouring.'],
  'white-vinegar' => ['vinegar', 'White vinegar', 'Vinegar', 'Adds acidity to cake batter.', 'A dilute solution of acetic acid.', 'Reacts with bicarbonate of soda.', 'Whisk into the wet ingredients.', 'Use food-grade white vinegar or apple cider vinegar.'],
  'apple-cider-vinegar' => ['cider', 'Apple cider vinegar', 'Vinegar', 'An alternative to white vinegar in cake batter.', 'Made from fermented apple juice.', 'Provides acidity for the raising agents.', 'Measure once in place of white vinegar.', 'Keep tightly closed.'],
  'water' => ['water', 'Water', 'Liquid', 'Hydrates cookie dough and thins icing.', 'Adds moisture without fat.', 'Helps dry crumbs come together.', 'Add gradually when a range is given.', 'Use fresh drinking water.'],
  'cookie-icing' => ['cookie-icing', 'Cookie icing', 'Decoration', 'Coats cooled cookies.', 'A sugar-based finish.', 'Sets over the surface.', 'Spread on a rack and let excess drip off.', 'See page 238 for the book’s recipe.'],
  'sprinkles' => ['sprinkles', 'Sprinkles', 'Decoration', 'Finish iced animal cookies.', 'Small decorative pieces.', 'Add colour and crunch.', 'Apply before the icing sets.', 'Choose a suitable vegan variety.'],
  'brown-sugar' => ['brown', 'Brown sugar', 'Sugar', 'Sweetens cookies, bars and babka.', 'Sugar with molasses.', 'Adds moisture and caramel flavour.', 'Break up lumps before mixing.', 'Seal tightly to prevent drying.'],
  'chocolate-chips' => ['chips', 'Chocolate chips', 'Chocolate', 'Dairy-free semisweet chocolate pieces.', 'Contain cocoa solids and sugar.', 'Melt into fudge or remain in pockets in cookies.', 'Stir gently when melting.', 'Choose dairy-free semisweet chips.'],
  'peanut-butter' => ['peanut', 'Peanut butter', 'Nut butter', 'Binds the fudge layer and flavours cookies.', 'Ground peanuts.', 'Creamy varieties give smooth fudge.', 'Use creamy or crunchy for cookies.', 'Stir separated oil back in before measuring.'],
  'peanuts' => ['peanuts', 'Peanuts', 'Legume', 'Add crunch to cookies and fudge.', 'Peanut kernels contain oil and protein.', 'Roasting deepens the flavour.', 'Chop roasted peanuts for the fudge.', 'Store airtight.'],
  'walnuts' => ['walnuts', 'Walnuts', 'Nut', 'Add texture to bars and brownies.', 'Oil-rich kernels.', 'Their slight bitterness balances sweet fillings.', 'Chop before measuring.', 'Keep cool and sealed.'],
  'pecans' => ['pecans', 'Pecans', 'Nut', 'Optional addition to chocolate chip cookies.', 'Oil-rich kernels.', 'Give a buttery crunch.', 'Chop before measuring.', 'Keep cool and sealed.'],
  'cornflour' => ['cornflour', 'Cornflour', 'Starch', 'Softens cookies and thickens lemon filling.', 'Maize starch, called cornstarch in the book.', 'Lightens the crumb.', 'Whisk through the flour.', 'Choose fine white starch.'],
  'arrowroot' => ['arrowroot', 'Arrowroot', 'Starch', 'Alternative to cornflour.', 'Fine root starch.', 'Disperses through the flour.', 'Use the stated amount instead of cornflour.', 'Store dry and sealed.'],
  'canned-coconut-milk' => ['coconut', 'Canned coconut milk', 'Plant milk', 'Forms the fudge bar filling.', 'Coconut extract and water.', 'Can separate into cream and liquid.', 'Mix thoroughly before measuring.', 'Use canned coconut milk.'],
  'baking-powder' => ['powder', 'Baking powder', 'Raising agent', 'Raises blondies and brownies.', 'Contains a base and an acid.', 'Produces bubbles in batter.', 'Whisk evenly through the flour.', 'Keep dry and check freshness.'],
  'ground-cinnamon' => ['cinnamon', 'Ground cinnamon', 'Spice', 'Flavours blondies and babka.', 'Ground aromatic bark.', 'Adds a warm fragrance.', 'Measure separately for filling and topping.', 'Keep sealed away from heat.'],
  'dark-rum' => ['rum', 'Dark rum', 'Spirit', 'Optional flavouring for blondies.', 'Distilled from sugar cane products.', 'Adds caramel notes.', 'Beat in with the vanilla.', 'Use dark rum, or omit both.'],
  'bourbon' => ['bourbon', 'Bourbon', 'Spirit', 'Alternative to dark rum in blondies.', 'A grain whiskey.', 'Adds oak and vanilla notes.', 'Use in place of rum.', 'Optional in blondies.'],
  'active-dry-yeast' => ['yeast', 'Active dry yeast', 'Raising agent', 'Leavens babka dough.', 'Dried yeast granules.', 'Produces gas as the dough rises.', 'One packet in the book equals 2¼ tsp.', 'Check the packet size and date.'],
  'canola-oil' => ['oil', 'Rapeseed oil', 'Plant oil', 'Greases the babka tin and adds moisture to cakes.', 'Rapeseed oil.', 'A thin coating helps release the loaf.', 'Measure for the cake batter or brush over a tin for greasing.', 'Choose a neutral oil.'],
];
require __DIR__ . '/susan-over.php';
require __DIR__ . '/be-ro.php';
require __DIR__ . '/be-ro-vegan.php';
require __DIR__ . '/everything-vegan.php';
// The older Susan Over ingredient link shares the wholemeal flour record.
if (in_array($slug,['spread','baking-margarine','vegan-margarine'],true)) $slug='margarine';
if ($slug === 'wholemeal') $slug = 'wholemeal-flour';
if ($slug !== '' && !isset($records[$slug])) {
  http_response_code(404);
  exit;
}
$aliases = ['soda'=>'baking soda', 'icing'=>'powdered sugar', 'flour'=>'all-purpose flour', 'milk'=>'soy milk', 'plant-milk'=>'soy milk soya milk', 'blend'=>'gluten free flour', 'xanthan'=>'gluten free binder'];
$headings = ['Nutrition & composition', 'Culinary characteristics', 'Uses & preparation', 'Selection, storage & considerations'];
$escape = static fn(string $text): string => htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
// Each ingredient row gives its library key, first method step, amount, unit,
// optional qualifier and optional upper amount. An empty unit means unmeasured.
// Set toTry on untested recipes. Remove it after trying the recipe.
// Recipe components (for editors and ChatGPT): use the component recipe slug
// as the ingredient key in $records and in each parent group. Write the full
// component title in steps and notes. Links are automatic. See the handbook.
// Keep each tip in one place. Use [['Action', 'Other action'], 'Short label', 'Advice']
// in tips. Match step headings exactly. Use note for general guidance without a step.
$doughStorage = 'The book gives up to one week in the fridge or one month in the freezer for the dough.';
$recipes = [
  'agave-sweetened-chocolate-cake' => [
    'type' => 'Cake', 'title' => 'Agave-Sweetened Chocolate Cake', 'pages' => '186', 'toTry' => true,
    'yield' => 'One 9-inch round layer. Bake for 30–35 minutes. Double the batch for two layers.',
    'xanthan' => 0.75,
    'groups' => [
      'Cake' => [
        ['flour', 2, 1.5, 'cup'],
        ['cocoa', 2, 1/3, 'cup'],
        ['soda', 3, 1, 'tsp'],
        ['salt', 3, 0.5, 'tsp'],
        ['agave', 4, 1, 'cup'],
        ['milk', 4, 0.75, 'cup'],
        ['oil', 4, 0.5, 'cup'],
        ['vinegar', 5, 2, 'tbsp'],
        ['vanilla', 5, 2, 'tsp'],
        ['creme-anglaise', 0, 0, '', ', optional for serving'],
      ],
    ],
    'steps' => [
      ['Prepare the tin', 'Heat the oven to 350°F (about 180°C). Lightly grease a 9-inch round cake tin and line its base with baking parchment.'],
      ['Mix the dry ingredients', 'Whisk the flour and cocoa together in a large bowl.'],
      ['Add the raising agent', 'Whisk in the bicarbonate of soda and salt.'],
      ['Mix the wet ingredients', 'In a separate bowl, whisk the agave syrup with the plant milk and oil.'],
      ['Add the flavourings', 'Whisk in the vinegar and vanilla.'],
      ['Combine', 'Pour the wet mixture into the dry ingredients. Whisk just until combined, then spread the batter evenly in the tin.'],
      ['Bake', 'Bake for 30–35 minutes, rotating the tin halfway through. A skewer inserted in the centre should come out dry with a few crumbs.'],
      ['Cool', 'Leave the cake to cool completely before turning it out.'],
    ],
    'tips' => [
      [['Prepare the tin'], 'Cupcake timings', 'For about 17 cupcakes per batch, bake for 16–18 minutes.'],
      [['Cool'], 'Serving ideas', 'Serve the cake with your favourite frosting or Crème Anglaise and fresh berries.'],
    ],
    'note' => '',
  ],
  'animal-cookies' => [
    'type' => 'Biscuit', 'title' => 'Animal Cookies', 'pages' => '75',
    'yield' => 'About 60 one-inch cookies. Bake for 8–10 minutes.',
    'xanthan' => 0.25,
    'groups' => [
      'Cookies' => [
        ['flour', 2, 1.25, 'cup'],
        ['sugar', 2, 0.5, 'cup'],
        ['soda', 2, 0.25, 'tsp'],
        ['margarine', 3, 0.5, 'cup'],
        ['water', 3, 1, 'tbsp', '', 2],
        ['vanilla', 3, 0.5, 'tsp'],
      ],
      'Decoration' => [
        ['cookie-icing', 7, 0, ''],
        ['sprinkles', 8, 0, ''],
      ],
    ],
    'steps' => [
      ['Prepare the trays', 'Heat the oven to 350°F (about 175°C). Line two or three large trays with baking parchment or silicone mats.'],
      ['Mix the dry ingredients', 'Combine flour, sugar and bicarbonate of soda in a food processor.'],
      ['Pulse the dough', 'Add margarine, vanilla and the smaller amount of water. Pulse until soft, adding the rest of the water only if needed.'],
      ['Roll in two batches', 'Sandwich half the dough between two floured sheets of parchment. Roll to ¼ inch thick and peel away the top sheet.'],
      ['Cut the animals', 'Use a 1-inch cutter. Roll the scraps again and repeat with the remaining dough.'],
      ['Bake and cool', 'Space the cookies ½ inch apart. Bake for 8–10 minutes until the edges are pale gold. Cool on the trays.'],
      ['Ice on a rack', 'Spread Cookie Icing over each cookie with a small offset spatula. Let surplus icing drip down the sides.'],
      ['Decorate', 'Add sprinkles straight away, then leave the icing to set.'],
    ],
    'tips' => [
      [['Pulse the dough'], 'Making dough ahead', $doughStorage],
    ],
    'note' => 'The book refers to Cookie Icing on page 238.',
  ],
  'blondies' => [
    'type' => 'Bar', 'title' => 'Blondies', 'pages' => '51',
    'yield' => '16 two-inch squares. Bake for 25 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Blondies' => [
        ['flour', 2, 1, 'cup'],
        ['powder', 2, 0.75, 'tsp'],
        ['cinnamon', 2, 0.5, 'tsp'],
        ['salt', 3, 0.25, 'tsp'],
        ['margarine', 4, 6, 'tbsp'],
        ['brown', 4, 0.75, 'cup'],
        ['vanilla', 5, 1, 'tbsp'],
        ['rum', 5, 1, 'tbsp', ', optional'],
        ['chips', 6, 0.3333333333333333, 'cup'],
        ['walnuts', 6, 0.3333333333333333, 'cup'],
      ],
    ],
    'steps' => [
      ['Line the tin', 'Heat the oven to 350°F (about 175°C). Lightly grease an 8-inch square tin. Line with baking parchment, leaving enough to lift the slab out.'],
      ['Whisk the flour', 'Combine flour, baking powder and cinnamon in a medium bowl.'],
      ['Season', 'Whisk the salt through the dry ingredients.'],
      ['Beat the margarine', 'With a hand or stand mixer, combine the margarine and brown sugar.'],
      ['Flavour the batter', 'Mix in the vanilla and, if using, dark rum. Gradually beat in the dry mix.'],
      ['Add the pieces', 'Mix in the chocolate chips and chopped walnuts. Pat the thick batter evenly into the tin.'],
      ['Bake', 'Bake for 25 minutes, until the edges are lightly browned.'],
      ['Slice', 'Cool in the tin. Lift out using the paper and cut into 2-inch squares with a sharp knife.'],
    ],
    'tips' => [
      [['Bake'], 'Spreading the batter', 'The batter is thick enough to pat into place.'],
    ],
    'note' => '',
  ],
  'brownies' => [
    'type' => 'Bar', 'title' => 'Brownies', 'pages' => '52',
    'yield' => '24 brownies or 10 oversized bars. Bake for 45 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Brownies' => [
        ['margarine', 2, 0.75, 'cup'],
        ['chips', 2, 1.5, 'cup'],
        ['sugar', 3, 2, 'cup'],
        ['flour', 3, 1.5, 'cup'],
        ['cocoa', 3, 0.5, 'cup'],
        ['powder', 4, 1.5, 'tsp'],
        ['salt', 4, 0.5, 'tsp'],
        ['milk', 6, 0.5, 'cup'],
        ['vanilla', 6, 1, 'tbsp'],
        ['walnuts', 7, 0.5, 'cup', ', optional'],
      ],
    ],
    'steps' => [
      ['Prepare the tin', 'Heat the oven to 350°F (about 175°C). Grease a 9 × 13-inch tin lightly and line with parchment, leaving an overhang.'],
      ['Melt the chocolate', 'Melt margarine and chocolate chips together in a double boiler or microwave. Whisk smooth and set aside.'],
      ['Combine the dry ingredients', 'Put sugar, flour and cocoa in the bowl of a stand mixer.'],
      ['Mix on low', 'Add baking powder and salt. Mix until evenly distributed.'],
      ['Make the crumb', 'Mix in the melted chocolate mixture until crumbly.'],
      ['Beat until smooth', 'Add the plant milk and vanilla. Beat on medium-high for 30 seconds, pausing once to scrape the bowl.'],
      ['Fill the tin', 'Spread the mixture evenly. Scatter over chopped walnuts if using.'],
      ['Bake', 'Bake for 45 minutes. The book describes a slightly moist, soft centre at this stage.'],
      ['Cool and cut', 'Cool completely. Lift out by the parchment, trim off hard edges and cut into 24 brownies or 10 large bars.'],
    ],
    'tips' => [
      [['Cool and cut'], 'Storing brownies', 'Refrigerate until serving.'],
    ],
    'note' => '',
  ],
  'chloe-os' => [
    'type' => 'Biscuit', 'title' => 'Chloe O’s', 'pages' => '65–67',
    'yield' => 'About 18 chocolate sandwich biscuits with vanilla filling. Chill for 1 hour and bake for 12–14 minutes.',
    'xanthan' => 0.25,
    'groups' => [
      'Biscuits' => [
        ['flour', 1, 1.25, 'cup'],
        ['sugar', 2, 1, 'cup'],
        ['cocoa', 1, 0.5, 'cup'],
        ['salt', 2, 0.25, 'tsp'],
        ['soda', 2, 0.25, 'tsp'],
        ['margarine', 3, 0.5, 'cup'],
        ['milk', 3, 3, 'tbsp'],
        ['vanilla', 3, 1, 'tsp'],
      ],
      'Vanilla filling' => [
        ['shortening', 7, 0.25, 'cup'],
        ['margarine', 7, 0.25, 'cup'],
        ['icing', 8, 2, 'cup'],
        ['vanilla', 8, 1, 'tsp'],
      ],
    ],
    'steps' => [
      ['Start the dry mix', 'Add the flour and cocoa to the food processor.'],
      ['Combine the dry ingredients', 'Add the sugar, salt and bicarbonate of soda. Pulse until the mixture is evenly coloured.'],
      ['Bring the dough together', 'Add the biscuit portion of margarine, your chosen milk and the vanilla. Pulse just until the dough starts to clump.'],
      ['Knead and chill', 'Tip the dough into a bowl and knead briefly to work in any dry patches. Cover and refrigerate for 1 hour.'],
      ['Shape the biscuits', 'Heat the oven to 175°C conventional (350°F). Line two large trays with baking parchment. Roll the dough into balls using 1 heaped tsp each. Space them 7.5 cm apart and flatten to 6 mm thick.'],
      ['Bake and cool', 'Bake for 12–14 minutes. Leave the biscuits on the trays until completely cool.'],
      ['Start the filling', 'Beat the shortening and the remaining margarine together until fluffy.'],
      ['Whip the filling', 'Mix in the icing sugar and vanilla on low speed. Increase to high and beat for 2 minutes.'],
      ['Assemble', 'Spread filling on the flat side of one biscuit. Press a second biscuit gently on top, flat side in. Repeat with the remaining biscuits.'],
    ],
    'tips' => [
      [['Knead and chill'], 'Making dough ahead', $doughStorage],
    ],
    'note' => '',
  ],
  'chocolate-babka' => [
    'type' => 'Bread', 'title' => 'Chocolate Babka', 'pages' => '21–23',
    'yield' => 'Serves 6–8. Allow two rises of about 1½ hours each. Bake for 40–45 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Filling' => [
        ['brown', 1, 0.6666666666666666, 'cup'],
        ['flour', 1, 0.25, 'cup'],
        ['cocoa', 1, 2, 'tbsp'],
        ['cinnamon', 2, 2, 'tsp'],
        ['margarine', 2, 4, 'tbsp', ', at room temperature'],
        ['salt', 2, 0.125, 'tsp'],
      ],
      'Streusel topping (optional)' => [
        ['sugar', 3, 0.25, 'cup'],
        ['flour', 3, 3, 'tbsp'],
        ['cinnamon', 4, 0.5, 'tsp'],
        ['salt', 4, 0.25, 'tsp'],
        ['margarine', 5, 2, 'tbsp', ', at room temperature'],
      ],
      'Dough' => [
        ['flour', 6, 2, 'cup', ', plus extra for rolling'],
        ['sugar', 6, 0.25, 'cup'],
        ['yeast', 7, 2.25, 'tsp', ' (1 packet per batch)'],
        ['salt', 7, 0.5, 'tsp'],
        ['milk', 8, 0.75, 'cup', ', plus extra for brushing'],
        ['margarine', 8, 0.5, 'cup'],
        ['vanilla', 9, 2, 'tsp'],
        ['oil', 11, 0, '', ', for greasing'],
      ],
      'To serve' => [
        ['icing', 18, 0, ''],
      ],
    ],
    'steps' => [
      ['Start the filling', 'Combine brown sugar, flour and cocoa in a medium bowl.'],
      ['Finish the filling', 'Mix in cinnamon, softened margarine and salt. Set aside.'],
      ['Start the optional streusel', 'In a separate bowl, combine the topping sugar and flour.'],
      ['Season the streusel', 'Mix in cinnamon and salt.'],
      ['Form the crumbs', 'Toss in the softened margarine with two forks until the crumbs are the size of small peas.'],
      ['Start the dough', 'Put the dough flour and sugar in a stand mixer fitted with a whisk or paddle.'],
      ['Add the yeast', 'Mix the yeast and salt through the flour.'],
      ['Warm the milk', 'Heat the plant milk with the margarine in a medium saucepan to 110°F (about 43°C).'],
      ['Mix the dough', 'Take the pan off the heat and stir in vanilla. With the mixer on low, gradually add the warm mixture to the dry ingredients.'],
      ['Beat and knead', 'Beat on medium for 10–12 minutes. The dough will be damp and sticky. Knead by hand on a lightly floured surface for 1–2 minutes, adding just enough flour to prevent sticking.'],
      ['First rise', 'Oil a large bowl and turn the dough in it to coat all sides. Cover with a dry tea towel and leave somewhere warm until doubled, about 1½ hours.'],
      ['Prepare the tin', 'Lightly grease an 8½ × 4-inch loaf tin. Line with parchment overhanging both long sides.'],
      ['Roll and fill', 'On a lightly floured surface, roll out a 20 × 12-inch rectangle. Crumble the filling over it, leaving a ½-inch margin. Starting at the short edge nearest you, roll up evenly.'],
      ['Add the first topping', 'Brush with extra plant milk. If using streusel, sprinkle half on top and press gently to help it stick.'],
      ['Twist the loaf', 'Fold the roll in half, twist it once or twice and place it in the tin. Brush with more milk and add any remaining streusel.'],
      ['Second rise', 'Cover with a dry tea towel. Leave somewhere warm for about 1½ hours, until doubled.'],
      ['Bake', 'Remove the cover. Heat the oven to 325°F (about 165°C) and bake uncovered for 40–45 minutes until golden.'],
      ['Serve', 'Cool completely. Lift out using the parchment, dust with icing sugar and slice. Toast leftover slices the next day.'],
    ],
    'tips' => [
      [['First rise', 'Second rise'], 'Rising dough', 'In a cold kitchen, the book suggests warming the oven to 200°F (about 95°C), then switching it off. Let it cool to gently warm before placing the covered bowl inside to rise.'],
      [['Second rise'], 'Overnight preparation', 'To prepare ahead, let the assembled babka rise in its tin. Cover with cling film and refrigerate overnight. Remove the film before baking the following day.'],
    ],
    'note' => '',
  ],
  'chocolate-chip-cookies' => [
    'type' => 'Biscuit', 'title' => 'Chocolate Chip Cookies', 'pages' => '63–64',
    'yield' => 'About 60 cookies, 2½ inches across. Bake for 10–12 minutes.',
    'xanthan' => 0.5,
    'groups' => [
      'Cookies' => [
        ['flour', 2, 2.25, 'cup'],
        ['cornflour', 2, 1, 'tbsp'],
        ['soda', 3, 1, 'tsp'],
        ['salt', 3, 0.75, 'tsp'],
        ['margarine', 4, 1, 'cup'],
        ['brown', 4, 0.75, 'cup'],
        ['sugar', 4, 0.75, 'cup'],
        ['water', 5, 0.25, 'cup'],
        ['vanilla', 5, 1, 'tbsp'],
        ['chips', 6, 1.5, 'cup'],
        ['pecans', 6, 1, 'cup', ', optional'],
      ],
    ],
    'steps' => [
      ['Prepare the trays', 'Heat the oven to 350°F (about 175°C). Line two or three large trays with baking parchment or silicone mats.'],
      ['Combine the flour and starch', 'In a medium bowl, whisk the flour with cornflour.'],
      ['Finish the dry mix', 'Whisk in the bicarbonate of soda and salt. Set aside.'],
      ['Beat the sugars', 'Use a hand or stand mixer to beat the margarine with both sugars.'],
      ['Add the liquids', 'Beat in water and vanilla until fluffy. Gradually beat in the dry mixture.'],
      ['Fold in the chips', 'Add the chocolate chips and optional chopped pecans once the flour is incorporated.'],
      ['Scoop', 'Scoop 1 rounded tbsp of dough per cookie, spacing them about 2 inches apart.'],
      ['Bake and cool', 'Bake for 10–12 minutes until the edges turn golden. Let the cookies cool on their trays.'],
    ],
    'tips' => [
      [['Scoop'], 'Making dough ahead', $doughStorage],
      [['Combine the flour and starch'], 'Cookies in a jar', 'Layer the dry ingredients in a jar and attach the recipe as a gift. Keep the margarine, water and vanilla separate for baking.'],
      [['Scoop'], 'Freezing scoops', 'You can also freeze the dough in individual scoops.'],
    ],
    'note' => '',
  ],
  'chocolate-peanut-butter-fudge' => [
    'type' => 'Fudge', 'title' => 'Chocolate Peanut Butter Fudge', 'pages' => '57',
    'yield' => '16 two-inch squares. Chill for 8 hours or overnight.',
    'xanthan' => 0,
    'groups' => [
      'Peanut butter layer' => [
        ['peanut', 2, 1, 'cup', ', creamy'],
        ['margarine', 2, 1, 'cup'],
        ['vanilla', 3, 1, 'tsp'],
        ['icing', 3, 3, 'cup'],
      ],
      'Chocolate layer' => [
        ['milk', 4, 0.5, 'cup'],
        ['chips', 4, 1.5, 'cup'],
        ['icing', 5, 1.5, 'cup'],
        ['cocoa', 5, 2, 'tbsp'],
        ['peanuts', 6, 0.5, 'cup', ', roasted and chopped'],
      ],
    ],
    'steps' => [
      ['Line the tin', 'Cover the base and sides of an 8-inch square tin with foil. Leave plenty hanging over the edges.'],
      ['Melt the peanut butter', 'Whisk creamy peanut butter and margarine in a medium saucepan over low heat until smooth.'],
      ['Press in the first layer', 'Off the heat, whisk in vanilla. Transfer to a stand mixer, beat in the icing sugar and press into the tin.'],
      ['Melt the chocolate', 'Whisk plant milk and chocolate chips together over low heat in a medium saucepan until smooth.'],
      ['Beat the fudge', 'Mix the remaining icing sugar with cocoa in the stand mixer. Beat in the melted chocolate mixture until smooth.'],
      ['Finish the layers', 'Spread over the peanut butter layer. Sprinkle with chopped roasted peanuts and press gently.'],
      ['Chill', 'Cover tightly with foil. Refrigerate for 8 hours or overnight.'],
      ['Serve', 'Bring to room temperature and cut into 2-inch squares.'],
    ],
    'tips' => [
      [['Chill'], 'Setting the fudge', 'Allow time for the fudge to set before slicing.'],
    ],
    'note' => '',
  ],
  'cookie-icing' => [
    'type' => 'Icing', 'title' => 'Cookie Icing', 'pages' => '238',
    'yield' => 'About 1 cup.',
    'xanthan' => 0,
    'groups' => [
      'Icing' => [
        ['margarine', 1, 1/3, 'cup', ', melted'],
        ['icing', 1, 3, 'cup'],
        ['water', 2, 4, 'tbsp', '', 5],
        ['colour', 3, 0, '', ', optional'],
      ],
    ],
    'steps' => [
      ['Mix the base', 'Whisk the melted margarine and icing sugar together in a medium bowl.'],
      ['Adjust the consistency', 'Whisk in the water 1 tbsp at a time, stopping when the icing is smooth and spreadable.'],
      ['Tint if desired', 'Whisk in a few drops of natural food colouring.'],
    ],
    'tips' => [
      [['Tint if desired'], 'Decorating cookies', 'Spread over cooled cookies and add edible decorations before the icing sets.'],
    ],
    'note' => '',
  ],
  'double-crust-fudge-bars' => [
    'type' => 'Bar', 'title' => 'Double-Crust Fudge Bars', 'pages' => '61',
    'yield' => '16 two-inch bars. Bake for 35 minutes, then chill for 8 hours or overnight.',
    'xanthan' => 0,
    'groups' => [
      'Shortbread crust' => [
        ['flour', 2, 2, 'cup'],
        ['margarine', 3, 1, 'cup'],
        ['sugar', 2, 0.5, 'cup'],
        ['salt', 2, 0.5, 'tsp'],
      ],
      'Filling' => [
        ['coconut', 4, 0.75, 'cup', ', mixed well before measuring'],
        ['chips', 4, 2, 'cup'],
        ['sugar', 4, 0.25, 'cup'],
        ['walnuts', 5, 0.5, 'cup', ', optional'],
      ],
    ],
    'steps' => [
      ['Prepare the tin', 'Heat the oven to 350°F (about 175°C). Lightly grease an 8-inch square tin and line with parchment, leaving an overhang.'],
      ['Start the crust', 'Put the flour, sugar and salt in a food processor.'],
      ['Make the shortbread', 'Add the margarine and pulse to crumbs. For one batch, reserve 1 cup for the topping. Press the rest into the tin.'],
      ['Melt the filling', 'Stir coconut milk, chocolate chips and the filling sugar in a medium saucepan over low heat until the chocolate melts.'],
      ['Add the nuts', 'Take off the heat and stir in the chopped walnuts if using.'],
      ['Top the bars', 'Pour the filling onto the unbaked crust. Scatter the reserved crumbs over it, leaving some larger clusters.'],
      ['Bake and chill', 'Bake for 35 minutes. Cool, then refrigerate for 8 hours or overnight.'],
      ['Cut', 'Use the parchment to lift out the set slab. Cut into 2-inch squares with a sharp knife.'],
    ],
    'tips' => [
      [['Melt the filling'], 'Measuring coconut milk', 'Mix the contents of the coconut milk tin thoroughly before measuring.'],
    ],
    'note' => '',
  ],
  'lemon-bars' => [
    'type' => 'Bar', 'title' => 'Lemon Bars', 'pages' => '49–50',
    'yield' => '16 two-inch bars. Bake the crust for 18 minutes and the filled bars for 15 minutes. Chill for 8 hours or overnight.',
    'xanthan' => 0,
    'groups' => [
      'Shortbread crust' => [
        ['margarine', 3, 0.5, 'cup'],
        ['flour', 2, 1.5, 'cup'],
        ['sugar', 2, 1/3, 'cup'],
        ['salt', 2, 0.25, 'tsp'],
      ],
      'Filling' => [
        ['milk', 5, 1, 'cup', ', divided equally'],
        ['cornflour', 5, 6, 'tbsp'],
        ['flour', 5, 0.25, 'cup'],
        ['sugar', 6, 2, 'cup'],
        ['juice', 6, 2/3, 'cup'],
        ['zest', 8, 2, 'tbsp', ' (about 2 lemons per batch)'],
        ['colour', 8, 0, '', ', yellow, optional'],
      ],
      'To serve' => [['icing', 11, 0, '']],
    ],
    'steps' => [
      ['Prepare the tin', 'Heat the oven to 350°F (about 175°C). Lightly grease an 8-inch square tin. Line it with parchment, leaving an overhang, and lightly grease the paper.'],
      ['Start the shortbread', 'Put the crust flour, sugar and salt in a food processor.'],
      ['Make the base', 'Add the margarine and pulse until crumbly. Press the mixture into the tin.'],
      ['Bake the crust', 'Bake for 18 minutes, then take the tin out and let the crust cool.'],
      ['Mix the thickener', 'In a small bowl, whisk half the plant milk with the cornflour and the filling flour until smooth. Set aside.'],
      ['Heat the lemon mixture', 'Bring the remaining milk, filling sugar and lemon juice to the boil in a medium saucepan.'],
      ['Thicken', 'Turn the heat down to medium. Gradually whisk in the starch mixture. Keep whisking for about 5 minutes until as thick as pudding.'],
      ['Add the zest', 'Take the pan off the heat. Stir in the zest and optional yellow colouring.'],
      ['Bake the bars', 'Pour the filling over the cooled shortbread and bake for 15 minutes.'],
      ['Cool and chill', 'Let the bars cool, then refrigerate for 8 hours or overnight.'],
      ['Cut and dust', 'Once set, use the paper to lift the slab out. Cut into 2-inch squares with a sharp knife and sift icing sugar over them.'],
    ],
    'tips' => [
      [['Mix the thickener', 'Heat the lemon mixture'], 'Dividing the milk', 'For one batch, use ½ cup of milk in the starch mixture and the other ½ cup in the saucepan.'],
    ],
    'note' => '',
  ],
  'lemon-thyme-tea-cookies' => [
    'type' => 'Biscuit', 'title' => 'Lemon Thyme Tea Cookies', 'pages' => '79', 'toTry' => true,
    'yield' => '25 small squares. Bake for 20 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Cookies' => [
        ['flour', 2, 1.75, 'cup'],
        ['icing', 2, 0.5, 'cup'],
        ['salt', 2, 0.25, 'tsp'],
        ['thyme', 3, 2, 'tsp', ', chopped'],
        ['zest', 3, 4, 'tbsp', ' (about 4 lemons per batch)'],
        ['margarine', 4, 0.75, 'cup'],
      ],
    ],
    'steps' => [
      ['Prepare the tin', 'Heat the oven to 350°F (about 180°C). Lightly grease an 8-inch square tin and line it with baking parchment, leaving enough overhang to lift the cookies out.'],
      ['Mix the base', 'Put the flour, icing sugar and salt in a food processor.'],
      ['Add the aromatics', 'Add the chopped thyme and lemon zest. Pulse to distribute them evenly.'],
      ['Make the dough', 'Pulse in the margarine until the mixture is evenly crumbly.'],
      ['Press into the tin', 'Press the dough firmly into the tin and smooth the surface.'],
      ['Bake', 'Bake for 20 minutes until the edges are just beginning to brown.'],
      ['Cool and cut', 'Cool in the tin. Lift out using the parchment and cut into 25 squares with a sharp knife.'],
    ],
    'tips' => [
      [['Add the aromatics'], 'Removing thyme leaves', 'Hold the tip of each thyme sprig and run your thumb and forefinger against the direction of growth to strip the leaves onto a chopping board.'],
    ],
    'note' => '',
  ],
  'new-york-style-crumb-cake' => [
    'type' => 'Cake', 'title' => 'New York–Style Crumb Cake', 'pages' => '15–16',
    'yield' => 'One 8-inch square cake. Bake for about 40 minutes.',
    'xanthan' => 0.5, 'gumGroup' => 'Cake',
    'groups' => [
      'Crumb topping' => [
        ['flour', 1, 1.25, 'cup'],
        ['sugar', 1, 1/3, 'cup'],
        ['brown', 1, 1/3, 'cup'],
        ['cinnamon', 2, 2, 'tsp'],
        ['salt', 2, 0.25, 'tsp'],
        ['margarine', 3, 0.5, 'cup', ', melted'],
      ],
      'Cake' => [
        ['flour', 5, 1.25, 'cup'],
        ['sugar', 5, 0.5, 'cup'],
        ['soda', 6, 1, 'tsp'],
        ['powder', 6, 0.5, 'tsp'],
        ['salt', 6, 0.25, 'tsp'],
        ['milk', 7, 0.5, 'cup'],
        ['oil', 7, 0.5, 'cup'],
        ['vinegar', 8, 1, 'tsp'],
        ['vanilla', 8, 1, 'tsp'],
      ],
      'To serve' => [['icing', 12, 0, '']],
    ],
    'steps' => [
      ['Start the topping', 'In a medium bowl, mix the topping flour with both sugars.'],
      ['Season the crumbs', 'Stir in the cinnamon and salt.'],
      ['Toss with two forks', 'Add melted margarine and toss lightly to form crumbs the size of small peas.'],
      ['Prepare the tin', 'Heat the oven to 325°F (about 165°C). Lightly grease an 8-inch square tin.'],
      ['Start the cake', 'Whisk the cake flour and sugar together in a large bowl.'],
      ['Add the raising agents', 'Whisk in bicarbonate of soda, baking powder and salt.'],
      ['Combine the liquids', 'Whisk the plant milk and oil in a separate bowl.'],
      ['Flavour the mixture', 'Whisk in the vinegar and vanilla.'],
      ['Make the batter', 'Pour the wet mixture into the dry ingredients. Whisk only until combined.'],
      ['Top the cake', 'Pour the batter into the tin and scatter the crumbs evenly over it.'],
      ['Bake', 'Allow about 40 minutes. A cocktail stick inserted in the centre should come out dry with just a few crumbs attached.'],
      ['Finish', 'Cool the cake before dusting with icing sugar.'],
    ],
    'tips' => [
      [['Top the cake'], 'Preparing overnight', 'To make ahead, assemble the batter and topping in the tin. Cover with cling film and refrigerate overnight. Remove the film and bake the next morning.'],
    ],
    'note' => '',
  ],
  'peanut-butter-cookies' => [
    'type' => 'Biscuit', 'title' => 'Peanut Butter Cookies', 'pages' => '73',
    'yield' => 'About 22 three-inch cookies. Bake for 12–14 minutes.',
    'xanthan' => 0.25,
    'groups' => [
      'Cookies' => [
        ['flour', 2, 1.25, 'cup'],
        ['soda', 2, 0.75, 'tsp'],
        ['salt', 2, 0.5, 'tsp'],
        ['peanut', 3, 0.75, 'cup', ', creamy or crunchy'],
        ['margarine', 3, 0.5, 'cup'],
        ['brown', 3, 1, 'cup'],
        ['vanilla', 4, 2, 'tsp'],
        ['water', 4, 1, 'tbsp'],
      ],
      'Optional additions' => [
        ['chips', 5, 0, ''],
        ['peanuts', 5, 0, '', ', chopped'],
      ],
    ],
    'steps' => [
      ['Prepare the trays', 'Heat the oven to 350°F (about 175°C). Line two or three large trays with parchment or silicone mats.'],
      ['Whisk the dry mix', 'Combine the flour, bicarbonate of soda and salt in a medium bowl.'],
      ['Beat the peanut butter', 'Use a hand or stand mixer to combine peanut butter, margarine and brown sugar.'],
      ['Mix the dough', 'Beat in vanilla and water until fluffy. Slowly work in the dry mix. If needed, add extra water 1 tbsp at a time.'],
      ['Choose any extras', 'For extra texture, fold in chocolate chips or chopped peanuts if you like.'],
      ['Portion', 'Scoop about 2 tbsp of dough per cookie, leaving 4 inches between scoops.'],
      ['Score a grid', 'Roll the back of a fork gently across each scoop. Turn the fork a quarter turn and repeat across the first marks.'],
      ['Bake and cool', 'Bake for 12–14 minutes until the edges brown lightly. Cool on the trays.'],
    ],
    'tips' => [
      [['Mix the dough'], 'Making dough ahead', $doughStorage],
      [['Choose any extras'], 'Optional extras', 'The optional additions are suggestions in the introduction. No amounts are specified.'],
    ],
    'note' => '',
  ],
  'sugar-cookies' => [
    'type' => 'Biscuit', 'title' => 'Sugar Cookies', 'pages' => '89',
    'yield' => 'About 24 three-inch cookies. Bake for 10–12 minutes.',
    'xanthan' => 0.5,
    'groups' => [
      'Cookies' => [
        ['flour', 2, 2.5, 'cup'],
        ['sugar', 2, 1, 'cup', ', plus extra for sprinkling'],
        ['soda', 2, 0.5, 'tsp'],
        ['margarine', 3, 1, 'cup'],
        ['water', 3, 3, 'tbsp', '', 4],
        ['vanilla', 3, 1, 'tsp'],
      ],
      'Decoration' => [
        ['cookie-icing', 8, 0, '', ', optional'],
      ],
    ],
    'steps' => [
      ['Prepare the trays', 'Heat the oven to 350°F (about 175°C). Line two or three large trays with parchment or silicone mats.'],
      ['Start the dough', 'Combine the flour, sugar and bicarbonate of soda in a food processor.'],
      ['Pulse until soft', 'Add margarine, vanilla and the smaller amount of water. Pulse to a soft dough, adding the remaining water only if needed.'],
      ['Roll', 'Work with half the dough at a time. Lightly flour the surface and roll to ¼ inch thick.'],
      ['Cut shapes', 'Use a 3-inch cutter. Roll the scraps again and repeat. If the dough softens too much, chill for 10–15 minutes.'],
      ['Arrange', 'Place the shapes ½ inch apart and sprinkle with extra sugar.'],
      ['Bake', 'Bake for 10–12 minutes, until the edges are lightly golden. Cool on the trays.'],
      ['Decorate', 'Once completely cool, decorate with Cookie Icing if desired.'],
    ],
    'tips' => [
      [['Pulse until soft'], 'Making dough ahead', $doughStorage],
      [['Roll'], 'Thawing dough', 'Thaw frozen dough before rolling or scooping.'],
    ],
    'note' => 'The optional Cookie Icing is on page 238.',
  ],
  'baklava' => [
    'type' => 'Pastry', 'title' => 'Baklava', 'pages' => '80',
    'yield' => 'About 28 pieces. Bake for about 45 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Syrup' => [
        ['sugar', 1, 1, 'cup'],
        ['water', 1, 1, 'cup'],
        ['agave', 1, 2, 'tbsp'],
        ['vanilla', 2, 1, 'tsp'],
      ],
      'Filling' => [
        ['walnuts', 3, 0.5, 'cup'],
        ['pistachios', 3, 0.5, 'cup', ', shelled'],
        ['brown', 4, 0.5, 'cup'],
        ['cinnamon', 4, 1, 'tsp'],
      ],
      'Pastry' => [
        ['margarine', 5, 0.5, 'cup', ', melted'],
        ['filo', 6, 454, 'g', ', thawed'],
      ],
    ],
    'steps' => [
      ['Boil the syrup', 'Bring sugar, water and agave syrup to a boil in a saucepan. Cook for 20 minutes over medium-high heat.'],
      ['Cool', 'Take off the heat, stir in vanilla and leave to cool.'],
      ['Prepare the nuts', 'Place the walnuts and pistachios in a food processor.'],
      ['Pulse', 'Add brown sugar and cinnamon. Pulse to a coarse chop.'],
      ['Prepare the tin', 'Heat the oven to 350°F (about 180°C). Brush a 9 × 13-inch rimmed tray with melted margarine.'],
      ['Layer the base', 'Trim the filo to fit. Lay down six sheets, brushing every pair with melted margarine.'],
      ['Build the filling', 'Alternate about ½ cup of filling with two sheets of filo brushed with margarine until the filling is used up.'],
      ['Finish the top', 'Aim for six to eight sheets on top, brushing every pair.'],
      ['Cut and bake', 'Cut diamonds or squares with a sharp knife or pizza cutter. Bake for about 45 minutes until golden.'],
      ['Soak', 'Pour the cooled syrup evenly over the hot pastry. Cool completely uncovered before serving.'],
    ],
    'tips' => [
      [['Layer the base'], 'Preparing filo', 'The book uses 1 lb of filo per batch, approximately 454 g. Thaw according to the packet.'],
    ],
    'note' => '',
  ],
  'lemon-poppy-seed-muffins' => [
    'type' => 'Cupcake', 'title' => 'Lemon Poppy Seed Muffins', 'pages' => '35',
    'yield' => '14 muffins. Bake for about 15 minutes.',
    'xanthan' => 1,
    'groups' => [
      'Muffins' => [
        ['flour', 2, 2, 'cup'],
        ['sugar', 2, 0.75, 'cup'],
        ['powder', 3, 1, 'tsp'],
        ['soda', 3, 0.5, 'tsp'],
        ['salt', 3, 0.5, 'tsp'],
        ['coconut', 4, 1, 'cup'],
        ['oil', 4, 0.5, 'cup'],
        ['juice', 5, 0.25, 'cup'],
        ['zest', 5, 2, 'tbsp'],
        ['extract', 5, 1, 'tbsp'],
        ['poppy', 7, 1, 'tbsp'],
      ],
      'Icing' => [
        ['icing', 10, 1, 'cup'],
        ['juice', 10, 3, 'tsp', '', 4],
        ['water', 10, 1, 'tbsp'],
        ['zest', 11, 1, 'tsp'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 400°F (about 200°C). Line a 12-hole muffin tin and allow for a second batch.'],
      ['Start the dry mix', 'Whisk flour and sugar in a large bowl.'],
      ['Add raising agents', 'Whisk in baking powder, bicarbonate of soda and salt.'],
      ['Mix the liquids', 'Whisk coconut milk and oil in a separate bowl.'],
      ['Add lemon', 'Whisk in lemon juice, zest and extract.'],
      ['Combine', 'Pour the liquids into the dry ingredients and whisk just until combined.'],
      ['Fold', 'Gently fold in the poppy seeds without overmixing.'],
      ['Bake', 'Fill each case two-thirds full. Bake for about 15 minutes until a skewer comes out dry with a few crumbs.'],
      ['Cool', 'Let the muffins cool completely.'],
      ['Mix the icing', 'Stir the icing sugar with water and enough lemon juice for a smooth icing.'],
      ['Finish', 'Stir in the zest and ice the cooled muffins.'],
    ],
    'tips' => [
      [['Mix the icing'], 'Icing instructions', 'The icing method is inferred from the ingredients on page 35.'],
      [['Cool'], 'Freezing muffins', 'Freeze uniced muffins for up to a month. Thaw before icing.'],
    ],
    'note' => '',
  ],
  'single-piecrust' => [
    'type' => 'Pie', 'title' => 'Single Piecrust', 'pages' => '241',
    'yield' => 'One 9-inch piecrust.',
    'xanthan' => 0,
    'groups' => [
      'Dough' => [
        ['flour', 1, 1.25, 'cup', ', plus extra for rolling'],
        ['sugar', 1, 1.5, 'tsp'],
        ['salt', 1, 0.5, 'tsp', ', omit with margarine'],
        ['shortening', 2, 0.5, 'cup'],
        ['water', 3, 5, 'tbsp', ', ice-cold, as needed'],
      ],
    ],
    'steps' => [
      ['Mix', 'Whisk flour and sugar by hand or pulse in a food processor. Include salt only if using shortening.'],
      ['Cut in the fat', 'Use a pastry cutter or short pulses to work the vegetable shortening into the flour until crumbly.'],
      ['Add water', 'Mix with a spoon or pulse, adding ice water 1 tbsp at a time. Stop as soon as the dough holds together, even if water remains.'],
      ['Chill', 'Shape into a disc and wrap it in cling film. Refrigerate until needed.'],
      ['Roll', 'If too firm to roll, leave briefly at room temperature to soften.'],
    ],
    'tips' => [
      [['Mix'], 'Wholemeal variation', 'For a wholemeal variation, replace half the plain flour with wholemeal pastry flour. Avoid overworking the dough.'],
    ],
    'note' => '',
  ],
  'double-piecrust' => [
    'type' => 'Pie', 'title' => 'Double Piecrust', 'pages' => '242',
    'yield' => 'Two 9-inch piecrusts.',
    'xanthan' => 0,
    'groups' => [
      'Dough' => [
        ['flour', 1, 2.5, 'cup', ', plus extra for rolling'],
        ['sugar', 1, 1, 'tbsp'],
        ['salt', 1, 1, 'tsp', ', omit with margarine'],
        ['shortening', 2, 1, 'cup'],
        ['water', 3, 10, 'tbsp', ', ice-cold, as needed'],
      ],
    ],
    'steps' => [
      ['Mix', 'Whisk flour and sugar by hand or pulse in a food processor. Include salt only if using shortening.'],
      ['Cut in the fat', 'Use a pastry cutter or short pulses to work the vegetable shortening into the flour until crumbly.'],
      ['Add water', 'Mix with a spoon or pulse, adding ice water 1 tbsp at a time. Stop as soon as the dough holds together, even if water remains.'],
      ['Chill', 'Shape into two discs and wrap each in cling film. Refrigerate until needed.'],
      ['Roll', 'If too firm to roll, leave briefly at room temperature to soften.'],
    ],
    'tips' => [
      [['Mix'], 'Wholemeal variation', 'For a wholemeal variation, replace half the plain flour with wholemeal pastry flour. Avoid overworking the dough.'],
    ],
    'note' => '',
  ],
  'gluten-free-piecrust' => [
    'type' => 'Pie', 'title' => 'Gluten-Free Piecrust', 'pages' => '243',
    'yield' => 'One 9-inch piecrust. Bake for 15–20 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Crust' => [
        ['oats', 2, 0.5, 'cup'],
        ['almonds', 2, 0.5, 'cup'],
        ['oatmeal', 2, 0.75, 'cup'],
        ['cinnamon', 3, 0.25, 'tsp'],
        ['salt', 3, 0.125, 'tsp'],
        ['maple', 4, 0.25, 'cup'],
        ['oil', 4, 0.25, 'cup'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 350°F (about 180°C). Lightly grease a 9-inch pie tin.'],
      ['Combine', 'Put rolled oats, almonds and oat flour into a food processor.'],
      ['Grind', 'Add cinnamon and salt. Process to a fine meal.'],
      ['Bind', 'Add syrup and oil. Pulse until the wet mixture comes together.'],
      ['Press', 'Press firmly across the base and evenly up the sides with your fingertips.'],
      ['Bake', 'Bake for 15–20 minutes until set in the centre and lightly browned at the edges.'],
    ],
    'tips' => [
      [['Combine'], 'Choosing the oats', 'Use certified gluten-free oats and oat flour. This crust needs no rolling.'],
    ],
    'note' => '',
  ],
  'toasted-coconut' => [
    'type' => 'Topping', 'title' => 'Toasted Coconut', 'pages' => '244',
    'yield' => 'As needed. Toast for 5–10 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Topping' => [
        ['shredded', 2, 0, ''],
      ],
    ],
    'steps' => [
      ['Preheat', 'Heat the oven to 350°F (about 180°C).'],
      ['Spread', 'Distribute shredded coconut evenly across a rimmed baking tray.'],
      ['Toast', 'Bake for 5–10 minutes, turning frequently with a spatula until evenly golden.'],
    ],
    'tips' => [
      [['Toast'], 'Freezing coconut', 'Extra toasted coconut can be frozen for several months.'],
    ],
    'note' => '',
  ],
  'toasted-nuts' => [
    'type' => 'Topping', 'title' => 'Toasted Nuts', 'pages' => '245',
    'yield' => 'As needed. Toast for 8–12 minutes.',
    'xanthan' => 0,
    'groups' => [
      'Nuts' => [
        ['nuts', 2, 0, ''],
      ],
    ],
    'steps' => [
      ['Preheat', 'Heat the oven to 350°F (about 180°C).'],
      ['Spread', 'Arrange the nuts in a single layer on a rimmed tray.'],
      ['Toast', 'Bake for 8–12 minutes until fragrant and lightly browned.'],
      ['Cool', 'Transfer straight to a bowl. The nuts will continue cooking briefly.'],
    ],
    'tips' => [
      [['Toast'], 'Setting a timer', 'Set a timer to help prevent burning.'],
    ],
    'note' => '',
  ],
  'vanilla-frosting' => [
    'type' => 'Icing', 'title' => 'Vanilla Frosting', 'pages' => '239',
    'yield' => 'Enough for 24 cupcakes or a two-layer cake.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['shortening', 1, 1, 'cup'],
        ['icing', 2, 3, 'cup'],
        ['vanilla', 2, 1, 'tsp'],
        ['milk', 3, 3, 'tbsp', '', 5],
      ],
    ],
    'steps' => [
      ['Beat', 'Smooth the shortening with a hand or stand mixer.'],
      ['Sweeten', 'On low speed, gradually beat in icing sugar and vanilla.'],
      ['Adjust', 'Add plant milk 1 tbsp at a time until spreadable.'],
      ['Whip', 'Beat on high for another 2 minutes until fluffy.'],
    ],
    'tips' => [
      [['Beat'], 'Shortening substitute', 'Coconut oil can replace shortening.'],
      [['Whip'], 'Storing frosting', 'Refrigerate for up to two weeks. Soften and beat again before use.'],
    ],
    'note' => '',
  ],
  'fudge-frosting' => [
    'type' => 'Icing', 'title' => 'Fudge Frosting', 'pages' => '240',
    'yield' => 'Enough for 24 cupcakes or a two-layer cake.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['unsweetened', 1, 4, 'oz'],
        ['margarine', 1, 0.5, 'cup'],
        ['icing', 2, 4, 'cup'],
        ['vanilla', 2, 1, 'tsp'],
        ['milk', 3, 5, 'tbsp'],
      ],
    ],
    'steps' => [
      ['Melt', 'Warm unsweetened chocolate and margarine over medium-low heat in a small pan. Whisk smooth.'],
      ['Beat', 'Use a hand or stand mixer to beat in icing sugar and vanilla.'],
      ['Adjust', 'Beat in the milk until spreadable. Add a little extra if needed.'],
      ['Spread', 'Frost the cake or cupcakes immediately before the mixture sets.'],
    ],
    'tips' => [
      [['Melt'], 'Margarine substitute', 'Coconut oil can replace the margarine.'],
    ],
    'note' => '',
  ],
  'vanilla-ice-cream' => [
    'type' => 'Ice cream', 'title' => 'Vanilla Ice Cream', 'pages' => '237',
    'yield' => 'One US quart. Chill for 3 hours before churning.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['coconut', 1, 1, 'can', ' (13.5 oz)'],
        ['almond', 1, 1.5, 'cup'],
        ['agave', 2, 0.75, 'cup'],
        ['oil', 2, 3, 'tbsp'],
        ['vanilla', 3, 1, 'tsp'],
        ['salt', 3, 0.125, 'tsp'],
        ['xanthan', 3, 0.75, 'tsp', ' or guar gum'],
      ],
    ],
    'steps' => [
      ['Combine', 'Pour coconut milk and almond milk into a blender.'],
      ['Sweeten', 'Add agave syrup and oil.'],
      ['Blend', 'Add vanilla, salt and gum. Blend until smooth.'],
      ['Chill', 'Refrigerate for 3 hours.'],
      ['Churn', 'Use an ice cream maker according to its instructions.'],
    ],
    'note' => '',
  ],
  'creme-anglaise' => [
    'type' => 'Custard', 'title' => 'Crème Anglaise', 'pages' => '236',
    'yield' => 'Makes 2 cups. Chill for 3 hours or overnight.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['coconut', 2, 1.5, 'cup', ', stirred before measuring'],
        ['cashews', 1, 1, 'cup'],
        ['maple', 2, 1/3, 'cup'],
        ['vanilla', 3, 1, 'tsp'],
        ['salt', 3, 0.125, 'tsp'],
        ['oil', 4, 3, 'tbsp'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Unless using a high-powered blender, soak raw cashews overnight or boil for 10 minutes, then drain.'],
      ['Combine', 'Add cashews, coconut milk and maple syrup to the blender.'],
      ['Blend', 'Add vanilla and salt and blend until smooth.'],
      ['Finish', 'Blend in the rapeseed oil. Refrigerate for 3 hours or overnight.'],
    ],
    'tips' => [
      [['Finish'], 'Serving ideas', 'Serve with cake or fresh fruit.'],
    ],
    'note' => '',
  ],
  'vanilla-pastry-creme' => [
    'type' => 'Custard', 'title' => 'Vanilla Pastry Crème', 'pages' => '235',
    'yield' => 'About 2 cups. Chill for 3 hours or overnight.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['milk', 1, 0.25, 'cup'],
        ['cornflour', 1, 0.25, 'cup'],
        ['coconut', 2, 1, 'can', ' (13.5 oz)'],
        ['sugar', 2, 0.5, 'cup'],
        ['salt', 2, 0.125, 'tsp'],
        ['vanilla', 4, 1, 'tsp'],
      ],
    ],
    'steps' => [
      ['Mix', 'Whisk the plant milk and starch together until smooth.'],
      ['Heat', 'Bring coconut milk, sugar and salt just to a boil over medium-high heat.'],
      ['Thicken', 'Reduce to medium and slowly whisk in the starch mixture. Cook for about 5 minutes, whisking frequently until very thick.'],
      ['Flavour', 'Remove from the heat and whisk in vanilla.'],
      ['Chill', 'Transfer to a bowl and press food wrap against the surface. Cool, then refrigerate for 3 hours or overnight.'],
    ],
    'tips' => [
      [['Chill'], 'Softening firm crème', 'If too firm, process in small batches until smooth.'],
    ],
    'note' => '',
  ],
  'coconut-whipped-cream' => [
    'type' => 'Icing', 'title' => 'Coconut Whipped Cream', 'pages' => '234',
    'yield' => 'About 1½ cups. Chill for 3 hours or overnight.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['coconut', 2, 1, 'can', ' (13.5 oz), full-fat, chilled and unstirred'],
        ['icing', 3, 2/3, 'cup'],
      ],
    ],
    'steps' => [
      ['Chill', 'Freeze the stand mixer bowl and whisk for 10 minutes.'],
      ['Separate', 'Scoop the solid cream into the cold bowl, leaving all the coconut water behind.'],
      ['Whip', 'Beat with icing sugar for a few minutes until the cream starts to stiffen.'],
      ['Set', 'Cover and refrigerate for 3 hours or overnight.'],
    ],
    'tips' => [
      [['Chill'], 'Keeping the cream cold', 'Work quickly to keep the equipment and cream cold.'],
    ],
    'note' => '',
  ],
  'raspberry-sauce' => [
    'type' => 'Sauce', 'title' => 'Raspberry Sauce', 'pages' => '233',
    'yield' => 'About ¾ cup.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['raspberries', 1, 2, 'cup', ', fresh'],
        ['water', 1, 2, 'tbsp'],
        ['sugar', 2, 0.25, 'cup'],
        ['salt', 2, 0.125, 'tsp'],
        ['juice', 3, 1, 'tsp'],
      ],
    ],
    'steps' => [
      ['Combine', 'Put the berries and water in a saucepan.'],
      ['Simmer', 'Add sugar and salt. Cook over medium heat for about 15 minutes until thick.'],
      ['Finish', 'Remove from heat and stir in lemon juice.'],
      ['Blend', 'Blend until smooth, sieve if desired, then cool and refrigerate.'],
    ],
    'tips' => [
      [['Combine'], 'Frozen berries', 'A 12 oz bag of frozen raspberries can replace the fresh fruit per batch.'],
      [['Blend'], 'Storing sauce', 'Refrigerate for up to five days.'],
    ],
    'note' => '',
  ],
  'peanut-butter-chocolate-chip-milkshake' => [
    'type' => 'Shake', 'title' => 'Peanut Butter Chocolate Chip Milkshake', 'pages' => '227',
    'yield' => 'Serves 2.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['milk', 1, 0.5, 'cup'],
        ['peanut', 1, 0.5, 'cup', ', smooth'],
        ['vanilla-ice-cream', 1, 2, 'cup'],
        ['ice', 2, 1, 'cup'],
        ['chips', 3, 0.5, 'cup'],
      ],
    ],
    'steps' => [
      ['Blend', 'Blend milk, peanut butter and Vanilla Ice Cream until smooth. Add extra milk if needed.'],
      ['Chill', 'Blend in ice until smooth.'],
      ['Finish', 'Add chocolate chips and blend until finely chopped. Serve immediately.'],
    ],
    'tips' => [
      [['Blend'], 'Measuring ice cream', 'One US pint of dairy-free ice cream equals 2 cups.'],
    ],
    'note' => '',
  ],
  'chocolate-raspberry-shake' => [
    'type' => 'Shake', 'title' => 'Chocolate Raspberry Shake', 'pages' => '221',
    'yield' => 'Serves 2.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['milk', 1, 0.75, 'cup'],
        ['raspberries', 1, 1, 'cup', ', frozen'],
        ['chocolateice', 2, 2, 'cup'],
      ],
    ],
    'steps' => [
      ['Combine', 'Put the milk and frozen raspberries into a blender.'],
      ['Blend', 'Add the chocolate ice cream and blend until smooth.'],
      ['Serve', 'Thin with extra milk if needed and serve immediately.'],
    ],
    'tips' => [
      [['Blend'], 'Measuring ice cream', 'One US pint of ice cream equals 2 cups.'],
    ],
    'note' => '',
  ],
  'pupcakes' => [
    'type' => 'Dog treat', 'title' => 'PUPcakes', 'pages' => '',
    'yield' => '12 mini cupcakes for dogs. Bake for 10–12 minutes.', 'xanthan' => 0,
    'groups' => [
      'Ingredients' => [
        ['whole', 2, 1, 'cup'],
        ['soda', 2, 1, 'tsp'],
        ['applesauce', 3, 0.5, 'cup'],
        ['oil', 3, 0.25, 'cup'],
        ['water', 4, 0.25, 'cup'],
        ['cider', 4, 1, 'tbsp'],
        ['carob', 7, 0.75, 'cup'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 350°F (about 180°C). Grease a mini cupcake tin generously.'],
      ['Mix dry ingredients', 'Whisk wholemeal flour and bicarbonate of soda together.'],
      ['Start the wet mix', 'Whisk unsweetened apple sauce and oil separately.'],
      ['Combine', 'Whisk in water and vinegar. Stir into the flour just until combined.'],
      ['Bake', 'Fill each well two-thirds full. Bake for 10–12 minutes until a skewer comes out dry.'],
      ['Cool', 'Leave to cool completely and loosen the edges with a knife before removing.'],
      ['Decorate', 'Gently melt the carob chips. Whisk smooth, spread thinly and allow to set.'],
    ],
    'tips' => [
      [['Prepare'], 'Choosing ingredients', 'These are dog treats. Use dog-friendly carob chips and xylitol-free ingredients. Never substitute chocolate.'],
      [['Decorate'], 'Freezing treats', 'Freeze for up to two months and thaw before serving.'],
      [['Decorate'], 'Melting carob', 'Carob melts quickly. Use medium microwave power and check every 10 seconds, or use a double boiler over medium-low heat. For a glossy finish, the book suggests adding 1 tsp of canola oil before melting.'],
    ],
    'note' => '',
  ],
  'maple-glazed-carrot-cupcakes' => [
    'type' => 'Cupcake', 'title' => 'Maple-Glazed Carrot Cupcakes', 'pages' => '163–165',
    'yield' => '18 cupcakes. Bake for about 20 minutes.', 'xanthan' => 1,
    'groups' => [
      'Cupcakes' => [
        ['flour', 2, 2, 'cup'],
        ['sugar', 2, 1, 'cup'],
        ['powder', 2, 1, 'tsp'],
        ['soda', 2, 0.5, 'tsp'],
        ['salt', 3, 1, 'tsp'],
        ['cinnamon', 3, 1, 'tsp'],
        ['nutmeg', 3, 0.5, 'tsp'],
        ['carrotjuice', 4, 1, 'cup'],
        ['oil', 4, 0.5, 'cup'],
        ['vinegar', 5, 1, 'tbsp'],
        ['vanilla', 5, 1, 'tbsp'],
        ['carrots', 6, 2, 'cup', ', peeled and grated'],
        ['raisins', 6, 1, 'cup'],
      ],
      'Glaze' => [
        ['icing', 8, 1.5, 'cup'],
        ['maple', 8, 3, 'tbsp'],
        ['water', 9, 1, 'tbsp', '', 3],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 350°F (about 180°C). Divide the cases between two cupcake tins.'],
      ['Mix', 'Whisk flour, sugar and raising agents together.'],
      ['Season', 'Add salt, cinnamon and nutmeg.'],
      ['Start the liquids', 'Whisk carrot juice with oil separately.'],
      ['Combine', 'Whisk vinegar and vanilla into the liquids. Stir into the dry mix just until combined.'],
      ['Fold', 'Gently fold in the carrots and raisins.'],
      ['Bake', 'Fill cases two-thirds full. Bake about 20 minutes until a skewer comes out with a few dry crumbs. Cool completely.'],
      ['Glaze', 'Whisk icing sugar with maple syrup.'],
      ['Finish', 'Add water 1 tbsp at a time until smooth. Drizzle over the cakes and let set.'],
    ],
    'tips' => [
      [['Prepare'], 'How many cases', 'The yield says 18 but the directions specify 16 liners. Have extra cases ready. Freeze unglazed cakes for up to a month.'],
    ],
    'note' => '',
  ],
  'chocolate-orange-cupcakes-with-candied-orange-peel' => [
    'type' => 'Cupcake', 'title' => 'Chocolate Orange Cupcakes with Candied Orange Peel', 'pages' => '156–159',
    'yield' => '14 cupcakes. Bake for 16–20 minutes.', 'xanthan' => 0.75,
    'groups' => [
      'Candied peel' => [
        ['orange', 1, 1, 'count'],
        ['water', 2, 1.75, 'cup', ', divided'],
        ['sugar', 3, 0.75, 'cup', ', divided'],
      ],
      'Cupcakes' => [
        ['flour', 5, 1.5, 'cup'],
        ['sugar', 5, 1, 'cup'],
        ['cocoa', 5, 0.5, 'cup'],
        ['powder', 6, 1, 'tsp'],
        ['soda', 6, 0.5, 'tsp'],
        ['salt', 6, 0.25, 'tsp'],
        ['orangejuice', 7, 0.75, 'cup'],
        ['oil', 7, 0.5, 'cup'],
        ['vinegar', 7, 1, 'tbsp'],
        ['vanilla', 8, 1, 'tsp'],
        ['orange', 8, 1, 'count', ', zest only'],
      ],
      'Buttercream' => [
        ['shortening', 10, 0.5, 'cup'],
        ['icing', 10, 1.5, 'cup'],
        ['orangejuice', 10, 2, 'tbsp'],
        ['orangeextract', 11, 1, 'tsp', ', optional'],
      ],
      'Ganache' => [
        ['chips', 12, 1, 'cup'],
        ['coconut', 12, 0.25, 'cup', ', stirred'],
        ['oil', 13, 2, 'tbsp'],
        ['orangeextract', 13, 1, 'tsp', ', optional'],
      ],
    ],
    'steps' => [
      ['Peel', 'Cut thin strips of orange peel with a vegetable peeler.'],
      ['Blanch', 'Boil the peel for 5 minutes in ½ cup of water per batch. Drain and repeat twice with fresh portions of the same size.'],
      ['Candy', 'Boil the peel with the remaining water and one third of the sugar over medium-high heat until the liquid evaporates.'],
      ['Coat', 'Dry on parchment for about 10 minutes. Roll in the rest of the sugar.'],
      ['Prepare', 'Heat the oven to 350°F (about 180°C) and line two tins with 14 cases. Whisk flour, sugar and cocoa together.'],
      ['Mix', 'Whisk in raising agents and salt.'],
      ['Combine liquids', 'Whisk orange juice, oil and vinegar separately.'],
      ['Flavour', 'Add vanilla and zest to the liquids. Whisk into the dry ingredients just until combined.'],
      ['Bake', 'Fill cases two-thirds full and bake 16–20 minutes until a skewer comes out with a few dry crumbs. Cool completely.'],
      ['Beat', 'Beat shortening smooth. Gradually add icing sugar and juice on low until spreadable.'],
      ['Whip', 'Add optional orange extract. Beat on high for 2 minutes.'],
      ['Melt', 'Heat chocolate chips with coconut milk over a double boiler or in the microwave.'],
      ['Glaze', 'Whisk in oil and optional extract until smooth.'],
      ['Fill', 'Use a small round piping tip to inject 2–3 tsp of buttercream into each centre. Spread with ganache and decorate with peel.'],
    ],
    'tips' => [
      [['Blanch', 'Candy'], 'Dividing water and sugar', 'At 1× use ½ cup of water per blanch, then ¼ cup each of water and sugar for the syrup. Freeze unfrosted cakes for one month or candied peel for three months.'],
    ],
    'note' => '',
  ],
  'yoga-cupcakes' => [
    'type' => 'Cupcake', 'title' => 'Yoga Cupcakes', 'pages' => '151–152',
    'yield' => 'About 34 mini cupcakes. Bake for 12–15 minutes.', 'xanthan' => 0.75,
    'groups' => [
      'Cupcakes' => [
        ['flour', 2, 1.5, 'cup'],
        ['sugar', 2, 1, 'cup'],
        ['cocoa', 2, 1/3, 'cup'],
        ['soda', 3, 1, 'tsp'],
        ['salt', 3, 0.5, 'tsp'],
        ['water', 4, 1, 'cup'],
        ['oil', 4, 0.5, 'cup'],
        ['vinegar', 5, 2, 'tbsp'],
        ['vanilla', 5, 1, 'tbsp'],
      ],
      'Frosting' => [
        ['chips', 7, 1, 'cup'],
        ['milk', 7, 3, 'tbsp'],
        ['raspberries', 8, 0, '', ', fresh'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 350°F (about 180°C). Line two mini tins with 34 cases.'],
      ['Mix', 'Whisk flour, sugar and cocoa together.'],
      ['Season', 'Whisk in bicarbonate of soda and salt.'],
      ['Start the liquids', 'Whisk water and oil in a separate bowl.'],
      ['Combine', 'Add vinegar and vanilla. Whisk into the dry mixture just until combined.'],
      ['Bake', 'Fill cases two-thirds full and bake 12–15 minutes until a skewer comes out with a few dry crumbs. Cool completely.'],
      ['Melt', 'Heat chocolate chips with plant milk over a double boiler or in the microwave. Whisk smooth.'],
      ['Decorate', 'Spread a thin layer of frosting on each cake and top with a raspberry.'],
    ],
    'tips' => [
      [['Bake'], 'Freezing cupcakes', 'Freeze unfrosted cakes for up to a month and thaw before decorating.'],
    ],
    'note' => '',
  ],
  'hot-fudge-on-the-bottom-cake' => [
    'type' => 'Cake', 'title' => 'Hot-Fudge-on-the-Bottom Cake', 'pages' => '143',
    'yield' => 'One 8-inch square cake. Bake for 45 minutes.', 'xanthan' => 0.5,
    'groups' => [
      'Cake' => [
        ['flour', 2, 1, 'cup'],
        ['sugar', 2, 0.75, 'cup'],
        ['cocoa', 2, 2, 'tbsp'],
        ['powder', 3, 2, 'tsp'],
        ['salt', 3, 0.125, 'tsp'],
        ['milk', 4, 0.5, 'cup'],
        ['oil', 4, 3, 'tbsp'],
        ['vanilla', 4, 1, 'tsp'],
      ],
      'Fudge' => [
        ['brown', 6, 0.5, 'cup'],
        ['sugar', 6, 0.5, 'cup'],
        ['cocoa', 6, 0.25, 'cup'],
        ['water', 7, 1.5, 'cup', ', boiling'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 350°F (about 180°C). Lightly grease an 8-inch square tin.'],
      ['Mix', 'Whisk flour, sugar and cocoa together.'],
      ['Add', 'Mix in baking powder and salt.'],
      ['Whisk', 'Combine plant milk, oil and vanilla separately.'],
      ['Combine', 'Whisk the liquids into the dry ingredients just until combined. Spread in the tin.'],
      ['Top', 'Mix both sugars with cocoa and sprinkle over the batter.'],
      ['Pour', 'Slowly pour boiling water evenly over the surface without stirring.'],
      ['Bake', 'Bake for 45 minutes. Rest for 25 minutes before serving.'],
    ],
    'tips' => [
      [['Bake'], 'Serving the cake', 'Serve straight from the tin.'],
    ],
    'note' => '',
  ],
  'classic-coconut-layer-cake' => [
    'type' => 'Cake', 'title' => 'Classic Coconut Layer Cake', 'pages' => '121–123',
    'yield' => 'Two 9-inch layers. Double for four layers. Bake for 30–35 minutes.', 'xanthan' => 1.5,
    'groups' => [
      'Cake' => [
        ['flour', 2, 3, 'cup'],
        ['sugar', 2, 2, 'cup'],
        ['soda', 3, 2, 'tsp'],
        ['salt', 3, 1, 'tsp'],
        ['milk', 4, 2, 'cup'],
        ['oil', 4, 1, 'cup', '', 1, 'canola oil'],
        ['vinegar', 5, 0.25, 'cup'],
        ['vanilla', 5, 2, 'tbsp'],
        ['shredded', 6, 1.5, 'cup'],
      ],
      'Finish' => [
        ['vanilla-frosting', 9, 0, ''],
        ['shredded', 10, 2, 'cup'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 350°F (about 180°C). Grease two 9-inch round tins and line the bases.'],
      ['Mix', 'Whisk flour and sugar together.'],
      ['Season', 'Whisk in bicarbonate of soda and salt.'],
      ['Combine liquids', 'In another bowl, whisk the milk with the oil.'],
      ['Flavour', 'Whisk the vinegar and vanilla into the liquids. Add to the dry ingredients and whisk just until combined. Do not overmix.'],
      ['Fold', 'Gently fold in the shredded coconut listed for the batter. Divide evenly between the tins.'],
      ['Bake', 'Bake 30–35 minutes, rotating halfway through. Check for a few dry crumbs on a skewer.'],
      ['Cool', 'Cool completely, loosen the edges with a knife, turn out and remove the parchment.'],
      ['Assemble', 'Trim any domed tops if you want level layers. Put the first layer on a plate or cake board. Tuck strips of baking paper under the edges. Spread generously with Vanilla Frosting, stack the second layer on top, then frost the top generously and cover the sides.'],
      ['Finish', 'Sprinkle the remaining shredded coconut over the top and sides. Pull out the paper strips before serving.'],
    ],
    'tips' => [
      [['Cool'], 'Storage', 'You can freeze the unfrosted layers for up to a month. Thaw before frosting.'],
    ],
    'note' => 'The book offers soya, almond or rice milk and a choice of white or apple cider vinegar.',
  ],
  'coconut-cream-pie' => [
    'type' => 'Pie', 'title' => 'Coconut Cream Pie', 'pages' => '117–118',
    'yield' => 'One 9-inch pie. Chill for 8 hours or overnight.', 'xanthan' => 0,
    'groups' => [
      'Base' => [
        ['single-piecrust', 1, 1, 'batch'],
      ],
      'Filling' => [
        ['milk', 4, 0.25, 'cup'],
        ['cornflour', 4, 0.25, 'cup'],
        ['coconut', 5, 1, 'can', ' (13.5 oz)'],
        ['sugar', 5, 0.5, 'cup'],
        ['salt', 5, 0.125, 'tsp'],
        ['vanilla', 7, 1, 'tsp'],
        ['shredded', 7, 0.5, 'cup'],
      ],
      'Finish' => [
        ['coconut-whipped-cream', 9, 0, ''],
        ['toasted-coconut', 9, 0, ''],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 350°F (about 180°C). Grease a 9-inch pie dish. Use Single Piecrust or a ready-made base.'],
      ['Shape', 'Roll the dough to ⅛ inch thick on a floured surface. Fit into the dish, trim, prick with a fork and freeze for 30 minutes.'],
      ['Bake', 'Bake about 25 minutes until pale gold, shielding darkening edges with foil. Cool completely.'],
      ['Mix', 'Whisk the plant milk and starch until smooth.'],
      ['Heat', 'Bring coconut milk, sugar and salt just to a boil over medium-high heat.'],
      ['Thicken', 'Reduce to medium and slowly whisk in the starch mixture. Continue whisking for about 5 minutes until very thick.'],
      ['Flavour', 'Take off the heat and whisk in vanilla and shredded coconut.'],
      ['Chill', 'Pour into the crust. Cool completely then refrigerate for 8 hours or overnight.'],
      ['Finish', 'Top with Coconut Whipped Cream and garnish with Toasted Coconut.'],
    ],
    'tips' => [
      [['Prepare'], 'Gluten-free base', 'For the gluten-free option follow the Gluten-Free Piecrust recipe instead of the first three steps.'],
    ],
    'note' => '',
  ],
  'banana-bread-cobbler' => [
    'type' => 'Cobbler', 'title' => 'Banana Bread Cobbler', 'pages' => '103',
    'yield' => 'One 8-inch square cobbler. Bake for about 40 minutes.', 'xanthan' => 0,
    'groups' => [
      'Streusel' => [
        ['oats', 2, 1, 'cup'],
        ['brown', 2, 0.75, 'cup'],
        ['flour', 3, 0.5, 'cup'],
        ['margarine', 3, 0.5, 'cup', ', softened'],
      ],
      'Cobbler' => [
        ['flour', 4, 1, 'cup'],
        ['sugar', 4, 2/3, 'cup'],
        ['powder', 5, 1.5, 'tsp'],
        ['salt', 5, 0.5, 'tsp'],
        ['milk', 6, 1, 'cup'],
        ['margarine', 6, 0.5, 'cup', ', melted'],
        ['bananas', 7, 3, 'count', ', ripe and sliced'],
        ['vanilla-ice-cream', 9, 0, '', ', optional'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 375°F (about 190°C). Grease an 8-inch square tin.'],
      ['Start the topping', 'Combine oats and brown sugar.'],
      ['Crumble', 'Mix in flour and softened margarine until crumbly.'],
      ['Start the batter', 'Whisk flour and sugar in a separate bowl.'],
      ['Season', 'Add baking powder and salt.'],
      ['Combine', 'Stir in plant milk and melted margarine just until combined.'],
      ['Layer', 'Pour into the tin. Cover with banana slices and scatter over the streusel.'],
      ['Bake', 'Bake about 40 minutes until golden and a skewer comes out with a few crumbs.'],
      ['Serve', 'Serve warm or at room temperature with optional Vanilla Ice Cream.'],
    ],
    'note' => '',
  ],
  'peach-cobbler' => [
    'type' => 'Cobbler', 'title' => 'Peach Cobbler', 'pages' => '101',
    'yield' => 'Serves 6. Bake for 45 minutes.', 'xanthan' => 0,
    'groups' => [
      'Dough' => [
        ['flour', 1, 1.5, 'cup'],
        ['sugar', 1, 2, 'tbsp', ', plus extra for sprinkling'],
        ['powder', 2, 1.5, 'tsp'],
        ['salt', 2, 0.5, 'tsp'],
        ['oil', 3, 0.25, 'cup'],
        ['milk', 3, 0.5, 'cup', ', plus extra for brushing'],
      ],
      'Fruit' => [
        ['sugar', 4, 0.5, 'cup'],
        ['flour', 4, 2, 'tbsp'],
        ['cinnamon', 4, 1, 'tsp'],
        ['peaches', 5, 5, 'count', ', peeled, stoned and sliced'],
      ],
    ],
    'steps' => [
      ['Mix', 'Whisk flour and sugar in a bowl.'],
      ['Season', 'Whisk in baking powder and salt.'],
      ['Combine', 'In a separate bowl, whisk the rapeseed oil with the plant milk. Stir into the flour with a wooden spoon just until a sticky dough forms.'],
      ['Coat', 'Mix the sugar, flour and cinnamon for the fruit.'],
      ['Toss', 'Turn the peach slices in the mixture to coat.'],
      ['Assemble', 'Heat the oven to 375°F (about 190°C). Divide fruit between six ramekins or use an 8- or 9-inch baking dish.'],
      ['Top', 'Spoon lumps of dough over the fruit. Brush with plant milk and sprinkle with sugar.'],
      ['Bake', 'Rotate after 20 minutes. Bake for 45 minutes in total until cooked through and lightly browned.'],
    ],
    'tips' => [
      [['Toss'], 'Frozen peaches', 'About 16 oz of frozen peaches can replace the fresh fruit per batch.'],
    ],
    'note' => '',
  ],
  'easy-apple-pie' => [
    'type' => 'Pie', 'title' => 'Easy Apple Pie', 'pages' => '95',
    'yield' => 'One 9-inch pie. Bake for 50–55 minutes.', 'xanthan' => 0,
    'groups' => [
      'Filling' => [
        ['sugar', 2, 0.5, 'cup', ', plus extra for sprinkling'],
        ['flour', 2, 2, 'tbsp'],
        ['cinnamon', 2, 1, 'tsp'],
        ['apples', 3, 5, 'count', ', peeled and thinly sliced', 6],
      ],
      'Pastry' => [
        ['double-piecrust', 4, 1, 'batch'],
        ['milk', 6, 0, '', ' for brushing'],
      ],
    ],
    'steps' => [
      ['Prepare', 'Heat the oven to 375°F (about 190°C). Grease a 9-inch pie dish.'],
      ['Mix', 'Whisk sugar, flour and cinnamon in a large bowl.'],
      ['Coat', 'Toss the apple slices until evenly covered.'],
      ['Line', 'Use Double Piecrust. Roll one disc to ⅛ inch thick on a lightly floured surface. Line the dish with a 1-inch overhang and fill with apples.'],
      ['Cover', 'Roll the second disc to the same thickness. Lay over the apples, tuck in the edges, crimp and cut steam vents.'],
      ['Finish', 'Brush the lid and edges with plant milk and sprinkle with sugar.'],
      ['Bake', 'Bake for 50–55 minutes until well browned.'],
    ],
    'tips' => [
      [['Line'], 'Ready-made crusts', 'Two ready-made crusts can replace the Double Piecrust.'],
    ],
    'note' => '',
  ],
];
$books = [
  'hackett' => ['Jolinda Hackett with Lorena Novak Bull, RD', 'The Everything Vegan Cookbook', 'JH'],
  'chloe' => ['Chloe Coscarelli', 'Chloe’s Vegan Desserts', 'CC'],
  'susan' => ['Susan Over', 'Cakes, Bakes, Puddings and Prayers', 'SO'],
  'be-ro' => ['Be-Ro', 'Home Recipes', 'BR'],
];
$bookFor = static fn($id) => isset($beRoRecipes[$id]) ? 'be-ro' : (isset($susanRecipes[$id]) ? 'susan' : (isset($hackettRecipes[$id]) ? 'hackett' : 'chloe'));
$recipes += $susanRecipes + $beRoRecipes + $hackettRecipes;
ksort($recipes);
$recipePath = '/baseline-recipe-box/recipes';
$recipeId = strpos($path, $recipePath . '/') === 0 ? substr($path, strlen($recipePath)+1) : '';
if ($recipeId==='a-different-crumble') $recipeId='a-different-grumble';
$detail = $recipeId !== '';
if ($detail && !isset($recipes[$recipeId])) {
  http_response_code(404);
  exit;
}
$recipe = $recipes[$recipeId] ?? null;
$isPie = in_array($recipeId, ['single-piecrust','gluten-free-piecrust'], true);
$hasVegan = isset($recipe['options']);
// Keep all complete methods in the shared recipe shell. Only the selected
// panel participates in scaling, method tags and printing.
$panels = ['original' => $recipe];
$selected = 'original';
$defaultFat = $fat = '';
if ($hasVegan) {
  if ($recipe['fat']) {
    $defaultFat = $recipe['fat']==='C' ? 'oil' : 'butter';
    $fat = in_array($_GET['fat'] ?? '', ['oil','butter'], true) ? $_GET['fat'] : $defaultFat;
  }
  foreach ($recipe['options'] as $key=>$values) {
    $panels[$key] = array_replace($recipe, $values);
  }
} elseif ($isPie) {
  $panels = ['original'=>$recipes['single-piecrust'], 'gluten-free'=>$recipes['gluten-free-piecrust']];
  if ($recipeId==='gluten-free-piecrust') $selected = 'gluten-free';
}
$fullVariants = $hasVegan || $isPie;
$choices = ['original'=>'Original','vegan'=>'Vegan','gluten-free'=>'Gluten-free','gluten-free-vegan'=>'Gluten-free vegan'];
$requested = $_GET['version'] ?? '';
if (!$hasVegan) {
  unset($choices['vegan'], $choices['gluten-free']);
  if ($requested==='gluten-free' || $selected==='gluten-free') $requested='gluten-free-vegan';
}
if (is_string($requested) && isset($choices[$requested])) $selected = $requested;
$aliases += ['filo'=>'phyllo dough', 'agave'=>'agave nectar', 'colour'=>'food coloring', 'cider'=>'apple-cider vinegar cider vinegar', 'cornflour'=>'cornstarch', 'chips'=>'dairy-free semisweet chocolate chips',
             'cocoa'=>'unsweetened cocoa powder', 'oil'=>'canola oil', 'peel'=>'mixed peel', 'peanuts'=>'roasted peanuts'];
$alternatives = ['maple'=>['agave'], 'vinegar'=>['cider'], 'milk'=>['almond','rice','oat-milk'], 'cornflour'=>['arrowroot'], 'rum'=>['bourbon']];
$labels = ['chips'=>'dairy-free semisweet chocolate chips', 'vanilla'=>'pure vanilla extract',
           'shortening'=>'non-hydrogenated vegetable shortening', 'cocoa'=>'unsweetened cocoa powder',
           'pecans'=>'chopped pecans', 'walnuts'=>'chopped walnuts'];
// Positive list by recipe. Each entry describes a single, independently swappable
// ingredient. Whole-method swaps below delegate to the existing fat panels.
$cycles = [];
$allow = static function(array $ids, string $key, array $others, string $phrase = '') use (&$cycles) {
  foreach ($ids as $id) $cycles[$id][$key] = [$others, $phrase];
};
$allow([
  'agave-sweetened-chocolate-cake', 'new-york-style-crumb-cake', 'maple-glazed-carrot-cupcakes',
  'chocolate-orange-cupcakes-with-candied-orange-peel', 'yoga-cupcakes', 'classic-coconut-layer-cake',
], 'vinegar', ['juice', 'cider'], 'vinegar');
$allow(['rest-and-be-thankful-chocolate-cake'], 'cider', ['juice'], 'vinegar');
$allow(['agave-sweetened-chocolate-cake', 'vanilla-ice-cream'], 'agave', ['maple'], 'agave syrup');
$allow(['baklava'], 'agave', ['golden-syrup'], 'agave syrup');
$allow(['simnel-cake','be-ro-chocolate-chip-cookies'], 'golden-syrup', ['agave'], 'syrup');
$allow(['gluten-free-piecrust', 'creme-anglaise', 'maple-glazed-carrot-cupcakes'], 'maple', ['agave'], 'maple syrup');
$allow(['chocolate-chip-cookies','lemon-bars'], 'cornflour', ['arrowroot'], 'cornflour');
$allow([
  'agave-sweetened-chocolate-cake', 'lemon-bars', 'vanilla-pastry-creme',
  'yoga-cupcakes', 'classic-coconut-layer-cake', 'coconut-cream-pie', 'easy-apple-pie',
  'brownies', 'chloe-os', 'chocolate-babka', 'chocolate-peanut-butter-fudge',
  'new-york-style-crumb-cake', 'vanilla-frosting', 'fudge-frosting',
  'peanut-butter-chocolate-chip-milkshake', 'chocolate-raspberry-shake',
  'hot-fudge-on-the-bottom-cake', 'banana-bread-cobbler', 'peach-cobbler',
], 'milk', ['almond','rice','oat-milk']);
// Preserve temperature and handling notes on plant milk rows. Keep soya
// fixed in sponges and batters that rely on its protein for structure.
$allow([
  'angel-fruit-tartlets','strawberry-shortbread-hearts','spiced-easter-biscuits',
  'mini-melting-moments','merry-muffins','give-and-take-biscuit-bake','crafty-mandarin-pudding',
  'chocolate-biscuits','be-ro-chocolate-chip-cookies','fudge-icing','milk-chocolate-icing',
  'coating-white-sauce','pouring-white-sauce','swiss-shortcakes','rich-jam-cakes',
], 'plant-milk', ['almond','rice','oat-milk'], 'soya milk');
$allow(['broccoli-quiche'], 'plant-milk', ['oat-milk','almond','rice'], 'soya milk');
// The published dairy recipes retain dairy milk first. These particular
// fillings and roux sauces do not rely on egg-free soya protein for structure.
$allow(['broccoli-quiche'], 'dairy-milk', ['milk','oat-milk','almond','rice'], 'milk');
$allow(['coating-white-sauce','pouring-white-sauce'], 'dairy-milk', ['milk','oat-milk'], 'milk');
// Crumb bases and melted fats only. Exclude creamed doughs and multi-use fats.
// Only liquid-oil batters and the pressed oat crust use equal volumes.
$liquidCoconut = [
  'classic-coconut-layer-cake'=>'Virgin oil complements the shredded coconut.',
  'lemon-poppy-seed-muffins'=>'Use refined oil for a brighter lemon flavour or virgin oil to bring out the coconut milk.',
  'maple-glazed-carrot-cupcakes'=>'A little coconut flavour pairs well with carrot, cinnamon and nutmeg.',
  'agave-sweetened-chocolate-cake'=>'Virgin oil gives a coconut note alongside the chocolate.',
  'hot-fudge-on-the-bottom-cake'=>'Serve warm so the chocolate sponge stays soft.',
  'gluten-free-piecrust'=>'Press the mixture into the tin while the oil is liquid. It firms up as the crust cools.'
];
$allow(array_keys($liquidCoconut),'oil',['coconut-oil'],'oil');
$allow(['strawberry-shortbread-hearts'],'butter',['coconut-oil'],'butter');
$allow(['healthy-apricot-slices','lemon-thyme-tea-cookies','baklava','new-york-style-crumb-cake','fudge-frosting','double-crust-fudge-bars','lemon-bars'],
  'margarine', ['coconut-oil'], 'margarine');
$allow(['shortbread-fingers','petticoat-tails','brown-sugar-apple-pie','potato-scones'], 'butter', ['coconut-oil'], 'butter');
// These are culinary choices. Amounts are derived from the untouched source row.
$preparations = [
  'caster-sugar'=>['sugar','granulated sugar','Pulse until the crystals are fine but still visible.','Fine grains dissolve readily in creamed mixtures.'],
  'icing'=>['sugar','granulated sugar','Grind to a powder, let the dust settle and sift before use.','Pure sugar without added starch or anti-caking agents. A very fine grind gives smoother icing.'],
  'almonds'=>['almonds','blanched almonds','Pulse blanched almonds to a fine meal, stopping before they turn oily.','Freshly ground kernels give a full almond flavour.'],
  'chips'=>['vegan-chocolate','chopped dairy-free chocolate','Chop into chip-sized pieces before mixing.','Uneven pieces form soft pockets of melted chocolate.'],
  'peanut'=>['peanuts','roasted peanuts','Blend unsalted roasted peanuts until smooth. Scrape the bowl as needed.','Pure peanuts add body without added oils or salt. Stir well if the oil separates.'],
  'oatmeal'=>['oats','rolled oats','Mill the oats finely and sift before mixing.','Freshly milled oats give a mild, nutty crumb.'],
  'juice'=>['juice','freshly squeezed lemon juice','Squeeze and strain the lemon before measuring.','Fresh juice gives a bright citrus finish.'],
  'orangejuice'=>['orangejuice','freshly squeezed orange juice','Squeeze and strain the orange before measuring.','Fresh juice adds fragrant citrus notes.'],
  'brown'=>['sugar','granulated sugar','Rub the regular molasses into the sugar until even.','For a soft brown sugar substitute, combine 95 parts granulated sugar with 5 parts regular molasses by weight.'],
  'self-raising'=>['flour','plain flour','Sift the measured baking powder and flour together twice before mixing.','Combining the two makes a freshly mixed raising blend.'],
  'powder'=>['soda','bicarbonate of soda','Sift with the cream of tartar. Bake promptly once the mixture is wet.','The acid and bicarbonate give immediate lift without added starch.']
];
$companion = ['brown'=>'molasses','self-raising'=>'powder','powder'=>'tartar'];
$allow(['brandy-snaps'],'brandy',['apple-juice','grape-juice','rum'],'brandy');
$allow(['french-apple-flan'],'brandy',['apple-juice','grape-juice'],'brandy');
$allow(['rest-and-be-thankful-chocolate-cake','merry-muffins','crafty-mandarin-pudding','a-different-grumble'],
  'butter',['margarine','coconut-oil'],'butter');
// The books give these choices in the same volume. Keep the authored unit.
$allow(['single-piecrust','double-piecrust'],'shortening',['margarine'],'vegetable shortening');
$allow(['peach-cobbler'],'oil',['margarine'],'rapeseed oil');
$allow(['vanilla-ice-cream'],'almond',['milk'],'almond milk');
$allow(['maple-glazed-carrot-cupcakes'],'carrotjuice',['orangejuice'],'carrot juice');
$allow(['vanilla-frosting'],'shortening',['coconut-oil'],'shortening');
$allow(['creme-anglaise'],'oil',['coconut-oil'],'rapeseed oil');
$allow(['autumn-upside-down-pudding'],'margarine',['butter','coconut-oil'],'margarine');
$allow(['butter-icing','choux-pastry','eccles-cakes','simnel-cake','vol-au-vent'],'butter',['margarine'],'butter');
$allow(['almond-slices','bakewell-tart','butterfly-cakes','cherry-buns','chocolate-buns','victoria-sandwich',
  'queen-cakes','be-ro-chocolate-chip-cookies','viennese-fingers','viennese-rosettes','shortcrust-pastry',
  'plain-scones','cheese-straws','rich-jam-cakes','milk-chocolate-cake','moist-orange-cake'],
  'margarine',['butter'],'margarine');
$allow(['almond-biscuits','fruit-crumble','chocolate-biscuits'],'margarine',['coconut-oil','butter'],'margarine');
$allow(['butter-icing','glace-icing'],'flavouring',['vanilla-essence','almond-essence','cocoa','zest']);
$allow(['fruit-crumble'],'fruit',['apples','peaches']);

$allow(['blondies'],'rum',['bourbon','apple-juice','grape-juice'],'dark rum');
$recommended = [
  'shortcrust-pastry'=>['margarine'=>'butter'],
  'bakewell-tart'=>['margarine'=>'butter'],
  'almond-slices'=>['margarine'=>'butter'],
  'viennese-fingers'=>['margarine'=>'butter'],
  'viennese-rosettes'=>['margarine'=>'butter'],
  'butter-icing'=>['flavouring'=>'vanilla-essence'],
  'glace-icing'=>['flavouring'=>'vanilla-essence'],
  'french-apple-flan'=>['brandy'=>'apple-juice'],
  'broccoli-quiche'=>['plant-milk'=>'milk'],
  'merry-muffins'=>['plant-milk'=>'oat-milk','butter'=>'coconut-oil'],
  'strawberry-shortbread-hearts'=>['butter'=>'coconut-oil','plant-milk'=>'almond'],
  'healthy-apricot-slices'=>['margarine'=>'coconut-oil'],
  'lemon-thyme-tea-cookies'=>['margarine'=>'coconut-oil'],
  'new-york-style-crumb-cake'=>['margarine'=>'coconut-oil'],
  'chocolate-raspberry-shake'=>['milk'=>'almond'],
  'peach-cobbler'=>['milk'=>'oat-milk'],
  'vanilla-ice-cream'=>['agave'=>'maple'],
  'brandy-snaps'=>['brandy'=>'apple-juice'],
  'blondies'=>['rum'=>'grape-juice'],
  'baklava'=>['margarine'=>'coconut-oil'],
  'lemon-bars'=>['margarine'=>'coconut-oil'],
  'fruit-crumble'=>['margarine'=>'coconut-oil'],
  'a-different-grumble'=>['butter'=>'coconut-oil'],
  'chocolate-biscuits'=>['margarine'=>'coconut-oil'],
  'double-crust-fudge-bars'=>['margarine'=>'coconut-oil'],
  'almond-biscuits'=>['margarine'=>'coconut-oil']
];
foreach (array_keys($liquidCoconut) as $oilRecipe) $recommended[$oilRecipe]['oil']='coconut-oil';
// Keep mutually exclusive fillings in one row. Index both diets for library search.
$allow(['sponge-drops','victoria-sandwich'],'fruit-jam',['cream','vegan-cream'],'jam');
$allow(['roly-poly'],'fruit-jam',['golden-syrup','marmalade']);
$allow(['jam-tarts','swiss-roll','rich-jam-cakes','swiss-shortcakes','viennese-fingers','sponge-sandwich','oysters'],'fruit-jam',['jam']);
$allow(['pancakes'],'golden-syrup',['juice','orangejuice'],'golden syrup');
$allow(['melting-moments'],'oats',['desiccated-coconut'],'rolled oats');
$allow(['toasted-nuts'],'nuts',['walnuts','pecans']);
$allow(['sunday-sundaes'],'toppings',['raspberries','grapes']);
// Printed options in The Everything Vegan Cookbook.
$allow(['strawberry-protein-smoothie'],'strawberries',['blueberries','raspberries']);
$allow(['hot-german-dijon-potato-salad','deli-style-macaroni-salad'],'vinegar',['cider'],'vinegar');
$allow(['sun-dried-tomato-pesto'],'pine-nuts',['walnuts']);
$allow(['fried-zucchini-sticks'],'dairy-free-ranch-dressing',['ketchup']);
$allow(['easy-vegan-french-toast'],'oil',['margarine']);
$allow(['tofu-florentine'],'oil',['safflower-oil']);
$allow(['peanut-butter-granola-wrap'],'peanut',['almond-butter']);
$allow(['mushroom-fondue'],'milk',['soya-cream'],'soya milk');
$allow(['potatoes-au-gratin-casserole'],'breadcrumbs',['fried-onions']);
$allow(['quick-tofu-breakfast-burrito'],'ketchup',['hot-sauce']);
$allow(['messy-taco-salad'],'taco',['hot-sauce'],'taco sauce');
$allow(['messy-taco-salad'],'jalapeno',['green-chillies']);
$allow(['cannellini-bean-and-corn-chowder','italian-white-bean-and-fresh-herb-salad'],'cannellini',['northern-beans']);
// Swap only the named grain. Starches, raising agents and hydration stay with their recipe.
$allow(['fruit-crumble','almond-biscuits','chocolate-biscuits','shortbread-fingers',
  'petticoat-tails','be-ro-chocolate-chip-cookies','highlanders','melting-moments',
  'mini-melting-moments','spiced-easter-biscuits','chloe-os','peanut-butter-cookies',
  'chocolate-chip-cookies','lemon-thyme-tea-cookies','sugar-cookies','animal-cookies',
  'blondies','brownies','banana-bread-cobbler'], 'white-rice-flour', ['sorghum-flour']);
$allow(['a-different-grumble','healthy-apricot-slices'], 'sorghum-flour', ['white-rice-flour']);
$recommended['fruit-crumble']['white-rice-flour']='sorghum-flour';

// Return each measured component once, before batch scaling. Cupboard cups are 240 ml.
$flourParts = static function(string $id, string $section, array $recipe, array $row): array {
  [$key, , $amount, $unit] = $row;
  if (!in_array($key,['flour','self-raising','whole'],true) || $id==='single-piecrust') return [];
  $weight = $amount * ['g'=>1,'cup'=>$key==='whole'?113:120,'tbsp'=>7.5][$unit];
  $grain = $key==='whole' ? 'sorghum-flour' : 'white-rice-flour';
  if ($id==='chocolate-babka' && $section==='Dough') {
    return ['white-rice-flour'=>120,'sorghum-flour'=>48,'tapioca-starch'=>72,'psyllium'=>10,'water'=>70];
  }
  if ($id==='easy-apple-pie' || $section==='Fruit' || $section==='Filling') return [$grain=>$weight];
  if (in_array($id,['coating-white-sauce','pouring-white-sauce','fritter-batter','pouring-batter',
    'hot-german-dijon-potato-salad','tofu-florentine','easy-vegan-french-toast','mushroom-fondue',
    'mushroom-gravy','fried-zucchini-sticks','hot-artichoke-spinach-dip','classic-green-bean-casserole',
    'potatoes-au-gratin-casserole','cannellini-bean-and-corn-chowder'],true)) {
    return [$grain=>$weight*0.7,'cornflour'=>$weight*0.3];
  }
  $crumb = in_array($id,['fruit-crumble','a-different-grumble'],true)
    || in_array($section,['Streusel','Crumb topping','Streusel topping (optional)'],true);
  $powder = $key==='self-raising' ? round($weight*0.05,2) : 0;
  $base = $weight - $powder;
  $parts = $crumb ? [$grain=>$base*0.7,'cornflour'=>$base*0.3]
    : [$grain=>$base*0.6,'cornflour'=>$base*0.25,'tapioca-starch'=>$base*0.15];
  if ($powder) $parts['powder']=$powder;
  if (!$crumb && !$recipe['xanthan'] && $id!=='pupcakes') {
    $gum = in_array($id,['shortcrust-pastry','flaky-pastry','rough-puff-pastry','double-piecrust'],true)
      ? 0.01 : ($recipe['type']==='Biscuit' ? 0.005 : 0.0075);
    $parts['xanthan']=round($base*$gum,2);
  }
  return $parts;
};
ksort($records);
$gfProducts = [
  'bread','breadcrumbs','filo','oats','medium-oats','oatmeal','sausages','vegan-sausages','vegetable-suet','suet-pastry',
  'macaroni','granola','hot-dogs','fried-onions','orzo','bacon-bits','tortilla-chips','quick-and-easy-vegan-biscuits'
];
$gfReplacements = ['barley'=>'brown-rice','tortilla'=>'corn-tortilla','soy-sauce'=>'tamari'];
foreach ($records as $id=>$record) $recordIds[$record[0]] = $id;
foreach ($recipes as $rid=>$item) {
  $search[$rid] = [];
  // Search all versions, but render only one complete set of quantities and steps.
  $groups = [$item['groups']];
  foreach ($item['options'] ?? [] as $option) {
    $groups[] = $option['groups'];
  }
  foreach ($groups as $sections) foreach ($sections as $section=>$rows) {
    foreach ($rows as $row) {
      $key = $row[0];
      $keys = isset($row[6]) ? [$key] : array_merge([$key], $alternatives[$key] ?? []);
      if (isset($preparations[$key]) && (($row[3] && $row[2]>0) || in_array($key,['icing','caster-sugar','chips'],true))) $keys[] = $preparations[$key][0];
      if (isset($companion[$key])) $keys[] = $companion[$key];
      if (isset($gfReplacements[$key])) $keys[]=$gfReplacements[$key];
      if ($key === 'single-piecrust') $keys[] = 'gluten-free-piecrust';
      $parts=$flourParts($rid,$section,$item,$row);
      if ($parts) {
        $keys[]='blend';
        foreach ($parts as $part=>$weight) {
          $keys[]=$part;
          foreach ($cycles[$rid][$part][0] ?? [] as $other) $keys[]=$other;
        }
        if ($key==='flour' && $item['xanthan']) $keys[]='xanthan';
      }
      if ($key === 'plant-milk' && isset($cycles[$rid][$key])) $keys[] = 'milk';
      foreach ($cycles[$rid][$key][0] ?? [] as $alternative) {
        if (!in_array($alternative, $keys, true)) $keys[] = $alternative;
      }
      foreach ($keys as $k) {
        $usedBy[$k][$rid] = $item['title'];
        $search[$rid][$k.':'.($row[6] ?? '')] = ($row[6] ?? '').' '.$records[$recordIds[$k]][1].' '.($aliases[$k] ?? '').' '.($labels[$k] ?? '');
      }
    }
  }
}
$search['a-different-grumble'][] = 'A Different Crumble';
$search['single-piecrust'][] = 'gluten-free piecrust '.implode(' ', $search['gluten-free-piecrust']);
// Only link recipes actually used as ingredients, never unrelated title matches.
$components = [];
foreach ($usedBy as $key => $parents) {
  if (isset($recipes[$key]) && $key !== $recipeId && isset($parents[$recipeId])) {
    $components[$key] = $recipes[$key]['title'];
  }
}
$componentPath = static function(string $key, string $panel) use ($recipes, $recipePath, $escape, &$selected): string {
  $url = $recipePath.'/'.$escape($key);
  $gf = strpos($selected,'gluten-free')===0;
  $vegan = $panel !== 'original' || !isset($recipes[$key]['options']) || $selected==='gluten-free-vegan';
  if ($key==='gluten-free-piecrust') return $url;
  if ($gf) $url .= '?version='.($vegan?'gluten-free-vegan':'gluten-free');
  elseif ($panel !== 'original' && isset($recipes[$key]['options'])) $url .= '?version=vegan';
  if (in_array($panel, ['oil','butter'], true) && !empty($recipes[$key]['fat'])) {
    $url .= '&amp;fat='.$panel;
  }
  return $url;
};
$recipeText = static function(string $text, string $panel) use ($components, $escape, $componentPath): string {
  if (!$components) return $escape($text);
  $patterns = [];
  $urls = [];
  foreach ($components as $key => $title) {
    $group = 'recipe'.count($patterns);
    $patterns[] = '(?<'.$group.'>'.preg_quote($escape($title), '~').')';
    $urls[$group] = $componentPath($key, $panel);
  }
  return preg_replace_callback('~\b(?:'.implode('|', $patterns).')\b~iu',
    static function($match) use ($urls) {
      foreach ($urls as $group => $url) {
        if (!empty($match[$group])) return '<a href="'.$url.'">'.$match[0].'</a>';
      }
      return $match[0];
    }, $escape($text));
};
// Classify original rows and each linked preparation from the same ingredient keys.
// Pack-dependent risks are separate from allergens explicitly in the recipe.
$bookRisks = [
  'Wheat'=>['flour','self-raising','whole','filo','bread','breadcrumbs','macaroni','orzo','tortilla','fried-onions','suet-pastry'],
  'Barley'=>['barley'], 'Oats'=>['oats','oat-milk','medium-oats','oatmeal','granola'],
  'Milk'=>['butter','cream','cheese','dairy-milk','dairy-ice','evaporated-milk','mascarpone','yoghurt'],
  'Egg'=>['egg','meringue'], 'Soya'=>['milk','soya-cream','plant-milk','soya-yoghurt','firm-tofu','tofu','soy-sauce','tamari'],
  'Almonds'=>['almond-butter','almond','almonds','ground-almonds'], 'Cashews'=>['cashews'], 'Pecans'=>['pecans'],
  'Walnuts'=>['walnuts'], 'Pistachios'=>['pistachios'], 'Tree nuts'=>['nuts'], 'Pine nuts'=>['pine-nuts'], 'Peanuts'=>['peanut','peanuts'],
  'Celery'=>['celery','celery-salt'], 'Mustard'=>['made-mustard','mustard-powder'],
  'Sesame'=>['sesame','sesame-oil'], 'Fish'=>['white-fish'], 'Crustaceans'=>['prawns']
];
$packRisks = [
  'Sulphites'=>['red-wine-vinegar','balsamic','vinegar','cider','apricots','sultanas','raisins','dates','currants','peel','cherries','dried-tomatoes'],
  'Milk'=>['chocolate','margarine','drinking','sprinkles','shortening'],
  'Soya'=>['vegan-cheese','vegan-cheddar','vegan-mayonnaise','vegan-cream','vegan-ice','vegan-sausages','hot-dogs','bacon-bits','vegan-butter','chips','margarine','chocolate','vegan-chocolate','chocolateice'],
  'Mustard'=>['vegan-mayonnaise','relish','hollandaise','curry-powder','sausages'],
  'Celery'=>['stock','vegetables','relish','ketchup','sauces','sausages'],
  'Tree nuts'=>['toppings','almond-essence','granola','vegan-cheese','vegan-cream','vegan-ice','vegan-cheddar'],
  'Wheat'=>['soy-sauce','vegan-sausages','hot-dogs','bacon-bits','tortilla-chips','sausages','vegetable-suet','toppings']
];
$bookFacts=[];
foreach (['contains'=>$bookRisks,'check'=>$packRisks] as $kind=>$risks) {
  foreach ($risks as $name=>$keys) foreach ($keys as $key) $bookFacts[$key][$kind][]=$name;
}
foreach (['chicken','white-fish','prawns','sausages','lard','suet-pastry'] as $key) $bookFacts[$key]['animal']=true;
foreach (['chocolate','margarine','mincemeat'] as $key) $bookFacts[$key]['uncertain']=true;
// Some older source rows give several choices under one library key.
$sourceExtras = static function($row) {
  switch ($row[6] ?? '') {
    case 'butter or mixed margarine and lard': return ['margarine','lard'];
    case 'mixed lard and margarine': return ['margarine'];
    case 'cooked chicken or ham or fish or cheese': return ['chicken','white-fish'];
    case 'unsweetened soya cream': return ['soya-cream'];
    default: return [];
  }
};
$bookKeys = static function($id,$edition='original',$visited=[]) use (&$bookKeys,$recipes,$sourceExtras) {
  if (isset($visited[$id]) || !isset($recipes[$id])) return [$id];
  $visited[$id]=true;
  $item=$recipes[$id];
  $groups=$item['options'][$edition]['groups'] ?? $item['options'][$edition==='original'?'original':'vegan']['groups'] ?? $item['groups'];
  $keys=[];
  foreach ($groups as $rows) foreach ($rows as $row) {
    foreach ($sourceExtras($row) as $extraKey) $keys[$extraKey]=true;
    foreach ($bookKeys($row[0],$edition,$visited) as $key) $keys[$key]=true;
  }
  return array_keys($keys);
};
$bookSummary = static function($keys,$vegan) use ($bookFacts) {
  $contains=$checks=[];
  $vegetarian=true;
  $uncertain=false;
  foreach ($keys as $key) {
    $facts=$bookFacts[$key] ?? [];
    $contains=array_merge($contains,$facts['contains'] ?? []);
    $checks=array_merge($checks,$facts['check'] ?? []);
    if (!empty($facts['animal'])) $vegetarian=false;
    if (!empty($facts['uncertain'])) $uncertain=true;
  }
  $contains=array_unique($contains);
  $checks=array_diff(array_unique($checks),$contains);
  $tags=[];
  if ($vegetarian) {
    if (array_intersect(['Egg','Milk'],$contains) || ($uncertain && !$vegan)) $tags['V']='Vegetarian';
    else $tags['Ve']='Vegan';
  }
  if (!array_intersect(['Wheat','Barley','Oats'],array_merge($contains,$checks))) $tags['GF']='No gluten-containing ingredient flagged. Check all product labels and avoid cross-contact.';
  $tags['⚠']='Allergen indicators for the original recipe, including optional ingredients. '.($contains ? implode(', ',$contains).'. ' : 'None flagged in recipe data. ').
    ($checks ? 'Check labels for '.implode(', ',$checks).'. ' : '').'Not a complete allergen assessment. Verify all packaged ingredients, substitutions and cross-contact.';
  return $tags;
};
if ($detail) {
  $veganBook=!$hasVegan;
  $originalTags=$bookSummary($bookKeys($recipeId),$veganBook);
  if ($veganBook && !$isPie && isset($originalTags['GF'])) {
    unset($choices['gluten-free-vegan']);
    $selected='original';
  }
  $componentKeys=[];
  $componentVersions=[];
  foreach ($components as $key=>$name) {
    $componentVersions[$key]=['vegan'=>!isset($recipes[$key]['options']),'fat'=>!empty($recipes[$key]['fat'])];
    foreach (['original','vegan','oil','butter'] as $edition) {
      $componentKeys[$key][$edition]=$bookKeys($key,$edition);
    }
  }
}

$amountText = static function(float $n): string {
  $whole = (int)$n;
  $parts = [0=>'',125=>'⅛',250=>'¼',333=>'⅓',500=>'½',667=>'⅔',750=>'¾'];
  $fraction=(int)round(($n-$whole)*1000);
  return isset($parts[$fraction]) ? ($whole ? (string)$whole : '') . $parts[$fraction] : (string)round($n,3);
};
?>
<!doctype html>
<html lang="en-GB" data-app="recipe-box">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $slug ? $escape($records[$slug][1]) . ' · ' : '' ?><?= $detail ? $escape($recipe['title']).' · ' : ($library ? 'Ingredient Library · ' : 'Recipes · ') ?>The Recipe Cupboard · Baseline Lifestyle</title>
<link href="/sitewide/css/baseline-themes.css?v=sha256-8c5f16de6e3950ba" rel="stylesheet"/>
<link href="/sitewide/css/baseline-sitewide.css?v=sha256-e864a9e65e085d05" rel="stylesheet"/>
<link href="/sitewide/css/baseline-protected-access.css?v=sha256-eb97779ff5e7eb4c" rel="stylesheet" data-protected-access-style="true"/>
<link href="/sitewide/css/baseline-protected-key-placement.css?v=sha256-e0839b73db9f29a3" rel="stylesheet" data-protected-key-placement="true"/>
<link href="/sitewide/css/baseline-ui-fixes.css?v=sha256-2bccaec921f1932a" rel="stylesheet" data-baseline-ui-fixes="true"/>
<link rel="stylesheet" href="/sitewide/css/baseline-header-canonical.css?v=sha256-b4425a2764460193">
<link rel="stylesheet" href="/sitewide/css/baseline-pattern.css?v=sha256-9f58d519dbd8dcc6">
<link rel="stylesheet" href="/sitewide/css/baseline-gradient-alignment.css?v=sha256-4de30aaec2f14401">
<link rel="stylesheet" href="/sitewide/css/baseline-recipes.css?v=sha256-d2f71c7d82c83bb7">
<link rel="stylesheet" href="/systems/baseline-food-approach/css/baseline-food-ingredient-detail.css?v=CUPBOARD_RECORDS_1">
<style>
html[data-app="recipe-box"] {
  --terracotta:#c97149;
  --apricot:#ed995c;
  --wheat:#f5c273;
  --ink:#111; --muted:var(--ink); --border:color-mix(in srgb,var(--ink) 45%,transparent);
  --card:var(--wheat); --card-bg:var(--card);
  --accent:var(--ink); --accent-2:var(--ink); --accent-soft:var(--apricot);
  --link:var(--ink); --link-hover:var(--ink);
  font-family:var(--font);
  --page-bg:linear-gradient(90deg,var(--terracotta),var(--apricot) 26%,var(--wheat) 50%,var(--apricot) 74%,var(--terracotta));
  --header-gradient:var(--page-bg);
  --homebar-bg:var(--page-bg); --homebar-border:var(--border);
  --banner-pill-bg:var(--page-bg);
  --banner-pill-solid:var(--wheat); --banner-pill-ink:var(--ink); --banner-pill-border:var(--border);
  --auth-flyout-bg:var(--banner-pill-bg);
  --shadow:0 4px 12px color-mix(in srgb,var(--ink) 12%,transparent);
}
body[data-app="recipe-box"] {background:var(--page-bg)}
.box-sheet a {color:var(--link)}
.box-sheet.recipe-page {display:block}
body[data-app="recipe-box"] {
  --bl-surface-card-solid:var(--card);
  --bl-surface-recipe-card-solid:var(--card);
  --bl-surface-panel-solid:var(--accent-soft);
  --bl-control-highlight:var(--ink); --bl-surface-input-solid:var(--apricot);
  --bl-surface-active-solid:var(--terracotta); --bl-surface-active-ink:var(--ink);
  --bl-surface-control-solid:var(--apricot); --bl-surface-ink:var(--ink);
  --bl-slider-track-solid:var(--ink); --bl-slider-thumb-solid:var(--wheat); --bl-slider-border-solid:var(--ink);
}
.hero .title {color:var(--ink)}
.box-sheet [id] {scroll-margin-top:16px}
.box-sheet {--food-tab-border:var(--border); --food-tab-bg:var(--card); --food-tab-hover:var(--accent-soft); --food-surface-control:var(--accent-soft); --food-surface-subtle:var(--apricot)}
.box-sheet .lib {display:grid;grid-template-columns:minmax(0,1fr);gap:20px}


@media print {html,body,.bl-scroll {position:static;height:auto;overflow:visible} .hero,.box-sheet nav,.bl-homebar {display:none}}

#recipes-landing .recipe-overview-row {position:relative;row-gap:2px}
.book-badges,.book-warnings {display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.book-badges {justify-self:stretch;min-width:0}
.book-warnings {margin-inline-start:auto;justify-content:flex-end;max-width:100%}
.book-badges button.book-badge[data-kind="diet"] {--badge-fill:#116335}
.book-warnings button.book-badge {--badge-fill:#a12028}
#recipes-landing .book-badges {grid-column:1/-1;grid-row:2;padding-inline-start:46px}
.book-badges button.book-badge {
  display:inline-grid;place-items:center;min-width:2rem;min-height:2rem;padding:2px 5px;
  font:inherit;font-size:1.0625rem;font-weight:800;line-height:1;
  border:2px solid var(--badge-fill);color:white;background:var(--badge-fill);cursor:help
}
.book-badges button[data-kind="check"] {border:2px dashed white;outline:1px solid var(--badge-fill)}
.book-badges button:is(:hover,:focus-visible) {outline:2px solid var(--ink);outline-offset:2px}
#recipes-landing .recipe-overview-row > a.recipe-open {padding-inline-start:46px;min-height:40px;display:flex;align-items:center}
#recipes-landing .recipe-overview-row > button.book-author {
  position:absolute;left:0;top:50%;transform:translateY(-50%);z-index:1;
  width:42px;height:44px;min-width:0;padding:0;display:grid;place-items:center;
  appearance:none;background:transparent!important;border:0!important;box-shadow:none!important;
  cursor:pointer;color:#921144;touch-action:manipulation;
}
#recipes-landing .recipe-overview-row > button.book-author.susan {color:#713312}
#recipes-landing .recipe-overview-row > button.book-author.be-ro {color:#245885}
#recipes-landing .recipe-overview-row > button.book-author.hackett {color:#175531}
.book-author svg {width:36px;height:38px;overflow:visible}
.book-author .cover {fill:var(--bl-surface-card-solid)}
.book-author:is(:hover,:focus-visible) .cover {fill:var(--bl-surface-control-solid)}
.book-author text {font:850 12px var(--font-soft);fill:currentColor;stroke:none}
.book-tools {display:flex;justify-content:flex-end;flex-wrap:wrap;align-items:center;gap:.4rem}
.book-form {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  grid-auto-rows:1fr;
  row-gap:7px;
  width:fit-content;
  max-width:100%;
  margin-inline:auto;
}
.book-form button {margin:0;touch-action:manipulation}
.book-form button:first-child {border-start-end-radius:0;border-end-end-radius:0}
.book-form button + button {border-start-start-radius:0;border-end-start-radius:0;border-inline-start:1px solid currentColor}
.book-form [aria-pressed="true"] {background:var(--bl-surface-active-solid);color:var(--bl-surface-active-ink);font-weight:850}
.book-form [data-custom] {
  grid-column:1/-1;
  text-align:center;
  pointer-events:none;
  cursor:default;
}
.book-form [data-custom]:not([hidden]) {display:grid;place-items:center}
.book-form [data-custom][hidden] {display:none}
.recipe-option-strip:has([data-book-versions]) {container-type:inline-size}
.recipe-universal-template [data-book-versions].variant-switcher {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  grid-auto-rows:1fr;
  align-items:stretch;
  width:min(100%,44rem);
  margin-inline:auto;
}
.recipe-universal-template [data-book-versions].variant-switcher .variant-tab {
  width:100%;
  min-width:0;
  margin:0;
  padding-inline:6px;
  white-space:normal;
  overflow-wrap:anywhere;
  text-align:center;
  touch-action:manipulation;
}
@container (min-width:40rem) {
  .recipe-universal-template [data-book-versions].variant-switcher {grid-template-columns:repeat(4,minmax(0,1fr))}
}
.recipe-universal-template [data-book-versions].variant-switcher:has(> :nth-child(2):last-child) {grid-template-columns:repeat(2,minmax(0,1fr))}
.recipe-universal-template [data-book-versions].variant-switcher:has(> :only-child) {grid-template-columns:1fr}
@container (width < 40rem) {
  .book-form {width:100%}
  .book-form button {min-width:0;white-space:normal;overflow-wrap:anywhere;padding-inline:6px}
}
/* Keep control glyphs out of the ingredient text copied into method tags. */
.milk-info::before,.book-info::before {content:"ⓘ"}
.milk-info,.book-info {width:32px;height:32px;font-size:18px;background:transparent;color:inherit;border:0;padding:0;cursor:pointer}
#book-tip > div + div {margin-top:.5em}
#book-tip {position:fixed;box-sizing:border-box;overflow-wrap:anywhere;overflow-y:auto;max-width:min(300px,92vw);padding:10px 14px;border-radius:var(--radius);background:var(--card);border:1px solid var(--border);color:var(--ink);z-index:99999;pointer-events:none;font:14px/1.5 var(--font);white-space:pre-line;box-shadow:var(--shadow)}
</style>
<script defer src="/sitewide/js/baseline-protected-access.js?v=sha256-c2ab2e44b56e8de2"></script>
<script defer src="/sitewide/js/baseline-api.js?v=sha256-47a92a494639435d"></script>
<script defer src="/sitewide/js/baseline-store.js?v=sha256-c222463a394fb9b8"></script>
<script defer src="/sitewide/js/baseline-auth.js?v=sha256-ca6e62bda14db738"></script>
<script defer src="/sitewide/js/baseline-recipe-overview.js?v=sha256-d7f569c54bee376d"></script>
<script defer src="/sitewide/js/baseline-ingredient-profiles.js?v=sha256-7685b0b25a98f3aa"></script>
<script defer src="/sitewide/js/baseline-shared.js?v=sha256-dfd4218eccec6d4a"></script>
<?php if ($detail): ?>
<link rel="stylesheet" href="/sitewide/css/baseline-ingredient-cycles.css?v=sha256-b133183d8fa8f7d9">
<script defer src="/sitewide/js/baseline-ingredient-cycles.js?v=sha256-d2e777b639ac554b"></script>
<?php endif; ?>
</head>
<body data-app="recipe-box">
<!-- BEGIN GENERATED SITE BANNER -->
<div class="bl-homebar" role="navigation" aria-label="BaselineLifestyle">
  <div class="bl-homebar-inner">
    <div class="bl-pages-dd">
      <button class="bl-mini-btn bl-pages-btn" id="bl-pages-toggle" type="button" aria-haspopup="menu" aria-expanded="false"><span class="bl-pages-label">The Recipe Cupboard</span><span class="bl-pages-caret" aria-hidden="true">▾</span></button>
      <div class="bl-pages-menu" role="menu" hidden>
        <a class="bl-pages-link" role="menuitem" href="/">Home</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-food-approach/system">Baseline Food Approach</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-massage/system">Baseline Massage</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-natural-skincare/system">Baseline Personal Care</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-fitness/system">Baseline Fitness</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-badminton-session/system">Baseline Badminton Session</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-recreation/system">Baseline Recreation</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-recipe-box/recipes" aria-current="page">The Recipe Cupboard</a>
      </div>
    </div>
    <button id="blProtectedKey" class="bl-protected-key" type="button" aria-haspopup="dialog" aria-controls="blProtectedAccessOverlay" aria-expanded="false" aria-label="Open protected sections" title="Protected sections"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="8" cy="12" r="4.2"></circle><path d="M12.2 12H22M18 12v3M15 12v2"></path></svg></button><div class="bl-homebar-spacer" aria-hidden="true"></div><div class="bl-homebar-right" aria-label="Site controls"><button id="bl-beats-toggle" class="bl-mini-btn" type="button" aria-label="Binaural" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 13a8 8 0 0 1 16 0v5a3 3 0 0 1-3 3h-1a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h2v-.2a6 6 0 0 0-12 0v.2h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7a3 3 0 0 1-3-3v-5z"/></svg></span><span class="bl-btn-label">Binaural</span></button><button id="bl-communal-toggle" class="bl-mini-btn" type="button" aria-label="Communal" aria-expanded="false" aria-haspopup="menu" aria-controls="bl-communal-menu"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3"/><path d="M2 20v-2c0-6 14-6 14 0v2M15 5a3 3 0 0 1 0 6m3 3q4 0 4 6"/></svg></span><span class="bl-btn-label">Communal</span></button><div id="bl-communal-menu" class="bl-communal-menu" role="menu" aria-label="Communal" hidden><a class="communal-link" role="menuitem" href="/baseline-music/system">Baseline Music</a><a class="communal-link" role="menuitem" href="/baseline-recipe-box/recipes" aria-current="page">The Recipe Cupboard</a></div><button id="bl-contact-toggle" class="bl-mini-btn" type="button" aria-label="Contact Baseline Lifestyle" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M3.5 5.5h17v13h-17z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m4.5 7 7.5 6 7.5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="bl-btn-label">Contact</span></button><button id="bl-auth-toggle" class="bl-mini-btn" type="button" aria-label="Account" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12 12.2a4.4 4.4 0 1 0 0-8.8 4.4 4.4 0 0 0 0 8.8z"/><path d="M4.8 21a7.2 7.2 0 0 1 14.4 0H4.8z"/></svg></span><span class="bl-btn-label">Account</span></button><div class="bl-mobile-actions"><button type="button" id="bl-mobile-actions-toggle" class="bl-mini-btn bl-mobile-actions-toggle" aria-label="Open site controls" aria-haspopup="menu" aria-expanded="false" aria-controls="bl-mobile-actions-menu"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false"><path d="m6.5 9 5.5 5.5L17.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="bl-btn-label">Site controls</span></button><div id="bl-mobile-actions-menu" class="bl-mobile-actions-menu" role="menu" hidden></div></div></div>
  </div>
</div>
<!-- END GENERATED SITE BANNER -->
<div class="bl-scroll">
<header class="hero" id="top">
<div class="hero-inner"><div><h1 class="title">The Recipe Cupboard</h1></div></div>
<nav class="tabs" aria-label="Primary navigation tabs">
<a class="tab<?= !$library ? ' active' : '' ?>" href="/baseline-recipe-box/recipes"<?= !$library ? ' aria-current="page"' : '' ?>>Recipes</a>
<a class="tab<?= $library ? ' active' : '' ?>" href="/baseline-recipe-box/ingredient-library"<?= $library ? ' aria-current="page"' : '' ?>>Ingredient Library</a>
</nav>
</header>
<main class="wrap">
<?php if (!$detail): ?>
<div class="card box-sheet">
<?php if (!$slug): ?>
<h2><?= $library ? 'Ingredient Library' : 'Recipes' ?></h2>
<?php endif; ?>
<?php if ($library): ?>
<section id="ingredients">
<?php if (!$slug): ?>
<div class="catalogue-search">
<label for="ingredientSearch">Search ingredients</label>
<input id="ingredientSearch" type="search" autocomplete="off" spellcheck="false">
<p role="status" hidden>No matches. Try another search.</p>
</div>
<div class="filter-bar" aria-label="Ingredient filters">
<label for="ingredientFilter"><strong>Filter ingredients by recipe</strong></label>
<select id="ingredientFilter" data-record-filter><option value="all">All ingredients</option><?php foreach ($recipes as $rid=>$item): ?><option value="<?= $rid ?>" data-recipe-url="<?= $recipePath ?>/<?= $rid ?>"><?= $escape($item['title']) ?></option><?php endforeach; ?></select>
<button type="button" class="clear" id="clearIngredientFilter" aria-label="Clear ingredient filter">Show all</button>
<span id="ingredientRecipeLink" style="display:none"></span>
</div>
<?php else: ?>
<nav class="food-ingredient-actions"><a href="<?= $libraryPath ?>#<?= $records[$slug][0] ?>">Back to Ingredient Library</a></nav>
<?php endif; ?>
<div class="lib">
<?php foreach ($records as $id => $record):
  if ($slug && $slug !== $id) continue;
  [$key, $name, $type, $summary] = $record;
?>
<article id="<?= $key ?>" class="card food-ingredient-record" data-recipes="<?= implode(' ',array_keys($usedBy[$key])) ?>" data-search="<?= $escape($name . ' ' . $type . ' ' . ($aliases[$key] ?? '')) ?>">
<?php if ($slug): ?>
<h1><?= $escape($name) ?></h1>
<?php else: ?>
<h3><a href="<?= $libraryPath ?>/<?= $id ?>"><?= $escape($name) ?></a></h3>
<?php endif; ?>
<p class="ingredient-type-line"><span class="ingredient-field-label">Type</span><span><?= $escape($type) ?></span></p>
<p class="ingredient-summary"><?= $escape($summary) ?></p>
<div class="ingredient-detail-grid">
<?php foreach ($headings as $i => $heading): ?>
<section class="ingredient-detail-section"><h2><?= $escape($heading) ?></h2><ul><li><?= $escape($record[$i+4]) ?></li></ul></section>
<?php endforeach; ?>
</div>
<?php if (isset($recipes[$key])): ?><p><a class="recipe-component-link" href="<?= $recipePath ?>/<?= $escape($key) ?>">Make <?= $escape($recipes[$key]['title']) ?></a></p><?php endif; ?>
<p>Used in <?php foreach ($usedBy[$key] as $rid=>$title): ?><?= $rid === array_key_first($usedBy[$key]) ? '' : ', ' ?><a href="<?= $recipePath ?>/<?= $rid ?>"><?= $escape($title) ?></a><?php endforeach; ?></p>
</article>
<?php endforeach; ?>
</div>
</section>
<?php else: ?>
<div class="recipe-layout"><div class="recipe-main">
<div class="catalogue-search">
<label for="recipeSearch">Search recipes by name or ingredient</label>
<input id="recipeSearch" type="search" autocomplete="off" spellcheck="false">
<div class="recipe-tools">
<select aria-label="Sort By" class="recipe-sort"><option value="">Sort By</option><option value="az">A–Z</option><option value="za">Z–A</option><option value="type">Recipe type</option><option value="method">Preparation</option></select>
<select aria-label="Filter" class="recipe-filter"><option value="">Filter</option></select>
<button type="button" class="recipe-clear">Clear Filter</button>
</div>
<p role="status" hidden>No matches. Try another search.</p>
</div>
<div class="recipe-landing recipe-overview-columns" id="recipes-landing">
<ul class="recipe-overview-list" role="list">
<?php foreach ($recipes as $rid=>$item):
  if ($rid==='gluten-free-piecrust') continue;
  $book = $bookFor($rid);
  [$author,$bookTitle,$initials] = $books[$book];
  $method = $item['method'] ?? ['vanilla-frosting'=>'Whisk','fudge-frosting'=>'Hob','vanilla-ice-cream'=>'Blend','creme-anglaise'=>'Blend','vanilla-pastry-creme'=>'Hob','coconut-whipped-cream'=>'Whisk','raspberry-sauce'=>'Hob','peanut-butter-chocolate-chip-milkshake'=>'Blend','chocolate-raspberry-shake'=>'Blend','chocolate-peanut-butter-fudge'=>'Hob','cookie-icing'=>'Whisk','single-piecrust'=>'Whisk','double-piecrust'=>'Whisk'][$rid] ?? 'Oven';
?>
<li class="recipe-overview-row" data-author="<?= $escape($author) ?>" data-ingredients="<?= $escape(implode(' ', $search[$rid])) ?>">
<button type="button" class="book-author<?= $book==='chloe'?'':' '.$book ?>" aria-label="<?= $escape($author."\n".$bookTitle) ?>">
<svg viewBox="0 0 36 38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
<path class="cover" d="M8 3h23v31H8a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z"/>
<path d="M4 30a4 4 0 0 1 4-4h23M9 4v22M9 30h9"/>
<path d="M22 26v10l3-2 3 2V26Z" fill="currentColor"/>
<text x="20" y="19" text-anchor="middle"><?= $initials ?></text>
</svg>
</button>
<a class="recipe-open" href="<?= $recipePath ?>/<?= $rid ?>"><?= $escape($item['title']) ?></a>
<span class="recipe-kind recipe-overview-tooltip" tabindex="0" role="img" aria-label="<?= $escape($item['type']) ?>" data-tooltip="<?= $escape($item['type']) ?>"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="/sitewide/recipe-types.svg#<?= strtolower(str_replace(' ', '-', $item['type'])) ?>"></use></svg></span>
<span class="recipe-overview-methods" aria-label="Method options"><span class="recipe-overview-icon recipe-overview-tooltip" tabindex="0" role="img" aria-label="<?= $method ?>" data-tooltip="<?= $method ?>"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><?= $method === 'Blend' ? '<path d="M5 3h14l-2 12H7L5 3M8 15l-2 6h12l-2-6M9 7h3M9 10h2M18 5h4v6h-4"/>' : ($method === 'Whisk' ? '<path d="M4 20l8-8m-2-2 4-5c2-3 6 1 3 3l-5 4m0 0 4-7m-4 7 7-4M4 20l2 2M3 4h6M6 1v6"/>' : ($method === 'Hob' ? '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="16" r="2.5"/><circle cx="16" cy="16" r="2.5"/>' : '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M7 5.5h.1m4 0h.1m4 0h.1"/><rect x="6" y="11" width="12" height="7" rx="1"/><path d="M8 13h8"/>')) ?></svg></span></span>
<span class="book-badges" role="group" aria-label="Original recipe">
<?php $summary=$bookSummary($bookKeys($rid),!isset($item['options']));
foreach ($summary as $symbol=>$description): if ($symbol==='⚠') continue; ?>
<button class="book-badge" type="button" data-kind="diet" aria-label="<?= $escape($description) ?>"><?= $symbol ?></button>
<?php endforeach; ?>
<span class="book-warnings"><button class="book-badge" type="button" data-kind="allergens" aria-label="<?= $escape($summary['⚠']) ?>">⚠</button></span>
</span>
<?php if (!empty($item['toTry'])): ?><strong class="recipe-overview-icon recipe-overview-tooltip" tabindex="0" role="img" aria-label="To try" data-tooltip="To try">?</strong><?php endif; ?>
</li>
<?php endforeach; ?>
</ul>
</div></div></div>
<?php endif; ?>
</div>
<?php else: ?>
<article data-ingredient-cycles data-diet="<?= $selected ?>" data-default-fat="<?= $defaultFat ?>" data-active-fat="<?= $fat ?>" data-static-recipe-shell="1" id="<?= $recipeId ?>" class="recipe card recipe-page recipe-universal-template box-sheet">
<div class="recipe-actions print-hide">
<a class="back-btn" href="<?= $recipePath ?>">Back To Recipes</a>
<div class="recipe-actions-right"><button class="print-btn" type="button">Print This Recipe</button></div>
</div>
<div class="book-tools print-hide">
<button type="button" class="recipe-variant-tag" data-book-settings aria-expanded="false" aria-controls="book-settings">Settings</button>
<button type="button" class="recipe-variant-tag" data-save-choices>Save Ingredient Selection</button>
<label id="book-settings" hidden>Default Recipe View
<select data-book-default><option value="original">Original Recipe</option><option value="suggested">Suggested Alternative</option></select></label>
<small role="status" data-save-status></small>
</div>
<div class="recipe-title-row"><h1><?= $escape($recipe['title']) ?></h1></div>

<div class="book-badges" role="group" aria-label="Diet and allergens" data-book-badges></div>
<div class="recipe-meta-row" data-static-recipe-shell="1"><div class="recipe-meta-summary">
<span class="recipe-meta-item"><span class="recipe-meta-key">Batch:</span> <span class="recipe-meta-value recipe-batch-meta-value">1×</span></span>
</div></div>
<div class="recipe-viewbar print-hide"><div class="recipe-subtabs print-hide" data-static-recipe-shell="1" role="tablist" aria-label="Recipe views"><button type="button" class="recipe-subtab" data-recipe-subtab="standard" role="tab" aria-selected="true" aria-label="Recipe">Recipe</button><button type="button" class="recipe-subtab" data-recipe-subtab="details" role="tab" aria-selected="false">Details</button><button type="button" class="recipe-subtab" data-recipe-subtab="guidance" role="tab" aria-selected="false">Guidance</button><button type="button" class="recipe-subtab" data-recipe-subtab="show-all" role="tab" aria-selected="false">Show All</button></div><button type="button" class="recipe-adjustments-toggle print-hide" data-static-recipe-shell="1" aria-expanded="false">Adjustments</button></div>
<div class="recipe-edit-options recipe-adjustments-panel print-hide" data-static-recipe-shell="1" hidden>
<div class="multiplier recipe-controls recipe-edit-controls" data-static-recipe-controls="1" data-layout-contract="title-batch-measurement-scale">
<div class="recipe-control-row recipe-control-row--batch"><span class="label batch-label">Batch Multiplier</span><div class="bl-number multiplier-input batch-input"><input type="number" min="0" step="any" data-stepper-step="0.5" data-stepper-min="0.5" value="1" inputmode="decimal" class="multiplier-input batch-input" aria-label="Batch multiplier"/><div class="bl-number-stepper" aria-hidden="false"><button type="button" class="bl-step bl-step-up" aria-label="Increase value by 0.5" title="Increase by 0.5"><span aria-hidden="true">&#9650;</span></button><button type="button" class="bl-step bl-step-down" aria-label="Decrease value by 0.5" title="Decrease by 0.5"><span aria-hidden="true">&#9660;</span></button></div></div><button type="button" class="apply recipe-apply batch-apply" aria-label="Apply batch multiplier changes" data-mobile-batch-apply="1">Apply</button></div>
<div class="recipe-control-row recipe-control-row--measurement"><span class="label meas-label">Measurement Type</span><select class="measure-select" aria-label="Measurement Type"><option value="standard">Standard Variance</option><option value="weight">Weight</option><option value="volume">Volume</option><option value="cups">Measuring Cups &amp; Spoons</option></select><button type="button" class="reset">Reset</button></div>
<div class="scale-block"><button type="button" class="scale-toggle" aria-expanded="false">Scale By Ingredient</button><div class="multiplier scale-tools" hidden><span class="label">Use:</span><select class="scale-ingredient-select" aria-label="Ingredient"><option value="" selected disabled>Choose ingredient…</option></select><select class="scale-unit-select" aria-label="Unit"><option value="g">g</option><option value="kg">kg</option><option value="ml">ml</option><option value="l">l</option><option value="tsp">tsp</option><option value="tbsp">tbsp</option><option value="cup">cup</option><option value="count">count</option><option value="drop">drop</option></select><input type="number" min="0" step="any" inputmode="decimal" placeholder="Enter Quantity" class="scale-amount-input" aria-label="Ingredient quantity" title="Ingredient quantity"/><button type="button" class="scale-apply">Scale Recipe</button></div><div class="scale-msg note"></div></div>
</div>
<div class="print-summary">Batch quantity: 1 • Measurement: Standard Variance</div>
</div>

<div class="recipe-option-strip recipe-standard-controls print-hide" data-static-recipe-shell="1" data-recipe-view-group="standard">
<div class="book-form" role="group" aria-label="Recipe formulation">
<button class="recipe-variant-tag" type="button" data-formulation="original" aria-pressed="true">Original Recipe</button><button class="recipe-variant-tag" type="button" data-formulation="suggested" aria-pressed="false">Suggested Alternative</button>
<span class="recipe-variant-tag active" role="status" data-custom hidden>Custom</span>
</div>
<div class="variant-switcher" data-recipe-variant-rows="1" data-book-versions role="tablist" aria-label="Recipe variance">
<?php foreach ($choices as $key=>$label): ?>
<button type="button" class="variant-tab" role="tab" data-variant="<?= $key ?>" aria-selected="<?= $selected===$key?'true':'false' ?>" tabindex="<?= $selected===$key?0:-1 ?>"><?= $label ?></button>
<?php endforeach; ?>
</div>
<noscript><?php foreach ($choices as $key=>$label):
  $targetId=$isPie ? (strpos($key,'gluten-free')===0?'gluten-free-piecrust':'single-piecrust') : $recipeId; ?>
<a href="<?= $recipePath ?>/<?= $targetId ?><?= $key==='original'?'':'?version='.$key ?>"><?= $label ?></a>
<?php endforeach; ?></noscript>
</div>
<div class="recipe-details-intro recipe-view-hidden" data-recipe-view-group="details">
<p>Standard Variance uses the book’s measures. 1 cup = 240 ml, 1 tbsp = 15 ml and 1 tsp = 5 ml. Weight and volume use ingredient profiles. Actual weights vary with brand, packing and piece size.</p>
</div>
<?php $powderIndex=0; foreach ($panels as $panelKey=>$recipe):
  $panelWords = [];
  $hasFlourParts = false;
  $panelId = $isPie ? ($panelKey==='original'?'single-piecrust':'gluten-free-piecrust') : $recipeId;
  $version = $fat && $panelKey!=='original' ? ($panelKey===$fat?'vegan':'inactive') : $panelKey;
  $version = $isPie ? ($panelKey==='original'?'original vegan':'gluten-free gluten-free-vegan')
    : ($version==='original'?'original gluten-free':($version==='vegan'?'vegan gluten-free-vegan':'inactive'));
  $visible = !$fullVariants || in_array($selected,explode(' ',$version),true);
  $suffix = $visible ? '' : '-'.$panelKey;
  if ($fullVariants): ?>
<div class="variant-panel" data-variant-panel="<?= $panelKey ?>" data-recipe-variant-only="<?= $version ?>" data-title="<?= $escape($recipe['title']) ?>" data-path="<?= $recipePath ?>/<?= $panelId ?>"<?= $visible?'':' hidden' ?>>
<?php endif; ?>
<div data-recipe-view-group="standard">
<h4 class="recipe-ingredients-heading" data-section="ingredients" id="ingredients<?= $suffix ?>">Ingredients <a class="info-link recipe-info-view-link print-hide" data-scroll-to-ingredients="" href="/baseline-recipe-box/ingredient-library?filter=<?= $panelId ?>" aria-label="View recipe ingredient information">(View)</a></h4>
<p><strong>Per batch</strong> <?php if ($panelId==='chocolate-babka'): ?><span data-recipe-variant-only="original vegan"><?= $escape($recipe['yield']) ?></span><span data-recipe-variant-only="gluten-free gluten-free-vegan" hidden>Serves 6–8. Rest the dough, then let it rise once in the tin. Bake for 40–45 minutes.</span><?php else: ?><?= $escape($recipe['yield']) ?><?php endif; ?></p>
<?php if ($hasVegan && $panelKey!=='original'): ?><p class="note"><small>Vegan adaptation · Untested</small></p><?php endif; ?>
<?php if ($recipe['xanthan'] || isset($components['gluten-free-piecrust'])): ?>
<?php if (isset($components['gluten-free-piecrust'])): ?>
<p data-recipe-variant-only="gluten-free gluten-free-vegan" hidden><?= $recipeText('Use Gluten-Free Piecrust instead of steps 1–3. Cool before filling.', $panelKey) ?></p>
<?php else: ?>
<p data-recipe-variant-only="gluten-free gluten-free-vegan" hidden><?= isset($recipe['gumGroup']) ? 'Add the xanthan gum to the cake batter only. Leave it out of the crumb topping.' : 'Whisk the measured xanthan gum into the dry ingredients before adding any liquid.' ?></p>
<?php endif; ?>
<?php endif; ?>
<?php foreach ($recipe['groups'] as $section=>$rows): ?>
<?php if ($section!=='Ingredients' || count($recipe['groups'])>1): ?>
<p class="ing-subhead"><strong><?= $escape($section) ?></strong></p>
<?php endif; ?>
<ul data-ingredients-list>
<?php foreach ($rows as $row):
  [$key,$step,$min,$unit] = $row;
  $max = $row[5] ?? $min;
  $variants = [''=>[$key,$min,$max,$unit]];
  if ($key === 'single-piecrust') {
    $variants = ['original'=>[$key,$min,$max,$unit], 'alternative'=>['gluten-free-piecrust',$min,$max,$unit]];
  }
  $flourBasis = in_array($key,['shortcrust-pastry','flaky-pastry','suet-pastry','choux-pastry'],true);
  $gfName = '';
  $parts=$flourParts($panelId,$section,$recipe,$row);
  if ($parts) {
    $hasFlourParts=true;
    $variants=['original'=>[$key,$min,$max,$unit]];
    foreach ($parts as $part=>$grams) {
      $grams=round($grams,3);
      $variants['part-'.$part]=[$part,$grams,$grams,'g'];
    }
    if ($key==='flour' && $recipe['xanthan'] && ($recipe['gumGroup'] ?? $section)===$section) {
      $variants['gum']=['xanthan',$recipe['xanthan'],$recipe['xanthan'],'tsp'];
    }
  }
  if (isset($gfReplacements[$key])) {
    $replacement=$gfReplacements[$key];
    $gfName=strtolower($records[$recordIds[$replacement]][1]);
    if ($key==='tortilla' && $min===1) $gfName='gluten-free corn tortilla';
    $variants=['original'=>[$key,$min,$max,$unit],'adapted'=>[$replacement,$min,$max,$unit]];
  } elseif (in_array($key,$gfProducts,true)) {
    $gfName=$key==='quick-and-easy-vegan-biscuits' ? 'batch of gluten-free vegan biscuit dough'
      : 'certified gluten-free '.($row[6] ?? strtolower($records[$recordIds[$key]][1]));
    $variants=['original'=>[$key,$min,$max,$unit],'adapted'=>[$key,$min,$max,$unit]];
  }
  foreach ($variants as $variant=>[$ingredient,$low,$high,$measure]):
    $only = $variant === '' ? '' : ($variant === 'original' ? 'original vegan' : 'gluten-free gluten-free-vegan');
    $cycle = null;
    $partRow = strpos($variant,'part-')===0 || $variant==='gum';
    $rowLabel = $partRow ? strtolower($records[$recordIds[$ingredient]][1]) : ($row[6] ?? null);
    // A firm block is a preparation requirement, not a second library entry.
    $block = in_array($panelId, ['a-different-grumble','fruit-crumble','shortcrust-pastry',
      'single-piecrust','double-piecrust','plain-scones','cheese-straws'], true);
    if ($rowLabel==='vegan block margarine') $rowLabel='vegan margarine (block)';
    if ($block && $rowLabel==='margarine') $rowLabel='margarine (block)';
    $milkTip = $recipe['milkTip'] ?? 'Soya adds body to the egg-free chocolate crumb.';
    if ($ingredient === 'plant-milk' && isset($cycles[$panelId][$ingredient])) {
      $milkTip = 'Choose an unsweetened, unflavoured milk. '.(isset($susanRecipes[$panelId]) ? $milkTip : 'Use the same quantity for each option.');
    }
    // Vegan baking blocks keep the dedicated vegan method panel.
    if (isset($cycles[$panelId][$ingredient]) && !($ingredient==='margarine' && $panelKey!=='original' && $hasVegan)) {
      [$others] = $cycles[$panelId][$ingredient];
      if ($ingredient==='fruit-jam' && in_array('vegan-cream',$others,true)) {
        $others=[$panelKey==='original' ? 'cream' : 'vegan-cream'];
      }
      $choicesForRow = [];
      foreach (array_merge([$ingredient], $others) as $index=>$id) {
        $label = $index === 0 && isset($rowLabel) ? $rowLabel : strtolower($records[$recordIds[$id]][1]);
        $choice = ['key'=>$id, 'label'=>$label, 'href'=>$libraryPath.'/'.$recordIds[$id]];
        if ($panelId==='strawberry-protein-smoothie' && $index) $choice['label']='frozen '.$label;
        if ($ingredient==='dairy-free-ranch-dressing' && !$index) $choice['href']=$componentPath($id,$panelKey);
        if ($ingredient==='taco' && $index) $choice['quantity']=[1,'tsp'];
        if ($ingredient==='jalapeno' && $index) {
          $choice['quantity']=[2,'tbsp'];
          $choice['label'].=', optional';
        }
        if ($ingredient==='ketchup' && $index) $choice['label'].=' to taste';
        if ($ingredient==='breadcrumbs' && $panelId==='potatoes-au-gratin-casserole') {
          if ($index) $choice['label'].=', optional';
          $choice['gfLabel']='certified gluten-free '.$choice['label'];
        }
        if ($ingredient === 'plant-milk') {
          $milk = $index === 0 ? 'soya milk' : $label;
          $choice['label'] = str_replace(['plant milk','soya milk'], $milk, $row[6]);
          $choice['word'] = $milk;
          if ($index === 0) {
            $choice['key'] = 'milk';
            $choice['href'] = $libraryPath.'/'.$recordIds['milk'];
          }
        }
        if ($ingredient==='dairy-milk' && $index) {
          $choice['label']='unsweetened '.$label;
          $choice['word']=$label;
        }
        if ($index && $id==='margarine' && in_array($ingredient,['oil','shortening'],true)) {
          $choice['label']='vegan margarine';
          $choice['word']=$ingredient==='oil'?'melted vegan margarine':'cold vegan margarine';
          $choice['tip']=$ingredient==='oil'?'Melt the margarine and let it cool before mixing.':'Use a cold vegan block and omit the salt.';
        }
        if ($panelId==='easy-vegan-french-toast' && $id==='margarine') {
          $choice['label']='vegan margarine for frying';
          $choice['tip']='Melt in the pan over medium heat before adding the bread.';
        }
        if ($index && $id==='coconut-oil' && $ingredient==='oil') {
          $choice['label']='coconut oil';
          $choice['word']='melted coconut oil';
          if (isset($liquidCoconut[$panelId])) {
            $choice['label']='melted coconut oil';
            $choice['tip']=$liquidCoconut[$panelId];
            if ($panelId!=='lemon-poppy-seed-muffins') $choice['tip'].=' '.$records[$recordIds[$id]][5];
            if ($panelId!=='gluten-free-piecrust') $choice['tip'].=' Use room-temperature liquids so the oil stays fluid.';
          }
        }
        if ($index && $id==='coconut-oil' && $ingredient==='shortening') {
          $choice['label']='coconut oil';
          $choice['tip']=$records[$recordIds[$id]][5].' Beat while soft but still solid. Chill briefly if it starts to melt.';
        }
        if ($index && $id === 'coconut-oil' && in_array($ingredient,['butter','margarine'],true)) {
          // The cupboard measures a cup of margarine as 226 g.
          $grams = $low * ($measure === 'cup' ? 226 : 1) * 0.8;
          $choice['grams'] = $grams;
          $choice['label'] = (in_array($panelId, ['healthy-apricot-slices','strawberry-shortbread-hearts','lemon-thyme-tea-cookies',
            'double-crust-fudge-bars','lemon-bars','almond-biscuits',
            'fruit-crumble','chocolate-biscuits','shortbread-fingers','petticoat-tails','brown-sugar-apple-pie','a-different-grumble','autumn-upside-down-pudding'], true)
            ? 'firm ' : '').'coconut oil';
          if ($panelId==='a-different-grumble') {
            $choice['tip']='Rub in small, firm pieces for a crisp, crumbly oat topping. '.$records[$recordIds[$id]][5];
          }
          if ($panelId==='merry-muffins') {
            $choice['label']='coconut oil, melted and cooled';
            $choice['tip']='Use room-temperature yoghurt and eggs to keep the oil liquid. '.$records[$recordIds[$id]][5];
          }
          if ($panelId==='new-york-style-crumb-cake') {
            $choice['tip']='Toss into the topping while liquid to form small clusters. Keep the batter oil separate. '.$records[$recordIds[$id]][5];
          }
          if ($panelId==='healthy-apricot-slices') {
            $choice['prep']='Rub in the firm oil. If the oats will not hold together when squeezed, sprinkle in cold water a teaspoon at a time until they do.';
          }
          if ($panelId==='lemon-thyme-tea-cookies') {
            $choice['tip']='Choose refined oil to keep the lemon and thyme distinct. Press the fine crumbs firmly into the tin. '.$records[$recordIds[$id]][5];
          }
          if ($panelId==='rest-and-be-thankful-chocolate-cake') $choice['label']='melted coconut oil';
          $choice['word']=$choice['label'];
          if (in_array($panelId,['shortbread-fingers','petticoat-tails','strawberry-shortbread-hearts'],true)) {
            $choice['prep']='Use cool, pliable coconut oil. If the dough is crumbly, add cold water a teaspoon at a time until it holds together. Chill the shaped dough for 15 minutes before baking.';
          }
        }
        if ($ingredient==='butter' && $index && $id==='margarine') {
          $choice['label']=preg_replace('/butter/i','margarine',$row[6] ?? 'butter');
          $choice['word']='margarine';
        }
        if ($ingredient==='brandy' && !$index) $choice['word']='brandy';
        if ($ingredient==='fruit' && $panelId==='fruit-crumble' && $index) {
          $fresh=$id==='apples';
          $choice['label']=$fresh ? 'sweetened fresh apples' : 'sweetened canned peaches';
          $choice['tip']=$fresh ? 'Weigh after peeling and coring.' : 'Weigh after draining.';
          $choice['instruction']=$fresh ? 'Peel, core and thinly slice the apples. Spread them in an ovenproof dish.' : 'Drain the peaches, slice and spread in an ovenproof dish.';
        }
        if ($ingredient==='fruit-jam' && $index && in_array($id,['cream','vegan-cream'],true)) {
          $choice['label']=$id==='cream' ? 'whipped cream' : 'whipped vegan cream';
          $choice['tip']='Whip to soft peaks. Fill the cooled sponge just before serving.';
        }
        if ($ingredient==='flavouring' && $index) {
          $choice['label']=$label.' to taste';
          $choice['instruction']=$id==='cocoa' ? 'Sift in cocoa gradually and mix until smooth.' : 'Mix in '.$label.' a little at a time, tasting as you go.';
          if ($panelId==='glace-icing') $choice['instruction'].=' Use immediately.';
        }
        if ($id==='oats' && $panelId==='melting-moments') $choice['gfLabel']='certified gluten-free rolled oats';
        if ($id==='oat-milk') {
          $choice['gfLabel']='certified gluten-free '.$choice['label'];
          $choice['gfTip']='Adds body and a mild oat flavour. Choose unsweetened oat milk labelled gluten-free.';
        }
        if ($block && $id==='margarine') {
          if ($index) $choice['label'].=' (block)';
          $choice['word']=$choice['word'] ?? 'margarine';
          $choice['tip']=$choice['tip'] ?? 'Use a cold, full-fat block so the fat stays firm as you rub it into the flour.';
        }
        $choice['suggested'] = ($recommended[$panelId][$ingredient] ?? '') === $choice['key'];
        if ($index && !isset($choice['tip'])) $choice['tip'] = [
          'butter'=>'Butter gives a rich flavour and firms on cooling. Use unsalted butter.',
          'margarine'=>'Choose a full-fat margarine suitable for baking.',
          'apple-juice'=>'A light fruit flavour without alcohol. The finish is sweeter and less warming.',
          'grape-juice'=>'Mellow fruit sweetness without alcohol. It gives a softer finish.',
          'oat-milk'=>'Adds a creamy texture and a mild oat flavour. Use unsweetened milk.',
          'almond'=>'Adds a light nutty flavour. Choose unsweetened almond milk.',
          'rice'=>'A lighter, naturally sweeter milk. Use an unsweetened variety.',
        ][$id] ?? $records[$recordIds[$id]][5];
        $choicesForRow[] = $choice;
      }
      $cycle = ['choices'=>$choicesForRow];
    } elseif ($fat && in_array($panelKey, ['oil','butter'], true)
      && in_array($ingredient, ['margarine','vegan-butter','coconut-oil'], true)) {
      $cycle = ['panel'=>$panelKey==='oil' ? 'butter' : 'oil'];
    }
    if (!$partRow && !$cycle && isset($preparations[$ingredient]) && (($measure && $low>0) || in_array($ingredient,['icing','caster-sugar','chips'],true))
        && ($ingredient!=='almonds' || ($row[6] ?? '')==='ground almonds')) {
      [$target,$label,$prep,$tip]=$preparations[$ingredient];
      if ($variant==='adapted' && $ingredient==='oatmeal') $label='certified gluten-free '.$label;
      $original=$variant==='adapted' ? $gfName : $row[6] ?? $labels[$ingredient] ?? strtolower($records[$recordIds[$ingredient]][1]);
      $base=['key'=>$ingredient,'label'=>$original,'href'=>$libraryPath.'/'.$recordIds[$ingredient]];
      if ($ingredient==='almonds') $base['ingredient']='ground-almonds';
      $alt=['key'=>'prepared-'.$ingredient,'ingredient'=>$target,'label'=>$label,'href'=>$libraryPath.'/'.$recordIds[$target],
        'tip'=>$tip,'prep'=>$prep,'suggested'=>in_array($ingredient,['juice','orangejuice','almonds','oatmeal'],true)
          || ($ingredient==='chips' && in_array($panelId,['blondies','chocolate-chip-cookies','double-crust-fudge-bars'],true))];
      if (isset($companion[$ingredient])) {
        $extra=$companion[$ingredient];
        $alt['extra']=['key'=>$extra,'label'=>strtolower($records[$recordIds[$extra]][1]),'href'=>$libraryPath.'/'.$recordIds[$extra]];
      }
      if ($ingredient==='powder') $alt['word']='the bicarbonate and cream of tartar mixture';
      $opts=[$base,$alt];
      $cycle=['choices'=>$opts];
    }
    if (isset($cycle['choices'])) $panelWords[$ingredient] = true;
    $names = isset($rowLabel) ? [$ingredient] : array_merge([$ingredient], $alternatives[$ingredient] ?? []);
?>
<li<?php if ($variant==='adapted'): ?> data-gf-adapted<?php endif; ?><?php if ($sourceExtras($row)): ?> data-extra-keys="<?= implode(' ',$sourceExtras($row)) ?>"<?php endif; ?><?php if (in_array($ingredient,['self-raising','powder'],true)): ?> data-powder-id="<?= ++$powderIndex ?>"<?= $ingredient==='powder' && !$partRow?' data-native-powder':'' ?><?php endif; ?><?= $low != $high ? ' data-amount-range' : '' ?><?php if ($cycle): ?> data-ingredient-cycle="<?= $escape(json_encode($cycle)) ?>"<?php endif; ?><?php if ($only): ?> data-recipe-variant-only="<?= $only ?>"<?= in_array($selected,explode(' ',$only),true)?'':' hidden' ?><?php endif; ?><?= $step ? ' data-method-step="'.$step.'"' : '' ?> data-ingredient="<?= $ingredient==='almonds' && ($row[6] ?? '')==='ground almonds' ? 'ground-almonds' : $ingredient ?>">
<span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><?php if ($measure): ?><span class="amt" data-base-min="<?= $low ?>" data-base-max="<?= $high ?>" data-base-unit="<?= $measure ?>"><?= ($partRow && $measure==='g' ? (string)$low : $amountText($low)) . ($low != $high ? '–'.$amountText($high) : '') . ($measure === 'count' ? '' : ' '.$measure) . ($measure === 'cup' && $high > 1 ? 's' : '') ?></span><?php endif; ?></span>
<span class="recipe-ingredient-name"><span class="ingredient-copy"><?php if ($cycle): ?><span data-cycle-links><?php endif; ?><?php foreach ($names as $pos=>$k): ?><?= $pos ? ($pos===count($names)-1?' or ':', ') : '' ?><a<?= !$pos ? ' class="ing-link" data-ingredient="'.$k.'"' : '' ?> href="<?= isset($components[$k]) ? $componentPath($k, $panelKey) : $libraryPath.'/'.$recordIds[$k] ?>"><?= $escape($variant==='adapted' ? $gfName : $rowLabel ?? $components[$k] ?? $labels[$k] ?? strtolower($records[$recordIds[$k]][1])) ?></a><?php endforeach; ?><?php if ($cycle): ?></span><?php endif; ?><?= $partRow ? '' : $escape($row[4] ?? '') ?><?= $flourBasis ? ' (flour basis)' : '' ?></span><?php if ($ingredient === 'plant-milk' || ($ingredient === 'milk' && $recipeId === 'agave-sweetened-chocolate-cake')): ?>
<button type="button" class="milk-info print-hide" aria-label="<?= $escape('Soya milk is the everyday default. '.$milkTip) ?>"></button><?php elseif ($cycle): ?><button type="button" class="book-info print-hide" aria-label="<?= $escape($records[$recordIds[$ingredient]][5]) ?>"></button><?php endif; ?></span></span>
</li>
<?php endforeach; endforeach; ?>
</ul>
<?php endforeach; ?>
<div class="recipe-method-heading-row" data-recipe-method-header><h4 data-section="method" id="method<?= $suffix ?>">Method</h4></div>
<?php
  $adaptation='';
  if ($panelId==='barley-vegetable-soup') {
    $adaptation='Check the rice after 35 minutes. Stop simmering once tender and add stock if needed.';
  } elseif ($panelId==='white-bean-and-orzo-minestrone') {
    $adaptation='Follow the cooking time on the gluten-free orzo packet.';
  } elseif ($panelId==='vegan-pigs-in-a-blanket') {
    $adaptation='Use the gluten-free vegan version of the biscuit dough. Roll each piece between sheets of baking paper.';
  } elseif ($panelId==='chocolate-babka') {
    $adaptation='Keep the filling and streusel separate. Use the psyllium gel only in the dough. Allow one rise in the tin.';
  } elseif ($panelId==='choux-pastry') {
    $adaptation='Cook the paste over low heat until it leaves a film on the pan, then cool until just warm. Add the '.($panelKey==='original'?'beaten egg':'aquafaba mixture').' gradually until the paste falls in a thick V from a spatula. Stop before the paste becomes runny; pipe straight away.';
  } elseif (in_array($panelId,['eclairs','summer-fruit-puffs'],true)) {
    $adaptation='Prepare the gluten-free Choux Pastry component. Pipe evenly onto baking paper. Avoid opening the oven until the shells are well risen and set; pierce the baked shells and cool on a rack so steam can escape before filling.';
  } elseif (in_array($panelId,['flaky-pastry','rough-puff-pastry'],true)) {
    $adaptation='Keep the dough and fat cool, but pliable. Roll between lightly floured baking paper and use the paper to support the folds. If the dough cracks, let it warm slightly or patch the edges; chill after each fold.';
  } elseif ($panelId==='shortcrust-pastry') {
    $adaptation='Rub the cold fat in to a sandy texture. Add water gradually until a pressed handful holds together. Rest covered for 15 minutes, roll between baking paper, and lift it into the tin without stretching. Patch any cracks before baking.';
  } elseif (in_array($panelId,['fritter-batter','pouring-batter'],true)) {
    $adaptation='Whisk in the liquid gradually and rest for 10 minutes to hydrate. Adjust the consistency with a little extra liquid if needed; beat again just before cooking. Fried batter should coat the food evenly without a thick, gummy layer.';
  } elseif (in_array($panelId,['coating-white-sauce','pouring-white-sauce'],true)) {
    $adaptation='Cook the fat and flour briefly without browning, remove from the heat and whisk in the milk in small additions. Return to low heat and stir until smooth and thickened. Adjust with milk only after the starch has fully cooked.';
  } elseif ($panelId==='baklava') {
    $adaptation='Keep the gluten-free filo covered while layering. Brush each sheet gently with the selected fat and patch tears with offcuts.';
  } elseif (in_array($panelId,['fruit-crumble','a-different-grumble'],true)) {
    $adaptation='Rub the cool fat into the dry ingredients until small clumps form. Scatter them loosely over the fruit without pressing down.';
  } elseif ($hasFlourParts && $recipe['type']==='Biscuit') {
    $adaptation='If the dough softens, chill for 15 minutes before shaping. Let the biscuits firm up on the tray before lifting.';
  } elseif ($hasFlourParts && $recipe['type']==='Cake') {
    $adaptation='Mix until no dry streaks remain. Bake promptly and let the cake firm up before turning it out.';
  }
?>
<p data-recipe-variant-only="gluten-free gluten-free-vegan"<?= strpos($selected,'gluten-free')===0 ? '' : ' hidden' ?>><small>Gluten-free adaptation · Untested. Use certified gluten-free ingredients throughout, including any prepared components. Avoid cross-contact.<?php if ($hasFlourParts): ?> Where the method says flour, first whisk together the listed <a href="<?= $libraryPath ?>/gluten-free-plain-flour-blend">flours and starches</a> with any baking powder and xanthan gum listed for that step.<?php endif; ?> <?= $escape($adaptation) ?></small></p>
<div data-cycle-preparation></div>
<ol class="recipe-method-steps" role="list">
<?php foreach ($recipe['steps'] as [$action,$instruction]):
  $actionHtml = $escape($action);
  $methodHtml = $recipeText($instruction, $panelKey);
  if (($panelId==='butter-icing' && $action==='Flavour') || ($panelId==='glace-icing' && $action==='Finish')) $methodHtml='<span data-cycle-instruction="flavouring">'.$methodHtml.'</span>';
  if ($panelId==='fruit-crumble' && $action==='Prepare') $methodHtml='<span data-cycle-instruction="fruit">'.$methodHtml.'</span>';
  if ($panelId==='chocolate-babka') {
    $gfAction = ['Beat and knead'=>'Beat the dough','First rise'=>'Rest the dough','Twist the loaf'=>'Transfer to the tin','Second rise'=>'Let the dough rise'][$action] ?? '';
    if ($gfAction) $actionHtml='<span data-recipe-variant-only="original vegan">'.$actionHtml.'</span><span data-recipe-variant-only="gluten-free gluten-free-vegan" hidden>'.$gfAction.'</span>';
    $adjusted=[
      'Start the dough'=>'Whisk the psyllium into the water and leave for 5 minutes. Combine the dough flours, tapioca starch and sugar in the mixer bowl.',
      'Mix the dough'=>'Stir the vanilla into the warm milk mixture. Beat the psyllium gel into the dry ingredients, gradually adding the milk mixture.',
      'Beat and knead'=>'Beat with the paddle until smooth and cohesive. The dough should be soft and slightly tacky.',
      'First rise'=>'Cover and rest for 20 minutes so the dough firms up.',
      'Roll and fill'=>'Spread between oiled sheets. Lift off the top sheet, distribute the filling and roll using the lower sheet for support.',
      'Twist the loaf'=>'Ease the roll into the prepared tin without stretching and add the remaining topping.',
      'Second rise'=>'Cover and leave to rise once until puffy.'
    ];
    if (isset($adjusted[$action])) $methodHtml='<span data-recipe-variant-only="original vegan">'.$methodHtml.'</span><span data-recipe-variant-only="gluten-free gluten-free-vegan" hidden>'.$escape($adjusted[$action]).'</span>';
  }
  if (isset($panelWords['powder'])) {
    $methodHtml=preg_replace('~\bbaking powder\b~i','<span data-cycle-word="powder">$0</span>',$methodHtml);
  }
  foreach ($cycles[$panelId] ?? [] as $source=>[, $phrase]) {
    if ($source==='golden-syrup' && $phrase==='syrup' && $panelKey!=='original') $phrase='golden syrup';
    if ($source==='fruit-jam' && $panelKey==='original' && in_array($panelId,['jam-tarts','swiss-roll'],true)) $phrase='jam or curd';
    if ($phrase === '' || !isset($panelWords[$source])) continue;
    $methodHtml = preg_replace('~\b'.preg_quote($phrase, '~').'\b~',
      '<span data-cycle-word="'.$source.'">$0</span>', $methodHtml);
  }
?>
<li><strong class="recipe-method-action"><?= $actionHtml ?>.</strong> <?= $methodHtml ?>
<?php foreach ($recipe['tips'] ?? [] as [$actions, $label, $advice]):
  if (!in_array($action, $actions, true)) continue; ?>
<details class="recipe-step-tip"<?= $panelId==='chocolate-babka' && ($action==='First rise' || $label==='Overnight preparation') ? ' data-recipe-variant-only="original vegan"' : '' ?>>
<summary><strong>Tip · <?= $escape($label) ?></strong></summary>
<p><?= $recipeText($advice, $panelKey) ?></p>
</details>
<?php endforeach; ?>
</li>
<?php endforeach; ?>
</ol>

</div>
<div class="recipe-view-hidden" data-recipe-view-group="guidance">
<h4 data-section="guidance" id="guidance<?= $suffix ?>">Guidance</h4>
<?php foreach ($recipe['tips'] ?? [] as [, $label, $advice]): ?>
<p><strong><?= $escape($label) ?>.</strong> <?= $recipeText($advice, $panelKey) ?></p>
<?php endforeach; ?>
<?php if ($recipe['note']): ?><p><?= $recipeText($recipe['note'], $panelKey) ?></p><?php endif; ?>
<?php [$author,$bookTitle] = $books[$bookFor($recipeId)]; ?>
<small>Adapted from <?= $escape($author) ?>, <cite><?= $escape($bookTitle) ?></cite>, “<?= $escape($recipe['title']) ?>”<?php if ($recipe['pages']): ?>, <?= strpos($recipe['pages'],'–')===false?'p.':'pp.' ?> <?= $recipe['pages'] ?><?php endif; ?>.</small>
</div>
<?php if ($fullVariants): ?></div><?php endif; ?>
<?php endforeach; ?>
</article>
<script>
(() => {
  const tabs = document.querySelector('[data-book-versions]');
  const card = tabs.closest('article');
  card.querySelector('.print-btn').addEventListener('click',()=>window.printCard(card.id));
  const panels = Array.from(card.querySelectorAll('.variant-panel'));
  const title = card.querySelector('h1');
  const pie = <?= $isPie?'true':'false' ?>;

  const badges=card.querySelector('[data-book-badges]');
  const facts=<?= json_encode($bookFacts) ?>;
  const components=<?= json_encode($componentKeys) ?>;
  const componentVersions=<?= json_encode($componentVersions) ?>;
  const veganBook=<?= json_encode($veganBook) ?>;
  const componentBase=<?= json_encode($recipePath.'/') ?>;
  // Component links must follow the active edition, including on direct GF routes.
  function syncComponentLinks(){
    const gf=card.dataset.diet.startsWith('gluten-free');
    const vegan=veganBook || card.dataset.diet.endsWith('vegan');
    for(const link of card.querySelectorAll('a[href^="'+componentBase+'"]')){
      const url=new URL(link.href);
      const key=url.pathname.slice(componentBase.length);
      const component=componentVersions[key];
      if(!component || key==='gluten-free-piecrust') continue;
      url.searchParams.delete('version');
      url.searchParams.delete('fat');
      if(gf) url.searchParams.set('version',vegan || component.vegan?'gluten-free-vegan':'gluten-free');
      else if(vegan && !component.vegan) url.searchParams.set('version','vegan');
      if(vegan && component.fat && card.dataset.activeFat) url.searchParams.set('fat',card.dataset.activeFat);
      const target=url.pathname+url.search;
      if(link.getAttribute('href')!==target) link.setAttribute('href',target);
    }
  }
  const symbols={Wheat:'W',Barley:'B',Oats:'O',Milk:'M',Egg:'E',Soya:'So',Almonds:'Al',Walnuts:'Wa',
    Pistachios:'Pi',Pecans:'Pe',Cashews:'Ca','Tree nuts':'N','Pine nuts':'PiN',Peanuts:'Pn',Celery:'Ce',Mustard:'Mu',
    Sesame:'Se',Fish:'Fi',Crustaceans:'Cr',Sulphites:'Su'};
  function refreshBadges(){
    const gf=card.dataset.diet.startsWith('gluten-free');
    const vegan=veganBook || card.dataset.diet.endsWith('vegan');
    const edition=vegan ? card.dataset.activeFat || 'vegan' : 'original';
    const contains=new Set(), check=new Set();
    let animal=false, uncertain=false, unverifiedGluten=false;
    const grainNames=['Wheat','Barley','Oats','Rye'];
    syncComponentLinks();
    for(const row of card.querySelectorAll('[data-ingredients-list] li[data-ingredient]')){
      if(row.closest('[hidden]:not([data-recipe-view-group])')) continue;
      const key=row.dataset.ingredient;
      const linked=components[key]?.[edition] || [key];
      const extra=row.dataset.extraKeys?.split(' ') || [];
      for(const ingredient of [...linked,...extra]){
        const info=facts[ingredient];
        if(!info) continue;
        animal ||= !!info.animal;
        uncertain ||= !!info.uncertain;
        const adapted=gf && row.hasAttribute('data-gf-adapted');
        for(const item of info.contains || []){
          if(adapted && grainNames.includes(item) && item!=='Oats') check.add(item);
          else contains.add(item);
          if(grainNames.includes(item) && !adapted) unverifiedGluten=true;
        }
        for(const item of info.check || []){
          check.add(item);
          if(grainNames.includes(item) && !adapted) unverifiedGluten=true;
        }
      }
    }
    const fresh=document.createDocumentFragment();
    const warnings=document.createElement('span');
    warnings.className='book-warnings';
    function add(symbol,label,kind){
      const badge=document.createElement('button');
      badge.type='button';
      badge.className='book-badge';
      badge.dataset.kind=kind;
      badge.textContent=symbol;
      badge.setAttribute('aria-label',label);
      card.bindBookTip(badge);
      (kind==='diet' ? fresh : warnings).append(badge);
    }
    if(!animal){
      if(contains.has('Egg') || contains.has('Milk') || (uncertain && !vegan)) add('V','Vegetarian','diet');
      else add('Ve','Vegan','diet');
    }
    if(!unverifiedGluten){
      add('GF',gf?'Gluten-free adaptation, untested. Use verified gluten-free products and components; avoid cross-contact.':'No gluten-containing ingredient flagged. Check all product labels and avoid cross-contact.','diet');
    } else if(gf){
      add('GF?','Gluten-free adaptation requires further ingredient or component checks. Review the grain indicators and verify every product before use.','check');
    }
    for(const name of contains) add(symbols[name],name+' flagged in the listed ingredients, including optional ingredients. Verify product labels and cross-contact.','allergen');
    for(const name of check) if(!contains.has(name)) add(symbols[name]+'?',name+' may be present. Verify product labels and cross-contact.','check');
    if(!contains.size && !check.size) add('⚠','No allergens flagged in recipe data. Not a complete allergen assessment; verify product labels and cross-contact.','check');
    badges.replaceChildren(fresh,warnings);
  }
  card.refreshBookBadges=()=>queueMicrotask(refreshBadges);
  document.addEventListener('DOMContentLoaded',refreshBadges,{once:true});

  function update(version, fat) {
    card.dataset.diet = version;
    card.dataset.activeFat = fat;
    const vegan = version.endsWith('vegan');
    const gf = version.startsWith('gluten-free');
    const selected = pie ? (gf?'gluten-free':'original') : vegan ? fat || 'vegan' : 'original';
    const active = panels.find(panel => panel.dataset.variantPanel === selected);
    for (const panel of panels) {
      const key = panel.dataset.variantPanel;
      if (key === 'oil' || key === 'butter') {
        panel.dataset.recipeVariantOnly = key === fat ? 'vegan gluten-free-vegan' : 'inactive';
      }
      panel.hidden = panel !== active;
      for (const name of ['ingredients','method','guidance']) {
        const heading = panel.querySelector('[data-section="'+name+'"]');
        heading.id = panel === active ? name : name+'-'+key;
      }
    }
    if (pie) {
      document.title = document.title.replace(title.textContent,active.dataset.title);
      title.textContent = active.dataset.title;
    }
    syncComponentLinks();
    const url = new URL(location.href);
    if (active) url.pathname = active.dataset.path;
    url.searchParams.delete('variant');
    if (version!=='original' && !(pie && gf)) url.searchParams.set('version',version);
    else url.searchParams.delete('version');
    if (vegan && fat) url.searchParams.set('fat',fat);
    else url.searchParams.delete('fat');
    if (url.href!==location.href) history.replaceState(history.state,'',url);
  }

  tabs.addEventListener('click', event => {
    const tab = event.target.closest('[data-variant]');
    if (!tab) return;
    update(tab.dataset.variant, card.dataset.activeFat);
    // A first tap can arrive before the deferred shared scripts initialise.
    if (!card.__baselineSetRecipeVariant) {
      for (const button of tabs.querySelectorAll('[data-variant]')) {
        button.setAttribute('aria-selected', String(button===tab));
        button.tabIndex = button===tab ? 0 : -1;
      }
    }
  }, true);
  card.setBookFat = fat => update(card.dataset.diet, fat);
})();
</script>
<script>
document.addEventListener('DOMContentLoaded', () => window.BASELINE_ensureContentUi(), {once:true});
</script>
<?php endif; ?>
</main>
</div>
<div id="book-tip" role="tooltip" hidden></div>
<script>
(() => {
  const tip = document.getElementById('book-tip');
  let current;
  function closeTip() {
    current?.removeAttribute('aria-describedby');
    tip.hidden = true;
    current = null;
  }
  function show(button) {
    closeTip();
    current = button;
    button.setAttribute('aria-describedby',tip.id);
    const row=button.closest('li[data-ingredient-cycle]');
    tip.replaceChildren();
    if (button.dataset.riseHeading) {
      function section(title,detail){
        const block=document.createElement('div');
        const heading=document.createElement('strong');
        heading.textContent=title;
        block.append(heading,'\n'+detail);
        tip.append(block);
      }
      section(button.dataset.riseTitle,button.closest('[data-ingredient="soda"]')
        ? 'Both amounts change together. Using less may reduce bitterness and give a gentler rise.'
        : 'Adjust rise and texture. Using less may reduce a bitter aftertaste.');
      section(button.dataset.riseHeading,button.dataset.riseDetail);
      if(button.dataset.riseSource) section(button.dataset.riseSource,button.dataset.riseReference);
      if(button.dataset.riseStandard==='yes') section('Flour standard · 100%','2 level tsp per 150 g of plain flour.');
      const warning=document.createElement('div');
      warning.textContent='Excessive amounts may cause bitterness or sinking.';
      tip.append(warning);
    } else if (!row) tip.textContent=button.getAttribute('aria-label');
    else {
      const card=row.closest('[data-ingredient-cycles]');
      const cycle=JSON.parse(row.dataset.ingredientCycle);
      const gf=card.dataset.diet.startsWith('gluten-free');
      let options=cycle.choices;
      if (cycle.panel) {
        const first=card.dataset.defaultFat;
        options=[first,first==='oil'?'butter':'oil'].map(fat=>{
          const item=card.querySelector('[data-variant-panel="'+fat+'"] .ingredient-cycle[data-panel]')?.closest('li');
          return {label:item?.querySelector('a.ing-link')?.textContent,
            tip:item?.querySelector('.book-info')?.dataset.baseTip};
        }).filter(option=>option.label);
      }
      options.forEach((choice,index)=>{
        const name=(gf && choice.gfLabel) || choice.label;
        const heading=document.createElement('strong');
        const suffix=(index===0?' (original)':'')+(choice.suggested?' (suggested)':'');
        heading.textContent=name.charAt(0).toUpperCase()+name.slice(1)+(choice.extra?' + '+choice.extra.label:'')+suffix;
        const detail=(gf && choice.gfTip) || choice.tip || (index===0 && button.dataset.baseTip);
        if(index) tip.append('\n');
        tip.append(heading);
        if(detail) tip.append('\n'+detail);
      });
    }
    tip.hidden = false;
    tip.style.left='6px';
    const box = (button.closest('.recipe-ingredient-row') || button).getBoundingClientRect();
    const header=document.querySelector('.bl-homebar')?.getBoundingClientRect();
    const topEdge=header && header.top<=0 && header.bottom>0 ? header.bottom : 0;
    const above=box.top-topEdge-12, below=innerHeight-box.bottom-12;
    tip.style.maxHeight=Math.max(48,above,below)+'px';
    tip.scrollTop=0;
    tip.style.pointerEvents=tip.scrollHeight>tip.clientHeight?'auto':'none';
    tip.style.left = Math.max(6, Math.min(box.left, innerWidth-tip.offsetWidth-6)) + 'px';
    tip.style.top = (above >= tip.offsetHeight ? box.top-tip.offsetHeight-6 : box.bottom+6) + 'px';
  }
  function bindTip(button) {
    button.dataset.baseTip=button.getAttribute('aria-label');
    button.addEventListener('pointerenter', event => { if(event.pointerType==='mouse') show(button); });
    button.addEventListener('pointerleave', event => {
      if(event.pointerType!=='mouse') return;
      if(tip.style.pointerEvents!=='auto') closeTip();
      else setTimeout(()=>{ if(current===button && !tip.matches(':hover') && !button.matches(':hover')) closeTip(); },180);
    });
    button.addEventListener('focus', () => { if(button.matches(':focus-visible')) show(button); });
    button.addEventListener('blur', closeTip);
    button.addEventListener('click', event => {
      event.stopPropagation();
      if(current===button && event.pointerType==='touch') closeTip();
      else show(button);
    });
  }
  document.querySelectorAll('.book-author,.milk-info,.book-info,.book-badge').forEach(bindTip);
  const bookCard=document.querySelector('article[data-diet]');
  if(bookCard) bookCard.bindBookTip=bindTip;
  tip.addEventListener('pointerleave',event=>{ if(event.pointerType==='mouse') closeTip(); });
  document.addEventListener('click', closeTip);
  document.addEventListener('keydown', event => { if(event.key==='Escape') closeTip(); });
  window.addEventListener('scroll', event => { if(event.target!==tip) closeTip(); }, true);
  window.addEventListener('resize', closeTip);
})();
</script>
</body>
</html>
