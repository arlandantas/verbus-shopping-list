/** Shopping-cart line art for empty states (S-174); token colors only, decorative. */
export function CartIllustration() {
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" focusable="false">
      <circle cx="100" cy="100" r="86" fill="var(--md-sys-color-primary-container)" />
      <g
        stroke="var(--md-sys-color-primary)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M34 54h22l16 66h66l14-46H62" />
        <circle cx="84" cy="146" r="9" fill="var(--md-sys-color-primary)" />
        <circle cx="132" cy="146" r="9" fill="var(--md-sys-color-primary)" />
      </g>
      <g stroke="var(--md-sys-color-outline)" strokeWidth="6" strokeLinecap="round">
        <path d="M92 94h18M92 108h30" />
      </g>
    </svg>
  )
}
