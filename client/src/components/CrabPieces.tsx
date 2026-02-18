import React from "react";

// Crab-themed chess piece SVGs
// Each piece is a stylized crab variant

interface PieceProps {
  color: "w" | "b";
  size?: number;
}

const COLORS = {
  w: { body: "#e85d3a", shell: "#ff7f50", eye: "#fff", pupil: "#1a1a2e", accent: "#ffb347", claw: "#d44a2a" },
  b: { body: "#2d1b4e", shell: "#4a2d7a", eye: "#fff", pupil: "#ff4444", accent: "#8b5cf6", claw: "#1a0f30" },
};

export function KingSvg({ color, size = 64 }: PieceProps) {
  const c = COLORS[color];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Crown */}
      <polygon points="22,12 26,4 32,10 38,4 42,12" fill={c.accent} stroke={c.body} strokeWidth="1"/>
      <circle cx="26" cy="4" r="2" fill={c.accent}/>
      <circle cx="32" cy="8" r="2" fill={c.accent}/>
      <circle cx="38" cy="4" r="2" fill={c.accent}/>
      {/* Body shell */}
      <ellipse cx="32" cy="34" rx="18" ry="14" fill={c.shell} stroke={c.body} strokeWidth="2"/>
      <ellipse cx="32" cy="32" rx="15" ry="11" fill={c.body}/>
      {/* Eyes on stalks */}
      <line x1="24" y1="24" x2="18" y2="16" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="40" y1="24" x2="46" y2="16" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="18" cy="16" r="4" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="46" cy="16" r="4" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="18" cy="16" r="2" fill={c.pupil}/>
      <circle cx="46" cy="16" r="2" fill={c.pupil}/>
      {/* Claws */}
      <path d="M14,34 Q6,28 4,34 Q2,40 10,38 Q8,42 14,40" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      <path d="M50,34 Q58,28 60,34 Q62,40 54,38 Q56,42 50,40" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      {/* Legs */}
      <line x1="16" y1="38" x2="8" y2="48" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="18" y1="42" x2="10" y2="52" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="20" y1="44" x2="14" y2="56" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="48" y1="38" x2="56" y2="48" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="46" y1="42" x2="54" y2="52" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="44" y1="44" x2="50" y2="56" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      {/* Crown gem */}
      <circle cx="32" cy="14" r="3" fill="#ffd700" stroke={c.body} strokeWidth="1"/>
    </svg>
  );
}

export function QueenSvg({ color, size = 64 }: PieceProps) {
  const c = COLORS[color];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Tiara */}
      <path d="M20,16 Q24,6 28,14 Q32,6 36,14 Q40,6 44,16" fill="none" stroke={c.accent} strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="24" cy="8" r="2" fill="#ff69b4"/>
      <circle cx="32" cy="6" r="2.5" fill="#ff69b4"/>
      <circle cx="40" cy="8" r="2" fill="#ff69b4"/>
      {/* Body */}
      <ellipse cx="32" cy="36" rx="17" ry="13" fill={c.shell} stroke={c.body} strokeWidth="2"/>
      <ellipse cx="32" cy="34" rx="14" ry="10" fill={c.body}/>
      {/* Eyes */}
      <line x1="25" y1="26" x2="20" y2="18" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="39" y1="26" x2="44" y2="18" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="20" cy="18" r="3.5" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="44" cy="18" r="3.5" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="20" cy="18" r="1.8" fill={c.pupil}/>
      <circle cx="44" cy="18" r="1.8" fill={c.pupil}/>
      {/* Elegant claws */}
      <path d="M15,36 Q5,30 4,36 Q3,42 12,40 Q9,44 15,42" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      <path d="M49,36 Q59,30 60,36 Q61,42 52,40 Q55,44 49,42" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      {/* Legs */}
      <line x1="17" y1="40" x2="9" y2="50" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="19" y1="44" x2="12" y2="54" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="47" y1="40" x2="55" y2="50" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="45" y1="44" x2="52" y2="54" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      {/* Shell pattern */}
      <ellipse cx="32" cy="34" rx="6" ry="4" fill="none" stroke={c.accent} strokeWidth="1" opacity="0.5"/>
    </svg>
  );
}

export function RookSvg({ color, size = 64 }: PieceProps) {
  const c = COLORS[color];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Castle turret on back */}
      <rect x="22" y="8" width="4" height="10" fill={c.accent} stroke={c.body} strokeWidth="1" rx="1"/>
      <rect x="30" y="6" width="4" height="12" fill={c.accent} stroke={c.body} strokeWidth="1" rx="1"/>
      <rect x="38" y="8" width="4" height="10" fill={c.accent} stroke={c.body} strokeWidth="1" rx="1"/>
      {/* Armored body */}
      <ellipse cx="32" cy="36" rx="18" ry="15" fill={c.shell} stroke={c.body} strokeWidth="2.5"/>
      <ellipse cx="32" cy="34" rx="15" ry="12" fill={c.body}/>
      {/* Armor plates */}
      <path d="M20,30 Q32,24 44,30" fill="none" stroke={c.accent} strokeWidth="1.5"/>
      <path d="M22,36 Q32,30 42,36" fill="none" stroke={c.accent} strokeWidth="1.5"/>
      {/* Eyes */}
      <line x1="25" y1="26" x2="20" y2="18" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="39" y1="26" x2="44" y2="18" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="20" cy="18" r="3.5" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="44" cy="18" r="3.5" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="20" cy="18" r="1.8" fill={c.pupil}/>
      <circle cx="44" cy="18" r="1.8" fill={c.pupil}/>
      {/* Heavy claws */}
      <path d="M14,36 Q4,28 2,36 Q0,44 10,40 Q6,46 14,42" fill={c.claw} stroke={c.body} strokeWidth="2"/>
      <path d="M50,36 Q60,28 62,36 Q64,44 54,40 Q58,46 50,42" fill={c.claw} stroke={c.body} strokeWidth="2"/>
      {/* Legs */}
      <line x1="16" y1="42" x2="8" y2="52" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="18" y1="46" x2="12" y2="56" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="48" y1="42" x2="56" y2="52" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="46" y1="46" x2="52" y2="56" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

