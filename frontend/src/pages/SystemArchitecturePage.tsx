import { useLayoutEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";

export function SystemArchitecturePage() {
  const { light } = useOutletContext<{ light: boolean }>();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    function resize(event: MessageEvent) {
      if (!frame.current || event.source !== frame.current.contentWindow) return;
      const message = event.data;
      if (message?.type === "navsphere-architecture-height" &&
          Number.isFinite(message.height) && message.height > 0) {
        setHeight(Math.ceil(message.height));
      }
    }
    window.addEventListener("message", resize);
    return () => window.removeEventListener("message", resize);
  }, []);

  return (
    <iframe
      ref={frame}
      title="System-Architecture"
      sandbox="allow-scripts"
      src={`/reference/system-architecture.html?theme=${light ? "light" : "dark"}`}
      style={{ display: "block", width: "100%", minHeight: "70vh", height, border: 0 }}
    />
  );
}
