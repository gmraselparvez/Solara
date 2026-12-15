/**
 * SALORA kitchen icons (olive oil, yogurt sauces, monk fruit, whole wheat,
 * weighed portions, egg mayo). One stroke weight on an 80-unit grid; colour
 * follows `currentColor`, so icons use the brand colour from Settings → Design.
 * Static, trusted markup generated from the brand icon set.
 */
const ICON_PATHS = {
  "olive-oil": "<g transform=\"translate(8 8)\"><path d=\"M12 50 Q23.0 28.0 40 12\"/><path d=\"M-6.0,0 Q0,-3.6 6.0,0 Q0,3.6 -6.0,0Z\" transform=\"translate(18.87,30.37) rotate(-95.6)\"/><path d=\"M-5.6,0 Q0,-3.6 5.6,0 Q0,3.6 -5.6,0Z\" transform=\"translate(29.43,29.13) rotate(-11.6)\"/><path d=\"M-5.2,0 Q0,-3.6 5.2,0 Q0,3.6 -5.2,0Z\" transform=\"translate(27.91,19.0) rotate(-95.6)\"/><path d=\"M-4.8,0 Q0,-3.6 4.8,0 Q0,3.6 -4.8,0Z\" transform=\"translate(37.6,17.13) rotate(-11.6)\"/><path d=\"M-4.5,0 Q0,-3 4.5,0 Q0,3 -4.5,0Z\" transform=\"translate(42.5,9) rotate(-53.6)\"/><ellipse cx=\"17.5\" cy=\"36\" rx=\"3.2\" ry=\"4.2\" transform=\"rotate(-20 17.5 36)\"/><path d=\"M47 32 C47 32 40.5 41 40.5 45.5 A6.5 6.5 0 0 0 53.5 45.5 C53.5 41 47 32 47 32Z\"/></g>",
  "yogurt": "<g transform=\"translate(8 8)\"><path d=\"M10 32 H54 A22 17 0 0 1 10 32Z\"/><path d=\"M25 52 H39\"/><path d=\"M17 32 C16 26 22 23 26 25 C28 19 37 19 39 24 C44 23 47 28 45 32\"/><path d=\"M42 26 L52 12\"/><ellipse cx=\"53.5\" cy=\"9.5\" rx=\"2.6\" ry=\"4\" transform=\"rotate(35 53.5 9.5)\"/></g>",
  "monk-fruit": "<g transform=\"translate(8 8)\"><circle cx=\"30\" cy=\"38\" r=\"15\"/><path d=\"M21 31 Q30 27 39 31\"/><path d=\"M18 39 Q30 35 42 39\"/><path d=\"M21 47 Q30 44 39 47\"/><path d=\"M30 23 Q30 18 33 15\"/><path d=\"M-8.0,0 Q0,-5.5 8.0,0 Q0,5.5 -8.0,0Z\" transform=\"translate(42,15) rotate(-18)\"/></g>",
  "whole-wheat": "<g transform=\"translate(8 8)\"><path d=\"M32 56 V12\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(26,18) rotate(35)\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(38,18) rotate(-35)\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(26,26) rotate(35)\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(38,26) rotate(-35)\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(26,34) rotate(35)\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(38,34) rotate(-35)\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(26,42) rotate(35)\"/><path d=\"M-6.0,0 Q0,-4 6.0,0 Q0,4 -6.0,0Z\" transform=\"translate(38,42) rotate(-35)\"/><path d=\"M-5.0,0 Q0,-3.5 5.0,0 Q0,3.5 -5.0,0Z\" transform=\"translate(32,9) rotate(90)\"/></g>",
  "weighed": "<g transform=\"translate(8 8)\"><path d=\"M13 22 Q32 27 51 22\"/><path d=\"M29 25.5 V33 M35 25.5 V33\"/><path d=\"M14 54 H50 L46 33 H18 Z\"/><circle cx=\"32\" cy=\"44\" r=\"5.5\"/><path d=\"M32 44 L35 40.5\"/></g>",
  "egg-mayo": "<g transform=\"translate(8 8)\"><path d=\"M24 8 C17 8 12 20 12 28 C12 35.5 17.5 40 24 40 C30.5 40 36 35.5 36 28 C36 20 31 8 24 8Z\"/><ellipse cx=\"38\" cy=\"45\" rx=\"16\" ry=\"10.5\"/><ellipse cx=\"38\" cy=\"45\" rx=\"7\" ry=\"5\"/></g>"
} as const;

export type KitchenIconName = keyof typeof ICON_PATHS;
export const KITCHEN_ICON_NAMES = Object.keys(ICON_PATHS) as KitchenIconName[];
export const KITCHEN_ICON_LABELS: Record<KitchenIconName, string> = {
  "olive-oil": "Olive oil",
  yogurt: "Yogurt bowl",
  "monk-fruit": "Monk fruit",
  "whole-wheat": "Whole wheat",
  weighed: "Kitchen scale",
  "egg-mayo": "Egg",
};

export function KitchenIcon({ name, className, ring = true }: { name: KitchenIconName; className?: string; ring?: boolean }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ring ? <circle cx="40" cy="40" r="38.5" strokeWidth={1.75} /> : null}
      <g dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }} />
    </svg>
  );
}
