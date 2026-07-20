/**
 * The real viewer. Layer three of three, and the only one that touches WebGL.
 *
 * Both the library import and its stylesheet live here rather than in the route
 * layout, so they land in the same lazily loaded chunk as this component instead
 * of render-blocking every page on the site with a stylesheet for a widget most
 * routes do not have.
 *
 * The rules this file exists to keep, each of which is a real failure and not a
 * style preference:
 *
 *   The mount element has an explicit resolved height. A zero height container
 *   is the classic Photo Sphere Viewer bug and produces a black box, because the
 *   canvas gets sized to nothing and the sphere is rendered off screen.
 *
 *   `viewer.destroy()` runs on unmount. Client side navigation between the two
 *   house branches would otherwise leak a WebGL context per visit, and browsers
 *   kill the oldest context somewhere past eight, so the site would visibly
 *   break after a few minutes of ordinary browsing.
 *
 *   There is no ResizeObserver here. PSV 5 attaches its own and calls
 *   `autoSize`; a second one racing it produces a resize feedback loop.
 *
 *   THE AUTO CYCLE NEVER SWAPS A TEXTURE. Four variants of one node is several
 *   megabytes, and a cross fade holds two decoded equirects at roughly 34MB of
 *   video memory each. On the mid-range Android phones a lot of this audience is
 *   using, that is the difference between a page and a crash. Instead the
 *   panorama sits under a scrim plate painted from the theme custom properties,
 *   so it warms and cools with everything else for nothing. A variant is fetched
 *   only when the visitor has deliberately taken the dial (mode is manual), only
 *   for the node actually on screen, and never on a metered or slow connection.
 */

'use client';

import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/virtual-tour-plugin/index.css';

import { Viewer } from '@photo-sphere-viewer/core';
import {
  VirtualTourPlugin,
  type VirtualTourLink,
  type VirtualTourNode,
} from '@photo-sphere-viewer/virtual-tour-plugin';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';

import { PANO_NODES, PANO_ORDER } from '@/content/panoramas';
import type { PanoNode } from '@/content/types';
import { useInView } from '@/lib/hooks/useInView';
import { resolvePanorama } from '@/lib/panorama/resolve';
import {
  detectTextureProfile,
  effectiveTier,
  isFrugalConnection,
  type TextureTier,
} from '@/lib/panorama/textureTier';
import type { Phase } from '@/lib/theme/palettes';
import { getPhaseSnapshot, isReducedMotion } from '@/lib/theme/store';
import { useThemeMode, useThemePhase } from '@/components/theme/ThemeProvider';

import PanoramaControls, { type PanoramaControlLink } from './PanoramaControls';
import PanoramaPoster, { panoramaFrameStyle } from './PanoramaPoster';

export type PanoramaViewerImplProps = {
  nodeId: string;
  heightVh: number;
  tour: boolean;
};

/**
 * Our class on the tour arrows. Never key styling off `psv-virtual-tour-*`:
 * those are internal names and have already been renamed once inside 5.x.
 */
const TOUR_LINK_CLASS = 'fs-tour-link';

const ARROW_SIZE = { width: 54, height: 54 };

/** Matches PSV's own default and is what the recentre button returns to. */
const DEFAULT_ZOOM = 50;

/** Radians per arrow key press. Roughly a tenth of the visible field of view. */
const KEY_STEP = 0.12;

const ARROW_SVG =
  '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" ' +
  'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ' +
  'focusable="false"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';

/** Custom data we hang on each link so the arrow builder can label itself. */
type TourLinkData = { label: string; targetName: string };

function readLinkData(link: VirtualTourLink): TourLinkData | null {
  const data: unknown = link.data;
  if (typeof data !== 'object' || data === null) return null;
  const { label, targetName } = data as Partial<TourLinkData>;
  return typeof label === 'string' && typeof targetName === 'string'
    ? { label, targetName }
    : null;
}

