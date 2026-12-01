"use client";

import { useCartUi } from "./ui-store";

const SIZE = 64;
const DURATION = 650;

/** Видимая на экране кнопка корзины (на мобильном — плавающая, на десктопе — в шапке). */
function findCartTarget(): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find(
    (el) => el.getClientRects().length > 0 && el.offsetWidth > 0,
  );
}

/**
 * Анимация «блюдо летит в корзину»: копия фото по дуге летит к кнопке корзины.
 * Источник — фото блюда (img) или его контейнер.
 */
export function flyToCart(source: Element | null | undefined) {
  const bump = () => useCartUi.getState().bump();
  const img = source instanceof HTMLImageElement ? source : source?.querySelector("img");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!img || reduced) return bump();

  // Координаты источника снимаем сразу: модалка может закрыться в следующем кадре.
  const from = img.getBoundingClientRect();
  const src = img.currentSrc || img.src;

  // Ждём два кадра: плавающая кнопка корзины может появиться только после добавления.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const target = findCartTarget();
      if (!target) return bump();
      const to = target.getBoundingClientRect();
      const startX = from.left + from.width / 2 - SIZE / 2;
      const startY = from.top + from.height / 2 - SIZE / 2;
      const dx = to.left + to.width / 2 - SIZE / 2 - startX;
      const dy = to.top + to.height / 2 - SIZE / 2 - startY;

      // Внешний слой двигается по X равномерно, внутренний по Y с ускорением — получается дуга.
      const outer = document.createElement("div");
      const inner = document.createElement("div");
      Object.assign(outer.style, {
        position: "fixed",
        left: `${startX}px`,
        top: `${startY}px`,
        zIndex: "100",
        pointerEvents: "none",
      });
      Object.assign(inner.style, {
        width: `${SIZE}px`,
        height: `${SIZE}px`,
        borderRadius: "9999px",
        backgroundImage: `url("${src}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        boxShadow: "0 8px 24px rgba(26,26,26,.25)",
        border: "3px solid #fff",
      });
      outer.appendChild(inner);
      document.body.appendChild(outer);

      outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], {
        duration: DURATION,
        easing: "cubic-bezier(.3,0,.7,1)",
      });
      const flight = inner.animate(
        [
          { transform: "translateY(0) scale(1)", opacity: 1 },
          { transform: `translateY(${dy}px) scale(.35)`, opacity: 0.7 },
        ],
        { duration: DURATION, easing: "cubic-bezier(.55,-0.4,.8,.6)" },
      );
      flight.onfinish = () => {
        outer.remove();
        bump();
      };
    }),
  );
}
