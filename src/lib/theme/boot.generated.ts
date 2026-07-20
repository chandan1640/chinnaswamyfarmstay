/**
 * GENERATED FILE. Do not edit by hand.
 * Run `node scripts/build-boot-theme.mjs` after changing palettes.ts,
 * and `node scripts/build-boot-theme.mjs --check` to verify it is current.
 *
 * BOOT_SCRIPT is injected into <head> by the root layout, before any stylesheet
 * paints, so the first frame is already the correct time of day. It reads
 * ?light=, then sessionStorage, snaps to the nearest phase anchor (it does no
 * OKLab blending: see the comment in the generator for why that is fine), writes
 * every colour token as a custom property (--sky-top through --scrim), plus
 * data-phase and color-scheme, onto <html>, and leaves the value it used on
 * window.__FS_BOOT_CYCLE__ for the runtime store to adopt. It cannot throw.
 *
 * The property names and their order come from COLOR_TOKENS in palettes.ts, so
 * adding a token is a regeneration and not an edit here.
 *
 * BOOT_PALETTE_SNAPSHOT is the same anchor data in readable form, so a test can
 * prove this file has not drifted from PALETTES and resolveTheme.
 */

export const BOOT_SCRIPT: string =
  "(function(){try{var K=[\"dawn\",\"noon\",\"dusk\",\"night\"],N=[\"--sky-top\",\"--sky-mid\",\"--sky-bottom\",\"--light-warm\",\"--light-cool\",\"--ink\",\"--ink-muted\",\"--paper\",\"--paper-raised\",\"--accent\",\"--accent-fill\",\"--accent-text\",\"--hairline\",\"--scrim\"],V=[[\"#5f6f86\",\"#c69b6d\",\"#f0d9b8\",\"rgba(166, 124, 51, 0.18)\",\"rgba(62, 92, 99, 0.14)\",\"#3a2e26\",\"#6a5850\",\"#f4ecdd\",\"#fbf5ea\",\"#876428\",\"#a67c33\",\"#150f0a\",\"#d9cbb4\",\"rgba(28, 20, 14, 0.72)\"],[\"#8fb2c4\",\"#c8d6cf\",\"#ede7d9\",\"rgba(166, 124, 51, 0.05)\",\"rgba(62, 92, 99, 0.04)\",\"#3a2e26\",\"#665750\",\"#ede7d9\",\"#f8f4ea\",\"#836126\",\"#a67c33\",\"#150f0a\",\"#d2c8b4\",\"rgba(24, 26, 20, 0.72)\"],[\"#3a3550\",\"#9c4a2f\",\"#a67c33\",\"rgba(166, 124, 51, 0.24)\",\"rgba(62, 92, 99, 0.2)\",\"#2c231f\",\"#454a4c\",\"#e8d9c4\",\"#f2e7d6\",\"#7a5a23\",\"#a67c33\",\"#150f0a\",\"#cbb99e\",\"rgba(30, 16, 8, 0.7)\"],[\"#141a26\",\"#25303a\",\"#3e5c63\",\"rgba(166, 124, 51, 0.1)\",\"rgba(62, 92, 99, 0.28)\",\"#ece4d3\",\"#a99f8d\",\"#1c232b\",\"#232b34\",\"#b18b4e\",\"#a67c33\",\"#150f0a\",\"#3a4552\",\"rgba(6, 10, 16, 0.74)\"]],S=[\"light\",\"light\",\"light\",\"dark\"],c=null,m=\"auto\",r=false,d=document.documentElement,y=d.style;try{var q=/[?&]light=([^&]*)/.exec(location.search);if(q){var v=decodeURIComponent(q[1]),j=K.indexOf(v);if(j<0){v=parseFloat(v);j=isFinite(v)?-2:-1;}if(j>=0){c=j/K.length;m=\"manual\";}else if(j===-2){c=v;m=\"manual\";}}}catch(e){}if(c===null){try{var s=sessionStorage.getItem(\"fs:cycle\");if(s){s=JSON.parse(s);if(typeof s.cycle===\"number\"&&isFinite(s.cycle))c=s.cycle;if(s.mode===\"manual\")m=\"manual\";}}catch(e){}}if(typeof c!==\"number\"||!isFinite(c))c=0;c=((c%1)+1)%1;try{r=matchMedia(\"(prefers-reduced-motion: reduce)\").matches;}catch(e){}if(r)c=Math.round(c*4)%4/4;var i=Math.floor(c*4)%4,l=c*4-i,t=(l-0.6)/0.4;t=t<0?0:t>1?1:t;t=t*t*(3-2*t);var k=t>=0.5?(i+1)%4:i,p=V[k],x=0;for(;x<N.length;x++)y.setProperty(N[x],p[x]);d.setAttribute(\"data-phase\",K[k]);y.colorScheme=S[k];window.__FS_BOOT_CYCLE__=c;window.__FS_BOOT_MODE__=m;window.__FS_BOOT_REDUCED__=r;}catch(e){}})()";

