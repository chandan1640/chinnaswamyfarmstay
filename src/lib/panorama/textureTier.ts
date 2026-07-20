/**
 * What this device can actually hold in a texture, and whether it should.
 *
 * The tier is decided from `gl.MAX_TEXTURE_SIZE` on a throwaway context, never
 * from viewport width. Width is the wrong signal in both directions: a 4K
 * desktop panel driven by weak integrated graphics reports a large viewport and
 * a small texture limit, and a 900px Android tablet with a modern Adreno reports
 * the opposite. A panorama that exceeds the limit does not degrade, it fails to
 * upload and the sphere renders black.
 *
 * WebP is probed here too, not with `<picture>`, because a WebGL texture URL is
 * one string handed to a loader. There is no `srcset` on a sphere.
 *
 * Every probe is memoised: the answers cannot change for the life of the
 * document, and creating a WebGL context is not free. The connection check is
 * deliberately NOT memoised, because a phone moving off wifi is exactly the case
 * it exists to catch.
 */

export type TextureTier = 'mobile' | 'desktop';

export type TextureProfile = {
  tier: TextureTier;
  /** `gl.MAX_TEXTURE_SIZE`, or 0 when there is no WebGL at all. */
  maxTextureSize: number;
  webgl: boolean;
  webp: boolean;
};

/** Widest equirectangular image each tier is allowed to request. */
export const TIER_MAX_WIDTH: Record<TextureTier, number> = {
  mobile: 2048,
  desktop: 4096,
};

/**
 * A 4096-wide panorama needs MAX_TEXTURE_SIZE >= 4096, but sitting exactly on
 * the cap leaves nothing for the cross-fade, which holds the outgoing and
 * incoming textures at once. Requiring double the target width is the cheap way
 * to keep a node transition from evicting the texture it is transitioning from.
 */
const DESKTOP_MIN_TEXTURE_SIZE = TIER_MAX_WIDTH.desktop * 2;

/**
 * What the server assumes. It cannot know, and it never renders the viewer, so
 * the value only matters as the starting point for a poster URL.
 */
export const SERVER_PROFILE: TextureProfile = {
  tier: 'mobile',
  maxTextureSize: 0,
  webgl: false,
  webp: false,
};

/** `effectiveType` values that sit below 4g. Anything newer is treated as fast. */
const BELOW_4G = new Set(['slow-2g', '2g', '3g']);

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

let cached: TextureProfile | null = null;

/**
 * Asks for a context, reads the one number worth having, then hands the context
 * straight back. Browsers cap live WebGL contexts at roughly eight to sixteen
 * and silently kill the oldest when the cap is passed, so a probe that leaked
 * its context would eventually blank a viewer further up the page.
 */
function probeMaxTextureSize(): number {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;

    const gl: WebGLRenderingContext | WebGL2RenderingContext | null =
      canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return 0;

    const max: unknown = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    return typeof max === 'number' && Number.isFinite(max) ? max : 0;
  } catch {
    // Some hardened browsers throw rather than returning null for getContext.
    return 0;
  }
}

function probeWebp(): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}

/**
 * Client only, and only after mount. Calling this during render on the server
 * returns {@link SERVER_PROFILE} rather than throwing, so an accidental import
 * into a shared module does not break the build, but the answer is a guess.
 */
export function detectTextureProfile(): TextureProfile {
  if (cached) return cached;
  if (typeof document === 'undefined') return SERVER_PROFILE;

  const maxTextureSize = probeMaxTextureSize();
  const webgl = maxTextureSize > 0;

  cached = {
    maxTextureSize,
    webgl,
    webp: probeWebp(),
    tier: webgl && maxTextureSize >= DESKTOP_MIN_TEXTURE_SIZE ? 'desktop' : 'mobile',
  };
  return cached;
}

/**
 * True when the visitor has asked for less data, or the radio says the link
 * cannot carry a panorama comfortably. A large share of this site's audience is
 * on mid-range Android over metered mobile data, so this is a real constraint
 * rather than a nicety.
 *
 * An absent `connection` (Safari, Firefox) is treated as fine. Assuming the
 * worst there would permanently downgrade two of the three major engines.
 */
export function isFrugalConnection(): boolean {
  if (typeof navigator === 'undefined') return true;

  const connection = (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
  if (!connection) return false;

  if (connection.saveData === true) return true;
  return typeof connection.effectiveType === 'string'
    ? BELOW_4G.has(connection.effectiveType)
    : false;
}

/**
 * The tier to actually request with, once the network has had its say. The GPU
 * tier is a hardware fact and is cached; this is the per-request decision.
 */
export function effectiveTier(profile: TextureProfile): TextureTier {
  return isFrugalConnection() ? 'mobile' : profile.tier;
}
