/** Types for packages the panel already imports. These describe the calls in this repo. */

declare module "lodash.debounce" {
	function debounce<Args extends unknown[]>(
		func: (...args: Args) => void,
		wait?: number,
		options?: { leading?: boolean; trailing?: boolean; maxWait?: number },
	): ((...args: Args) => void) & { cancel(): void; flush(): void };
	export default debounce;
}

declare module "qrcode" {
	interface QRCodeOptions {
		width?: number;
		margin?: number;
		errorCorrectionLevel?: "L" | "M" | "Q" | "H";
		color?: { dark?: string; light?: string };
	}
	export function toDataURL(text: string, options?: QRCodeOptions): Promise<string>;
	const qrcode: { toDataURL: typeof toDataURL };
	export default qrcode;
}

declare module "insane" {
	function insane(
		html: string,
		options?: { allowedTags?: string[]; allowedAttributes?: Record<string, string[]> },
	): string;
	export default insane;
}

declare module "streamdown" {
	import type { ComponentType, ReactNode } from "react";
	export const Streamdown: ComponentType<{ className?: string; children?: ReactNode }>;
}

declare module "react-color" {
	import type { ComponentType } from "react";
	export type RGBColor = { r: number; g: number; b: number; a?: number };
	type ColorChange = { hex: string; rgb: RGBColor };
	export const ChromePicker: ComponentType<{
		color?: string | RGBColor;
		onChange?: (color: ColorChange) => void;
		onChangeComplete?: (color: ColorChange) => void;
		disableAlpha?: boolean;
		className?: string;
	}>;
	export const CirclePicker: ComponentType<{
		color?: string;
		colors?: string[];
		onChange?: (color: ColorChange) => void;
		onChangeComplete?: (color: ColorChange) => void;
		className?: string;
	}>;
}

declare module "material-colors" {
	type Shade = Record<string, string>;
	export const red: Shade;
	export const pink: Shade;
	export const purple: Shade;
	export const deepPurple: Shade;
	export const indigo: Shade;
	export const blue: Shade;
	export const lightBlue: Shade;
	export const cyan: Shade;
	export const teal: Shade;
	export const green: Shade;
	export const lightGreen: Shade;
	export const lime: Shade;
	export const yellow: Shade;
	export const amber: Shade;
	export const orange: Shade;
	export const deepOrange: Shade;
	export const brown: Shade;
	export const grey: Shade;
	export const blueGrey: Shade;
}

declare module "@tiptap/extension-link" {
	interface LinkExtension {
		configure(options: {
			openOnClick?: boolean;
			autolink?: boolean;
			defaultProtocol?: string;
		}): LinkExtension;
	}
	const Link: LinkExtension;
	export default Link;
}

declare module "@tiptap/extension-underline" {
	const Underline: object;
	export default Underline;
}

declare module "three" {
	export class Vector2 {
		constructor(x?: number, y?: number);
		x: number;
		y: number;
		set(x: number, y: number): this;
		lerp(v: Vector2, alpha: number): this;
		copy(v: Vector2): this;
	}
	export class Vector3 {
		constructor(x?: number, y?: number, z?: number);
		x: number;
		y: number;
		z: number;
		set(x: number, y: number, z: number): this;
		clone(): Vector3;
		copy(v: Vector3): this;
	}
	export class Color {
		constructor(color?: ColorRepresentation);
		copy(color: Color): this;
		clone(): Color;
		set(color: ColorRepresentation): this;
	}
	export type ColorRepresentation = string | number | Color;
	export class Clock {
		elapsedTime: number;
		getDelta(): number;
		getElapsedTime(): number;
	}
	export class Scene {
		add(object: object): this;
		background: Color | null;
	}
	export class OrthographicCamera {
		constructor(left: number, right: number, top: number, bottom: number, near?: number, far?: number);
		position: Vector3;
		updateProjectionMatrix(): void;
	}
	export class BufferGeometry {
		setAttribute(name: string, attribute: BufferAttribute): this;
		dispose(): void;
	}
	export class PlaneGeometry extends BufferGeometry {
		constructor(width?: number, height?: number);
	}
	export class BufferAttribute {
		constructor(array: ArrayLike<number>, itemSize: number);
	}
	export class Float32BufferAttribute extends BufferAttribute {
		constructor(array: ArrayLike<number>, itemSize: number);
	}
	export class Material {
		dispose(): void;
	}
	export class MeshBasicMaterial extends Material {
		constructor(parameters?: object);
	}
	export class ShaderMaterial<
		U extends Record<string, { value: unknown }> = Record<string, { value: unknown }>,
	> extends Material {
		constructor(parameters?: object);
		uniforms: U;
	}
	export class Mesh {
		constructor(geometry?: BufferGeometry, material?: Material);
		geometry: BufferGeometry;
		material: Material;
		frustumCulled: boolean;
	}
	export class WebGLRenderer {
		constructor(parameters?: object);
		domElement: HTMLCanvasElement;
		outputColorSpace: string;
		setClearColor(color: ColorRepresentation, alpha?: number): void;
		setSize(width: number, height: number, updateStyle?: boolean): void;
		setPixelRatio(value: number): void;
		render(scene: Scene, camera: OrthographicCamera): void;
		dispose(): void;
	}
	export const SRGBColorSpace: string;
	export const CustomBlending: number;
	export const OneFactor: number;
	export const OneMinusSrcAlphaFactor: number;
	export const MathUtils: {
		lerp(x: number, y: number, t: number): number;
		clamp(value: number, min: number, max: number): number;
		damp(x: number, y: number, lambda: number, dt: number): number;
	};
}

declare module "bcryptjs" {
	export function hash(data: string, saltOrRounds: string | number): Promise<string>;
	export function compare(data: string, encrypted: string): Promise<boolean>;
	export function hashSync(data: string, saltOrRounds: string | number): string;
	export function compareSync(data: string, encrypted: string): boolean;
	export function genSaltSync(rounds?: number): string;
}

declare module "prettier" {
	export function format(source: string, options?: object): Promise<string>;
}
