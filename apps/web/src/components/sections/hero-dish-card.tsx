import Image from "next/image";
import { IconBadge } from "@salora/ui/components/icon";
import { cn } from "@salora/ui/lib/cn";
import scene from "@/assets/hero-dish/velvet-garden-scene.webp";
import "./hero-dish-card.css";

/**
 * Hero visual: the founder's landing-page design (28 Nov 2026): the Velvet Garden Delight
 * (Chicken) bowl with loose tomato, green chilli, corn and sesame on warm paper, bleeding
 * off the hero's top and right edges and fading into the paper background, with the dish
 * and its Lean calories and protein from the menu in a card over the bottom.
 */

export interface HeroDishCardProps {
  dishName: string;
  optionName: string;
  kcal: number | null;
  proteinG: number | null;
  price: { label: string; value: string } | null;
  priority: boolean;
}

export function HeroDishCard({ dishName, optionName, kcal, proteinG, price, priority }: HeroDishCardProps) {
  const hasNumbers = kcal != null && proteinG != null;

  return (
    <div className="salora-dish">
      <div className="salora-dish-frame">
        <Image
          src={scene}
          alt={`${dishName}: chicken with beans, vegetables and a boiled egg in a SALORA bowl, with tomato, green chilli and corn beside it`}
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="salora-dish-scene"
          preload={priority}
          quality={90}
        />
      </div>

      <div className="salora-dish-card-wrap">
        <div className="salora-dish-card flex items-center gap-3 p-3 sm:p-4">
          <span className="salora-dish-icon">
            <IconBadge name="flame" />
          </span>
          <div className="min-w-0">
            <p className="salora-dish-eyebrow text-caption font-medium text-gold">{optionName} option</p>
            <p className="text-subheading text-ink">{dishName}</p>
            {hasNumbers ? (
              <p className="text-small font-medium text-brand">
                <span className="salora-dish-compact">{optionName} · </span>
                {kcal} kcal · {proteinG} g protein
              </p>
            ) : null}
          </div>
          {price ? (
            <div className={cn("salora-dish-price", "ml-auto border-l border-line pl-4")}>
              <p className="text-caption font-medium text-ink-muted">{price.label}</p>
              <p className="text-subheading whitespace-nowrap text-brand">{price.value}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
