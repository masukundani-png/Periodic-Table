interface GhsPictogramProps {
  symbolId: string;
  size?: number;
  className?: string;
  mystery?: boolean;
}

/**
 * Clean, high-contrast vector renderings of UN GHS01–GHS09 hazard diamonds
 * and ISO 7010 W003 ionising radiation warning trefoil for educational use.
 */
export default function GhsPictogram({
  symbolId,
  size = 72,
  className = '',
  mystery = false,
}: GhsPictogramProps) {
  if (symbolId === 'radioactive') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label={
          mystery ? 'Hazard warning pictogram to identify' : 'Ionising radiation trefoil warning symbol (ISO W003)'
        }
        className={className}
      >
        <polygon
          points="50,8 94,86 6,86"
          fill="#facc15"
          stroke="#0f172a"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <g transform="translate(50,60)" fill="#0f172a">
          <circle cx="0" cy="0" r="5" />
          <path d="M -3.8,-6.6 L -11,-19 A 22,22 0 0,1 11,-19 L 3.8,-6.6 A 7.6,7.6 0 0,0 -3.8,-6.6 Z" />
          <path d="M 7.6,0 L 22,0 A 22,22 0 0,1 11,19 L 3.8,6.6 A 7.6,7.6 0 0,0 7.6,0 Z" />
          <path d="M -3.8,6.6 L -11,19 A 22,22 0 0,1 -22,0 L -7.6,0 A 7.6,7.6 0 0,0 -3.8,6.6 Z" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={mystery ? 'GHS hazard pictogram to identify' : `GHS hazard pictogram: ${symbolId}`}
      className={className}
    >
      {/* Standard white diamond with thick crimson border */}
      <polygon
        points="50,6 94,50 50,94 6,50"
        fill="#ffffff"
        stroke="#dc2626"
        strokeWidth="6.5"
        strokeLinejoin="miter"
      />

      {symbolId === 'explosive' && (
        <g fill="#0f172a" stroke="#0f172a" strokeLinecap="round">
          <circle cx="44" cy="57" r="9.5" stroke="none" />
          <line x1="48" y1="50" x2="62" y2="30" strokeWidth="2.8" />
          <line x1="51" y1="53" x2="72" y2="41" strokeWidth="2.5" />
          <line x1="52" y1="58" x2="74" y2="57" strokeWidth="2.5" />
          <line x1="49" y1="63" x2="68" y2="71" strokeWidth="2.2" />
          <line x1="40" y1="49" x2="43" y2="30" strokeWidth="2.2" />
          <polygon points="56,37 61,27 64,34 73,31 66,40 75,45 64,46 66,54 57,49 52,55 52,46" stroke="none" />
        </g>
      )}

      {symbolId === 'flammable' && (
        <g fill="#0f172a">
          <rect x="30" y="69" width="40" height="3.5" />
          <path d="M51 24 C57 34 65 40 65 53 C65 62 58 68 50 68 C41 68 35 61 35 52 C35 45 39 40 42 36 C42 42 45 45 47 45 C45 38 47 30 51 24 Z" />
          <path d="M50 47 C54 52 56 55 56 59 C56 63 53 66 50 66 C46 66 44 63 44 59 C44 55 47 51 50 47 Z" fill="#ffffff" />
          <path d="M50 53 C52 56 53 58 53 61 C53 63 51.7 65 50 65 C48.2 65 47 63 47 61 C47 58 48.5 56 50 53 Z" fill="#0f172a" />
        </g>
      )}

      {symbolId === 'oxidising' && (
        <g fill="#0f172a">
          <rect x="30" y="70" width="40" height="3.2" />
          <circle cx="50" cy="57" r="10.5" fill="none" stroke="#0f172a" strokeWidth="4" />
          <path d="M50 23 C55 31 61 35 61 44 C61 48 58 51 55 52 C55 48 53 45 50 45 C47 45 45 48 45 52 C42 51 39 48 39 44 C39 38 42 34 45 31 C45 35 47 37 48 37 C47 32 48 27 50 23 Z" />
        </g>
      )}

      {symbolId === 'gas-pressure' && (
        <g transform="rotate(-38 50 50)" fill="#0f172a">
          <rect x="27" y="42" width="38" height="16" rx="7" />
          <rect x="64" y="47" width="8" height="6" rx="1" />
          <rect x="70" y="44" width="3.5" height="12" rx="1" />
        </g>
      )}

      {symbolId === 'corrosive' && (
        <g fill="#0f172a">
          {/* Left & right pouring test tubes */}
          <rect x="31" y="34" width="16" height="6" rx="1" transform="rotate(-32 39 37)" />
          <rect x="53" y="34" width="16" height="6" rx="1" transform="rotate(32 61 37)" />
          {/* Drops */}
          <circle cx="34" cy="49" r="2" />
          <circle cx="66" cy="49" r="2" />
          {/* Corroded metal bar */}
          <path d="M24 59 L44 59 L44 64 L38 64 L36 61 L32 61 L30 64 L24 64 Z" />
          {/* Hand */}
          <path d="M55 61 L74 61 C76 61 77 62.5 76 64 L69 64 L74 66 C75 66.5 74.5 68 73 68 L62 68 C58 68 55 66 55 63 Z" />
          <path d="M62 60 L66 56 L69 60" fill="none" stroke="#0f172a" strokeWidth="1.6" />
        </g>
      )}

      {symbolId === 'toxic' && (
        <g fill="#0f172a" stroke="#0f172a" strokeLinecap="round">
          {/* Crossbones */}
          <line x1="30" y1="68" x2="70" y2="48" strokeWidth="4.5" />
          <line x1="30" y1="48" x2="70" y2="68" strokeWidth="4.5" />
          <circle cx="29" cy="68" r="2.8" stroke="none" />
          <circle cx="71" cy="48" r="2.8" stroke="none" />
          <circle cx="29" cy="48" r="2.8" stroke="none" />
          <circle cx="71" cy="68" r="2.8" stroke="none" />
          {/* Skull */}
          <path d="M38 42 C38 33 43 28 50 28 C57 28 62 33 62 42 C62 47 59 50 56 52 L56 57 L44 57 L44 52 C41 50 38 47 38 42 Z" fill="#ffffff" strokeWidth="2.8" />
          <circle cx="45" cy="41.5" r="3.2" stroke="none" />
          <circle cx="55" cy="41.5" r="3.2" stroke="none" />
          <polygon points="50,45 48,49 52,49" stroke="none" />
          <line x1="47.5" y1="53" x2="47.5" y2="57" strokeWidth="1.8" />
          <line x1="52.5" y1="53" x2="52.5" y2="57" strokeWidth="1.8" />
        </g>
      )}

      {symbolId === 'irritant' && (
        <g fill="#0f172a">
          <path d="M45.5 29 C45.5 26.5 47.5 25 50 25 C52.5 25 54.5 26.5 54.5 29 L52.8 57 L47.2 57 Z" />
          <circle cx="50" cy="67.5" r="5" />
        </g>
      )}

      {symbolId === 'health-hazard' && (
        <g fill="#0f172a">
          <circle cx="50" cy="34" r="7" />
          <path d="M35 71 L37 50 C37.5 45 42 42 50 42 C58 42 62.5 45 63 50 L65 71 Z" />
          {/* White starburst in chest */}
          <polygon
            points="50,46 52.3,53 59.5,51 54.3,56.5 59,63 52,60.5 50,67.5 48,60.5 41,63 45.7,56.5 40.5,51 47.7,53"
            fill="#ffffff"
          />
        </g>
      )}

      {symbolId === 'environment' && (
        <g fill="#0f172a" stroke="#0f172a" strokeLinecap="round" strokeLinejoin="round">
          {/* Dead tree */}
          <path d="M42 63 L42 36 M42 50 L33 42 M42 46 L50 38 M42 41 L36 33 M42 39 L47 32" fill="none" strokeWidth="3" />
          {/* Bank */}
          <path d="M24 63 Q40 59 54 64 L54 70 L24 70 Z" stroke="none" />
          {/* Water line */}
          <line x1="25" y1="69" x2="75" y2="69" strokeWidth="2.5" />
          {/* Dead fish */}
          <path d="M49 61 Q57 54 66 61 Q57 67 49 61 Z" stroke="none" />
          <polygon points="65,61 72,56 72,66" stroke="none" />
          <circle cx="54" cy="60.5" r="1.2" fill="#ffffff" stroke="none" />
        </g>
      )}
    </svg>
  );
}
