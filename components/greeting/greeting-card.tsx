"use client";

import { useEffect, useImperativeHandle, useRef, type CSSProperties, type Ref } from "react";
import type { Greeting } from "@/lib/greeting";
import { EnvelopeBack, EnvelopeFlap, EnvelopePocket, FlapShadow, Lockup, WaxSeal } from "./artwork";
import { createScene, type Scene } from "./scene";
import styles from "./greeting.module.css";

export type GreetingCardHandle = Pick<Scene, "show" | "seal">;

type Props = {
  greeting: Greeting;
  ref?: Ref<GreetingCardHandle>;
};

export function GreetingCard({ greeting, ref }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene>(null);

  useEffect(() => {
    const running = createScene(stage.current!);
    scene.current = running;
    return () => running.destroy();
  }, []);

  useImperativeHandle(ref, () => ({
    show: () => scene.current?.show(),
    seal: () => scene.current?.seal(),
  }), []);

  const { to, from, sign, wish } = greeting;
  const address = to || "To our partners";
  const initial = ([...from.trim()][0] ?? "27").toUpperCase();
  // Long names are set smaller, as a share of the envelope's width.
  const addressSize = Math.min(5.4, Math.max(3.8, 165 / address.length));

  return (
    // data-phase belongs to the scene after mount, so it never changes here.
    <div ref={stage} className={styles.stage} data-phase="sealed">
      <canvas className={styles.sky} data-part="sky" aria-hidden="true" />
      <canvas className={styles.sky} data-part="back" aria-hidden="true" />

      <div className={`${styles.layer} ${styles.backLayer}`}>
        <div className={styles.envelope} data-envelope="">
          <span className={styles.shade} />
          <EnvelopeBack />
        </div>
      </div>
      <div className={`${styles.layer} ${styles.flapLayer}`} data-part="flap-layer">
        <div className={styles.envelope} data-envelope="">
          <div className={styles.flap} data-part="flap">
            <EnvelopeFlap />
          </div>
        </div>
      </div>

      <main className={styles.slot} data-part="slot">
        <div className={styles.counter} data-part="counter">
          <article className={styles.card} data-part="card" tabIndex={-1}>
            <div className={styles.well} aria-hidden="true">
              <canvas data-part="rosette-1" />
              <canvas data-part="rosette-2" />
            </div>
            <canvas className={styles.frame} data-part="frame" aria-hidden="true" />
            <div className={styles.text}>
              <Lockup />
              {to && <p className={styles.aside}>To our friends and partners at</p>}
              <h1 className={styles.partner}>{to || "To our friends and partners"}</h1>
              <p className={styles.wish}>{wish}</p>
              <p className={`${styles.aside} ${styles.close}`}>With gratitude and warmest wishes,</p>
              {from && <p className={styles.from}>{from}</p>}
              {sign && <p className={styles.sign}>{sign}</p>}
            </div>
          </article>
        </div>
      </main>

      <div className={`${styles.layer} ${styles.pocketLayer}`}>
        <div className={styles.envelope} data-envelope="">
          <EnvelopePocket />
          <FlapShadow />
        </div>
      </div>
      <div className={`${styles.layer} ${styles.sealLayer}`}>
        <div className={styles.envelope} data-envelope="">
          <p className={styles.address} style={{ "--size": `${addressSize}cqi` } as CSSProperties}>
            {address}
          </p>
        </div>
        <div className={styles.envelope} data-envelope="">
          <button type="button" className={styles.seal} data-part="seal" aria-label="Open your New Year letter">
            <WaxSeal initial={initial} />
          </button>
        </div>
        <p className={styles.tap}>Tap the seal to open your letter</p>
      </div>

      <p className={styles.hint} aria-hidden="true">Tap the sky for fireworks</p>
      <canvas className={`${styles.sky} ${styles.glitter}`} data-part="front" aria-hidden="true" />
    </div>
  );
}
