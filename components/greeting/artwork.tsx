import type { CSSProperties } from "react";
import { HAPPY_NEW_YEAR, YEAR_2027 } from "./lettering";
import styles from "./greeting.module.css";

/** Drawn parts of the card and its envelope. Ids are shared across the SVGs. */

export function Lockup() {
  return (
    <svg className={styles.lockup} viewBox="0 0 1000 500" role="img" aria-label="Happy New Year 2027">
      <defs>
        <linearGradient id="foil" data-part="foil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="620" y2="260" spreadMethod="reflect">
          <stop offset="0" stopColor="#b98532" />
          <stop offset=".25" stopColor="#f0cf7c" />
          <stop offset=".42" stopColor="#fffbe8" />
          <stop offset=".55" stopColor="#edc668" />
          <stop offset=".78" stopColor="#f9e5a8" />
          <stop offset="1" stopColor="#c08d38" />
        </linearGradient>
        <linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset=".5" stopColor="#fae3a0" />
          <stop offset="1" stopColor="#e2b252" />
        </linearGradient>
        <pattern id="hatch" width="10" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5H10" stroke="#f3d68c" strokeWidth="3.6" />
        </pattern>
        <path id="year" transform="translate(5 484)" d={YEAR_2027} />
        <path id="script" d={HAPPY_NEW_YEAR} />
        <clipPath id="year-clip">
          <use href="#year" />
        </clipPath>
      </defs>
      <use href="#year" y="7" fill="#050a24" opacity=".7" />
      <g clipPath="url(#year-clip)">
        <path fill="#0d1b58" d="M0 140H1000V500H0z" />
        <path fill="url(#hatch)" d="M0 140H1000V500H0z" />
        <use href="#year" fill="none" stroke="#0d1b58" strokeWidth="19" />
        <use href="#year" fill="none" stroke="url(#foil)" strokeWidth="12" />
      </g>
      <use href="#year" fill="none" stroke="#fff3c9" strokeWidth="1.6" />
      <use href="#script" transform="translate(64 104) scale(.63)" fill="#050a24" stroke="#050a24" strokeWidth="5" opacity=".5" />
      <use href="#script" transform="translate(64 101) scale(.63)" fill="url(#leaf)" stroke="url(#leaf)" strokeWidth="3.4" strokeLinejoin="round" />
    </svg>
  );
}

export function EnvelopeBack() {
  return (
    <svg viewBox="0 0 420 280" aria-hidden="true">
      <defs>
        <linearGradient id="lining" x2=".3" y2="1">
          <stop stopColor="#e9c673" />
          <stop offset=".5" stopColor="#c99640" />
          <stop offset="1" stopColor="#8f6321" />
        </linearGradient>
        <pattern id="fans" width="28" height="14" patternUnits="userSpaceOnUse">
          <path
            d="M0 14a14 14 0 0 1 28 0M4.5 14a9.5 9.5 0 0 1 19 0M9 14a5 5 0 0 1 10 0M-14 7a14 14 0 0 1 28 0M14 7a14 14 0 0 1 28 0"
            fill="none"
            stroke="#fff0bf"
            strokeOpacity=".6"
          />
        </pattern>
        <linearGradient id="paper-sides" x2=".2" y2="1">
          <stop stopColor="#fffdf6" />
          <stop offset="1" stopColor="#e6dcc6" />
        </linearGradient>
        <linearGradient id="paper-foot" x2="0" y2="1">
          <stop stopColor="#fbf5e8" />
          <stop offset="1" stopColor="#e9dfca" />
        </linearGradient>
        <linearGradient id="paper-flap" x2="0" y2="1">
          <stop stopColor="#f3ebda" />
          <stop offset=".7" stopColor="#fffdf7" />
          <stop offset="1" stopColor="#f1e8d4" />
        </linearGradient>
        <filter id="soft" x="-10%" y="-10%" width="120%" height="130%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <rect width="420" height="280" rx="5" fill="#d9cdb3" />
      <path d="M6 6H414V274H6z" fill="url(#lining)" />
      <path d="M6 6H414V274H6z" fill="url(#fans)" />
      <path d="M0 0H420V26H0z" fill="#3a2508" opacity=".28" />
    </svg>
  );
}

export function EnvelopePocket() {
  return (
    <svg viewBox="0 0 420 280" aria-hidden="true">
      <path d="M0 5L196 150Q210 160 224 150L420 5V275Q420 280 415 280H5Q0 280 0 275z" fill="url(#paper-sides)" />
      <path d="M0 278L190 143Q210 129 230 143L420 278" fill="#5c4a2a" opacity=".32" filter="url(#soft)" />
      <path d="M2 280L191 146Q210 133 229 146L418 280z" fill="url(#paper-foot)" />
      <path d="M2 279L191 146Q210 133 229 146L418 279" fill="none" stroke="#fffef9" strokeWidth="1.5" />
    </svg>
  );
}

