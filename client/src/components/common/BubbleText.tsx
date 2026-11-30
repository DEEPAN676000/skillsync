import React from 'react';

// Art studio palette inspired by hand-drawn sketchbook references
export const BUBBLE_PALETTE = [
  '#FF7547', // Tangerine / Vibrant Orange
  '#14B8A6', // Teal / Turquoise
  '#F59E0B', // Mustard Yellow
  '#B9A5D6', // Lavender / Purple
  '#FF6B8B', // Coral Pink
  '#10B981', // Sage Green
  '#38BDF8', // Sky Blue
  '#D5F15D', // Acid Lime
  '#FA5F2C', // Warm Vermilion
  '#A78BFA', // Violet
];

// Dark background palette (high contrast vibrant fills)
export const BUBBLE_PALETTE_DARK = [
  '#D5F15D', // Acid Lime
  '#FFA687', // Coral Light
  '#2DD4BF', // Bright Teal
  '#FDE047', // Warm Yellow
  '#DDD1ED', // Soft Lavender
  '#6EE7B7', // Mint Sage
  '#7DD3FC', // Bright Sky
  '#FF8A65', // Sunset Peach
];

// Subtle irregular rotation angles to give natural hand-drawn bounce
const ROTATIONS = [-2, 1.5, -1, 2, -1.5, 1, -2.5, 2];

export interface BubbleTextProps {
  /** The text to render in hand-drawn bubble letters */
  text: string;
  /** HTML element to render (h1, h2, h3, h4, span, div) */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'span' | 'div';
  /** Additional CSS class for size, spacing, layout */
  className?: string;
  /** Custom palette override or predefined theme */
  palette?: 'art-studio' | 'dark' | 'warm' | 'cool';
  /** If true, adapts stroke & shadow for dark backgrounds */
  dark?: boolean;
  /** Word(s) that should be rendered with a cutout sticker badge effect */
  cutoutWords?: string[];
  /** Specific letter indexes to apply a cutout badge to */
  cutoutIndices?: number[];
  /** Color theme for cutouts (e.g. 'acid', 'tangerine', 'lavender') */
  cutoutColor?: string;
  /** Disable rotation if a rigid layout is needed */
  noRotate?: boolean;
}

export const BubbleText: React.FC<BubbleTextProps> = ({
  text,
  as: Component = 'h2',
  className = '',
  palette = 'art-studio',
  dark = false,
  cutoutWords = [],
  cutoutIndices = [],
  cutoutColor = '#D5F15D',
  noRotate = false,
}) => {
  const chosenPalette = dark
    ? BUBBLE_PALETTE_DARK
    : palette === 'dark'
    ? BUBBLE_PALETTE_DARK
    : BUBBLE_PALETTE;

  // Split into words so we keep words together on mobile wraps
  const words = text.split(' ');
  let globalCharIndex = 0;

  return (
    <Component
      aria-label={text}
      className={`font-bubble tracking-normal select-none ${className}`}
    >
      {words.map((word, wordIndex) => {
        const isCutoutWord = cutoutWords.some(
          (cw) => cw.toLowerCase() === word.toLowerCase()
        );

        const wordElement = (
          <span
            key={`word-${wordIndex}`}
            className={`inline-block whitespace-nowrap ${
              isCutoutWord
                ? 'bubble-cutout-badge'
                : ''
            }`}
            style={
              isCutoutWord
                ? {
                    backgroundColor: cutoutColor,
                    transform: noRotate
                      ? 'none'
                      : `rotate(${ROTATIONS[wordIndex % ROTATIONS.length]}deg)`,
                  }
                : undefined
            }
          >
            {word.split('').map((char, charInWordIndex) => {
              const currentIndex = globalCharIndex++;
              const color = chosenPalette[currentIndex % chosenPalette.length];
              const rotation = noRotate
                ? 0
                : ROTATIONS[currentIndex % ROTATIONS.length];
              const isCutoutChar = cutoutIndices.includes(currentIndex);

              return (
                <span
                  key={`char-${currentIndex}`}
                  aria-hidden="true"
                  className={dark ? 'bubble-char-dark' : 'bubble-char'}
                  style={{
                    color,
                    transform: isCutoutWord
                      ? undefined
                      : `rotate(${rotation}deg)`,
                    marginRight: charInWordIndex < word.length - 1 ? '1px' : '0px',
                    ...(isCutoutChar
                      ? {
                          backgroundColor: cutoutColor,
                          padding: '1px 4px',
                          borderRadius: '6px',
                          border: '1.5px solid #242424',
                        }
                      : {}),
                  }}
                >
                  {char}
                </span>
              );
            })}
          </span>
        );

        // Advance index for space character
        globalCharIndex++;

        return (
          <React.Fragment key={`frag-${wordIndex}`}>
            {wordElement}
            {wordIndex < words.length - 1 && (
              <span className="inline-block w-[0.28em]">&nbsp;</span>
            )}
          </React.Fragment>
        );
      })}
    </Component>
  );
};

export default BubbleText;
