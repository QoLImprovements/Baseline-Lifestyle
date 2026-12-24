<?php
if (!isset($beRoRecipes, $records)) return;

$records += [
  'vegan-cheddar' => ['vegan-cheddar', 'Vegan Cheddar', 'Plant alternative', 'A firm plant-based cheese for grating.', 'Choose a block suitable for melting.', 'Grate finely to melt evenly.', 'Use in sauces, quiche and cheese straws.', 'Keep chilled as directed on the pack.'],
  'gram-flour' => ['gram-flour', 'Gram flour', 'Flour', 'Finely ground chickpeas.', 'Its starch and protein help bind batters.', 'Whisk into cold liquid until smooth.', 'Use in baked fillings and batter.', 'Store sealed and dry.'],
  'tofu' => ['tofu', 'Silken tofu', 'Soya', 'Soft-set soya curd.', 'Blends to a smooth, creamy consistency.', 'Drain before weighing.', 'Blend into the quiche filling.', 'Follow pack instructions after opening.'],
  'vegan-sausages' => ['vegan-sausages', 'Vegan sausages', 'Plant alternative', 'Plant-based sausages suitable for roasting.', 'Choose a variety that holds its shape.', 'Check the cooking time on the pack.', 'Bake with batter for toad in the hole.', 'Follow pack storage instructions.'],
  'chickpeas' => ['chickpeas', 'Chickpeas', 'Pulse', 'Cooked chickpeas, drained.', 'Give savoury fillings texture and body.', 'Mash lightly for a softer filling.', 'Use in curried pastry cases.', 'Refrigerate leftovers in a covered container.'],
  'vegetable-suet' => ['vegetable-suet', 'Vegetable suet', 'Fat', 'Shredded plant fat for pastry.', 'The small pieces separate the dough as it cooks.', 'Choose a vegan variety.', 'Combine with self-raising flour for dumplings and rolled puddings.', 'Keep sealed as directed on the pack.'],
];

// Build both panels from one vegan method. Only the fat and its handling differ.
// A baking block is about 80% fat. Restore moisture where the dough needs it.
$withFat = static function(array $groups, array $steps, bool $addMilk, string $handling): array {
  $butter = compact('groups', 'steps');
  foreach ($groups as $section => $rows) {
    foreach ($rows as $i => $row) {
      if ($row[0] !== 'margarine') continue;
      $oil = round($row[2] * 0.8, 1);
      $groups[$section][$i] = ['coconut-oil', $row[1], $oil, 'g', '', $oil, 'refined coconut oil'];
      $step = $row[1];
      $steps[$step - 1][1] = $handling.' '.$steps[$step - 1][1];
      if ($addMilk) {
        $ml = round($row[2] - $oil, 1);
        $groups[$section][] = ['plant-milk', $step, $ml, 'ml', '', $ml, 'extra unsweetened soya milk'];
      }
    }
  }
  return ['butter'=>$butter, 'oil'=>compact('groups', 'steps')];
};

