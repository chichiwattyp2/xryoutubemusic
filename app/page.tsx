// app/page.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";

type DetectedItem = { label: string; keywords?: string[]; description?: string };
type DetectResponse = { items: DetectedItem[] };

const THEME = {
  brandName: "iLabs • Stash",
  primary: "var(--brand-primary)",
  accent: "var(--brand-accent)"
};

function captureSceneDataUrl(sceneEl: any): string | null {
  const canvas: HTMLCanvasElement | null = sceneEl?.canvas || null;
  if (!canvas) return null;
  return canvas.toDataURL("image/png");
}

export default function HomePage() {
  const sceneRef = useRef<any>(null);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string>("");
  const [brand, setBrand] = useState<"ilabs" | "stash">("ilabs");

  useEffect(() => {
    const sceneEl = sceneRef.current as HTMLElement | null;
    if (!sceneEl) return;
    const onLoaded = () => {
      const camera: any = sceneEl.querySelector("#camera");
      if (camera) {
        camera.setAttribute("raycaster", "objects: .pickable");
        camera.setAttribute("cursor", "rayOrigin: mouse");
      }
      const pickables = sceneEl.querySelectorAll(".pickable");
      pickables.forEach((el: any) => {
        el.addEventListener("click", () => {
          const panel = el.querySelector(".info-panel");
          if (panel) panel.setAttribute("visible", !(panel.getAttribute("visible")));
        });
      });
    };
    sceneEl.addEventListener("loaded", onLoaded as any);
    return () => sceneEl.removeEventListener("loaded", onLoaded as any);
  }, []);

  async function handleScan() {
    try {
      setBusy(true);
      setLog("Capturing scene…");
      const sceneEl = sceneRef.current;
      if (!sceneEl) throw new Error("Scene not ready");
      const dataUrl = captureSceneDataUrl(sceneEl);
      if (!dataUrl) throw new Error("Could not capture canvas");

      setLog("Calling /api/recognize…");
      const res = await fetch("/api/recognize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ imageDataUrl: dataUrl })
      });
      const json: DetectResponse = await res.json();
      if ((json as any).error) throw new Error((json as any).error);

      setLog(`AI found ${json.items.length} item(s). Matching and annotating…`);

      const sceneElDom = sceneRef.current as HTMLElement;
      json.items.forEach((item) => {
        const selector = [
          `[data-name*="${item.label.toLowerCase()}"]`,
          `[id*="${item.label.toLowerCase()}"]`,
          item.keywords?.includes("cube") ? "#box" : "",
          item.keywords?.includes("sphere") ? "#ball" : "",
          item.keywords?.includes("pyramid") ? "#pyr" : ""
        ].filter(Boolean).join(",");

        const target = selector ? sceneElDom.querySelector(selector) : null;
        if (!target) return;

        let label = target.querySelector(".ai-label");
        if (!label) {
          label = document.createElement("a-entity");
          label.classList.add("ai-label");
          (label as any).setAttribute("text", { value: item.label, align: "center", width: 2, color: "#e6f0ff" });
          (label as any).setAttribute("position", "0 1.1 0");
          target.appendChild(label);
        } else {
          (label as any).setAttribute("text", "value", item.label);
        }

        let panel = target.querySelector(".info-panel");
        if (!panel) {
          panel = document.createElement("a-entity");
          panel.classList.add("info-panel");
          (panel as any).setAttribute("visible", false);
          (panel as any).setAttribute("geometry", { primitive: "plane", width: 1.7, height: 0.7 });
          (panel as any).setAttribute("material", { color: "#0c1016", opacity: 0.92 });
          (panel as any).setAttribute("position", "0 1.6 0");
          (panel as any).setAttribute("animation__show", { property: "scale", to: "1 1 1", from: "0 0 0", dur: 160, startEvents: "show" });
          const text = document.createElement("a-entity");
          (text as any).setAttribute("text", { value: item.description || item.label, wrapCount: 30, align: "center", color: "#e6f0ff" });
          (text as any).setAttribute("position", "0 0 0.01");
          panel.appendChild(text);
          target.appendChild(panel);
        } else {
          const text = panel.querySelector("[text]");
          if (text) (text as any).setAttribute("text", "value", item.description || item.label);
        }
      });

      setLog("Done. Click an object to toggle its info.");
    } catch (e: any) {
      setLog(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Script src="https://aframe.io/releases/1.7.1/aframe.min.js" strategy="beforeInteractive" />
      <div style={{ position: "fixed", top: 12, left: 12, zIndex: 10 }} className="ui-panel">
        <div className="brand-row">
          <img src={brand === "ilabs" ? "/branding/ilabs-logo.svg" : "/branding/stash-logo.svg"} alt="brand" />
          <div className="small">Spatial Object Recognition • A‑Frame + Vercel AI SDK</div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button className="brand" onClick={handleScan} disabled={busy}>{busy ? "Scanning…" : "Scan Scene with AI"}</button>
          <button onClick={() => setBrand(brand === "ilabs" ? "stash" : "ilabs")} className="ui-panel" style={{ padding: "8px 10px" }}>
            Switch Brand
          </button>
        </div>
        <div style={{ marginTop: 8, maxWidth: 420, whiteSpace: "pre-wrap" }}>{log}</div>
      </div>

      <a-scene ref={sceneRef} vr-mode-ui="enabled: false" renderer="antialias: true" embedded style={{ width: "100vw", height: "100vh" }}>
        <a-entity id="rig">
          <a-entity id="camera" camera look-controls position="0 1.6 3"></a-entity>
        </a-entity>

        <a-plane rotation="-90 0 0" width="20" height="20" color="#1a222c"></a-plane>
        <a-entity light="type: ambient; intensity: 0.8"></a-entity>
        <a-entity light="type: directional; intensity: 0.9" position="2 4 1"></a-entity>

        <a-box id="box" class="pickable" data-name="red cube" position="-1 0.5 -2" depth="1" height="1" width="1" color="#e74c3c"></a-box>
        <a-sphere id="ball" class="pickable" data-name="green sphere" position="0 1.25 -3" radius="1.25" color="#2ecc71"></a-sphere>
        <a-cone id="pyr" class="pickable" data-name="blue pyramid" position="1.5 1 -2.5" radius-bottom="0.8" radius-top="0.01" height="2" color="#3498db"></a-cone>

        <a-sky color="#0b0f14"></a-sky>
      </a-scene>
    </>
  );
}