export const BOOT_PALETTE_SNAPSHOT: Record<string, Record<string, string>> = {
  dawn: {
    "--sky-top": "#5f6f86",
    "--sky-mid": "#c69b6d",
    "--sky-bottom": "#f0d9b8",
    "--light-warm": "rgba(166, 124, 51, 0.18)",
    "--light-cool": "rgba(62, 92, 99, 0.14)",
    "--ink": "#3a2e26",
    "--ink-muted": "#6a5850",
    "--paper": "#f4ecdd",
    "--paper-raised": "#fbf5ea",
    "--accent": "#876428",
    "--accent-fill": "#a67c33",
    "--accent-text": "#150f0a",
    "--hairline": "#d9cbb4",
    "--scrim": "rgba(28, 20, 14, 0.72)",
  },
  noon: {
    "--sky-top": "#8fb2c4",
    "--sky-mid": "#c8d6cf",
    "--sky-bottom": "#ede7d9",
    "--light-warm": "rgba(166, 124, 51, 0.05)",
    "--light-cool": "rgba(62, 92, 99, 0.04)",
    "--ink": "#3a2e26",
    "--ink-muted": "#665750",
    "--paper": "#ede7d9",
    "--paper-raised": "#f8f4ea",
    "--accent": "#836126",
    "--accent-fill": "#a67c33",
    "--accent-text": "#150f0a",
    "--hairline": "#d2c8b4",
    "--scrim": "rgba(24, 26, 20, 0.72)",
  },
  dusk: {
    "--sky-top": "#3a3550",
    "--sky-mid": "#9c4a2f",
    "--sky-bottom": "#a67c33",
    "--light-warm": "rgba(166, 124, 51, 0.24)",
    "--light-cool": "rgba(62, 92, 99, 0.2)",
    "--ink": "#2c231f",
    "--ink-muted": "#454a4c",
    "--paper": "#e8d9c4",
    "--paper-raised": "#f2e7d6",
    "--accent": "#7a5a23",
    "--accent-fill": "#a67c33",
    "--accent-text": "#150f0a",
    "--hairline": "#cbb99e",
    "--scrim": "rgba(30, 16, 8, 0.7)",
  },
  night: {
    "--sky-top": "#141a26",
    "--sky-mid": "#25303a",
    "--sky-bottom": "#3e5c63",
    "--light-warm": "rgba(166, 124, 51, 0.1)",
    "--light-cool": "rgba(62, 92, 99, 0.28)",
    "--ink": "#ece4d3",
    "--ink-muted": "#a99f8d",
    "--paper": "#1c232b",
    "--paper-raised": "#232b34",
    "--accent": "#b18b4e",
    "--accent-fill": "#a67c33",
    "--accent-text": "#150f0a",
    "--hairline": "#3a4552",
    "--scrim": "rgba(6, 10, 16, 0.74)",
  },
};
