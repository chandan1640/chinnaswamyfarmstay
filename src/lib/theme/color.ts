/**
 * Colour maths for the day cycle.
 *
 * Interpolation happens in OKLab, not sRGB. Blending sRGB directly sends warm
 * hues through a muddy grey midpoint, which is exactly the failure this whole
 * system is trying to avoid. OKLab is perceptually uniform, so a straight lerp
 * between two anchors keeps lightness monotone, which is what guarantees the
 * contrast ratio never dips below either endpoint.
 *
 * We lerp in OKLab rather than OKLCH deliberately. Polar hue interpolation has
 * to pick a direction around the wheel, and for near-neutral colours (our
 * backgrounds) the hue angle is numerically unstable, so the "shorter arc" rule
 * can swing a barely-tinted cream through green on its way to a barely-tinted
 * indigo. Cartesian OKLab has no such failure mode and is identical for the
 * hue-adjacent pairs we actually blend.
 */

export type Rgb = { r: number; g: number; b: number; a: number };
export type OkLab = { L: number; a: number; b: number; alpha: number };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** sRGB 8-bit channel (0..1) to linear-light. */
function toLinear(v: number): number {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/** Linear-light channel to sRGB (0..1). */
function toGamma(v: number): number {
  return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

/**
 * Parses `#rgb`, `#rrggbb`, `#rrggbbaa` and `rgba(r, g, b, a)`.
 * Scrims are authored as rgba(), everything else as hex, and both have to
 * survive the same interpolation path.
 */
export function parseColor(input: string): Rgb {
  const s = input.trim();

  if (s.startsWith('#')) {
    let hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (hex.length !== 6 && hex.length !== 8) {
      throw new Error(`Unparseable hex colour: ${input}`);
    }
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
      a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
    };
  }

  const m = s.match(/^rgba?\(([^)]+)\)$/i);
  if (!m) throw new Error(`Unparseable colour: ${input}`);
  const parts = m[1].split(/[,\s/]+/).filter(Boolean);
  if (parts.length < 3) throw new Error(`Unparseable colour: ${input}`);
  const chan = (raw: string) =>
    raw.endsWith('%') ? parseFloat(raw) / 100 : parseFloat(raw) / 255;
  return {
    r: chan(parts[0]),
    g: chan(parts[1]),
    b: chan(parts[2]),
    a: parts[3] === undefined ? 1 : parseFloat(parts[3]),
  };
}

/** Serialises back to the most compact form CSS accepts. */
export function formatColor({ r, g, b, a }: Rgb): string {
  const to255 = (v: number) => Math.round(clamp01(v) * 255);
  if (a >= 1) {
    return (
      '#' +
      [r, g, b]
        .map((v) => to255(v).toString(16).padStart(2, '0'))
        .join('')
    );
  }
  return `rgba(${to255(r)}, ${to255(g)}, ${to255(b)}, ${Math.round(clamp01(a) * 1000) / 1000})`;
}

export function rgbToOkLab({ r, g, b, a }: Rgb): OkLab {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
    alpha: a,
  };
}

export function okLabToRgb({ L, a, b, alpha }: OkLab): Rgb {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return {
    r: clamp01(toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    g: clamp01(toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    b: clamp01(toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)),
    a: alpha,
  };
}

/** Perceptual blend of two CSS colour strings. `t` of 0 returns `from`. */
export function mixColor(from: string, to: string, t: number): string {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const A = rgbToOkLab(parseColor(from));
  const B = rgbToOkLab(parseColor(to));
  return formatColor(
    okLabToRgb({
      L: A.L + (B.L - A.L) * t,
      a: A.a + (B.a - A.a) * t,
      b: A.b + (B.b - A.b) * t,
      alpha: A.alpha + (B.alpha - A.alpha) * t,
    }),
  );
}

/** WCAG 2.x relative luminance. */
export function relativeLuminance(color: string): number {
  const { r, g, b } = parseColor(color);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * WCAG 2.x contrast ratio, 1 to 21.
 *
 * Both arguments must be opaque. Contrast against a translucent colour is not
 * defined without knowing what is behind it, which is precisely why every text
 * pair in this system is tested against `bg` or `surface` and never against a
 * photograph.
 */
export function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Flattens a translucent colour over an opaque backdrop. Used to audit scrims. */
export function flatten(over: string, backdrop: string): string {
  const f = parseColor(over);
  const b = parseColor(backdrop);
  return formatColor({
    r: f.r * f.a + b.r * (1 - f.a),
    g: f.g * f.a + b.g * (1 - f.a),
    b: f.b * f.a + b.b * (1 - f.a),
    a: 1,
  });
}