/** Its own layer, so it can fade without the pocket being painted again. */
export function FlapShadow() {
  return (
    <svg viewBox="0 0 420 280" data-part="flap-shadow" aria-hidden="true">
      <path d="M4 6L188 178Q210 198 232 178L416 6" fill="#4a3a1e" opacity=".42" filter="url(#soft)" />
    </svg>
  );
}

export function EnvelopeFlap() {
  return (
    <svg viewBox="0 0 420 280" aria-hidden="true">
      <path d="M0 5Q0 0 5 0H415Q420 0 420 5L230 173Q210 190 190 173z" fill="url(#paper-flap)" />
      <path d="M12 2H408L227 163Q210 177 193 163z" fill="url(#lining)" />
      <path d="M12 2H408L227 163Q210 177 193 163z" fill="url(#fans)" />
      <path d="M0 5L190 173Q210 190 230 173L420 5" fill="none" stroke="#fffdf6" strokeWidth="1.5" />
    </svg>
  );
}

const WAX = "M50 3C62 1 70 9 79 13S96 27 95 40s5 20-1 31-14 14-23 19-20 7-31 6S18 92 11 82 4 63 3 51 7 27 14 18 36 5 50 3z";
const CRACK = "54L45 22 57 41 44 60 55 78 47 110";

/** The seal, stamped with an initial, plus the two halves it breaks into. */
export function WaxSeal({ initial }: { initial: string }) {
  return (
    <>
      <svg viewBox="0 0 100 100" data-part="wax-left" aria-hidden="true">
        <defs>
          <radialGradient id="wax" cx=".36" cy=".28" r=".85">
            <stop stopColor="#d8486a" />
            <stop offset=".35" stopColor="#a51f3e" />
            <stop offset=".75" stopColor="#7a1029" />
            <stop offset="1" stopColor="#4d0717" />
          </radialGradient>
          <radialGradient id="dish" cx=".6" cy=".7" r=".8">
            <stop stopColor="#b02a49" />
            <stop offset=".7" stopColor="#861531" />
            <stop offset="1" stopColor="#5a0a1d" />
          </radialGradient>
          <clipPath id="half-left">
            <path d={`M-9-9H${CRACK}H-9z`} />
          </clipPath>
          <clipPath id="half-right">
            <path d={`M110-9H${CRACK}H110z`} />
          </clipPath>
          <g id="stamp">
            <path d={WAX} fill="#2a030c" opacity=".45" transform="translate(2 5)" />
            <path d={WAX} fill="url(#wax)" />
            <path d="M14 34Q24 13 48 9" fill="none" stroke="#ffb3c2" strokeWidth="3" strokeLinecap="round" opacity=".6" />
            <circle cx="50" cy="50" r="33" fill="url(#dish)" stroke="#4d0717" strokeWidth="2.4" />
            <path d="M27 73.5A33 33 0 0 0 82 58" fill="none" stroke="#e8778f" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="50" cy="50" r="28.5" fill="none" stroke="#5a0a1d" strokeWidth="1.8" strokeDasharray=".1 4.38" strokeLinecap="round" />
            <g className={styles.initial}>
              <text x="50" y="64.5" fill="#f08aa0">{initial}</text>
              <text x="49" y="63.5" fill="#4a0716">{initial}</text>
              <text x="49.5" y="64" fill="#93203c">{initial}</text>
            </g>
          </g>
        </defs>
        <use href="#stamp" clipPath="url(#half-left)" />
      </svg>
      <svg viewBox="0 0 100 100" data-part="wax-right" aria-hidden="true">
        <use href="#stamp" clipPath="url(#half-right)" />
      </svg>
      <svg viewBox="0 0 100 100" data-part="wax-whole" aria-hidden="true">
        <use href="#stamp" />
      </svg>
    </>
  );
}

export function Address({ to }: { to: string }) {
  const address = to || "To our partners";
  // Long names are set smaller, as a share of the envelope's width.
  const size = Math.min(5.4, Math.max(3.8, 165 / address.length));
  return (
    <p className={styles.address} style={{ "--size": `${size}cqi` } as CSSProperties}>
      {address}
    </p>
  );
}

/** A sealed envelope that stays put, to show how a name will look on it. */
export function StillEnvelope({ to }: { to: string }) {
  return (
    <div className={styles.envelope}>
      <span className={styles.shade} />
      <EnvelopeBack />
      <EnvelopePocket />
      <FlapShadow />
      <EnvelopeFlap />
      <Address to={to} />
      <div className={styles.stillSeal}>
        <WaxSeal initial="27" />
      </div>
    </div>
  );
}
