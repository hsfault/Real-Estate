import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { ArrowLeft, ArrowRight } from './Icons'

/** The line draws in from the left and retracts to the right. `rest="line"` keeps it visible at rest. */
export default function UnderlineLink({ to, href, arrow, back, rest, className, children, ...props }) {
  const external = href?.startsWith('http')
  const Tag = to ? Link : href ? 'a' : 'button'
  const target = to ? { to } : href ? { href, ...(external && { target: '_blank', rel: 'noreferrer' }) } : { type: 'button' }
  return (
    <Tag className={cn('ul-link', className)} data-rest={rest} {...target} {...props}>
      {back && <ArrowLeft size={18} />}
      <span className="ul-text">{children}</span>
      {arrow && <ArrowRight size={18} className="ul-arrow" />}
    </Tag>
  )
}