/**
 * The arrow, as a DOM element we own.
 *
 * This is the entire reason the tour runs in `renderMode: '2d'`. In 3D mode the
 * arrows are scene geometry rendered by a CSS3D renderer into a transformed
 * layer, `arrowStyle` is documented as not updatable, and no custom property can
 * reach them, so they would be the one thing on the site that stays the same
 * colour all day. In 2D mode they are DOM nodes, and `var(--accent-fill)` on an
 * inline style recolours them with everything else at no cost.
 *
 * `tabIndex = -1` is deliberate. PSV routes arrow activation through its own
 * pointer pipeline, not through a DOM click, so a focused arrow would do nothing
 * on Enter. The visually hidden nav in PanoramaControls is the keyboard path,
 * and a focusable control that silently does nothing is worse than none.
 */
function buildArrowElement(link: VirtualTourLink): HTMLElement {
  const data = readLinkData(link);
  const button = document.createElement('button');
  button.type = 'button';
  button.tabIndex = -1;
  button.setAttribute('aria-hidden', 'true');
  if (data) button.title = data.label;

  button.style.cssText = [
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'padding:0',
    'border-radius:9999px',
    'border:1px solid var(--accent-text)',
    'background:var(--accent-fill)',
    'color:var(--accent-text)',
    'cursor:pointer',
  ].join(';');

  // Constant markup, no interpolation of anything a visitor can influence.
  button.innerHTML = ARROW_SVG;
  return button;
}

/**
 * The whole property, every time.
 *
 * Both house pages mount the same six node graph and differ only in
 * `startNodeId`. That is the point of the site: someone who arrived on Prakruthi
 * Nilaya can walk down the old path and end up on the Chinnaswamy verandah
 * without going back to a menu.
 */
function buildTourNodes(phase: Phase, tier: TextureTier): VirtualTourNode[] {
  return PANO_ORDER.map((id) => {
    const node = PANO_NODES[id];
    return {
      id: node.id,
      panorama: resolvePanorama(node, phase, tier).url,
      name: node.name,
      links: node.links.map((link) => ({
        nodeId: link.nodeId,
        // Manual positioning reads `position`, not the top level yaw that the
        // type also allows. The flat form is a GPS mode leftover and is ignored,
        // which fails as a thrown "No position provided for link" at startup.
        position: { yaw: link.yaw, pitch: 0 },
        data: {
          label: link.label,
          targetName: PANO_NODES[link.nodeId]?.name ?? link.nodeId,
        } satisfies TourLinkData,
      })),
    };
  });
}

function controlLinksFor(node: PanoNode | undefined): PanoramaControlLink[] {
  if (!node) return [];
  return node.links.map((link) => ({
    nodeId: link.nodeId,
    label: link.label,
    targetName: PANO_NODES[link.nodeId]?.name ?? link.nodeId,
  }));
}

/** `?node=old-path` on load, so "the better view" is a shareable address. */
function readNodeParam(): string | null {
  try {
    const value = new URLSearchParams(window.location.search).get('node');
    return value && value in PANO_NODES ? value : null;
  } catch {
    return null;
  }
}

