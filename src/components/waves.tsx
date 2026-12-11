import { useMemo } from "react";

const PERIOD = 1440;

/** Seamless sine-sum path: integer harmonics tile every PERIOD, so a -50% shift loops perfectly. */
function wavePath(base: number, harmonics: [amp: number, k: number, phase: number][]) {
  const pts: string[] = [];
  for (let x = 0; x <= PERIOD * 2; x += 24) {
    let y = base;
    for (const [amp, k, phase] of harmonics)
      y += amp * Math.sin((2 * Math.PI * k * x) / PERIOD + phase);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M0,400 L${pts.join(" L")} L${PERIOD * 2},400 Z`;
}

interface LayerProps {
  d: string;
  fill: string;
  duration: number;
  reverse?: boolean;
  className?: string;
}

function Layer({ d, fill, duration, reverse, className }: LayerProps) {
  return (
    <svg
      viewBox={`0 0 ${PERIOD * 2} 400`}
      preserveAspectRatio="none"
      className={`absolute bottom-0 left-0 h-full w-[200%] animate-wave ${className ?? ""}`}
      style={{
        animationDuration: `${duration}s`,
        animationDirection: reverse ? "reverse" : "normal",
      }}
    >
      <path d={d} fill={fill} />
    </svg>
  );
}

/**
 * Layered drifting waves (steel blue) with a black hill, like the banner.
 * `flip` mirrors them to hang from the top edge.
 */
export function Waves({ className, flip }: { className?: string; flip?: boolean }) {
  const paths = useMemo(
    () => ({
      back: wavePath(150, [
        [70, 1, 0.5],
        [22, 2, 2],
      ]),
      mid: wavePath(215, [
        [50, 1, 3.2],
        [18, 3, 1],
      ]),
      front: wavePath(300, [
        [26, 2, 1.2],
        [12, 4, 0],
      ]),
    }),
    [],
  );

  return (
    <div
      aria-hidden
      className={`pointer-events-none overflow-hidden ${flip ? "[mask-image:linear-gradient(to_bottom,transparent,#000_55%)]" : ""} ${className ?? ""}`}
    >
      <div className={`absolute inset-0 ${flip ? "-scale-y-100" : ""}`}>
        <Layer d={paths.back} fill="var(--wave)" duration={60} className="opacity-90" />
        <Layer
          d={paths.mid}
          fill="var(--wave-light)"
          duration={44}
          reverse
          className="opacity-60"
        />
        <Layer d={paths.front} fill="#000" duration={80} className="h-[55%]" />
      </div>
    </div>
  );
}
