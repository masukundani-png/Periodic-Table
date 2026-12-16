import { SHELL_NAMES } from '../data/categories';

const ORBIT_DURATION_CLASSES = [
  'orbit-dur-0',
  'orbit-dur-1',
  'orbit-dur-2',
  'orbit-dur-3',
  'orbit-dur-4',
  'orbit-dur-5',
  'orbit-dur-6',
] as const;

interface BohrAtomSvgProps {
  symbol: string;
  protons: number;
  neutrons: number;
  shells: number[];
  size?: number;
  animated?: boolean;
  compact?: boolean;
  mystery?: boolean;
  activeShell?: number | null;
  onShellSelect?: (index: number | null) => void;
  title?: string;
}

export default function BohrAtomSvg({
  symbol,
  protons,
  neutrons,
  shells,
  size = 280,
  animated = true,
  compact = false,
  mystery = false,
  activeShell = null,
  onShellSelect,
  title,
}: BohrAtomSvgProps) {
  const viewSize = 300;
  const cx = viewSize / 2;
  const cy = viewSize / 2;
  const shellCount = Math.max(1, shells.length);
  const nucleusRadius = compact ? 24 : shellCount >= 6 ? 24 : 30;
  const maxRadius = 136;
  const step = shellCount === 1 ? 66 : (maxRadius - (nucleusRadius + 16)) / shellCount;

  const totalElectrons = shells.reduce((sum, n) => sum + n, 0);
  const accessibleTitle =
    title ??
    (mystery
      ? `Mystery atom Bohr shell model with ${protons} protons, ${neutrons} neutrons, and electron shells ${shells.join(', ')}`
      : `Simplified Bohr shell model of ${symbol} with ${protons} protons, ${neutrons} neutrons, and ${totalElectrons} electrons in shells ${shells.join(', ')}`);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={accessibleTitle}
      className="mx-auto block max-w-full select-none"
    >
      <title>{accessibleTitle}</title>
      <desc>
        {`Concentric circles show simplified electron shells ${shells
          .map((count, i) => `${SHELL_NAMES[i] ?? i + 1}: ${count}`)
          .join(', ')}.`}
      </desc>

      {/* Shell rings (static, clickable if handler supplied) */}
      {shells.map((count, i) => {
        const r = nucleusRadius + 16 + step * (i + 1);
        const isOuter = i === shells.length - 1;
        const isActive = activeShell === i;

        return (
          <g key={`ring-${i}`}>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              className={
                isActive
                  ? 'stroke-blue-700 dark:stroke-blue-400'
                  : isOuter
                    ? 'stroke-slate-400 dark:stroke-slate-500'
                    : 'stroke-slate-300 dark:stroke-slate-700'
              }
              strokeWidth={isActive ? 2 : isOuter ? 1.4 : 1}
              strokeDasharray={isOuter && !isActive ? 'none' : undefined}
            />
            {onShellSelect && count > 0 && (
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="transparent"
                strokeWidth={Math.max(10, step * 0.7)}
                className="cursor-pointer"
                onMouseEnter={() => onShellSelect(i)}
                onMouseLeave={() => onShellSelect(null)}
                onClick={() => onShellSelect(isActive ? null : i)}
              />
            )}
          </g>
        );
      })}

      {/* Electrons arranged evenly along each shell */}
      {shells.map((count, i) => {
        if (count <= 0) return null;
        const r = nucleusRadius + 16 + step * (i + 1);
        const isOuter = i === shells.length - 1;
        const isActive = activeShell === i;
        const dotRadius = compact
          ? count > 18
            ? 2.2
            : count > 8
              ? 2.9
              : 4
          : count > 24
            ? 2.8
            : count > 14
              ? 3.4
              : isOuter
                ? 5.4
                : 4.3;

        const durationClass = ORBIT_DURATION_CLASSES[Math.min(i, ORBIT_DURATION_CLASSES.length - 1)];

        return (
          <g
            key={`electrons-${i}`}
            className={`${i % 2 === 0 ? 'orbit-shell-cw' : 'orbit-shell-ccw'} ${durationClass} ${animated ? '' : 'orbit-paused'} pointer-events-none`}
          >
            {Array.from({ length: count }).map((_, eIdx) => {
              const angle = (eIdx / count) * Math.PI * 2 - Math.PI / 2;
              const ex = cx + r * Math.cos(angle);
              const ey = cy + r * Math.sin(angle);
              return (
                <circle
                  key={`e-${i}-${eIdx}`}
                  cx={ex}
                  cy={ey}
                  r={isActive ? dotRadius + 1.2 : dotRadius}
                  className={
                    isOuter || isActive
                      ? 'fill-blue-700 stroke-white dark:fill-blue-400 dark:stroke-slate-950'
                      : 'fill-slate-600 stroke-white dark:fill-slate-300 dark:stroke-slate-950'
                  }
                  strokeWidth={count > 18 ? 0.6 : 1.1}
                />
              );
            })}
          </g>
        );
      })}

      {/* Central nucleus */}
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={nucleusRadius}
          className="fill-slate-900 stroke-slate-300 dark:fill-slate-100 dark:stroke-slate-700"
          strokeWidth={1.5}
        />
        <text
          x={cx}
          y={compact || mystery ? cy + 1 : cy - 5}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-white font-sans text-sm font-bold dark:fill-slate-950"
          fontSize={compact ? 12 : shellCount >= 6 ? 13 : 15}
        >
          {mystery ? '?' : symbol}
        </text>
        {!compact && !mystery && (
          <text
            x={cx}
            y={cy + 10}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-slate-300 font-mono dark:fill-slate-700"
            fontSize={shellCount >= 6 ? 7.5 : 8.5}
          >
            {`${protons}p ${neutrons}n`}
          </text>
        )}
      </g>
    </svg>
  );
}
