/**
 * NetraBot types:
 *   body       - shape and fill colour
 *   expression - a face/pose preset (numbers only, so it can be tweened)
 *   animation  - a sequence of expressions with timing, easing and blinking
 * Visibility (opacity, blur, dissolve, etc.) is part of an expression, so
 * appearing and disappearing are ordinary animations.
 */

export type EyeMotion = "none" | "microSaccades" | "shake" | "scan" | "roll";
export type BodyMotion = "none" | "slowDrift" | "shake" | "breathe" | "bob" | "nod" | "tremble" | "sway";
export type StepEasing = "smooth" | "snappy" | "spring" | "accelerate" | "decelerate" | "linear" | "anticipate";
export type PlaybackMode = "loop" | "once" | "pingPong";
/**
 * loop: a resting state. reaction: plays once, then returns to the state.
 * enter / exit: how the bot appears and disappears.
 */
export type AnimationKind = "loop" | "reaction" | "enter" | "exit";
export type StepEffect = "none" | "sparks";
export type ExpressionCategory =
  | "everyday"
  | "happy"
  | "sad"
  | "angry"
  | "fear"
  | "surprise"
  | "thinking"
  | "social"
  | "energy"
  | "presence"
  | "mine";
/** To add a body type, add a key here and a factory in lib/netrabot/surfaces.ts. */
export type SurfaceKey = "outline";

/** An eye or the nose, in face units (1 unit = 1px at natural size). */
export interface EyeGeometry {
  width: number;
  height: number;
  /** Offset from the resting spot; positive x is screen-right. */
  x: number;
  /** Offset from the resting spot; positive y is up. */
  y: number;
  /** Degrees, clockwise on screen. */
  angle: number;
  /** -1 to 1: curves the shape along its length. */
  bend: number;
  /** -1 to 1: positive widens the top and narrows the bottom. */
  taper: number;
  /** -1 to 1: leans the top of the shape right (positive) or left. */
  skew: number;
}

export interface Expression {
  /** Head rotation in degrees: yaw turns right, pitch tips up, roll tilts clockwise. */
  yaw: number;
  pitch: number;
  roll: number;
  /** 0 = flat (orthographic), 1 = strong perspective. */
  perspective: number;
  /** Distance between the two eye centres at rest. */
  spacing: number;
  /** 0 = square-cornered eyes, 1 = fully rounded (pill). */
  eyeRoundness: number;
  left: EyeGeometry;
  right: EyeGeometry;
  /** A line between the eyes. Set its length (height) to 0 to hide it. Drawn in the eye colour. */
  nose: EyeGeometry;
  eyeMotion: EyeMotion;
  eyeMotionAmount: number;
  bodyMotion: BodyMotion;
  bodyMotionAmount: number;
  /** Multiplier on the ambient motion clock. */
  motionSpeed: number;
  opacity: number;
  /** Overall size about the centre. 1 = natural. */
  scale: number;
  /** Rise above the resting spot, face units. Negative sinks. */
  lift: number;
  /** Soft focus, face units. 0 = sharp. */
  blur: number;
  /** 0 = solid, 1 = broken up into dither cells until nothing is left. */
  dissolve: number;
  /** 1 = clipped at the floor line, so the bot can hide below it. */
  ground: number;
  /** Squash and stretch about the bottom edge. 1 = natural. */
  squashX: number;
  squashY: number;
  /** Optional colour overrides. */
  eyeColor?: string;
  bodyColor?: string;
}

/** Position on the studio's emotion pad, -1 to 1 on each axis. */
export interface MoodPoint {
  valence: number;
  energy: number;
}

export interface NamedExpression {
  label: string;
  category: ExpressionCategory;
  /** Omit to keep a face off the emotion pad. */
  mood?: MoodPoint;
  values: Expression;
}

export interface AnimationStep {
  /** Key into BotDefinition.expressions. */
  expression: string;
  holdMs: number;
  /** Time to travel to this step's expression from the previous one. */
  transitionMs: number;
  easing: StepEasing;
  /** Overshoot for snappy, spring and anticipate easing, 0 to 1. */
  bounce: number;
  /** How strongly the expression shows: 0 is neutral, 1 as saved, up to 1.5 exaggerated. */
  intensity: number;
  effect: StepEffect;
}

export interface BlinkSettings {
  enabled: boolean;
  initialDelayMs: number;
  minIntervalMs: number;
  maxIntervalMs: number;
  durationMs: number;
  /** Eye height at the moment the eye is shut, in face units. */
  closedHeight: number;
  /** Chance (0 to 1) that a blink comes as a quick pair. */
  doubleChance: number;
}

export interface NetraAnimation {
  label: string;
  description: string;
  /** Used only to group animations in the studio. */
  group: string;
  kind: AnimationKind;
  playbackMode: PlaybackMode;
  steps: AnimationStep[];
  blink: BlinkSettings;
}

export interface BotBody {
  surface: SurfaceKey;
  /** SVG path data (absolute M L H V C Z) for the outline. Scaled to fit width x height. */
  outline: string;
  width: number;
  height: number;
  /** Thickness of the body, front to back. */
  depth: number;
  /** Edge radius: 0 is sharp, half the depth is fully round. */
  bevel: number;
  color: string;
}

/** How strongly and how quickly the bot follows the pointer. */
export interface GazeSettings {
  /** Head turn at full sideways deflection, degrees. */
  headYaw: number;
  /** Head nod at full up or down deflection, degrees. */
  headPitch: number;
  /** How far the eyes and nose slide across the face at full deflection, px. */
  faceShift: number;
  /** Time constant of the easing, ms. 0 snaps. */
  smoothingMs: number;
}

export interface BotDefinition {
  schema: "bimanetra/netrabot";
  schemaVersion: 2;
  /** Built-in preset revision already applied (see lib/netrabot/migrate.ts). */
  presetRevision: number;
  name: string;
  body: BotBody;
  eyeColor: string;
  gaze: GazeSettings;
  expressions: Record<string, NamedExpression>;
  expressionOrder: string[];
  animations: Record<string, NetraAnimation>;
  animationOrder: string[];
}

export interface BotFeatureFrame {
  path: string;
  opacity: number;
}

export interface BotLayer {
  path: string;
  fill: string;
}

/** Visibility settings applied to the whole drawing for one frame. */
export interface BotPresenceFrame {
  /** SVG transform for lift, size and squash; "" at rest. */
  transform: string;
  opacity: number;
  /** Soft focus in face units. */
  blur: number;
  /** 0 = solid, 1 = fully dithered away. */
  dissolve: number;
  grounded: boolean;
  /** The floor line, view-box units (SVG y runs down). */
  floorY: number;
}

export interface BotFrame {
  /** One layer per shading band, darkest first. */
  layers: BotLayer[];
  eyeColor: string;
  /** Left eye, right eye, nose. */
  features: [BotFeatureFrame, BotFeatureFrame, BotFeatureFrame];
  presence: BotPresenceFrame;
}

export interface BotViewBox {
  x: number;
  y: number;
  size: number;
}
