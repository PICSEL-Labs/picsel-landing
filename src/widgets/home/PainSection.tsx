'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

// Figma: Section 10 (desktop 4554:13674) / Section 2 (tablet 4687:14984, mobile 4359:12814)
const CARDS: { text: ReactNode; strong?: string }[] = [
  {
    text: (
      <>
        현재 촬영 가능한 프레임이
        <br />
        무엇인지 모르겠어요
      </>
    ),
  },
  {
    text: (
      <>
        하루필름, 인생네컷, 포토그레이 등<br />
        내가 원하는 브랜드의 매장을
      </>
    ),
    strong: '한눈에 찾기 어려워요',
  },
  {
    // Mobile copy is shorter so the line fits the narrower card
    text: (
      <>
        포토시그니처에서 찍었던 <span className="md:hidden">네컷사진,</span>
        <span className="hidden md:inline">이 네컷사진··</span>
        <br />
        언제 어디서 찍었는지
      </>
    ),
    strong: '기억이 안 나요',
  },
  {
    text: (
      <>
        앨범에서 네컷사진을
        <br />
        찾기 번거로워서
      </>
    ),
    strong: '결국 다시 꺼내보지 않게 돼요',
  },
  {
    text: (
      <>
        보정이나 프레임 선택이
        <br />
        아쉬워요
      </>
    ),
  },
];

const COUNT = CARDS.length;
const INTERVAL_MS = 3000;
const SLIDE_MS = 700; // same as duration-700 below
// Three copies make an endless strip: the view slides through the middle copy and, once it reaches the
// third, jumps back one copy, which looks identical. Copies 1 and 3 are hidden from screen readers.

export default function PainSection() {
  const trackRef = useRef<HTMLUListElement>(null);
  // Index of the centre card in the tripled list; starts on the design's centre card in the middle copy.
  const [index, setIndex] = useState(COUNT + 2);
  const [isAnimated, setIsAnimated] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex(i => i + 1);
    }, INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPaused]);

  // After sliding into the third copy, jump back one copy without animating.
  useEffect(() => {
    if (index < COUNT * 2) return;
    const timer = setTimeout(() => {
      setIsAnimated(false);
      setIndex(i => i - COUNT);
    }, SLIDE_MS);

    return () => clearTimeout(timer);
  }, [index]);

  // Turn animation back on only after the jump has been laid out.
  useEffect(() => {
    if (isAnimated) return;
    trackRef.current?.getBoundingClientRect();
    setIsAnimated(true);
  }, [isAnimated]);

  const transition = isAnimated ? 'duration-700 ease-in-out' : '';

  return (
    <section className="flex flex-col items-center gap-10 overflow-hidden bg-[linear-gradient(180deg,#111114_0%,rgba(17,17,20,0.9)_25.962%,rgba(17,17,20,0.8)_39.389%,rgba(17,17,20,0.652)_56.813%,rgba(17,17,20,0.5)_70.82%,rgba(17,17,20,0.204)_85.852%,rgba(17,17,20,0)_100%)] px-4 py-[120px] text-center font-square md:gap-16 md:px-10 lg:px-[100px] lg:pt-20 lg:pb-40">
      <h2 className="text-2xl leading-[1.4] font-extrabold whitespace-nowrap text-pink-100 md:text-[40px]">
        그때 찍은 네컷사진,
        <br />
        <span className="text-brand">왜 다시 찾기 힘들까요?</span>
      </h2>

      {/* Full-bleed strip; the centre card and its two neighbours are in focus, the rest dimmed. Hover pauses it. */}
      <div
        className="-mx-4 self-stretch overflow-hidden md:-mx-10 lg:-mx-[100px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}>
        <ul
          ref={trackRef}
          style={{
            transform: `translateX(calc(${-index} * (var(--card) + var(--gap)) - var(--card) / 2))`,
          }}
          className={`relative left-1/2 flex w-max gap-(--gap) [--card:205px] [--gap:8px] md:[--card:305px] md:[--gap:48px] ${isAnimated ? 'transition-transform' : ''} ${transition}`}>
          {[...CARDS, ...CARDS, ...CARDS].map((c, i) => (
            <li
              key={i}
              aria-hidden={i < COUNT || i >= COUNT * 2 || undefined}
              className={`flex w-(--card) shrink-0 flex-col items-center justify-center gap-2 rounded-2xl bg-white px-4 pt-2 pb-4 text-xs leading-[1.5] text-text-mid shadow-[0_-2px_8px_2px_rgba(0,0,0,0.1),inset_0_-2px_8px_rgba(0,0,0,0.05),inset_2px_4px_8px_rgba(255,255,255,0.25)] md:px-6 md:pt-8 md:pb-10 md:text-base ${Math.abs(i - index) > 1 ? 'opacity-30' : ''} ${isAnimated ? 'transition-opacity' : ''} ${transition}`}>
              <img
                loading="lazy"
                src={`/assets/home/pain-emoji-${(i % COUNT) + 1}.webp`}
                alt=""
                className="size-6 md:size-10"
              />
              <p>
                {c.text}
                {c.strong && (
                  <strong className="block font-extrabold text-brand">
                    {c.strong}
                  </strong>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <p className="pt-6 text-sm leading-[1.5] font-bold text-white md:pt-0 md:text-xl">
        사진은 남겼지만 어디 있는지 몰라 다시 찾지 못하고,{' '}
        <br className="md:hidden" />
        정리되지 않은 기록은 결국 꺼내보지 않게 되죠
      </p>
    </section>
  );
}