$adaptations = [
  'almond-biscuits' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Almond Biscuits' => [
          ['self-raising', 1, 175, 'g', '', 175, 'self-raising flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['almonds', 1, 50, 'g', '', 50, 'ground almonds'],
          ['margarine', 1, 150, 'g', '', 150, 'vegan block margarine'],
          ['almond-essence', 2, 0, '', '', 0, 'few drops of almond essence'],
          ['almonds', 2, 0, '', '', 0, 'blanched almonds'],
        ],
      ],
      [
        ['Mix', 'Rub the fat into the combined dry ingredients.'],
        ['Shape', 'Add essence, bring together by hand and roll thinly. Cut rounds and press half an almond into each.'],
        ['Bake', 'Use greased trays at 180°C for 15 minutes.'],
      ],
      false, 'Use cool, pliable oil. Chill the mixture for 15 minutes before baking.'
    ),
  ],
  'almond-slices' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Almond Slices' => [
          ['shortcrust-pastry', 1, 100, 'g', '', 100, 'vegan Shortcrust Pastry'],
          ['fruit-jam', 1, 3, 'tbsp', '', 3, 'raspberry jam'],
          ['margarine', 2, 75, 'g', '', 75, 'vegan block margarine'],
          ['caster-sugar', 2, 75, 'g', '', 75, 'caster sugar'],
          ['almonds', 2, 100, 'g', '', 100, 'ground almonds'],
          ['ground-rice', 2, 50, 'g', '', 50, 'ground rice'],
          ['soya-yoghurt', 2, 45, 'g', '', 45, 'plain unsweetened soya yoghurt'],
          ['powder', 2, 0.25, 'tsp', '', 0.25, 'baking powder'],
          ['almonds', 3, 25, 'g', '', 25, 'flaked almonds'],
        ],
      ],
      [
        ['Line', 'Sift the baking powder with the ground rice. Line an 18 cm square tin with Shortcrust Pastry and spread jam over the base.'],
        ['Fill', 'Cream the fat with sugar. Beat in almonds, rice and soya yoghurt and spread over jam.'],
        ['Bake', 'Scatter flaked almonds on top. Bake at 190°C for 20–25 minutes. Cool before slicing.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'apple-fritters' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Apple Fritters' => [
          ['apples', 1, 0, '', '', 0, 'cooking apples'],
          ['fritter-batter', 2, 0, '', '', 0, 'vegan Fritter Batter'],
          ['oil', 2, 0, '', '', 0, 'rapeseed oil for frying'],
          ['caster-sugar', 3, 0, '', '', 0, 'caster sugar'],
        ],
      ],
      'steps' => [
        ['Slice', 'Peel and core apples and cut into rings.'],
        ['Fry', 'Dip in Fritter Batter. Deep fry at 180°C, turning until golden on both sides.'],
        ['Serve', 'Drain on kitchen paper, toss in sugar and serve hot. Try pineapple rings, banana slices or pear wedges instead.'],
      ],
    ]],
  ],
  'arrowroot-glaze' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Arrowroot Glaze' => [
          ['arrowroot', 1, 2, 'tsp', '', 2, 'arrowroot'],
          ['water', 1, 150, 'ml', '', 150, 'fruit juice or water'],
        ],
      ],
      'steps' => [
        ['Blend', 'Use water or vegan fruit juice. Mix arrowroot with a little of the cold liquid until smooth.'],
        ['Cook', 'Boil the rest, pour over the paste and return to the pan. Stir until clear. Cool before using.'],
      ],
    ]],
  ],
  'bakewell-tart' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Bakewell Tart' => [
          ['shortcrust-pastry', 1, 175, 'g', '', 175, 'vegan Shortcrust Pastry'],
          ['fruit-jam', 1, 2, 'tbsp', '', 2, 'fruit jam'],
          ['margarine', 2, 75, 'g', '', 75, 'vegan block margarine'],
          ['caster-sugar', 2, 75, 'g', '', 75, 'caster sugar'],
          ['almonds', 2, 100, 'g', '', 100, 'ground almonds'],
          ['ground-rice', 2, 50, 'g', '', 50, 'ground rice'],
          ['soya-yoghurt', 2, 45, 'g', '', 45, 'plain unsweetened soya yoghurt'],
          ['powder', 2, 0.25, 'tsp', '', 0.25, 'baking powder'],
          ['almond-essence', 2, 0, '', '', 0, 'few drops of almond essence (optional)'],
          ['almonds', 3, 0, '', '', 0, 'blanched almonds'],
        ],
      ],
      [
        ['Line', 'Sift the baking powder with the ground rice. Reserve some Shortcrust Pastry for lattice strips. Line an 18 cm flan tin with the rest and spread with jam.'],
        ['Fill', 'Cream the fat and sugar. Add combined almonds and rice alternately with soya yoghurt. Flavour if liked and spread over jam.'],
        ['Bake', 'Decorate with a pastry lattice and almonds. Bake at 200°C for 35–40 minutes.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'be-ro-christmas-cake' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Be-Ro Christmas Cake' => [
          ['flour', 1, 350, 'g', '', 350, 'plain flour'],
          ['spice', 1, 1, 'tsp', '', 1, 'mixed spice'],
          ['almonds', 1, 100, 'g', '', 100, 'ground almonds'],
          ['linseed', 1, 4, 'tbsp', '', 4, 'ground linseed'],
          ['water', 1, 12, 'tbsp', '', 12, 'water for the linseed'],
          ['plant-milk', 1, 150, 'ml', '', 150, 'unsweetened soya milk'],
          ['margarine', 2, 225, 'g', '', 225, 'vegan block margarine'],
          ['caster-sugar', 2, 225, 'g', '', 225, 'caster sugar'],
          ['currants', 2, 225, 'g', '', 225, 'currants'],
          ['sultanas', 2, 225, 'g', '', 225, 'sultanas'],
          ['raisins', 2, 225, 'g', '', 225, 'raisins'],
          ['cherries', 2, 100, 'g', '', 100, 'vegan halved glacé cherries'],
          ['peel', 2, 100, 'g', '', 100, 'chopped candied mixed peel'],
        ],
      ],
      [
        ['Prepare', 'Soak linseed in its water for 10 minutes. Grease and line the tin. Sift flour, spice and almonds. Beat the gel with the soya milk.'],
        ['Mix', 'Cream the fat and sugar. Alternate spoonfuls of dry ingredients and linseed mixture. Fold in the fruit and peel.'],
        ['Bake', 'Transfer to tin. Protect the outside with a brown paper collar and bake at 150°C for 3½–4 hours.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'birthday-gateau' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Birthday Gateau' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['caster-sugar', 1, 175, 'g', '', 175, 'caster sugar'],
          ['soya-yoghurt', 1, 135, 'g', '', 135, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.75, 'tsp', '', 0.75, 'baking powder'],
          ['self-raising', 1, 175, 'g', '', 175, 'self-raising flour'],
          ['butter-icing', 3, 0, '', '', 0, 'vegan Butter Icing'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar until fluffy. Beat in the yoghurt gradually with a little flour, then fold in the rest.'],
        ['Bake', 'Follow the Victoria Sandwich method, dividing between greased sandwich tins at 180°C. Check after 20–25 minutes and bake until springy and a skewer comes out clean.'],
        ['Decorate', 'Cool and sandwich with Butter Icing. Decorate as desired.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'brandy-snaps' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Brandy Snaps' => [
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['caster-sugar', 1, 50, 'g', '', 50, 'caster sugar'],
          ['golden-syrup', 1, 2, 'tbsp', '', 2, 'golden syrup'],
          ['self-raising', 2, 50, 'g', '', 50, 'self-raising flour'],
          ['ground-ginger', 2, 0.5, 'tsp', '', 0.5, 'ground ginger'],
          ['brandy', 2, 1, 'tsp', '', 1, 'vegan brandy or rum'],
          ['lemon-essence', 2, 0, '', '', 0, 'few drops of lemon essence'],
          ['vegan-cream', 4, 0, '', '', 0, 'whipped vegan cream'],
        ],
      ],
      [
        ['Melt', 'Heat oven to 180°C. Grease a tray and wooden spoon handles. Melt fat, sugar and syrup gently together.'],
        ['Mix', 'Off the heat stir in flour, ginger, spirit and essence.'],
        ['Bake', 'Space small spoonfuls at least 7.5 cm apart. Bake in small batches for 7–10 minutes.'],
        ['Roll', 'Cool briefly, wrap around spoon handles and slide onto a rack once set. Warm briefly if stiff. Fill with vegan cream just before serving.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'broccoli-quiche' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Broccoli Quiche' => [
          ['shortcrust-pastry', 1, 175, 'g', '', 175, 'vegan Shortcrust Pastry'],
          ['onion', 2, 1, 'count', '', 1, 'sliced onion'],
          ['broccoli', 2, 150, 'g', '', 150, 'small broccoli florets'],
          ['tofu', 3, 250, 'g', '', 250, 'silken tofu'],
          ['cornflour', 3, 20, 'g', '', 20, 'cornflour'],
          ['plant-milk', 3, 60, 'ml', '', 60, 'unsweetened soya milk'],
          ['salt', 3, 0, '', '', 0, 'salt and freshly ground black pepper'],
          ['vegan-cheddar', 3, 100, 'g', '', 100, 'grated vegan Cheddar'],
        ],
      ],
      'steps' => [
        ['Line', 'Heat oven to 190°C. Line a greased 23 cm flan ring with Shortcrust Pastry.'],
        ['Blanch', 'Boil onion for 2 minutes. Add broccoli for another 2 minutes. Drain well.'],
        ['Bake', 'Blend tofu, cornflour, soya milk and seasoning until smooth. Spread over the vegetables in the pastry shell, scatter with vegan Cheddar and bake for about 45 minutes until set. Rest for 15 minutes before cutting.'],
      ],
    ]],
  ],
  'brown-sugar-apple-pie' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Brown Sugar Apple Pie' => [
          ['shortcrust-pastry', 1, 175, 'g', '', 175, 'vegan Shortcrust Pastry'],
          ['caster-sugar', 1, 2, 'tbsp', '', 2, 'caster sugar'],
          ['apples', 2, 375, 'g', '', 375, 'canned apple slices'],
          ['apples', 2, 1, 'count', '', 1, 'peeled sliced dessert apple'],
          ['brown', 2, 4, 'tbsp', '', 4, 'soft brown sugar'],
          ['margarine', 2, 50, 'g', '', 50, 'vegan block margarine'],
          ['juice', 2, 2, 'tbsp', '', 2, 'bottled lemon juice'],
        ],
      ],
      [
        ['Prepare', 'Make Shortcrust Pastry incorporating the caster sugar after rubbing in fat. Cover and rest somewhere cool.'],
        ['Fill', 'Layer both apples in a 23 cm pie dish. Sprinkle with brown sugar, dot with the fat and spoon over lemon juice.'],
        ['Bake', 'Roll a lid, trim, crimp and vent. Decorate with trimmings if desired. Bake at 200°C for 25 minutes until golden. Rest 5–10 minutes.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'butter-icing' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Butter Icing' => [
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['icing', 1, 100, 'g', '', 100, 'sifted icing sugar'],
          ['flavouring', 2, 0, '', '', 0, 'vegan flavouring and colouring as required'],
        ],
      ],
      [
        ['Cream', 'Soften the fat until pliable. Beat in icing sugar gradually until fluffy. Keep cool until needed.'],
        ['Flavour', 'Add colour and flavour to taste. Choose vanilla or almond essence, grated citrus zest with 1 tsp juice, 2 tsp coffee essence, 25 g melted vegan chocolate, 2 tsp cocoa with ½ tsp vanilla or chopped walnuts. Double to coat as well as fill.'],
      ],
      true, 'Use soft, opaque oil. Beat in extra soya milk a little at a time to reach a smooth spreading or piping texture.'
    ),
  ],
  'butter-tartlets' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Butter Tartlets' => [
          ['shortcrust-pastry', 1, 175, 'g', '', 175, 'vegan Shortcrust Pastry'],
          ['margarine', 2, 25, 'g', '', 25, 'vegan block margarine'],
          ['currants', 2, 100, 'g', '', 100, 'currants'],
          ['demerara-sugar', 2, 100, 'g', '', 100, 'Demerara sugar'],
          ['aquafaba', 2, 30, 'ml', '', 30, 'unsalted aquafaba'],
          ['vanilla-essence', 2, 0, '', '', 0, 'few drops of vanilla essence'],
          ['glace-icing', 3, 0, '', '', 0, 'vegan Glacé Icing'],
          ['cherries', 3, 0, '', '', 0, 'vegan glacé cherries'],
        ],
      ],
      [
        ['Line', 'Roll Shortcrust Pastry thinly. Cut 7.5 cm discs and line patty tins.'],
        ['Fill', 'Melt the fat and cool slightly. Stir in currants, sugar, aquafaba and vanilla. Spoon into the cases.'],
        ['Bake', 'Allow 15–20 minutes at 200°C. Cool before decorating with Glacé Icing and cherries.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'butterfly-cakes' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Butterfly Cakes' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 100, 'g', '', 100, 'caster sugar'],
          ['soya-yoghurt', 1, 90, 'g', '', 90, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.5, 'tsp', '', 0.5, 'baking powder'],
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
          ['butter-icing', 3, 0, '', '', 0, 'vegan Butter Icing'],
          ['icing', 3, 0, '', '', 0, 'icing sugar'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar. Beat in the yoghurt gradually with a little flour. Fold in remaining flour.'],
        ['Bake', 'Half fill paper cases or greased patty tins and bake at 190°C for about 15 minutes until firm.'],
        ['Decorate', 'Cool, cut a slice from each top and halve it. Spoon on Butter Icing, arrange halves as wings and dust with icing sugar.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'cheese-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Cheese Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['salt', 1, 0.5, 'tsp', '', 0.5, 'salt'],
          ['pepper', 1, 0, '', '', 0, 'pinch of pepper'],
          ['vegan-cheddar', 2, 100, 'g', '', 100, 'grated vegan Cheddar'],
          ['made-mustard', 2, 0.5, 'tsp', '', 0.5, 'made mustard'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce and season with salt and pepper.'],
        ['Finish', 'Stir in vegan Cheddar and mustard until smooth.'],
      ],
    ]],
  ],
  'cheese-straws' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Cheese Straws' => [
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['mustard-powder', 1, 0, '', '', 0, 'pinch of mustard powder'],
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['vegan-cheddar', 2, 75, 'g', '', 75, 'grated vegan Cheddar'],
          ['aquafaba', 2, 30, 'ml', '', 30, 'unsalted aquafaba'],
        ],
      ],
      [
        ['Rub in', 'Combine flour and seasonings and rub in the fat.'],
        ['Shape', 'Stir in vegan Cheddar and just enough aquafaba for a stiff dough. Roll very thinly and cut strips or rings.'],
        ['Bake', 'Arrange on a greased tray and bake at 180°C for 10–15 minutes.'],
      ],
      false, 'Rub in finely chopped firm oil. Add the liquid gradually until the mixture holds together.'
    ),
  ],
  'cherry-buns' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Cherry Buns' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 100, 'g', '', 100, 'caster sugar'],
          ['soya-yoghurt', 1, 90, 'g', '', 90, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.5, 'tsp', '', 0.5, 'baking powder'],
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
          ['cherries', 1, 50, 'g', '', 50, 'vegan chopped glacé cherries'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar. Beat in the yoghurt gradually with a little flour. Fold in remaining flour and chopped glacé cherries.'],
        ['Bake', 'Half fill paper cases or greased patty tins and bake at 190°C for about 15 minutes until firm.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'chocolate-biscuits' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Chocolate Biscuits' => [
          ['self-raising', 1, 225, 'g', '', 225, 'self-raising flour'],
          ['caster-sugar', 1, 100, 'g', '', 100, 'caster sugar'],
          ['cocoa', 1, 3, 'tbsp', '', 3, 'sifted unsweetened cocoa powder'],
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['plant-milk', 2, 5, 'tbsp', '', 5, 'unsweetened soya milk'],
          ['vanilla-essence', 2, 0, '', '', 0, 'few drops of vanilla essence'],
          ['glace-icing', 3, 0, '', '', 0, 'vegan Glacé Icing flavoured with vegan chocolate'],
          ['vegan-chocolate', 3, 0, '', '', 0, 'grated vegan chocolate'],
        ],
      ],
      [
        ['Mix', 'Rub the fat into flour, sugar and cocoa.'],
        ['Shape', 'Mix in soya milk and vanilla. Knead lightly, roll 5 mm thick and cut 7.5 cm rounds.'],
        ['Bake', 'Bake on greased trays at 190°C for 8–10 minutes. Cool on a rack before decorating with icing and vegan chocolate.'],
      ],
      false, 'Rub in finely chopped firm oil. Add the liquid gradually until the mixture holds together.'
    ),
  ],
  'chocolate-buns' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Chocolate Buns' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 100, 'g', '', 100, 'caster sugar'],
          ['soya-yoghurt', 1, 90, 'g', '', 90, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.5, 'tsp', '', 0.5, 'baking powder'],
          ['self-raising', 1, 75, 'g', '', 75, 'self-raising flour'],
          ['cocoa', 1, 25, 'g', '', 25, 'cocoa powder'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar. Beat in the yoghurt gradually with a little flour. Fold in remaining flour and cocoa powder.'],
        ['Bake', 'Half fill paper cases or greased patty tins and bake at 190°C for about 15 minutes until firm.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'be-ro-chocolate-chip-cookies' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Chocolate Chip Cookies' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['brown', 1, 75, 'g', '', 75, 'soft light brown sugar'],
          ['golden-syrup', 2, 2, 'tbsp', '', 2, 'golden syrup'],
          ['self-raising', 2, 175, 'g', '', 175, 'self-raising flour'],
          ['vegan-chocolate', 2, 100, 'g', '', 100, 'vegan chocolate chips'],
          ['plant-milk', 2, 2, 'tbsp', '', 2, 'unsweetened soya milk'],
        ],
      ],
      [
        ['Cream', 'Soften the fat and beat with sugar until fluffy.'],
        ['Mix', 'Stir in golden syrup, flour, chips and soya milk. Spoon onto greased trays.'],
        ['Bake', 'Bake at 180°C for 8–10 minutes. Transfer immediately to a cooling rack.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'chocolate-gateau' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Chocolate Gateau' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['caster-sugar', 1, 175, 'g', '', 175, 'caster sugar'],
          ['soya-yoghurt', 1, 135, 'g', '', 135, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.75, 'tsp', '', 0.75, 'baking powder'],
          ['self-raising', 1, 150, 'g', '', 150, 'self-raising flour'],
          ['cocoa', 1, 25, 'g', '', 25, 'cocoa powder'],
          ['butter-icing', 3, 0, '', '', 0, 'vegan Butter Icing'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar until fluffy. Beat in the yoghurt gradually with a little flour, then fold in the rest. Mix in the cocoa with the flour.'],
        ['Bake', 'Follow the Victoria Sandwich method, dividing between greased sandwich tins at 180°C. Check after 20–25 minutes and bake until springy and a skewer comes out clean.'],
        ['Finish', 'Cool, fill and coat with vegan chocolate Butter Icing.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'chocolate-log' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Chocolate Log' => [
          ['aquafaba', 1, 90, 'ml', '', 90, 'unsalted aquafaba'],
          ['oil', 1, 1, 'tbsp', '', 1, 'rapeseed oil'],
          ['plant-milk', 1, 30, 'ml', '', 30, 'unsweetened soya milk'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['self-raising', 1, 50, 'g', '', 50, 'self-raising flour'],
          ['cocoa', 1, 25, 'g', '', 25, 'cocoa powder'],
          ['butter-icing', 2, 0, '', '', 0, 'vegan Butter Icing'],
        ],
      ],
      'steps' => [
        ['Whisk', 'Whisk aquafaba to soft peaks, then beat in sugar gradually until glossy and firm. Gently fold in the combined oil and soya milk. Fold in sifted flour and cocoa without knocking out the air.'],
        ['Bake', 'Spread in a greased, lined Swiss roll tin. Bake at 220°C for 7–8 minutes. Turn onto baking paper, peel off lining and trim edges.'],
        ['Roll', 'Roll from the narrow end with clean baking paper inside. Cool, unroll, remove paper, spread with vanilla Butter Icing and reroll. Coat with vegan chocolate Butter Icing and rake with a fork for a bark pattern.'],
      ],
    ]],
  ],
  'chocolate-swiss-roll' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Chocolate Swiss Roll' => [
          ['aquafaba', 1, 90, 'ml', '', 90, 'unsalted aquafaba'],
          ['oil', 1, 1, 'tbsp', '', 1, 'rapeseed oil'],
          ['plant-milk', 1, 30, 'ml', '', 30, 'unsweetened soya milk'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['self-raising', 1, 50, 'g', '', 50, 'self-raising flour'],
          ['cocoa', 1, 25, 'g', '', 25, 'cocoa powder'],
          ['butter-icing', 2, 0, '', '', 0, 'vegan Butter Icing'],
        ],
      ],
      'steps' => [
        ['Whisk', 'Whisk aquafaba to soft peaks, then beat in sugar gradually until glossy and firm. Gently fold in the combined oil and soya milk. Fold in sifted flour and cocoa without knocking out the air.'],
        ['Bake', 'Spread in a greased, lined Swiss roll tin. Bake at 220°C for 7–8 minutes. Turn onto baking paper, peel off lining and trim edges.'],
        ['Roll', 'Roll from the narrow end with clean baking paper inside. Cool, unroll, remove paper, spread with vanilla Butter Icing and reroll.'],
      ],
    ]],
  ],
  'choux-pastry' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Choux Pastry' => [
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['water', 1, 150, 'ml', '', 150, 'water'],
          ['flour', 2, 100, 'g', '', 100, 'plain flour'],
          ['aquafaba', 3, 120, 'ml', '', 120, 'unsalted aquafaba'],
          ['gram-flour', 3, 20, 'g', '', 20, 'gram flour'],
          ['powder', 3, 1, 'tsp', '', 1, 'baking powder'],
        ],
      ],
      [
        ['Heat', 'Melt fat gently in water and bring to a full boil.'],
        ['Beat', 'Take off heat, stir in flour and return to heat. Beat until the dough forms a ball. Cool in a large bowl.'],
        ['Finish', 'Whisk gram flour and baking powder into aquafaba. Beat into the cooled dough gradually, stopping when the paste drops in a thick V from a spoon. Pipe immediately. Use this batch for 100 g Choux Pastry.'],
      ],
      true, 'Add the extra soya milk to the pan with the water.'
    ),
  ],
  'coating-white-sauce' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Coating White Sauce' => [
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['flour', 1, 50, 'g', '', 50, 'plain flour'],
          ['plant-milk', 2, 600, 'ml', '', 600, 'unsweetened soya milk'],
          ['seasoning', 2, 0, '', '', 0, 'vegan seasoning or flavouring'],
        ],
      ],
      [
        ['Roux', 'Melt the fat over moderate heat. Beat in flour until smooth and take off heat.'],
        ['Cook', 'Beat in soya milk gradually. Bring to the boil, stirring constantly. Cook gently for 2–3 minutes and season or flavour to taste.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'coffee-gateau' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Coffee Gateau' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['caster-sugar', 1, 175, 'g', '', 175, 'caster sugar'],
          ['soya-yoghurt', 1, 135, 'g', '', 135, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.75, 'tsp', '', 0.75, 'baking powder'],
          ['self-raising', 1, 175, 'g', '', 175, 'self-raising flour'],
          ['coffee-essence', 1, 1, 'tsp', '', 1, 'coffee essence or dissolved instant coffee'],
          ['butter-icing', 3, 0, '', '', 0, 'vegan Butter Icing'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar until fluffy. Beat in the yoghurt gradually with a little flour, then fold in the rest. Mix in the coffee.'],
        ['Bake', 'Follow the Victoria Sandwich method, dividing between greased sandwich tins at 180°C. Check after 20–25 minutes and bake until springy and a skewer comes out clean.'],
        ['Finish', 'Cool, fill and coat with coffee Butter Icing.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'coffee-kisses' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Coffee Kisses' => [
          ['self-raising', 1, 175, 'g', '', 175, 'self-raising flour'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['margarine', 1, 75, 'g', '', 75, 'vegan block margarine'],
          ['aquafaba', 2, 30, 'ml', '', 30, 'unsalted aquafaba'],
          ['instant-coffee', 2, 2, 'tsp', '', 2, 'instant coffee'],
          ['water', 2, 1, 'tbsp', '', 1, 'hot water'],
          ['butter-icing', 3, 0, '', '', 0, 'vegan Butter Icing'],
        ],
      ],
      [
        ['Mix', 'Rub the fat into flour and sugar.'],
        ['Shape', 'Dissolve coffee in hot water and mix in with aquafaba. Form walnut-sized balls and arrange on greased trays.'],
        ['Bake', 'Bake for 15 minutes at 180°C. Cool and pair with Butter Icing just before serving.'],
      ],
      false, 'Rub in finely chopped firm oil. Add the liquid gradually until the mixture holds together.'
    ),
  ],
  'countess-pudding' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Countess Pudding' => [
          ['margarine', 1, 75, 'g', '', 75, 'vegan block margarine'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['self-raising', 2, 75, 'g', '', 75, 'self-raising flour'],
          ['soya-yoghurt', 2, 45, 'g', '', 45, 'plain unsweetened soya yoghurt'],
          ['powder', 2, 0.25, 'tsp', '', 0.25, 'baking powder'],
          ['plant-milk', 2, 2, 'tbsp', '', 2, 'unsweetened soya milk'],
          ['currants', 2, 50, 'g', '', 50, 'currants'],
          ['vanilla-essence', 2, 0, '', '', 0, 'few drops of vanilla essence'],
        ],
      ],
      [
        ['Cream', 'Sift the baking powder with the flour. Beat the fat and sugar until fluffy.'],
        ['Mix', 'Beat in flour alternately with soya yoghurt and soya milk. Stir in currants and vanilla.'],
        ['Bake', 'Transfer to a greased ovenproof dish and bake at 180°C for about 30 minutes.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'dumplings' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Dumplings' => [
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
          ['vegetable-suet', 1, 50.0, 'g', '', 50.0, 'vegan vegetable suet'],
          ['water', 1, 0, '', '', 0, 'cold water to bind'],
        ],
      ],
      'steps' => [
        ['Shape', 'Mix flour and vegetable suet. Stir in just enough cold water to make a soft dough. Divide into 8–12 pieces and roll into balls with floured hands.'],
        ['Simmer', 'Add to vegetable stew for its final 20 minutes. For sweet dumplings cook in boiling water for 20 minutes and serve with jam or golden syrup.'],
      ],
    ]],
  ],
  'eccles-cakes' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Eccles Cakes' => [
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['currants', 1, 100, 'g', '', 100, 'currants'],
          ['brown', 1, 25, 'g', '', 25, 'brown sugar'],
          ['peel', 1, 25, 'g', '', 25, 'candied mixed peel'],
          ['flaky-pastry', 2, 225, 'g', '', 225, 'vegan Flaky Pastry'],
          ['plant-milk', 3, 0, '', '', 0, 'unsweetened soya milk to glaze'],
          ['caster-sugar', 3, 0, '', '', 0, 'caster sugar'],
        ],
      ],
      [
        ['Mix', 'Melt fat, stir in currants, brown sugar and peel. Transfer to a bowl and cool.'],
        ['Shape', 'Roll Flaky Pastry 5 mm thick and cut large circles. Spoon on filling, moisten edges and pinch together. Turn seam down and flatten lightly.'],
        ['Bake', 'Slash tops, brush with soya milk and scatter sugar over. Bake at 230°C for about 20 minutes.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'eclairs' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Eclairs' => [
          ['choux-pastry', 1, 100, 'g', '', 100, 'vegan Choux Pastry'],
          ['vegan-cream', 2, 150, 'ml', '', 150, 'vegan whipping cream'],
          ['glace-icing', 2, 0, '', '', 0, 'melted vegan chocolate or vegan Glacé Icing'],
        ],
      ],
      'steps' => [
        ['Pipe', 'Grease a tray and rinse to leave a thin film of water. Pipe Choux Pastry through a 1 cm nozzle in 7.5 cm lengths. Bake for 20 minutes at 220°C.'],
        ['Fill', 'Slit the sides immediately to release steam. Cool, fill with whipped vegan cream and top with vegan chocolate or Glacé Icing.'],
      ],
    ]],
  ],
  'eves-pudding' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Eves Pudding' => [
          ['apples', 1, 675, 'g', '', 675, 'peeled cored cooking apples'],
          ['sugar', 1, 50, 'g', '', 50, 'sugar'],
          ['victoria-sandwich', 2, 1, 'count', '', 1, 'vegan Victoria Sandwich batter (batch)'],
        ],
      ],
      'steps' => [
        ['Layer', 'Slice apples thinly. Layer with sugar in a greased ovenproof dish.'],
        ['Bake', 'Prepare one batch of Victoria Sandwich batter without filling or icing. Spread over apples and bake at 180°C for about 40 minutes.'],
      ],
    ]],
  ],
  'fancies' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Fancies' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['caster-sugar', 1, 175, 'g', '', 175, 'caster sugar'],
          ['soya-yoghurt', 1, 135, 'g', '', 135, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.75, 'tsp', '', 0.75, 'baking powder'],
          ['self-raising', 1, 175, 'g', '', 175, 'self-raising flour'],
          ['glace-icing', 3, 0, '', '', 0, 'vegan Glacé Icing'],
          ['nuts', 3, 0, '', '', 0, 'nuts'],
          ['cherries', 3, 0, '', '', 0, 'vegan glacé cherries'],
          ['angelica-and-crystallised-flowers', 3, 0, '', '', 0, 'vegan angelica and crystallised flowers'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar. Beat in the yoghurt gradually with a little flour. Fold in remaining flour.'],
        ['Bake', 'Spread in a greased 28 × 18 cm tin. Bake at 180°C for 30–35 minutes.'],
        ['Decorate', 'Cool and cut into shapes. Coat with Glacé Icing and decorate with nuts, cherries, angelica and flowers.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'flaky-pastry' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Flaky Pastry' => [
          ['flour', 1, 225, 'g', '', 225, 'plain flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['juice', 1, 0, '', '', 0, 'squeeze of lemon juice (optional)'],
          ['water', 1, 100, 'ml', '', 100, 'cold water approximately'],
        ],
      ],
      [
        ['Mix', 'Divide fat into quarters. Rub one quarter into salted flour. Bind with lemon and enough water for an elastic dough using a round-ended knife.'],
        ['Fold', 'Roll on a floured board into a long rectangle and brush off excess flour. Dot two thirds with a second quarter of fat. Fold the bare third in first, then fold over the other end. Seal edges and turn so folds are at the sides.'],
        ['Rest', 'Roll and repeat twice with remaining fat. Roll and fold once more without fat. Chill for an hour. The full batch corresponds to 225 g in Be-Ro recipes.'],
      ],
      false, 'Use thin shavings of cool, pliable oil. Chill between folds if it softens.'
    ),
  ],
  'french-apple-flan' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For French Apple Flan' => [
          ['apples', 1, 900, 'g', '', 900, 'cooking apples'],
          ['sugar', 1, 150, 'g', '', 150, 'sugar'],
          ['water', 1, 2, 'tbsp', '', 2, 'cold water'],
          ['shortcrust-pastry', 2, 175, 'g', '', 175, 'vegan Shortcrust Pastry'],
          ['brandy', 2, 1, 'tbsp', '', 1, 'vegan brandy (optional)'],
          ['lemon', 3, 0.5, 'count', '', 0.5, 'lemon (juice only)'],
          ['apples', 3, 2, 'count', '', 2, 'dessert apples'],
          ['jam', 4, 1, 'tbsp', '', 1, 'sieved apricot jam'],
        ],
      ],
      'steps' => [
        ['Purée', 'Peel, core and slice cooking apples. Soften gently with sugar and water. Beat smooth and drain in a sieve while cooling.'],
        ['Line', 'Line a 23 cm flan tin with Shortcrust Pastry. Add brandy to the purée if liked and spread over the base.'],
        ['Arrange', 'Peel, quarter and core dessert apples, dipping in lemon water. Slice thinly and overlap in circles over the purée.'],
        ['Glaze', 'Bake at 200°C for about 30 minutes until tender. Brush with warmed jam.'],
      ],
    ]],
  ],
  'fritter-batter' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Fritter Batter' => [
          ['flour', 1, 100, 'g', '', 100, 'plain flour'],
          ['powder', 1, 2, 'tsp', '', 2, 'baking powder'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['water', 2, 150, 'ml', '', 150, 'water'],
          ['oil', 2, 1, 'tbsp', '', 1, 'rapeseed oil'],
        ],
      ],
      'steps' => [
        ['Combine', 'Mix flour, baking powder and salt.'],
        ['Beat', 'Beat in water and oil gradually until the batter coats a spoon. Dip fruit or vegetables in the batter before frying at 180°C.'],
      ],
    ]],
  ],
  'fruit-crumble' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Fruit Crumble' => [
          ['fruit', 1, 350, 'g', '', 350, 'sweetened fresh or canned fruit'],
          ['margarine', 2, 50, 'g', '', 50, 'vegan block margarine'],
          ['self-raising', 2, 100, 'g', '', 100, 'self-raising flour'],
          ['sugar', 2, 50, 'g', '', 50, 'sugar'],
        ],
      ],
      [
        ['Prepare', 'Spread fruit in an ovenproof dish.'],
        ['Top', 'Rub the fat into flour to form crumbs. Stir in sugar and scatter evenly over fruit.'],
        ['Bake', 'Allow about 30 minutes at 190°C until golden and the fruit is tender.'],
      ],
      false, 'Use cool, pliable oil. Chill the mixture for 15 minutes before baking.'
    ),
  ],
  'fudge-icing' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Fudge Icing' => [
          ['margarine', 1, 25, 'g', '', 25, 'vegan block margarine'],
          ['plant-milk', 1, 1, 'tbsp', '', 1, 'unsweetened soya milk'],
          ['brown', 1, 1, 'tbsp', '', 1, 'soft brown sugar'],
          ['golden-syrup', 1, 2, 'tsp', '', 2, 'black treacle or golden syrup'],
          ['icing', 2, 100, 'g', '', 100, 'icing sugar'],
        ],
      ],
      [
        ['Melt', 'Gently melt the fat with soya milk, brown sugar and treacle or syrup in a saucepan.'],
        ['Beat', 'Beat in icing sugar and transfer to a bowl. Cool until set and use to sandwich cakes.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'glace-icing' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Glacé Icing' => [
          ['icing', 1, 100, 'g', '', 100, 'sifted icing sugar'],
          ['water', 1, 1, 'tbsp', '', 1, 'warm water'],
          ['flavouring', 2, 0, '', '', 0, 'vegan flavouring and colouring as required'],
        ],
      ],
      'steps' => [
        ['Mix', 'Gradually add warm water to icing sugar, stirring until smooth and thick enough to coat a spoon.'],
        ['Finish', 'Flavour and colour as desired. Use immediately.'],
      ],
    ]],
  ],
  'highlanders' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Highlanders' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 50, 'g', '', 50, 'caster sugar'],
          ['flour', 2, 100, 'g', '', 100, 'plain flour'],
          ['ground-rice', 2, 50, 'g', '', 50, 'ground rice'],
          ['demerara-sugar', 2, 0, '', '', 0, 'Demerara sugar'],
        ],
      ],
      [
        ['Cream', 'Beat the fat and caster sugar until light.'],
        ['Shape', 'Knead in flour and rice. Roll into a thick cylinder, coat in Demerara and slice into 15 discs.'],
        ['Bake', 'Bake on a greased tray at 190°C for 15 minutes until golden.'],
      ],
      false, 'Use cool, pliable oil. Chill the mixture for 15 minutes before baking.'
    ),
  ],
  'jam-tarts' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Jam Tarts' => [
          ['shortcrust-pastry', 1, 100, 'g', '', 100, 'vegan Shortcrust Pastry'],
          ['fruit-jam', 2, 0, '', '', 0, 'fruit jam'],
        ],
      ],
      'steps' => [
        ['Line', 'Thinly roll Shortcrust Pastry. Stamp out 7.5 cm circles and line patty tins.'],
        ['Bake', 'Add a little jam, leaving space for bubbling. Bake at 200°C for about 15 minutes. Top up after baking if desired.'],
      ],
    ]],
  ],
  'lemon-meringue-pie' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Lemon Meringue Pie' => [
          ['shortcrust-pastry', 1, 100, 'g', '', 100, 'vegan Shortcrust Pastry'],
          ['aquafaba', 3, 60, 'ml', '', 60, 'unsalted aquafaba'],
          ['caster-sugar', 2, 225, 'g', '', 225, 'caster sugar'],
          ['lemon', 2, 1, 'count', '', 1, 'lemon (grated zest and juice)'],
          ['water', 2, 150, 'ml', '', 150, 'boiling water'],
          ['cornflour', 2, 25, 'g', '', 25, 'cornflour'],
        ],
      ],
      'steps' => [
        ['Bake blind', 'Line an 18 cm flan tin with Shortcrust Pastry. Bake weighted with paper and beans at 190°C for 15 minutes. Remove weights and paper. Reduce to 150°C.'],
        ['Fill', 'Stir the lemon and just under half the sugar into the boiling water. Mix cornflour with a little cold water and whisk into the pan. Boil, stirring until thick. Pour into the case and cool.'],
        ['Top', 'Whisk aquafaba to stiff peaks in a grease-free bowl. Beat in the rest of the sugar gradually until glossy. Spread over the cooled filling and brown lightly with a kitchen torch just before serving.'],
      ],
    ]],
  ],
  'macaroons' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Macaroons' => [
          ['shortcrust-pastry', 1, 100, 'g', '', 100, 'vegan Shortcrust Pastry'],
          ['caster-sugar', 2, 50, 'g', '', 50, 'caster sugar'],
          ['almonds', 2, 50, 'g', '', 50, 'ground almonds'],
          ['aquafaba', 2, 30, 'ml', '', 30, 'unsalted aquafaba'],
          ['fruit-jam', 2, 0, '', '', 0, 'raspberry jam'],
        ],
      ],
      'steps' => [
        ['Line', 'Use three quarters of the thinly rolled Shortcrust Pastry for 7.5 cm rounds in patty tins.'],
        ['Fill', 'Combine sugar and almonds with enough aquafaba for a soft paste. Spoon onto a little jam in each case.'],
        ['Bake', 'Sprinkle with caster sugar and cross strips of reserved pastry on top. Bake at 200°C for 15–20 minutes.'],
      ],
    ]],
  ],
  'madaleines' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Madaleines' => [
          ['aquafaba', 1, 90, 'ml', '', 90, 'unsalted aquafaba'],
          ['oil', 1, 1, 'tbsp', '', 1, 'rapeseed oil'],
          ['plant-milk', 1, 30, 'ml', '', 30, 'unsweetened soya milk'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['self-raising', 1, 75, 'g', '', 75, 'self-raising flour'],
          ['fruit-jam', 2, 0, '', '', 0, 'fruit jam'],
          ['desiccated-coconut', 2, 0, '', '', 0, 'desiccated coconut'],
          ['cherries', 2, 0, '', '', 0, 'vegan glacé cherries'],
        ],
      ],
      'steps' => [
        ['Whisk', 'Whisk aquafaba to soft peaks, then beat in sugar gradually until glossy and firm. Gently fold in the combined oil and soya milk. Fold in sifted flour without knocking out the air.'],
        ['Bake', 'Divide among greased dariole moulds or patty tins. Bake at 200°C for 10 minutes. Cool, coat with jam, roll in coconut and top with cherries.'],
      ],
    ]],
  ],
  'maids-of-honour' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Maids of Honour' => [
          ['shortcrust-pastry', 1, 175, 'g', '', 175, 'vegan Shortcrust Pastry'],
          ['fruit-jam', 1, 2, 'tbsp', '', 2, 'raspberry jam'],
          ['margarine', 2, 50, 'g', '', 50, 'vegan block margarine'],
          ['caster-sugar', 2, 50, 'g', '', 50, 'caster sugar'],
          ['soya-yoghurt', 2, 45, 'g', '', 45, 'plain unsweetened soya yoghurt'],
          ['powder', 2, 0.25, 'tsp', '', 0.25, 'baking powder'],
          ['self-raising', 2, 50, 'g', '', 50, 'self-raising flour'],
        ],
      ],
      [
        ['Line', 'Sift the baking powder with the flour. Line patty tins with 7.5 cm rounds of thin Shortcrust Pastry. Divide jam among cases.'],
        ['Bake', 'Cream the fat with sugar, beat in soya yoghurt and fold in flour. Spoon over jam and bake for 20 minutes at 200°C.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'marmalade-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Marmalade Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['marmalade', 2, 2, 'tbsp', '', 3, 'marmalade'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce.'],
        ['Finish', 'Mix in marmalade after cooking.'],
      ],
    ]],
  ],
  'melting-moments' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Melting Moments' => [
          ['margarine', 1, 105, 'g', '', 105, 'vegan block margarine'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['aquafaba', 1, 15, 'ml', '', 15, 'unsalted aquafaba'],
          ['vanilla-essence', 1, 1, 'tsp', '', 1, 'vanilla essence'],
          ['self-raising', 2, 150, 'g', '', 150, 'self-raising flour'],
          ['oats', 2, 0, '', '', 0, 'rolled oats or desiccated coconut'],
          ['cherries', 2, 0, '', '', 0, 'vegan glacé cherries'],
        ],
      ],
      [
        ['Cream', 'Beat the fat and sugar until fluffy. Beat in aquafaba and vanilla.'],
        ['Shape', 'Mix in flour. Roll walnut-sized balls in oats or coconut. Flatten slightly on greased trays and top each with a piece of cherry.'],
        ['Bake', 'Allow 10–15 minutes at 180°C.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'milk-chocolate-cake' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Milk Chocolate Cake' => [
          ['self-raising', 1, 200, 'g', '', 200, 'self-raising flour'],
          ['caster-sugar', 1, 225, 'g', '', 225, 'caster sugar'],
          ['salt', 1, 0.5, 'tsp', '', 0.5, 'salt'],
          ['cocoa', 1, 25, 'g', '', 25, 'sifted unsweetened cocoa powder'],
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['soya-yoghurt', 2, 90, 'g', '', 90, 'plain unsweetened soya yoghurt'],
          ['powder', 2, 0.5, 'tsp', '', 0.5, 'baking powder'],
          ['vegan-cream', 2, 5, 'tbsp', '', 5, 'unsweetened soya cream'],
          ['water', 2, 5, 'tbsp', '', 5, 'water'],
          ['vanilla-essence', 2, 0, '', '', 0, 'few drops of vanilla essence'],
          ['milk-chocolate-icing', 3, 0, '', '', 0, 'vegan Milk Chocolate Icing'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Grease two solid 20.5 cm tins. Mix flour, sugar, salt and cocoa. Rub in the fat.'],
        ['Beat', 'Whisk soya yoghurt and soya cream together. Fold into the dry ingredients with vanilla and just enough water for a soft dropping consistency.'],
        ['Bake', 'Divide between tins and bake at 180°C for 30–35 minutes. Cool and use Milk Chocolate Icing between layers and on top.'],
      ],
      false, 'Rub in finely chopped firm oil. Add the liquid gradually until the mixture holds together.'
    ),
  ],
  'milk-chocolate-icing' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Milk Chocolate Icing' => [
          ['margarine', 1, 60, 'g', '', 60, 'vegan block margarine'],
          ['cocoa', 1, 1, 'tbsp', '', 1, 'cocoa powder'],
          ['icing', 2, 250, 'g', '', 250, 'sifted icing sugar'],
          ['plant-milk', 2, 3, 'tbsp', '', 3, 'unsweetened soya milk'],
          ['vanilla-essence', 2, 1, 'tsp', '', 1, 'vanilla essence'],
        ],
      ],
      [
        ['Melt', 'Melt the fat and blend in cocoa.'],
        ['Beat', 'Stir in icing sugar, hot soya milk and vanilla. Beat until thick and smooth.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'mocha-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Mocha Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['vegan-chocolate', 2, 1, 'tbsp', '', 1, 'grated vegan chocolate'],
          ['coffee-essence', 2, 0.5, 'tsp', '', 0.5, 'coffee essence'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce.'],
        ['Finish', 'Mix in vegan chocolate and coffee essence. Bring back to the boil for 2 minutes.'],
      ],
    ]],
  ],
  'moist-orange-cake' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Moist Orange Cake' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 100, 'g', '', 100, 'caster sugar'],
          ['soya-yoghurt', 1, 90, 'g', '', 90, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.5, 'tsp', '', 0.5, 'baking powder'],
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
          ['orange', 1, 1, 'count', '', 1, 'orange (grated zest)'],
          ['orangejuice', 1, 2, 'tbsp', '', 2, 'orange juice'],
          ['glace-icing', 3, 0, '', '', 0, 'vegan Glacé Icing'],
          ['orangejuice', 3, 4, 'tsp', '', 4, 'orange juice for icing'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar. Beat in the yoghurt gradually with a little flour. Fold in remaining flour, juice and most of the zest.'],
        ['Bake', 'Bake in one greased 18 cm tin at 180°C for 40–45 minutes. Leave whole and cool.'],
        ['Ice', 'Use orange juice in place of water in Glacé Icing. Spread over cake and finish with zest.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'mushroom-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Mushroom Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['salt', 1, 0.5, 'tsp', '', 0.5, 'salt'],
          ['pepper', 1, 0, '', '', 0, 'pinch of pepper'],
          ['mushrooms', 2, 50, 'g', '', 50, 'finely chopped cooked mushrooms'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce and season with salt and pepper.'],
        ['Finish', 'Stir in the cooked mushrooms.'],
      ],
    ]],
  ],
  'onion-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Onion Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['salt', 1, 0.5, 'tsp', '', 0.5, 'salt'],
          ['pepper', 1, 0, '', '', 0, 'pinch of pepper'],
          ['onion', 2, 225, 'g', '', 225, 'cooked chopped onion'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce and season with salt and pepper.'],
        ['Finish', 'Fold in the cooked onion.'],
      ],
    ]],
  ],
  'oysters' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Oysters' => [
          ['shortcrust-pastry', 1, 175, 'g', '', 175, 'vegan Shortcrust Pastry'],
          ['margarine', 2, 65, 'g', '', 65, 'vegan block margarine'],
          ['caster-sugar', 2, 65, 'g', '', 65, 'caster sugar'],
          ['almonds', 2, 75, 'g', '', 75, 'ground almonds'],
          ['soya-yoghurt', 2, 45, 'g', '', 45, 'plain unsweetened soya yoghurt'],
          ['powder', 2, 0.25, 'tsp', '', 0.25, 'baking powder'],
          ['almond-essence', 2, 0, '', '', 0, 'few drops of almond essence'],
          ['fruit-jam', 3, 0, '', '', 0, 'jam'],
          ['butter-icing', 3, 0, '', '', 0, 'vegan Butter Icing'],
          ['icing', 3, 0, '', '', 0, 'icing sugar'],
        ],
      ],
      [
        ['Line', 'Sift the baking powder with the ground almonds. Line patty tins with thin 7.5 cm rounds of Shortcrust Pastry.'],
        ['Bake', 'Cream the fat and sugar. Mix in almonds, soya yoghurt and essence. Spoon into shells and bake at 190°C for 20 minutes.'],
        ['Assemble', 'Cool and lift out each almond sponge. Fill shells with jam and Butter Icing. Replace the sponges at an angle and dust with icing sugar.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'pancakes' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Pancakes' => [
          ['pouring-batter', 1, 1, 'count', '', 1, 'vegan Pouring Batter (batch)'],
          ['oil', 1, 0, '', '', 0, 'rapeseed oil for frying'],
          ['sugar', 2, 0, '', '', 0, 'sugar'],
          ['golden-syrup', 2, 0, '', '', 0, 'syrup or citrus juice'],
        ],
      ],
      'steps' => [
        ['Fry', 'Heat a little oil in a frying pan. Stir Pouring Batter and swirl about 3 tbsp in the pan per pancake. Turn when golden underneath and cook the other side.'],
        ['Serve', 'Slide onto baking paper, sprinkle with sugar and roll. Serve hot with syrup, lemon or orange juice.'],
      ],
    ]],
  ],
  'parsley-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Parsley Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['salt', 1, 0.5, 'tsp', '', 0.5, 'salt'],
          ['pepper', 1, 0, '', '', 0, 'pinch of pepper'],
          ['parsley', 2, 1, 'tbsp', '', 1, 'chopped parsley'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce and season with salt and pepper.'],
        ['Finish', 'Mix in the parsley after cooking.'],
      ],
    ]],
  ],
  'pastry-flan-cases' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Pastry Flan Cases' => [
          ['shortcrust-pastry', 1, 225, 'g', '', 225, 'vegan Shortcrust Pastry'],
        ],
      ],
      'steps' => [
        ['Line', 'Drape rolled Shortcrust Pastry over the tin. Ease it into the corners, then trim with a rolling pin. Line with baking paper and weigh down with baking beans.'],
        ['Bake blind', 'Bake at 190°C for 15 minutes for a filling requiring further baking. For a cold filling allow 20 minutes, remove paper, beans and ring and bake for 5 minutes more.'],
      ],
    ]],
  ],
  'petticoat-tails' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Petticoat Tails' => [
          ['flour', 1, 250, 'g', '', 250, 'plain flour'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
        ],
      ],
      [
        ['Mix', 'Rub the fat into flour and sugar and knead smooth.'],
        ['Shape', 'Make two 18 cm circles about 1 cm thick. Mark each into eight wedges, decorate edges and prick with a fork.'],
        ['Bake', 'Use a greased tray at 160°C for 30 minutes until pale gold.'],
      ],
      false, 'Use cool, pliable oil. Chill the mixture for 15 minutes before baking.'
    ),
  ],
  'plain-scones' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Plain Scones' => [
          ['self-raising', 1, 225, 'g', '', 225, 'self-raising flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['plant-milk', 1, 0, '', '', 0, 'unsweetened soya milk to bind and glaze'],
        ],
      ],
      [
        ['Mix', 'Rub the fat into salted flour. Add soya milk gradually for a soft dough.'],
        ['Shape', 'Roll lightly to 1 cm thick and cut 6.5 cm rounds. Brush with soya milk for colour.'],
        ['Bake', 'Use a greased tray at 220°C for about 10 minutes. Serve with jam.'],
      ],
      false, 'Rub in finely chopped firm oil. Add the liquid gradually until the mixture holds together.'
    ),
  ],
  'potato-scones' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Potato Scones' => [
          ['potatoes', 1, 450, 'g', '', 450, 'peeled cooked floury potatoes'],
          ['salt', 1, 0.5, 'tsp', '', 0.5, 'salt'],
          ['margarine', 1, 50, 'g', '', 50, 'vegan block margarine'],
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
        ],
      ],
      [
        ['Mash', 'Work salt, the fat and flour into the mashed potatoes to form a stiff dough.'],
        ['Griddle', 'Knead gently on a floured board, roll 1 cm thick and cut triangles. Cook on a greased hot griddle for 4–5 minutes per side. Serve hot.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'pouring-batter' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Pouring Batter' => [
          ['flour', 1, 100, 'g', '', 100, 'plain flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['gram-flour', 1, 25, 'g', '', 25, 'gram flour'],
          ['powder', 1, 1, 'tsp', '', 1, 'baking powder'],
          ['plant-milk', 2, 300, 'ml', '', 300, 'unsweetened soya milk'],
        ],
      ],
      'steps' => [
        ['Start', 'Whisk flour, gram flour, baking powder and salt together. Make a well in the centre.'],
        ['Beat', 'Beat in soya milk gradually to form a smooth pouring batter. Use promptly while the raising agent is active.'],
      ],
    ]],
  ],
  'pouring-white-sauce' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Pouring White Sauce' => [
          ['margarine', 1, 40, 'g', '', 40, 'vegan block margarine'],
          ['flour', 1, 40, 'g', '', 40, 'plain flour'],
          ['plant-milk', 2, 600, 'ml', '', 600, 'unsweetened soya milk'],
          ['seasoning', 2, 0, '', '', 0, 'vegan seasoning or flavouring'],
        ],
      ],
      [
        ['Roux', 'Melt the fat over moderate heat. Beat in flour until smooth and take off heat.'],
        ['Cook', 'Beat in soya milk gradually. Bring to the boil, stirring constantly. Cook gently for 2–3 minutes and season or flavour to taste.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'queen-cakes' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Queen Cakes' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 100, 'g', '', 100, 'caster sugar'],
          ['soya-yoghurt', 1, 90, 'g', '', 90, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.5, 'tsp', '', 0.5, 'baking powder'],
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
          ['currants', 1, 50, 'g', '', 50, 'currants'],
        ],
      ],
      [
        ['Mix', 'Sift the baking powder with the flour. Cream the fat with sugar. Beat in the yoghurt gradually with a little flour. Fold in remaining flour and currants.'],
        ['Bake', 'Half fill paper cases or greased patty tins and bake at 190°C for about 15 minutes until firm.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'rich-almond-paste' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Rich Almond Paste' => [
          ['almonds', 1, 350, 'g', '', 350, 'ground almonds'],
          ['caster-sugar', 1, 175, 'g', '', 175, 'caster sugar'],
          ['icing', 1, 175, 'g', '', 175, 'icing sugar'],
          ['lemon', 2, 0.5, 'count', '', 0.5, 'lemon (juice only)'],
          ['aquafaba', 2, 30, 'ml', '', 30, 'unsalted aquafaba'],
        ],
      ],
      'steps' => [
        ['Combine', 'Mix ground almonds with both sugars.'],
        ['Bind', 'Add lemon juice and just enough aquafaba to make a flexible paste.'],
      ],
    ]],
  ],
  'rich-coconut-tartlets' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Rich Coconut Tartlets' => [
          ['shortcrust-pastry', 1, 100, 'g', '', 100, 'vegan Shortcrust Pastry'],
          ['fruit-jam', 1, 4, 'tbsp', '', 4, 'jam'],
          ['margarine', 2, 50, 'g', '', 50, 'vegan block margarine'],
          ['caster-sugar', 2, 50, 'g', '', 50, 'caster sugar'],
          ['soya-yoghurt', 2, 45, 'g', '', 45, 'plain unsweetened soya yoghurt'],
          ['powder', 2, 0.25, 'tsp', '', 0.25, 'baking powder'],
          ['desiccated-coconut', 2, 50, 'g', '', 50, 'desiccated coconut'],
        ],
      ],
      [
        ['Line', 'Cut thin Shortcrust Pastry into 7.5 cm rounds and line patty tins. Put ½ tsp jam in each case.'],
        ['Fill', 'Cream the fat with sugar, then mix in soya yoghurt, baking powder and coconut. Top each tart with a teaspoonful.'],
        ['Bake', 'Bake at 180°C for 20 minutes until golden and risen.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'rich-jam-cakes' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Rich Jam Cakes' => [
          ['self-raising', 1, 225, 'g', '', 225, 'self-raising flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 50, 'g', '', 50, 'caster sugar'],
          ['aquafaba', 1, 30, 'ml', '', 30, 'unsalted aquafaba'],
          ['plant-milk', 1, 3, 'tbsp', '', 3, 'unsweetened soya milk if needed'],
          ['fruit-jam', 2, 0, '', '', 0, 'jam'],
          ['caster-sugar', 3, 0, '', '', 0, 'caster sugar for dusting'],
        ],
      ],
      [
        ['Mix', 'Rub the fat into salted flour. Stir in sugar and bind with aquafaba and enough soya milk to make a firm dough.'],
        ['Layer', 'Roll two equal thin rectangles. Place one on a greased tray, spread with jam and cover with the second. Pinch edges closed.'],
        ['Bake', 'Allow 15–20 minutes at 180°C until golden. Cool, cut squares or triangles and dust with sugar.'],
      ],
      false, 'Rub in finely chopped firm oil. Add the liquid gradually until the mixture holds together.'
    ),
  ],
  'rich-white-sauce' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Rich White Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['margarine', 2, 50, 'g', '', 50, 'vegan block margarine'],
        ],
      ],
      [
        ['Prepare', 'Make Pouring White Sauce and let it cool slightly.'],
        ['Enrich', 'Beat the extra the fat into the warm sauce.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'roly-poly' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Roly Poly' => [
          ['self-raising', 1, 225, 'g', '', 225, 'self-raising flour'],
          ['vegetable-suet', 1, 112.5, 'g', '', 112.5, 'vegan vegetable suet'],
          ['water', 1, 0, '', '', 0, 'cold water to bind'],
          ['fruit-jam', 1, 5, 'tbsp', '', 5, 'jam or syrup or marmalade'],
        ],
      ],
      'steps' => [
        ['Roll', 'Mix flour and vegetable suet. Stir in just enough cold water to make a soft dough. Roll pastry to 25.5 × 20.5 cm. Spread filling leaving a 2.5 cm border. Wet edges and roll loosely from the short end. Press ends shut.'],
        ['Cook', 'Bake seam down on a greased tray at 200°C for 30–35 minutes. Alternatively wrap loosely in baking paper and foil and steam for 90 minutes.'],
      ],
    ]],
  ],
  'rough-puff-pastry' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Rough Puff Pastry' => [
          ['flour', 1, 225, 'g', '', 225, 'plain flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['margarine', 1, 150, 'g', '', 150, 'vegan block margarine'],
          ['water', 1, 0, '', '', 0, 'cold water to bind'],
        ],
      ],
      [
        ['Mix', 'Stir small pieces of fat into salted flour with a knife without rubbing in. Add water to make a stiff dough.'],
        ['Fold', 'Roll into a narrow strip. Fold in thirds, turn a quarter turn and roll again. Complete three folds in total.'],
        ['Rest', 'Cover for 15 minutes before shaping. In warm weather allow 20–30 minutes in a cool place.'],
      ],
      false, 'Use thin shavings of cool, pliable oil. Chill between folds if it softens.'
    ),
  ],
  'royal-icing' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Royal Icing' => [
          ['aquafaba', 1, 150, 'ml', '', 150, 'unsalted aquafaba'],
          ['juice', 1, 2, 'tsp', '', 2, 'lemon juice'],
          ['icing', 2, 1000, 'g', '', 1000, 'icing sugar'],
        ],
      ],
      'steps' => [
        ['Start', 'Whisk aquafaba and lemon juice until foamy.'],
        ['Beat', 'Sift icing sugar. Beat in half, then gradually mix in the rest until peaks stand upright.'],
        ['Decorate', 'Spread evenly with a palette knife. Smooth with a warm, almost dry knife or lift into peaks and decorate before setting.'],
      ],
    ]],
  ],
  'savoury-pancakes' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Savoury Pancakes' => [
          ['pouring-batter', 1, 1, 'count', '', 1, 'vegan Pouring Batter (batch)'],
          ['oil', 1, 0, '', '', 0, 'rapeseed oil for frying'],
          ['mushrooms', 2, 0, '', '', 0, 'sautéed mushrooms'],
          ['coating-white-sauce', 2, 0, '', '', 0, 'vegan Coating White Sauce'],
        ],
      ],
      'steps' => [
        ['Fry', 'Heat a little oil in a frying pan and cook 3 tbsp of stirred Pouring Batter per pancake until golden on both sides.'],
        ['Fill', 'Bind the chosen filling with a little Coating White Sauce. Fill pancakes and reheat until piping hot.'],
      ],
    ]],
  ],
  'shortbread-fingers' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Shortbread Fingers' => [
          ['flour', 1, 250, 'g', '', 250, 'plain flour'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
        ],
      ],
      [
        ['Mix', 'Rub the fat into flour and sugar. Knead until smooth.'],
        ['Shape', 'Roll into a rectangle, cut fingers and mark with a fork. Chill in warm weather.'],
        ['Bake', 'Use a greased tray at 160°C for 20–25 minutes.'],
      ],
      false, 'Use cool, pliable oil. Chill the mixture for 15 minutes before baking.'
    ),
  ],
  'shortcrust-pastry' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Shortcrust Pastry' => [
          ['flour', 1, 225, 'g', '', 225, 'plain flour'],
          ['salt', 1, 0, '', '', 0, 'pinch of salt'],
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 25, 'g', '', 25, 'caster sugar for sweet pastry only'],
          ['water', 2, 30, 'ml', '', 30, 'cold water approximately'],
        ],
      ],
      [
        ['Rub in', 'Mix flour and salt. Rub in the fat with cool fingertips to fine crumbs. Add sugar for sweet pastry.'],
        ['Bind', 'Stir in water little by little with a round-ended knife until firm. Knead lightly on a floured board and roll without stretching.'],
        ['Measure', 'Be-Ro pastry weights refer to flour, not finished dough. This entire batch supplies a 225 g pastry recipe.'],
      ],
      true, 'Use firm, finely diced oil. Bind with the extra cold soya milk first, then add only as much water as needed.'
    ),
  ],
  'shrimp-or-prawn-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Shrimp or Prawn Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['salt', 1, 0.5, 'tsp', '', 0.5, 'salt'],
          ['pepper', 1, 0, '', '', 0, 'pinch of pepper'],
          ['mushrooms', 2, 100, 'g', '', 100, 'diced sautéed king oyster mushrooms'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce and season with salt and pepper.'],
        ['Finish', 'Stir in the sautéed king oyster mushrooms and heat through.'],
      ],
    ]],
  ],
  'simnel-cake' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Simnel Cake' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['brown', 1, 175, 'g', '', 175, 'soft brown sugar'],
          ['linseed', 1, 3, 'tbsp', '', 3, 'ground linseed'],
          ['water', 1, 9, 'tbsp', '', 9, 'water for the linseed'],
          ['self-raising', 1, 250, 'g', '', 250, 'self-raising flour'],
          ['salt', 2, 0, '', '', 0, 'pinch of salt'],
          ['spice', 2, 0.5, 'tsp', '', 0.5, 'mixed spice'],
          ['plant-milk', 2, 5, 'tbsp', '', 5, 'unsweetened soya milk'],
          ['golden-syrup', 2, 2, 'tsp', '', 2, 'golden syrup'],
          ['currants', 2, 450, 'g', '', 450, 'currants'],
          ['raisins', 2, 50, 'g', '', 50, 'raisins'],
          ['sultanas', 2, 100, 'g', '', 100, 'sultanas'],
          ['cherries', 2, 25, 'g', '', 25, 'vegan quartered glacé cherries'],
          ['peel', 2, 100, 'g', '', 100, 'chopped candied mixed peel'],
          ['rich-almond-paste', 3, 450, 'g', '', 450, 'vegan Rich Almond Paste'],
          ['jam', 4, 0, '', '', 0, 'apricot jam'],
          ['plant-milk', 4, 0, '', '', 0, 'soya milk to glaze'],
        ],
      ],
      [
        ['Cream', 'Soak linseed in water for 10 minutes. Grease and line a 20.5 cm round tin. Cream the fat and sugar. Beat in the gel gradually with a little flour.'],
        ['Mix', 'Stir in salt and spice. Add soya milk and golden syrup with a little more flour. Fold in remaining flour and fruit.'],
        ['Layer', 'Spread half the mixture in tin. Roll half the Rich Almond Paste into a disc to fit, lay on top and cover with remaining batter. Bake at 180°C for 1 hour then at 140°C for 2½ hours.'],
        ['Decorate', 'Cool. Divide remaining paste equally between a disc and eleven balls. Stick disc on with jam. Glaze with soya milk, arrange balls around edge and glaze again. Brown under a hot grill.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'sponge-drops' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Sponge Drops' => [
          ['aquafaba', 1, 90, 'ml', '', 90, 'unsalted aquafaba'],
          ['oil', 1, 1, 'tbsp', '', 1, 'rapeseed oil'],
          ['plant-milk', 1, 30, 'ml', '', 30, 'unsweetened soya milk'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['self-raising', 1, 75, 'g', '', 75, 'self-raising flour'],
          ['fruit-jam', 2, 0, '', '', 0, 'jam'],
          ['vegan-cream', 2, 0, '', '', 0, 'whipped vegan cream'],
        ],
      ],
      'steps' => [
        ['Whisk', 'Whisk aquafaba to soft peaks, then beat in sugar gradually until glossy and firm. Gently fold in the combined oil and soya milk. Fold in sifted flour without knocking out the air.'],
        ['Bake', 'Space small spoonfuls on a greased tray. Bake for 5 minutes at 200°C. Cool and sandwich with jam or whipped vegan cream.'],
      ],
    ]],
  ],
  'sponge-sandwich' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Sponge Sandwich' => [
          ['aquafaba', 1, 90, 'ml', '', 90, 'unsalted aquafaba'],
          ['oil', 1, 1, 'tbsp', '', 1, 'rapeseed oil'],
          ['plant-milk', 1, 30, 'ml', '', 30, 'unsweetened soya milk'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['self-raising', 2, 75, 'g', '', 75, 'self-raising flour'],
          ['fruit-jam', 3, 0, '', '', 0, 'jam'],
          ['vegan-cream', 3, 0, '', '', 0, 'whipped vegan cream'],
        ],
      ],
      'steps' => [
        ['Whisk', 'Whisk aquafaba to soft peaks, then beat in sugar gradually until glossy and firm. Gently fold in the combined oil and soya milk.'],
        ['Bake', 'Fold flour in gently. Pour into a greased 18 cm tin and bake at 180°C for about 30 minutes.'],
        ['Fill', 'Cool and split horizontally. Spread with jam and vegan cream and sandwich together.'],
      ],
    ]],
  ],
  'summer-fruit-puffs' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Summer Fruit Puffs' => [
          ['choux-pastry', 1, 100, 'g', '', 100, 'vegan Choux Pastry'],
          ['fruit', 2, 225, 'g', '', 225, 'fresh summer fruit'],
          ['vegan-cream', 2, 150, 'ml', '', 150, 'vegan whipping cream'],
          ['icing', 2, 0, '', '', 0, 'icing sugar'],
        ],
      ],
      'steps' => [
        ['Bake', 'Divide Choux Pastry into six mounds on a damp greased tray. Bake at 200°C for 35 minutes. Slit and cool.'],
        ['Fill', 'Whip vegan cream, fold in fruit and sweeten with icing sugar. Fill puffs and dust with icing sugar.'],
      ],
    ]],
  ],
  'swiss-roll' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Swiss Roll' => [
          ['aquafaba', 1, 90, 'ml', '', 90, 'unsalted aquafaba'],
          ['oil', 1, 1, 'tbsp', '', 1, 'rapeseed oil'],
          ['plant-milk', 1, 30, 'ml', '', 30, 'unsweetened soya milk'],
          ['caster-sugar', 1, 75, 'g', '', 75, 'caster sugar'],
          ['self-raising', 1, 75, 'g', '', 75, 'self-raising flour'],
          ['fruit-jam', 2, 0, '', '', 0, 'fruit jam'],
          ['caster-sugar', 2, 0, '', '', 0, 'caster sugar'],
        ],
      ],
      'steps' => [
        ['Whisk', 'Whisk aquafaba to soft peaks, then beat in sugar gradually until glossy and firm. Gently fold in the combined oil and soya milk. Fold in sifted flour without knocking out the air.'],
        ['Bake', 'Spread in a greased, lined Swiss roll tin. Bake at 220°C for 7–8 minutes. Turn onto baking paper, peel off lining and trim edges.'],
        ['Roll', 'Use sugared paper. Spread warm jam over the hot sponge. Start at the short end and lift the paper to roll. Rest seam down and dust with sugar.'],
      ],
    ]],
  ],
  'swiss-shortcakes' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Swiss Shortcakes' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['caster-sugar', 1, 50, 'g', '', 50, 'caster sugar'],
          ['vanilla-essence', 1, 0, '', '', 0, 'few drops of vanilla essence'],
          ['flour', 1, 175, 'g', '', 175, 'plain flour'],
          ['plant-milk', 1, 2, 'tsp', '', 2, 'unsweetened soya milk'],
          ['icing', 3, 0, '', '', 0, 'icing sugar'],
          ['fruit-jam', 3, 0, '', '', 0, 'jam'],
        ],
      ],
      [
        ['Cream', 'Beat the fat and sugar, work in vanilla and flour then mix in soya milk.'],
        ['Pipe', 'Use a 1 cm star nozzle to pipe into paper cases. Bake at 160°C for 25–30 minutes.'],
        ['Finish', 'Cool, dust with icing sugar and spoon jam into the centres.'],
      ],
      true, 'Use soft, opaque oil. Beat in extra soya milk a little at a time to reach a smooth spreading or piping texture.'
    ),
  ],
  'toad-in-the-hole' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Toad in the Hole' => [
          ['vegan-sausages', 1, 450, 'g', '', 450, 'vegan sausages for roasting'],
          ['pouring-batter', 2, 1, 'count', '', 1, 'vegan Pouring Batter (batch)'],
        ],
      ],
      'steps' => [
        ['Brown', 'Heat a lightly oiled shallow tin at 220°C. Add vegan sausages, timing their start according to the pack so they finish with the batter.'],
        ['Bake', 'Pour vegan Pouring Batter around the sausages. Bake for about 30 minutes until golden and cooked through.'],
      ],
    ]],
  ],
  'treacle-tart' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Treacle Tart' => [
          ['shortcrust-pastry', 1, 100, 'g', '', 100, 'vegan Shortcrust Pastry'],
          ['golden-syrup', 2, 100, 'g', '', 100, 'golden syrup'],
          ['breadcrumbs', 2, 25, 'g', '', 25, 'vegan soft white breadcrumbs'],
          ['lemon', 2, 0.5, 'count', '', 0.5, 'lemon (grated zest and juice)'],
        ],
      ],
      'steps' => [
        ['Line', 'Line an 18 cm ovenproof plate with Shortcrust Pastry, keeping the trimmings.'],
        ['Bake', 'Warm syrup and mix in crumbs, lemon juice and zest. Pour into shell and decorate with pastry scraps. Bake at 200°C for 20 minutes.'],
      ],
    ]],
  ],
  'upside-down-peach-butterscotch-pudding' => [
    'fat' => 'C',
    'options' => $withFat(
      [
        'For Upside-Down Peach & Butterscotch Pudding' => [
          ['margarine', 1, 40, 'g', '', 40, 'vegan block margarine'],
          ['brown', 1, 50, 'g', '', 50, 'soft brown sugar'],
          ['peaches', 1, 410, 'g', '', 410, 'canned peach slices (drain before use)'],
          ['victoria-sandwich', 2, 1, 'count', '', 1, 'vegan Victoria Sandwich batter (batch)'],
        ],
      ],
      [
        ['Layer', 'Melt the fat, stir in sugar and pour into a greased 20 cm sandwich tin. Arrange peaches over it.'],
        ['Bake', 'Prepare Victoria Sandwich batter without filling or icing. Spread over peaches. Bake at 180°C for about 30 minutes. Rest briefly before turning out.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'vanilla-sauce' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Vanilla Sauce' => [
          ['pouring-white-sauce', 1, 600, 'ml', '', 600, 'vegan Pouring White Sauce'],
          ['sugar', 2, 1, 'tbsp', '', 1, 'sugar'],
          ['vanilla-essence', 2, 0, '', '', 0, 'few drops of vanilla essence'],
        ],
      ],
      'steps' => [
        ['Base', 'Prepare Pouring White Sauce.'],
        ['Finish', 'Stir in sugar and vanilla.'],
      ],
    ]],
  ],
  'victoria-sandwich' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Victoria Sandwich' => [
          ['margarine', 1, 100, 'g', '', 100, 'vegan block margarine'],
          ['caster-sugar', 1, 100, 'g', '', 100, 'caster sugar'],
          ['soya-yoghurt', 1, 90, 'g', '', 90, 'plain unsweetened soya yoghurt'],
          ['powder', 1, 0.5, 'tsp', '', 0.5, 'baking powder'],
          ['self-raising', 1, 100, 'g', '', 100, 'self-raising flour'],
          ['fruit-jam', 3, 0, '', '', 0, 'jam'],
          ['vegan-cream', 3, 0, '', '', 0, 'whipped vegan cream'],
          ['icing', 3, 0, '', '', 0, 'icing sugar'],
        ],
      ],
      [
        ['Cream', 'Sift the baking powder with the flour. Beat the fat and sugar until light. Beat in the yoghurt gradually with a little flour each time. Fold in remaining flour.'],
        ['Bake', 'Divide between two greased 18 cm tins and bake at 180°C for 20–25 minutes, or use one tin for 40–45 minutes.'],
        ['Fill', 'Cool, split if needed and sandwich with jam or vegan cream. Dust with icing sugar.'],
      ],
      true, 'Use soft, opaque oil. Beat in the extra soya milk gradually after creaming the fat and sugar.'
    ),
  ],
  'viennese-fingers' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Viennese Fingers' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['caster-sugar', 1, 50, 'g', '', 50, 'caster sugar'],
          ['self-raising', 1, 175, 'g', '', 175, 'self-raising flour'],
          ['vanilla-essence', 1, 0, '', '', 0, 'few drops of vanilla essence'],
          ['fruit-jam', 3, 0, '', '', 0, 'jam'],
          ['vegan-chocolate', 3, 0, '', '', 0, 'vegan chocolate'],
        ],
      ],
      [
        ['Cream', 'Beat the fat and sugar thoroughly. Fold in flour and vanilla.'],
        ['Pipe', 'Use a large star nozzle to pipe 7.5 cm fingers on a greased tray. Bake at 160°C for 20 minutes.'],
        ['Finish', 'Cool, sandwich with jam and dip the ends in melted vegan chocolate.'],
      ],
      true, 'Use soft, opaque oil. Beat in extra soya milk a little at a time to reach a smooth spreading or piping texture.'
    ),
  ],
  'viennese-rosettes' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Viennese Rosettes' => [
          ['margarine', 1, 175, 'g', '', 175, 'vegan block margarine'],
          ['caster-sugar', 1, 50, 'g', '', 50, 'caster sugar'],
          ['self-raising', 1, 175, 'g', '', 175, 'self-raising flour'],
          ['vanilla-essence', 1, 0, '', '', 0, 'few drops of vanilla essence'],
          ['cherries', 2, 0, '', '', 0, 'vegan glacé cherries'],
        ],
      ],
      [
        ['Cream', 'Beat the fat and sugar until fluffy and stir in flour and vanilla.'],
        ['Pipe', 'Pipe rosettes through a large star nozzle onto greased trays. Top with pieces of cherry and bake for about 20 minutes at 160°C.'],
      ],
      true, 'Use soft, opaque oil. Beat in extra soya milk a little at a time to reach a smooth spreading or piping texture.'
    ),
  ],
  'vol-au-vent' => [
    'fat' => 'B',
    'options' => $withFat(
      [
        'For Vol-au-Vent' => [
          ['flaky-pastry', 1, 225, 'g', '', 225, 'vegan Flaky Pastry'],
        ],
        'For one filling' => [
          ['coating-white-sauce', 2, 150, 'ml', '', 150, 'vegan Coating White Sauce'],
        ],
        'A · Lemon chickpeas and oyster mushrooms' => [
          ['chickpeas', 2, 100, 'g', '', 100, 'lightly crushed cooked chickpeas'],
          ['mushrooms', 2, 40, 'g', '', 40, 'diced sautéed king oyster mushrooms'],
          ['juice', 2, 2, 'tsp', '', 2, 'lemon juice'],
          ['paprika', 2, 0.5, 'tsp', '', 0.5, 'paprika'],
        ],
        'B · Mushroom and tomato' => [
          ['mushrooms', 2, 50, 'g', '', 50, 'sliced mushrooms'],
          ['tomatoes', 2, 2, 'count', '', 2, 'thinly sliced tomatoes'],
          ['margarine', 2, 15, 'g', '', 15, 'vegan block margarine'],
        ],
        'C · Curried chickpeas' => [
          ['chickpeas', 2, 100, 'g', '', 100, 'cooked chickpeas'],
          ['curry-powder', 2, 0.25, 'tsp', '', 0.25, 'curry powder'],
          ['salt', 2, 0, '', '', 0, 'salt'],
        ],
      ],
      [
        ['Bake', 'Roll Flaky Pastry 1 cm thick. Cut shapes and score lids halfway through, 2 cm inside each edge. Bake on a damp tray at 230°C for 10–15 minutes. Lift lids and cool.'],
        ['Choose one filling', 'Prepare vegan Coating White Sauce. For the lemon filling, warm the sauce with crushed chickpeas, oyster mushrooms, lemon and paprika. For the curry, warm with chickpeas, curry powder and salt. For the tomato filling, fry the mushrooms and tomatoes in the fat and stir in the sauce.'],
        ['Serve', 'Fill shells with your chosen hot mixture, replace lids and heat through.'],
      ],
      false, 'Use refined coconut oil for a neutral flavour.'
    ),
  ],
  'yorkshire-pudding' => [
    'fat' => '',
    'options' => ['vegan' => [
      'groups' => [
        'For Yorkshire Pudding' => [
          ['oil', 1, 15, 'g', '', 15, 'rapeseed oil'],
          ['pouring-batter', 2, 1, 'count', '', 1, 'vegan Pouring Batter (batch)'],
        ],
      ],
      'steps' => [
        ['Heat', 'Preheat oven to 230°C. Heat fat in a shallow tin or twelve patty tins until very hot.'],
        ['Bake', 'Add Pouring Batter, almost filling the small tins. Bake 20 minutes for small puddings or 30 minutes for a large one.'],
      ],
    ]],
  ],
];
foreach ($adaptations as $beRoId => $adaptation) {
  $beRoRecipes[$beRoId] += $adaptation + ['milkTip'=>'Choose unsweetened, unflavoured soya milk.'];
}
unset($adaptations, $adaptation, $withFat, $beRoId);
