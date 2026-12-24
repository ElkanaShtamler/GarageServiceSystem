import { useEffect, useRef, type PointerEvent } from 'react'

// The drawing has a fixed resolution and CSS scales it to the available width,
// so rotating a phone does not erase or distort the signature.
const WIDTH = 1000
const HEIGHT = 400
const LINE_WIDTH = 6
/** Shorter drawings, such as an accidental tap, do not count as a signature. */
const MIN_INK_LENGTH = 150

interface Point {
  x: number
  y: number
}

interface SignaturePadProps {
  /** Receives a PNG data URL, or null while there is no valid signature. */
  onChange: (signature: string | null) => void
  signed: boolean
  error?: string
}

export function SignaturePad({ onChange, signed, error }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lastPoint = useRef<Point | null>(null)
  const inkLength = useRef(0)

  function reset() {
    const context = canvasRef.current!.getContext('2d')!
    context.fillStyle = '#fff'
    context.fillRect(0, 0, WIDTH, HEIGHT)
    lastPoint.current = null
    inkLength.current = 0
  }

  useEffect(reset, [])

  function toCanvasPoint(event: PointerEvent<HTMLCanvasElement>): Point {
    const box = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - box.left) / box.width) * WIDTH,
      y: ((event.clientY - box.top) / box.height) * HEIGHT,
    }
  }

  function drawTo(event: PointerEvent<HTMLCanvasElement>, from: Point) {
    const to = toCanvasPoint(event)
    const context = event.currentTarget.getContext('2d')!
    context.strokeStyle = '#17395c'
    context.lineWidth = LINE_WIDTH
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(from.x, from.y)
    context.lineTo(to.x, to.y)
    context.stroke()
    inkLength.current += Math.hypot(to.x - from.x, to.y - from.y)
    lastPoint.current = to
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return
    // Keep receiving moves when the pointer leaves the canvas in the middle of a stroke.
    event.currentTarget.setPointerCapture(event.pointerId)
    drawTo(event, toCanvasPoint(event))
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (event.isPrimary && lastPoint.current) drawTo(event, lastPoint.current)
  }

  function handlePointerEnd(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || !lastPoint.current) return
    lastPoint.current = null
    if (inkLength.current >= MIN_INK_LENGTH) onChange(event.currentTarget.toDataURL('image/png'))
  }

  function handleClear() {
    reset()
    onChange(null)
  }

  return (
    <div className="signature">
      <div className="signature__frame" data-invalid={!!error}>
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label="אזור חתימה. יש לחתום באצבע או בעכבר"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        />
      </div>
      <div className="signature__footer">
        {error ? (
          <p className="field__error">{error}</p>
        ) : (
          <p className="hint">{signed ? 'החתימה נקלטה' : 'יש לחתום באצבע או בעכבר בתוך המסגרת'}</p>
        )}
        <button type="button" className="button button--secondary" onClick={handleClear}>
          נקה חתימה
        </button>
      </div>
    </div>
  )
}
