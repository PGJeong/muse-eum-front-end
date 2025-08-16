import React, { useEffect, useRef } from 'react'

interface CircleProps {
  x: number
  y: number
  r: number
  fill?: string
  stroke?: {
    width: number
    color: string
  }
  opacity?: number
}

class Circle {
  x: number = 0
  y: number = 0
  r: number = 0
  fill?: string
  stroke?: {
    width: number
    color: string
  }
  opacity?: number

  constructor(opts: CircleProps) {
    Object.assign(this, opts)
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.globalAlpha = this.opacity || 1
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI, false)
    if (this.stroke) {
      ctx.strokeStyle = this.stroke.color
      ctx.lineWidth = this.stroke.width
      ctx.stroke()
    }
    if (this.fill) {
      ctx.fillStyle = this.fill
      ctx.fill()
    }
    ctx.closePath()
    ctx.globalAlpha = 1
  }
}

const colorPicker = (() => {
  const colors = ["#CCE9FF", "#FFAEC9", "#F56386", "#F9F2C9"]
  let index = 0
  
  function next() {
    index = index < colors.length - 1 ? index + 1 : 0
    return colors[index]
  }
  
  function current() {
    return colors[index]
  }
  
  return {
    next,
    current
  }
})()

const FirstFakePage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)
  const bgColorRef = useRef<string>("#F9F2C9")
  const animationsRef = useRef<any[]>([])
  const cWRef = useRef<number>(0)
  const cHRef = useRef<number>(0)

  const calcPageFillRadius = (x: number, y: number) => {
    const l = Math.max(x - 0, cWRef.current - x)
    const h = Math.max(y - 0, cHRef.current - y)
    return Math.sqrt(Math.pow(l, 2) + Math.pow(h, 2))
  }

  const removeAnimation = (animation: any) => {
    const index = animationsRef.current.indexOf(animation)
    if (index > -1) animationsRef.current.splice(index, 1)
  }

  const createRippleAnimation = (x: number, y: number) => {
    const currentColor = colorPicker.current()
    const nextColor = colorPicker.next()
    const targetR = calcPageFillRadius(x, y)
    const rippleSize = Math.min(200, cWRef.current * 0.4)
    const minCoverDuration = 750

    // Page fill animation
    const pageFill = new Circle({
      x,
      y,
      r: 0,
      fill: nextColor
    })

    let fillStartTime = 0
    const fillDuration = Math.max(targetR / 2, minCoverDuration)
    
    const fillAnimation = {
      target: pageFill,
      startTime: Date.now(),
      duration: fillDuration,
      update: (currentTime: number) => {
        if (!fillStartTime) fillStartTime = currentTime
        const progress = Math.min((currentTime - fillStartTime) / fillDuration, 1)
        const easedProgress = 1 - Math.pow(1 - progress, 4) // easeOutQuart
        
        pageFill.r = targetR * easedProgress
        
        if (progress >= 1) {
          bgColorRef.current = pageFill.fill!
          removeAnimation(fillAnimation)
          return false
        }
        return true
      }
    }

    // Ripple animation
    const ripple = new Circle({
      x,
      y,
      r: 0,
      fill: currentColor,
      stroke: {
        width: 3,
        color: currentColor
      },
      opacity: 1
    })

    let rippleStartTime = 0
    const rippleAnimation = {
      target: ripple,
      startTime: Date.now(),
      duration: 900,
      update: (currentTime: number) => {
        if (!rippleStartTime) rippleStartTime = currentTime
        const progress = Math.min((currentTime - rippleStartTime) / 900, 1)
        const easedProgress = 1 - Math.pow(1 - progress, 3) // easeOutExpo
        
        ripple.r = rippleSize * easedProgress
        ripple.opacity = 1 - easedProgress
        
        if (progress >= 1) {
          removeAnimation(rippleAnimation)
          return false
        }
        return true
      }
    }

    // Particles animation
    const particles: Circle[] = []
    for (let i = 0; i < 32; i++) {
      const particle = new Circle({
        x,
        y,
        fill: currentColor,
        r: Math.random() * 24 + 24 // 24-48
      })
      particles.push(particle)
    }

    const particleAnimations = particles.map(particle => {
      const targetX = particle.x + (Math.random() - 0.5) * rippleSize * 2
      const targetY = particle.y + (Math.random() - 0.5) * rippleSize * 2.3
      const duration = Math.random() * 300 + 1000 // 1000-1300
      
      let particleStartTime = 0
      return {
        target: particle,
        startTime: Date.now(),
        duration,
        update: (currentTime: number) => {
          if (!particleStartTime) particleStartTime = currentTime
          const progress = Math.min((currentTime - particleStartTime) / duration, 1)
          const easedProgress = 1 - Math.pow(1 - progress, 3) // easeOutExpo
          
          particle.x = x + (targetX - x) * easedProgress
          particle.y = y + (targetY - y) * easedProgress
          particle.r = (Math.random() * 24 + 24) * (1 - easedProgress)
          
          if (progress >= 1) {
            removeAnimation(this)
            return false
          }
          return true
        }
      }
    })

    animationsRef.current.push(fillAnimation, rippleAnimation, ...particleAnimations)
  }

  const handleEvent = (e: MouseEvent | TouchEvent) => {
    e.preventDefault()
    let x: number, y: number
    
    if ('touches' in e) {
      x = e.touches[0].pageX
      y = e.touches[0].pageY
    } else {
      x = e.pageX
      y = e.pageY
    }
    
    createRippleAnimation(x, y)
  }

  const animate = (currentTime: number) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    
    if (!canvas || !ctx) return

    // Clear canvas
    ctx.fillStyle = bgColorRef.current
    ctx.fillRect(0, 0, cWRef.current, cHRef.current)

    // Update and draw animations
    animationsRef.current = animationsRef.current.filter(anim => {
      const shouldContinue = anim.update(currentTime)
      if (shouldContinue) {
        anim.target.draw(ctx)
      }
      return shouldContinue
    })

    animationRef.current = requestAnimationFrame(animate)
  }

  const resizeCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    cWRef.current = window.innerWidth
    cHRef.current = window.innerHeight
    
    canvas.width = cWRef.current * window.devicePixelRatio
    canvas.height = cHRef.current * window.devicePixelRatio
    
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
  }

  const handleInactiveUser = () => {
    const inactive = setTimeout(() => {
      createRippleAnimation(cWRef.current / 2, cHRef.current / 2)
    }, 2000)

    const clearInactiveTimeout = () => {
      clearTimeout(inactive)
      document.removeEventListener('mousedown', clearInactiveTimeout)
      document.removeEventListener('touchstart', clearInactiveTimeout)
    }

    document.addEventListener('mousedown', clearInactiveTimeout)
    document.addEventListener('touchstart', clearInactiveTimeout)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    resizeCanvas()
    
    // Add event listeners
    const handleMouseDown = (e: MouseEvent) => handleEvent(e)
    const handleTouchStart = (e: TouchEvent) => handleEvent(e)
    
    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('touchstart', handleTouchStart)
    
    // Start animation
    animationRef.current = requestAnimationFrame(animate)
    
    // Handle inactive user
    handleInactiveUser()
    
    // Handle resize
    const handleResize = () => {
      resizeCanvas()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <div className="w-full h-screen overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block w-screen h-screen"
        style={{ display: 'block' }}
      />
    </div>
  )
}

export default FirstFakePage
