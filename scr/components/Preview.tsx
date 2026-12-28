import { useEffect, useRef, useState } from "react";
import type { Settings } from "../settings";

/**
 * Превью рендерит настоящий WidgetSnow.html в размере 1920×1080
 * и уменьшает его CSS-масштабом, чтобы всё выглядело ровно как в OBS.
 */
export function Preview({ settings, background }: { settings: Settings; background: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(0.4);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / 1920);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const send = () => frame.current?.contentWindow?.postMessage({ type: "snow-config", config: settings }, "*");

  useEffect(() => {
    send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  return (
    <div>
      <div ref={wrap} className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-700" style={{ background }}>
        <iframe
          key={nonce}
          ref={frame}
          title="Предпросмотр"
          src="./WidgetSnow.html?preview=1"
          onLoad={send}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1920,
            height: 1080,
            border: 0,
            background: "transparent",
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        />
      </div>
      <button
        onClick={() => setNonce((n) => n + 1)}
        className="mt-2 text-xs text-slate-400 underline decoration-dotted hover:text-slate-200"
      >
        ↻ Перезапустить превью (заново засыпать экран)
      </button>
    </div>
  );
}