export function BishopSvg({ color, size = 64 }: PieceProps) {
  const c = COLORS[color];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Bishop hat / mitre */}
      <path d="M28,18 L32,4 L36,18" fill={c.accent} stroke={c.body} strokeWidth="1.5"/>
      <circle cx="32" cy="4" r="2.5" fill="#ffd700"/>
      {/* Body */}
      <ellipse cx="32" cy="36" rx="16" ry="13" fill={c.shell} stroke={c.body} strokeWidth="2"/>
      <ellipse cx="32" cy="34" rx="13" ry="10" fill={c.body}/>
      {/* Eyes */}
      <line x1="25" y1="26" x2="20" y2="18" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="39" y1="26" x2="44" y2="18" stroke={c.body} strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="20" cy="18" r="3.5" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="44" cy="18" r="3.5" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="20" cy="18" r="1.8" fill={c.pupil}/>
      <circle cx="44" cy="18" r="1.8" fill={c.pupil}/>
      {/* Diagonal slash on body */}
      <line x1="24" y1="28" x2="40" y2="40" stroke={c.accent} strokeWidth="2" strokeLinecap="round"/>
      {/* Claws */}
      <path d="M16,36 Q8,30 6,36 Q4,42 12,40 Q10,44 16,42" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      <path d="M48,36 Q56,30 58,36 Q60,42 52,40 Q54,44 48,42" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      {/* Legs */}
      <line x1="18" y1="42" x2="10" y2="52" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="20" y1="44" x2="14" y2="56" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="46" y1="42" x2="54" y2="52" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="44" y1="44" x2="50" y2="56" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export function KnightSvg({ color, size = 64 }: PieceProps) {
  const c = COLORS[color];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Seahorse-crab hybrid head */}
      <path d="M30,8 Q24,4 26,12 Q22,10 24,16" fill={c.accent} stroke={c.body} strokeWidth="1.5"/>
      <path d="M34,8 Q40,4 38,12 Q42,10 40,16" fill={c.accent} stroke={c.body} strokeWidth="1.5"/>
      {/* Body */}
      <ellipse cx="32" cy="36" rx="16" ry="14" fill={c.shell} stroke={c.body} strokeWidth="2"/>
      <ellipse cx="32" cy="34" rx="13" ry="11" fill={c.body}/>
      {/* Antennae */}
      <path d="M26,22 Q20,10 16,14" fill="none" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <path d="M38,22 Q44,10 48,14" fill="none" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="16" cy="14" r="2" fill={c.accent}/>
      <circle cx="48" cy="14" r="2" fill={c.accent}/>
      {/* Eyes */}
      <circle cx="24" cy="26" r="4" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="40" cy="26" r="4" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="24" cy="26" r="2" fill={c.pupil}/>
      <circle cx="40" cy="26" r="2" fill={c.pupil}/>
      {/* Claws (asymmetric - knight's L-shape) */}
      <path d="M16,34 Q6,26 4,34 Q2,42 12,38 Q8,44 16,40" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      <path d="M48,38 Q58,32 60,38 Q62,44 52,42 Q56,46 48,44" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      {/* Legs */}
      <line x1="18" y1="42" x2="10" y2="52" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="20" y1="46" x2="14" y2="56" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="46" y1="42" x2="54" y2="52" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="44" y1="46" x2="50" y2="56" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      {/* L-shape mark */}
      <path d="M28,30 L28,38 L36,38" fill="none" stroke={c.accent} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export function PawnSvg({ color, size = 64 }: PieceProps) {
  const c = COLORS[color];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Small body */}
      <ellipse cx="32" cy="38" rx="13" ry="11" fill={c.shell} stroke={c.body} strokeWidth="2"/>
      <ellipse cx="32" cy="36" rx="10" ry="8" fill={c.body}/>
      {/* Eyes */}
      <line x1="27" y1="30" x2="23" y2="22" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <line x1="37" y1="30" x2="41" y2="22" stroke={c.body} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="23" cy="22" r="3" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="41" cy="22" r="3" fill={c.eye} stroke={c.body} strokeWidth="1"/>
      <circle cx="23" cy="22" r="1.5" fill={c.pupil}/>
      <circle cx="41" cy="22" r="1.5" fill={c.pupil}/>
      {/* Small claws */}
      <path d="M19,38 Q12,34 12,38 Q12,42 17,40" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      <path d="M45,38 Q52,34 52,38 Q52,42 47,40" fill={c.claw} stroke={c.body} strokeWidth="1.5"/>
      {/* Legs */}
      <line x1="22" y1="44" x2="16" y2="52" stroke={c.body} strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="24" y1="46" x2="20" y2="54" stroke={c.body} strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="42" y1="44" x2="48" y2="52" stroke={c.body} strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="40" y1="46" x2="44" y2="54" stroke={c.body} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

// Map piece type to component
const PIECE_MAP: Record<string, React.FC<PieceProps>> = {
  k: KingSvg,
  q: QueenSvg,
  r: RookSvg,
  b: BishopSvg,
  n: KnightSvg,
  p: PawnSvg,
};

export function ChessPiece({ type, color, size = 64 }: { type: string; color: "w" | "b"; size?: number }) {
  const Component = PIECE_MAP[type.toLowerCase()];
  if (!Component) return null;
  return <Component color={color} size={size} />;
}
