'use client'

import {createContext, useContext, useRef, type ReactNode} from 'react'
import {motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue} from 'framer-motion'
import {cn} from '../../lib/utils'

type DockSettings = {cursor: MotionValue<number>; distance: number; magnification: number}
const DockContext = createContext<DockSettings | null>(null)

export function Dock({children, className, distance = 118, magnification = 1.34}: {
  children: ReactNode
  className?: string
  distance?: number
  magnification?: number
}) {
  const cursor = useMotionValue(Infinity)
  return <DockContext.Provider value={{cursor, distance, magnification}}>
    <nav className={cn('kt-editorial-dock', className)} aria-label="Portfolio shortcuts"
      onPointerMove={event => { if (event.pointerType === 'mouse') cursor.set(event.clientX) }}
      onPointerLeave={() => cursor.set(Infinity)}>
      {children}
    </nav>
  </DockContext.Provider>
}

export function DockItem({children, href, label}: {children: ReactNode; href: string; label: string}) {
  const context = useContext(DockContext)
  if (!context) throw new Error('DockItem requires a Dock parent')
  const {cursor, distance, magnification} = context
  const anchor = useRef<HTMLAnchorElement>(null)
  const reduced = useReducedMotion()
  const offset = useTransform(cursor, x => {
    if (reduced || !Number.isFinite(x)) return distance
    const bounds = anchor.current?.getBoundingClientRect()
    return bounds ? x - bounds.left - bounds.width / 2 : distance
  })
  const desired = useTransform(offset, [-distance, 0, distance], [1, magnification, 1])
  const scale = useSpring(desired, {mass: .2, stiffness: 230, damping: 18})
  return <a ref={anchor} className="kt-editorial-dock-link" href={href} aria-label={label}>
    <motion.span className="kt-editorial-dock-item" style={{scale: reduced ? 1 : scale}}>
      {children}
    </motion.span>
  </a>
}

export function DockIcon({children}: {children: ReactNode}) {
  return <span className="kt-editorial-dock-icon" aria-hidden="true">{children}</span>
}

export function DockLabel({children}: {children: ReactNode}) {
  return <span className="kt-editorial-dock-label" aria-hidden="true">{children}</span>
}
