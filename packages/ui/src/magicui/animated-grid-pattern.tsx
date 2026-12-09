'use client';

import * as m from 'motion/react-m';
import { useCallback, useEffect, useId, useRef, useState, type ComponentProps } from 'react';
import { cn } from '../lib/cn';

type AnimatedGridPatternProps = ComponentProps<'svg'> & {
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  strokeDasharray?: number;
  numSquares?: number;
  maxOpacity?: number;
  duration?: number;
  repeatDelay?: number;
};

type Square = { id: number; pos: [number, number]; iteration: number };

export function AnimatedGridPattern({
  width = 40,
  height = 40,
  x = -1,
  y = -1,
  strokeDasharray = 0,
  numSquares = 50,
  maxOpacity = 0.5,
  duration = 4,
  repeatDelay = 0.5,
  className,
  ...props
}: AnimatedGridPatternProps) {
  const id = useId();
  const container = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [squares, setSquares] = useState<Square[]>([]);

  const randomPos = useCallback(
    (): [number, number] => [Math.floor((Math.random() * size.width) / width), Math.floor((Math.random() * size.height) / height)],
    [size.width, size.height, width, height],
  );

  const moveSquare = useCallback(
    (squareId: number) =>
      setSquares((current) => {
        const square = current[squareId];
        if (!square) return current;
        const next = current.slice();
        next[squareId] = { ...square, pos: randomPos(), iteration: square.iteration + 1 };
        return next;
      }),
    [randomPos],
  );

  useEffect(() => {
    if (!size.width || !size.height) return;
    setSquares(Array.from({ length: numSquares }, (_, index) => ({ id: index, pos: randomPos(), iteration: 0 })));
  }, [size.width, size.height, numSquares, randomPos]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width: nextWidth, height: nextHeight } = entry.contentRect;
      setSize((current) =>
        current.width === nextWidth && current.height === nextHeight ? current : { width: nextWidth, height: nextHeight },
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={container} aria-hidden className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} {...props}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" x={x} y={y}>
          <path d={`M.5 ${height}V.5H${width}`} fill="none" strokeDasharray={strokeDasharray} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      <svg x={x} y={y} className="overflow-visible">
        {squares.map(({ pos: [squareX, squareY], id: squareId, iteration }, index) => (
          <m.rect
            key={`${squareId}-${iteration}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: maxOpacity }}
            transition={{ duration, repeat: 1, delay: index * 0.1, repeatType: 'reverse', repeatDelay }}
            onAnimationComplete={() => moveSquare(squareId)}
            width={width - 1}
            height={height - 1}
            x={squareX * width + 1}
            y={squareY * height + 1}
            fill="currentColor"
            strokeWidth="0"
          />
        ))}
      </svg>
    </svg>
  );
}
