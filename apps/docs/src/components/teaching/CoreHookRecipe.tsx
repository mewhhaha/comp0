"use client";

import { Recipe as CollectionNavigation } from "../../examples/recipes/collection-navigation.js";
import { Recipe as PressAndFocus } from "../../examples/recipes/press-and-focus.js";
import { Recipe as Typeahead } from "../../examples/recipes/typeahead.js";

const recipes = {
  "press-and-focus": PressAndFocus,
  "collection-navigation": CollectionNavigation,
  typeahead: Typeahead,
};

export type CoreHookRecipeProps = {
  name: keyof typeof recipes;
};

/** Renders a live core-hook recipe whose source file is also what its lesson displays. */
export function CoreHookRecipe({ name }: CoreHookRecipeProps) {
  const Recipe = recipes[name];
  return <Recipe />;
}
