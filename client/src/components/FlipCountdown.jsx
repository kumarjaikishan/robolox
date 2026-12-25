import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function FlipDigit({ value, isSeconds = false }) {
  const figRef = useRef(null);
  const initialRef = useRef(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const el = figRef.current;
    if (!el) return;

    const top = el.querySelector('.top');
    const bottom = el.querySelector('.bottom span');
    const backTop = el.querySelector('.top-back');
    const backTopSpan = el.querySelector('.top-back span');
    const backBottomSpan = el.querySelector('.bottom-back span');

    if (!top || !bottom || !backTop || !backTopSpan || !backBottomSpan) return;

    if (currentRef.current === value) return;

    const prevValue = currentRef.current;
    currentRef.current = value;

    gsap.killTweensOf([top, backTop]);

    // Ensure old value is on the falling top & static bottom, new value is on revealed back flaps
    top.textContent = prevValue;
    bottom.textContent = prevValue;
    backTopSpan.textContent = value;
    backBottomSpan.textContent = value;

    gsap.set(top, { rotationX: 0 });
    gsap.set(backTop, { rotationX: 180 });

    gsap.to(top, {
      rotationX: -180,
      transformPerspective: 320,
      duration: 0.55,
      ease: 'power2.inOut',
      onComplete: () => {
        top.textContent = value;
        bottom.textContent = value;
        gsap.set(top, { rotationX: 0 });
        gsap.set(backTop, { rotationX: 180 });
      },
    });

    gsap.to(backTop, {
      rotationX: 0,
      transformPerspective: 320,
      duration: 0.55,
      ease: 'power2.inOut',
    });
  }, [value]);

  const init = initialRef.current;

  return (
    <div
      ref={figRef}
      className={`drop-flip-figure ${isSeconds ? 'is-seconds' : ''}`}
    >
      <span className="top">{init}</span>
      <span className="top-back">
        <span>{init}</span>
      </span>
      <span className="bottom">
        <span>{init}</span>
      </span>
      <span className="bottom-back">
        <span>{init}</span>
      </span>
    </div>
  );
}

function FlipUnit({ label, value, isSeconds = false }) {
  const padded = String(value).padStart(2, '0');
  const d1 = padded.charAt(0);
  const d2 = padded.charAt(1);

  return (
    <div className="flex flex-col items-center gap-1 sm:gap-1.5">
      <div className="flex items-center gap-0.5 sm:gap-1">
        <FlipDigit value={d1} isSeconds={isSeconds} />
        <FlipDigit value={d2} isSeconds={isSeconds} />
      </div>
      <span className="font-mono text-[9px] font-semibold uppercase tracking-wider neu-text-muted sm:text-[10px] sm:tracking-widest">
        {label}
      </span>
    </div>
  );
}

function ColonDots() {
  return (
    <div className="drop-flip-colon flex flex-col gap-1.5 pb-4 sm:gap-2 sm:pb-5">
      <span className="h-1 w-1 rounded-full bg-current sm:h-1.5 sm:w-1.5" />
      <span className="h-1 w-1 rounded-full bg-current sm:h-1.5 sm:w-1.5" />
    </div>
  );
}

export function FlipCountdown({ days, hours, minutes, seconds }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-3">
      {days > 0 && (
        <>
          <FlipUnit label="Days" value={days} />
          <ColonDots />
        </>
      )}
      <FlipUnit label="Hours" value={hours} />
      <ColonDots />
      <FlipUnit label="Minutes" value={minutes} />
      <ColonDots />
      <FlipUnit label="Seconds" value={seconds} />
    </div>
  );
}
