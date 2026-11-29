import * as React from 'react'
import { cn } from '@/lib/utils'

export type SplitMode = 'words' | 'characters' | 'lines'

export type RevealDirection = 'up' | 'down' | 'none'

export interface BlurRevealTextProps extends React.HTMLAttributes<HTMLElement> {
  /** The text content to animate */
  text: string
  /** HTML element tag to render. @default "p" */
  as?: React.ElementType
  /** Custom class for the outer wrapper */
  className?: string
  /** Custom class for each word/character token */
  segmentClassName?: string
  /** Splitting strategy: 'words' | 'characters' | 'lines'. @default "words" */
  splitBy?: SplitMode
  /** Delay between each animated segment in seconds. @default 0.05 */
  stagger?: number
  /** Initial delay before starting the animation in seconds. @default 0.1 */
  delay?: number
  /** Initial blur filter before revealing. @default "12px" */
  blurAmount?: string
  /** Duration of each segment's transition in seconds. @default 0.35 */
  duration?: number
  /** Direction from which tokens slide in. @default "up" */
  direction?: RevealDirection
  /** Distance in pixels tokens move along the Y-axis. @default 8 */
  yOffset?: number
  /**
   * Kept for API compatibility. The reveal is CSS-driven and runs on mount, so
   * there is no observer to gate it; the hero is above the fold anyway.
   */
  inView?: boolean
  /** Unused by the CSS implementation; kept so call sites do not change. */
  once?: boolean
  /** Changing this key replays the animation. */
  replayKey?: string | number
  /** Overrides how each segment renders, e.g. to run it through Textmoji. */
  renderSegment?: (segment: string) => React.ReactNode
}

export function splitText(text: string, mode: SplitMode): string[] {
  if (mode === 'characters') return text.split('')
  if (mode === 'lines') return text.split('\n')
  return text.split(/(\s+)/).filter(Boolean)
}

/**
 * Word-by-word blur reveal.
 *
 * This used to be one `motion.span` per word, animated by the motion library's
 * requestAnimationFrame loop. On a phone that loop was the single largest block
 * of main-thread work on the page. The same look is a CSS keyframe with a
 * per-word delay, so the compositor does the work and JavaScript stays free.
 */
export const BlurRevealText: React.FC<BlurRevealTextProps> = ({
  text,
  as: Component = 'p',
  className,
  segmentClassName,
  splitBy = 'words',
  stagger = 0.05,
  delay = 0.1,
  blurAmount = '12px',
  duration = 0.35,
  direction = 'up',
  yOffset = 8,
  inView: _inView,
  once: _once,
  replayKey,
  renderSegment,
  style,
  ...props
}) => {
  const segments = React.useMemo(() => splitText(text, splitBy), [text, splitBy])
  const initialY = direction === 'up' ? yOffset : direction === 'down' ? -yOffset : 0

  return (
    <Component
      key={replayKey}
      className={cn(
        'inline-flex flex-wrap items-baseline',
        className?.includes('text-center') && 'justify-center',
        className?.includes('text-right') && 'justify-end',
        className,
      )}
      style={
        {
          ...style,
          '--word-blur': blurAmount,
          '--word-y': `${initialY}px`,
          '--word-duration': `${duration}s`,
        } as React.CSSProperties
      }
      aria-label={text}
      {...(props as any)}
    >
      {segments.map((segment, index) => {
        const isSpace = segment === ' '
        const displayText =
          splitBy === 'words'
            ? segment + (index < segments.length - 1 ? '\u00A0' : '')
            : isSpace
              ? '\u00A0'
              : segment

        return (
          <span
            key={`${segment}-${index}`}
            className={cn('word-in inline-block whitespace-pre', segmentClassName)}
            style={{ animationDelay: `${delay + index * stagger}s` }}
          >
            {renderSegment ? renderSegment(displayText) : displayText}
          </span>
        )
      })}
    </Component>
  )
}
