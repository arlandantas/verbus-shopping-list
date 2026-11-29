import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from './Icon'
import './chips.css'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  children: string
  icon?: IconName
}

/** M3 suggestion/assist chip: 32px visual, 48px touch area. */
export function Chip({ children, icon, type = 'button', ...rest }: Props) {
  return (
    <button type={type} className="m3-chip" {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}
