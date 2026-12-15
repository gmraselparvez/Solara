"use client";

import { A11y, EffectCoverflow, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import { MediaView, type MediaAsset } from "@salora/ui/components/media-view";
import "./hyped-gallery.css";

export interface HypedDish {
  name: string;
  note: string;
  media: MediaAsset;
  /** Calorie option shown on the photo, with that option's kcal and protein when known. */
  nutrition?: { option: string; kcal?: number; protein?: number };
}

/**
 * Coverflow carousel (Skiper UI skiper49 "Carousel_003", built on Swiper; free
 * version, credit: Skiper UI, https://skiper-ui.com). The centred dish faces
 * the visitor, its neighbours turn away in 3D; swipe, drag, arrow keys or the
 * dots move it. Each dish keeps its name, option and numbers on the photo.
 */
export function HypedGallery({ dishes }: { dishes: HypedDish[] }) {
  return (
    <Swiper
      className="salora-hyped"
      modules={[EffectCoverflow, Pagination, Keyboard, A11y]}
      effect="coverflow"
      coverflowEffect={{ rotate: 40, stretch: 0, depth: 100, modifier: 1, slideShadows: true }}
      slidesPerView="auto"
      centeredSlides
      grabCursor
      // Swiper's loop needs enough slides to fill both sides of the centred one.
      loop={dishes.length >= 5}
      keyboard={{ enabled: true }}
      pagination={{ clickable: true }}
      a11y={{ prevSlideMessage: "Previous dish", nextSlideMessage: "Next dish", paginationBulletMessage: "Show dish {{index}}" }}
    >
      {dishes.map((dish, i) => (
        <SwiperSlide key={`${dish.media.id}-${i}`} className="salora-hyped-slide overflow-hidden rounded-card bg-deep">
          <MediaView media={dish.media} fill sizes="(min-width: 768px) 320px, 260px" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/90 via-deep/45 to-transparent px-5 pt-16 pb-5">
            <p className="text-heading text-balance text-cream">{dish.name}</p>
            {dish.nutrition ? (
              <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-small text-cream">
                <span className="rounded-full border border-cream/60 px-2.5 py-0.5 font-semibold">{dish.nutrition.option}</span>
                {dish.nutrition.kcal !== undefined && dish.nutrition.protein !== undefined ? (
                  <span className="tabular-nums">
                    {dish.nutrition.kcal} kcal · {dish.nutrition.protein} g protein
                  </span>
                ) : null}
              </p>
            ) : null}
            {dish.note ? <p className="mt-1.5 text-small text-cream/80">{dish.note}</p> : null}
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
