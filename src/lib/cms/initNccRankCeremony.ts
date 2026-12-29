import type Swiper from "swiper";

const SELECTOR = ".ncc_rank_ceremony:not([data-swiper-init])";

export async function InitNccRankCeremony(root: HTMLElement): Promise<() => void> {
  if (!root.querySelector(SELECTOR)) return () => {};

  const [{ default: SwiperCore }, { Navigation }] = await Promise.all([
    import("swiper"),
    import("swiper/modules"),
  ]);
  await Promise.all([import("swiper/css"), import("swiper/css/navigation")]);

  const instances: Swiper[] = [];

  // query after the awaits, so we get the elements currently in the DOM
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach((slider) => {
    if (slider.querySelectorAll(".swiper-slide").length <= 1) return;
    slider.dataset.swiperInit = "true";

    // arrows are siblings of the slider, so search the common wrapper
    const wrapper = slider.closest<HTMLElement>(".ncc-rank-ceremony_img");
    const nextEl = wrapper?.querySelector<HTMLElement>(".swiper_next_custom");
    const prevEl = wrapper?.querySelector<HTMLElement>(".swiper_prev_custom");

    instances.push(
      new SwiperCore(slider, {
        modules: [Navigation],
        slidesPerView: 1.2,
        spaceBetween: 20,
        navigation: nextEl && prevEl ? { nextEl, prevEl } : false,
        breakpoints: {
          768: { slidesPerView: 1, spaceBetween: 15 },
          1200: { slidesPerView: 1, spaceBetween: 23 },
        },
      })
    );
  });

  return () =>
    instances.forEach((s) => {
      delete s.el.dataset.swiperInit; // allow re-initialisation
      s.destroy(true, true);
    });
}