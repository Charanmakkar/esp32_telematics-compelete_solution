import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronsRight } from "lucide-react";

type Props = {
  component: string;
  instance: number;
  disabled: boolean;
  starting: boolean;
  onConfirm: () => void;
};

export function SlideToProgram({ component, instance, disabled, starting, onConfirm }: Props) {
  const [progress, setProgress] = useState(0);
  const travel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; startX: number; width: number } | null>(null);
  const helpId = useId();
  const label = `Slide to program ${component}`;

  function reset() {
    drag.current = null;
    setProgress(0);
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    const width = travel.current?.getBoundingClientRect().width ?? 0;
    if (disabled || drag.current || event.button !== 0 || width <= 0) return;
    drag.current = { id: event.pointerId, startX: event.clientX, width };
    setProgress(0);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function track(event: PointerEvent<HTMLButtonElement>, released: boolean) {
    const gesture = drag.current;
    if (disabled || !gesture || gesture.id !== event.pointerId) return;
    const distance = Math.max(0, event.clientX - gesture.startX);
    const atEnd = distance >= gesture.width - 1;
    if (released) {
      reset();
      if (atEnd) onConfirm();
    } else {
      setProgress(atEnd ? 100 : Math.floor(100 * distance / gesture.width));
    }
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled || drag.current) return;
    switch (event.key) {
      case "End": setProgress(100); break;
      case "Escape":
      case "Home": reset(); break;
      case "ArrowRight":
      case "ArrowUp": setProgress(value => Math.min(100, value + 10)); break;
      case "ArrowLeft":
      case "ArrowDown": setProgress(value => Math.max(0, value - 10)); break;
      case "Enter":
      case " ":
        if (progress === 100 && !event.repeat) { reset(); onConfirm(); }
        break;
      default: return;
    }
    event.preventDefault();
  }

  return <div className="ob-slide" data-disabled={disabled}>
    <div className="ob-slide-track">
      <span className="ob-slide-label">{starting ? "Starting update…" : label}</span>
      <div className="ob-slide-travel" ref={travel}>
        <button type="button" className="ob-slide-thumb" role="slider"
          style={{ left: `${progress}%` }} disabled={disabled}
          aria-label={`${label} on instance ${instance}`} aria-describedby={helpId}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}
          onPointerDown={begin} onPointerMove={event => track(event, false)}
          onPointerUp={event => track(event, true)} onPointerCancel={reset}
          onLostPointerCapture={reset} onBlur={reset} onKeyDown={keyDown}>
          <ChevronsRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
    <small id={helpId} className="ob-slide-help">Release at the end to start. With a keyboard, press End, then Enter.</small>
  </div>;
}
