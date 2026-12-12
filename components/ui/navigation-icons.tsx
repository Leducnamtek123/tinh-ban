import type { SVGProps } from "react";
type Props = SVGProps<SVGSVGElement> & { size?: number };
function Glyph({ size = 22, children, ...rest }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}
export function ArmillaryMark(props: Props) {
  return (
    <Glyph {...props}>
      <circle cx="12" cy="12" r="8.7" />
      <ellipse cx="12" cy="12" rx="11" ry="3.8" transform="rotate(-32 12 12)" />
      <ellipse
        cx="12"
        cy="12"
        rx="3.6"
        ry="8.7"
        transform="rotate(-32 12 12)"
        opacity=".62"
      />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
    </Glyph>
  );
}
export function SoundGlyph(props: Props) {
  return (
    <Glyph {...props}>
      <path
        d="M3.5 11.1v2M7 8.4v7.2M10.4 5.3v13.4M14 7.2v9.6M17.6 9.3v5.4M21 11v2"
        strokeWidth="1.7"
      />
      <circle cx="10.4" cy="4.8" r="1.1" fill="currentColor" stroke="none" />
    </Glyph>
  );
}
export function AccountGlyph(props: Props) {
  return (
    <Glyph {...props}>
      <circle cx="12" cy="8.8" r="3.15" fill="currentColor" fillOpacity=".12" />
      <path
        d="M4.7 19.1c.9-4.3 3.2-5.5 7.3-5.5s6.4 1.2 7.3 5.5c-3.5 1.8-11.1 1.8-14.6 0Z"
        fill="currentColor"
        fillOpacity=".09"
      />
    </Glyph>
  );
}
export function MenuGlyph(props: Props) {
  return (
    <Glyph {...props}>
      <path d="M4 7.2h16M4 12h12M4 16.8h16" />
      <circle cx="19.5" cy="12" r=".9" fill="currentColor" stroke="none" />
    </Glyph>
  );
}
export function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="21" height="21">
      <path
        fill="#4285f4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.1v5h6.6c3.9-3.6 6.1-8.7 6.1-14.8Z"
      />
      <path
        fill="#34a853"
        d="M24 44c5.5 0 10.2-1.8 13.5-4.8l-6.6-5a12.2 12.2 0 0 1-18.1-6.4H6v5.1A20.3 20.3 0 0 0 24 44Z"
      />
      <path
        fill="#fbbc05"
        d="M12.8 27.8a12.4 12.4 0 0 1 0-7.6v-5.1H6a20.2 20.2 0 0 0 0 17.8Z"
      />
      <path
        fill="#ea4335"
        d="M24 11.9c3 0 5.6 1 7.7 3l5.8-5.8A19.6 19.6 0 0 0 24 4 20.2 20.2 0 0 0 6 15.1l6.8 5.1A12.2 12.2 0 0 1 24 11.9Z"
      />
    </svg>
  );
}