export default function PanoramaViewerImpl({
  nodeId,
  heightVh,
  tour,
}: PanoramaViewerImplProps) {
  const node = PANO_NODES[nodeId];

  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const pluginRef = useRef<VirtualTourPlugin | null>(null);

  const [ready, setReady] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [currentId, setCurrentId] = useState(nodeId);

  /**
   * Probed once, in a lazy initialiser, which is safe here precisely because
   * this component is never server rendered: it is the ssr:false half of the
   * boundary. Everything downstream reads the same object, so the throwaway
   * WebGL context is created exactly once per viewer.
   */
  const [profile] = useState(detectTextureProfile);
  const supported = profile.webgl && profile.webp;
  /** Set when a viewer that did build then fell over. */
  const [crashed, setCrashed] = useState(false);
  const failed = !supported || crashed;

  const phase = useThemePhase();
  const mode = useThemeMode();

  /**
   * A second, non-latching observer. The parent's observer decides whether to
   * mount this component at all; this one answers "is this node on screen right
   * now", which is the gate on fetching a phase variant.
   */
  /** The frame element itself, needed because fullscreen is requested on it. */
  const frameElRef = useRef<HTMLDivElement | null>(null);

  const [setInViewRef, onScreen] = useInView<HTMLDivElement>({
    rootMargin: '0px',
    once: false,
  });

  /** Feeds the same node to the intersection observer and to the fullscreen ref. */
  const setFrameRef = useCallback(
    (el: HTMLDivElement | null) => {
      frameElRef.current = el;
      setInViewRef(el);
    },
    [setInViewRef],
  );

  // Tracks fullscreen from the document rather than from a control handler, so
  // Escape and the browser's own exit button keep the button label honest.
  useEffect(() => {
    const sync = () =>
      setFullscreen(
        frameElRef.current !== null && document.fullscreenElement === frameElRef.current,
      );
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  /** URL of a swap already in flight. One at a time, later requests are dropped. */
  const pendingRef = useRef<string | null>(null);
  /** URL the sphere is currently showing, for staleness comparison. */
  const appliedRef = useRef<string | null>(null);

  const descriptionId = useId();

  const currentNode = PANO_NODES[currentId] ?? node;
  const controlLinks = useMemo(
    () => (tour ? controlLinksFor(currentNode) : []),
    [tour, currentNode],
  );

  useEffect(() => {
    const host = hostRef.current;
    // No WebGL, or a browser too old for WebP, means there is no viewer to
    // build. Fall straight through to the flat still rather than constructing a
    // Viewer that will throw.
    // `crashed` is a dependency, not just a guard. When a context is lost the
    // render switches to the flat still and unmounts the host, but without
    // `crashed` in the dep list below the cleanup never runs, so `destroy()` is
    // never called and PSV keeps its ResizeObserver, its rAF loop and its
    // listeners bound to a detached node. Browsers cap live contexts at roughly
    // eight to sixteen, so a few of those zombies start killing the contexts
    // that are still on screen.
    if (!host || !node || !supported || crashed) return;

    const tier = effectiveTier(profile);
    const reduced = isReducedMotion();
    // The phase the viewer is built at is read from the store rather than from
    // the `phase` render value, so that the four phase changes a minute are not
    // dependencies of an effect that tears down a WebGL context.
    const bootPhase = getPhaseSnapshot();
    const startId = tour ? (readNodeParam() ?? nodeId) : nodeId;
    const startNode = PANO_NODES[startId] ?? node;
    const initial = resolvePanorama(startNode, bootPhase, tier);

    let viewer: Viewer;
    try {
      viewer = new Viewer({
        container: host,
        // Our own chrome lives in PanoramaControls. PSV's navbar is unreachable
        // by keyboard outside fullscreen and cannot be themed from our tokens.
        navbar: false,
        // In tour mode the plugin loads the first node itself; handing the
        // viewer a panorama as well would load one image twice.
        panorama: tour ? undefined : initial.url,
        defaultYaw: startNode.defaultYaw,
        defaultZoomLvl: DEFAULT_ZOOM,
        // Let the poster underneath show through until the first texture is up.
        canvasBackground: 'transparent',
        moveInertia: !reduced,
        // A full width, 68svh drag surface that eats vertical swipes traps the
        // reader halfway down a scrolling narrative. Two fingers to pan, and the
        // wheel scrolls the page unless ctrl is held. PSV shows the standard
        // hint overlay for both.
        touchmoveTwoFingers: true,
        mousewheelCtrlKey: true,
        // Left at the default 'fullscreen'. 'always' binds keydown on window,
        // so two viewers on one page would both rotate and the arrow keys would
        // stop scrolling the page. Our own handler below is scoped to focus.
        keyboard: 'fullscreen',
        plugins: tour
          ? [
              VirtualTourPlugin.withConfig({
                dataMode: 'client',
                positionMode: 'manual',
                // See buildArrowElement: 2d keeps the arrows in the DOM, which
                // is the only way a CSS custom property can reach them.
                renderMode: '2d',
                nodes: buildTourNodes(bootPhase, tier),
                startNodeId: startId,
                // Preloading a neighbour is another few megabytes of equirect
                // for a link the visitor may never take.
                preload: false,
                arrowStyle: {
                  className: TOUR_LINK_CLASS,
                  size: ARROW_SIZE,
                  element: buildArrowElement,
                },
                transitionOptions: {
                  effect: reduced ? 'none' : 'fade',
                  rotation: !reduced,
                  speed: '20rpm',
                  showLoader: true,
                },
              }),
            ]
          : undefined,
      });
    } catch {
      // A driver that refuses a context, or a context created and immediately
      // lost. Reported through a microtask because this is a failure of an
      // external system arriving during setup, and a synchronous setState here
      // would cascade a second render inside the effect.
      queueMicrotask(() => setCrashed(true));
      return;
    }

    viewerRef.current = viewer;
    if (tour) {
      pluginRef.current = viewer.getPlugin<VirtualTourPlugin>(VirtualTourPlugin);
    }

    viewer.addEventListener('ready', () => setReady(true), { once: true });
    // Fullscreen state is not taken from PSV's own event: we promote the frame
    // ourselves (see toggleFullscreen) so PSV never knows it happened. The
    // document is the only source of truth, and it also catches Escape and the
    // browser's own exit affordance, which no viewer event would report.

    viewer.addEventListener('panorama-loaded', (e) => {
      const loaded = typeof e.data.panorama === 'string' ? e.data.panorama : null;
      appliedRef.current = loaded;
      // Drop the guard only for the request that actually finished. A stale
      // completion arriving after a newer request must not unlock the next swap.
      if (pendingRef.current !== null && pendingRef.current === loaded) {
        pendingRef.current = null;
      }
    });
    viewer.addEventListener('panorama-error', () => {
      pendingRef.current = null;
    });

    pluginRef.current?.addEventListener('node-changed', (e) => {
      setCurrentId(e.node.id);
      // replaceState, never pushState: pushing would turn the browser back
      // button into a node by node undo of a walk around a garden.
      // window.history.state is passed through because the App Router keeps its
      // routing tree in there, and dropping it breaks back navigation entirely.
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('node', e.node.id);
        window.history.replaceState(window.history.state, '', url);
      } catch {
        // A sandboxed iframe with no same-origin history. Not fatal.
      }
    });

    // Does not bubble, so it has to be caught on the way down. The canvas is
    // created by PSV inside the host and is not ours to hold a reference to.
    // preventDefault is deliberately not called: that would promise a restore we
    // do not attempt, and the honest response to a lost context here is the
    // flat still, not an empty canvas waiting for a event that never comes.
    const onContextLost = () => setCrashed(true);
    host.addEventListener('webglcontextlost', onContextLost, true);

    return () => {
      host.removeEventListener('webglcontextlost', onContextLost, true);
      pluginRef.current = null;
      viewerRef.current = null;
      pendingRef.current = null;
      appliedRef.current = null;
      viewer.destroy();
    };
  }, [node, nodeId, tour, profile, supported, crashed]);

  /**
   * The only place a texture is ever swapped, and it is gated five ways.
   * Read the file header before loosening any of them.
   */
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !ready || failed) return;
    if (mode !== 'manual') return;
    if (!onScreen) return;
    if (isFrugalConnection()) return;

    const target = PANO_NODES[currentId];
    if (!target || target.variants.length === 0) return;

    const next = resolvePanorama(target, phase, effectiveTier(detectTextureProfile()));
    if (next.url === appliedRef.current) return;
    if (pendingRef.current !== null) return;

    pendingRef.current = next.url;

    const plugin = pluginRef.current;
    if (plugin) {
      // Going through the plugin rather than the viewer keeps the tour's idea of
      // the node's panorama in step; a bare setPanorama would be silently undone
      // the next time the visitor walked back to this node.
      plugin.updateNode({ id: target.id, panorama: next.url });
    } else {
      void viewer.setPanorama(next.url, {
        transition: isReducedMotion() ? false : { effect: 'fade', speed: 900 },
        showLoader: false,
      });
    }
  }, [phase, mode, ready, failed, onScreen, currentId]);

  const zoomIn = useCallback(() => viewerRef.current?.zoomIn(), []);
  const zoomOut = useCallback(() => viewerRef.current?.zoomOut(), []);

  const recentre = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const target = PANO_NODES[currentId];
    const position = { yaw: target?.defaultYaw ?? 0, pitch: 0 };
    if (isReducedMotion()) {
      viewer.rotate(position);
      viewer.zoom(DEFAULT_ZOOM);
    } else {
      viewer.animate({ ...position, zoom: DEFAULT_ZOOM, speed: '8rpm' });
    }
  }, [currentId]);

  /**
   * Fullscreen is requested on the frame, not on the viewer.
   *
   * `viewer.toggleFullscreen()` promotes PSV's own container, which lives inside
   * `hostRef`. `PanoramaControls` is a sibling of that host, so it would be
   * outside the fullscreen element and simply not painted, taking the "Leave
   * full screen" button with it. Escape still works, which is no help at all on
   * a touch device. Promoting the frame keeps the host and the controls inside
   * the same element.
   */
  const toggleFullscreen = useCallback(() => {
    const frame = frameElRef.current;
    if (!frame) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.requestFullscreen?.().catch(() => setFullscreen(false));
  }, []);

  const goToNode = useCallback((id: string) => {
    void pluginRef.current?.setCurrentNode(id);
  }, []);

  /**
   * Keyboard panning, scoped to the focused region rather than the window.
   * This is what `keyboard: 'always'` would have given us, without the cost of
   * stealing the arrow keys from the page.
   */
  const onKeyDown = useCallback((event: ReactKeyboardEvent<HTMLDivElement>) => {
    const viewer = viewerRef.current;
    if (!viewer || event.altKey || event.ctrlKey || event.metaKey) return;

    const position = viewer.getPosition();
    switch (event.key) {
      case 'ArrowLeft':
        viewer.rotate({ yaw: position.yaw - KEY_STEP, pitch: position.pitch });
        break;
      case 'ArrowRight':
        viewer.rotate({ yaw: position.yaw + KEY_STEP, pitch: position.pitch });
        break;
      case 'ArrowUp':
        viewer.rotate({ yaw: position.yaw, pitch: position.pitch + KEY_STEP });
        break;
      case 'ArrowDown':
        viewer.rotate({ yaw: position.yaw, pitch: position.pitch - KEY_STEP });
        break;
      case '+':
      case '=':
        viewer.zoomIn();
        break;
      case '-':
        viewer.zoomOut();
        break;
      default:
        return;
    }
    event.preventDefault();
  }, []);

  if (!node) return null;

  if (failed) {
    return (
      <div ref={setFrameRef} className="absolute inset-0">
        <PanoramaPoster node={node} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div ref={setFrameRef} className="absolute inset-0">
      <div
        ref={hostRef}
        role="application"
        aria-label={`Interactive 360 view: ${currentNode.name}`}
        aria-describedby={descriptionId}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
        // The single most common failure with this library is a zero height
        // container, which renders a black box rather than an error. An
        // explicit height set here from the prop is not inherited from a
        // parent and cannot be collapsed by a later layout change. For an
        // absolutely positioned box an explicit height beats `bottom: 0`, so
        // this is the value that wins.
        style={panoramaFrameStyle(heightVh)}
      />

      {/* The same prose the poster would have carried in its alt attribute. A
          360 view is a region, not an image, so it is described rather than
          labelled, and the description survives the poster being removed. */}
      <p id={descriptionId} className="sr-only">
        {currentNode.alt}
      </p>

      {/* Removed on `ready`, not by the dynamic() loading slot. That slot
          unmounts the instant the chunk arrives, which is well before the first
          texture is decoded, and produces poster, then black box, then image. */}
      {!ready ? (
        <PanoramaPoster
          node={node}
          decorative
          loading="eager"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      {/* No <noscript> fallback here. This whole component is loaded through
          dynamic({ ssr: false }), so it only exists in a browser that is running
          JavaScript, and such a browser ignores <noscript> content entirely. The
          no-JS and crawler path is the server-rendered poster in
          PanoramaViewer.tsx, which is where it has to live to be seen. */}

      <PanoramaControls
        nodeName={currentNode.name}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onRecentre={recentre}
        onToggleFullscreen={toggleFullscreen}
        fullscreen={fullscreen}
        links={tour ? controlLinks : undefined}
        onGoToNode={tour ? goToNode : undefined}
      />
    </div>
  );
}
