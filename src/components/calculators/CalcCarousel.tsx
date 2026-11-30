"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* «Другие лабораторные калькуляторы»: one horizontal row of cards that scrolls (swipe on a
   phone, the back / forward buttons right of the heading on a desktop), snapping to a card. */
export default function CalcCarousel({
    title,
    prevLabel,
    nextLabel,
    children,
}: {
    title: string;
    prevLabel: string;
    nextLabel: string;
    children: React.ReactNode;
}) {
    const row = useRef<HTMLUListElement>(null);
    const [edge, setEdge] = useState({ start: true, end: false });

    const update = useCallback(() => {
        const el = row.current;
        if (!el) return;
        setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    }, []);

    useEffect(() => {
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, [update]);

    // one card (its width plus the gap) per click
    const scroll = (dir: 1 | -1) => {
        const el = row.current;
        const card = el?.firstElementChild as HTMLElement | null;
        if (!el || !card) return;
        el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
    };

    const btn =
        "grid size-11 place-items-center rounded-full bg-white text-primary shadow-[0_0_0.625rem_-0.25rem_var(--color-black-50)] transition-300 hover:text-main disabled:cursor-default disabled:text-secondary disabled:shadow-none disabled:bg-gray";

    return (
        <section className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
                <h2 className="font-bold lg:text-2xl text-xl leading-120">{title}</h2>
                <div className="flex shrink-0 gap-2">
                    <button type="button" aria-label={prevLabel} onClick={() => scroll(-1)} disabled={edge.start} className={btn}>
                        <Arrow back />
                    </button>
                    <button type="button" aria-label={nextLabel} onClick={() => scroll(1)} disabled={edge.end} className={btn}>
                        <Arrow />
                    </button>
                </div>
            </div>
            <ul
                ref={row}
                onScroll={update}
                className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {children}
            </ul>
        </section>
    );
}

function Arrow({ back = false }: { back?: boolean }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 16 16" className={back ? "size-4 rotate-180" : "size-4"}>
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
