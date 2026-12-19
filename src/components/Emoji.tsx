import { Fragment, useState, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Emojis 3D (Microsoft Fluent, licença MIT) servidos pelo próprio site em /emoji. */
const LOCAL = new Set(
  "1f381 1f389 1f3af 1f3b2 1f3c6 1f48e 1f4a1 1f4ac 1f4b0 1f4c8 1f4e1 1f4e2 1f501 1f512 1f514 1f51e 1f525 1f534 1f535 1f634 1f680 1f6a8 1f6ab 1f6e0 1f7e1 1f916 23f3 26a0 26a1 26d4 2705 2728 274c 2b50".split(
    " ",
  ),
);
/** Reserva para emojis escolhidos no painel que ainda não temos em 3D. */
const FALLBACK = "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64";

function codeOf(char: string, keepVariation: boolean): string {
  return Array.from(char)
    .map((c) => c.codePointAt(0) ?? 0)
    .filter((cp) => keepVariation || cp !== 0xfe0f)
    .map((cp) => cp.toString(16))
    .join("-");
}

function srcOf(char: string): string {
  const code = codeOf(char, false);
  return LOCAL.has(code) ? `/emoji/${code}.webp` : `${FALLBACK}/${codeOf(char, true)}.png`;
}

/**
 * Emoji 3D como imagem, igual em qualquer aparelho.
 * `float` faz o emoji flutuar e inclinar devagar, com sombra macia por baixo.
 */
export function Emoji({
  char,
  size = 24,
  float,
  className,
}: {
  char: string;
  size?: number;
  /** Padrão: flutua quando é grande (>= 36 px). */
  float?: boolean;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const floating = float ?? size >= 36;

  if (broken) {
    return (
      <span className={className} style={{ fontSize: size * 0.9, lineHeight: 1 }} aria-hidden>
        {char}
      </span>
    );
  }

  const img = (
    <img
      src={srcOf(char)}
      alt=""
      aria-hidden
      width={size}
      height={size}
      draggable={false}
      decoding="async"
      onError={() => setBroken(true)}
      className={cn(
        "emoji-3d inline-block shrink-0 select-none",
        floating ? "animate-emoji-float" : "align-[-0.18em]",
        !floating && className,
      )}
      style={{ width: size, height: size }}
    />
  );

  if (!floating) return img;
  return (
    <span
      className={cn("emoji-stage relative inline-flex shrink-0", className)}
      style={{ width: size, height: size, "--emoji": `${size}px` } as CSSProperties}
    >
      {img}
      <span className="emoji-shadow animate-emoji-shadow" aria-hidden />
    </span>
  );
}

const INLINE = /(🔵|🔴|🟡|🔁|✅|❌)/g;
const IS_INLINE = /^(🔵|🔴|🟡|🔁|✅|❌)$/;

/** Texto com os emojis das mensagens trocados por imagem. */
export function EmojiText({ text, size = 16 }: { text: string; size?: number }): ReactNode {
  return text
    .split(INLINE)
    .map((part, i) =>
      IS_INLINE.test(part) ? (
        <Emoji key={i} char={part} size={size} className="mx-0.5" />
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    );
}
