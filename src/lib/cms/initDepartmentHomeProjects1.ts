import type Swiper from "swiper";

const SELECTOR = ".department_home_projects1:not([data-swiper-init])";

type BlanketEl = HTMLElement & { __applyBlanketContent?: (slide: Element) => void };

const BREAKPOINTS = {
  768: { slidesPerView: 2, spaceBetween: 20 },
  1200: { slidesPerView: 3, spaceBetween: 32 },
};
const MAX_PER_VIEW = Math.max(
  1,
  ...Object.values(BREAKPOINTS).map((b) => b.slidesPerView)
);

export async function InitDepartmentHomeProjects1(root: HTMLElement): Promise<() => void> {
  const sliders = root.querySelectorAll<HTMLElement>(SELECTOR);
  if (!sliders.length) return () => {};

  const [{ default: SwiperCore }, { Navigation, Autoplay }] = await Promise.all([
    import("swiper"),
    import("swiper/modules"),
  ]);
  await Promise.all([import("swiper/css"), import("swiper/css/navigation")]);

  const instances: Swiper[] = [];

  sliders.forEach((slider) => {
    if (slider.dataset.swiperInit) return;
    slider.dataset.swiperInit = "true";

    const wrapper = slider.closest<BlanketEl>(".blanket-list1");
    const slideCount = slider.querySelectorAll(".swiper-slide").length;

    if (slideCount <= 1) {
      wrapper?.classList.add("single_slide");
      wrapper?.classList.remove("center-slides");
      slider.parentElement?.closest("section")?.classList.add("no_slide");
      const onlySlide = slider.querySelector(".swiper-slide");
      if (onlySlide) wrapper?.__applyBlanketContent?.(onlySlide);
      return;
    }
    wrapper?.classList.remove("single_slide");

    // Arrows may live outside the swiper container
    const scope: ParentNode =
      wrapper ?? slider.closest("section") ?? slider.parentElement ?? slider;
    const nextEl =
      slider.querySelector<HTMLElement>(".department_home_projects1_next") ??
      scope.querySelector<HTMLElement>(".department_home_projects1_next");
    const prevEl =
      slider.querySelector<HTMLElement>(".department_home_projects1_prev") ??
      scope.querySelector<HTMLElement>(".department_home_projects1_prev");

    // Re-evaluated on init and every time the breakpoint changes
    const syncFewSlides = (swiper: Swiper) => {
      const perView =
        typeof swiper.params.slidesPerView === "number"
          ? swiper.params.slidesPerView
          : 1;
      const isFew = slideCount <= perView;

      slider.classList.toggle("center-slides", isFew);
      wrapper?.classList.toggle("center-slides", isFew);
      swiper.allowTouchMove = !isFew;

      [nextEl, prevEl].forEach((el) => {
        if (!el) return;
        if (isFew) el.style.setProperty("display", "none", "important");
        else el.style.removeProperty("display");
      });

      if (swiper.autoplay) {
        if (isFew) swiper.autoplay.stop();
        else swiper.autoplay.start();
      }
    };

    instances.push(
      new SwiperCore(slider, {
        modules: [Navigation, Autoplay],
        slidesPerView: 1,
        spaceBetween: 15,
        // loop needs more slides than the widest view; otherwise rewind
        loop: slideCount > MAX_PER_VIEW,
        rewind: slideCount <= MAX_PER_VIEW,
        centeredSlides: false,
        autoplay: { delay: 3000, disableOnInteraction: false },
        navigation: nextEl && prevEl ? { nextEl, prevEl } : false,
        breakpoints: BREAKPOINTS,
        on: {
          init(swiper) {
            syncFewSlides(swiper);
            swiper.el
              .closest<BlanketEl>(".blanket-list1")
              ?.__applyBlanketContent?.(swiper.slides[swiper.activeIndex]);
          },
          breakpoint(swiper) {
            syncFewSlides(swiper);
          },
          slideChange(swiper) {
            swiper.el
              .closest<BlanketEl>(".blanket-list1")
              ?.__applyBlanketContent?.(swiper.slides[swiper.activeIndex]);
          },
        },
      })
    );
  });

  return () => instances.forEach((s) => s.destroy(true, true));
}