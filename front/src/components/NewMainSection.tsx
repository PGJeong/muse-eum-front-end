import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import museEumLogo from '../assets/muse-eum-black.png'
import museEumWhiteLogo from '../assets/muse-eum-white.png'

interface Particle {
  size: number
  x: number
  y: number
  seed: number
  freq: number
  amplitude: number
  color: string
  el: SVGElement
  kill: () => void
  render: (time: number) => void
}

const NewMainSection: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null)
  const maskRef = useRef<SVGMaskElement>(null)
  const wrapperRef = useRef<SVGGElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)

  const mouse = useRef({
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
    diff: 0,
    vx: 0,
    vy: 0
  })

  const viewport = useRef({
    width: window.innerWidth,
    height: window.innerHeight
  })

  const particles = useRef<Particle[]>([])
  const particleCnt = useRef(0)
  const animationFrameId = useRef<number | null>(null)

  // Mouse move handler
  const onMouseMove = (e: MouseEvent) => {
    if (mouse.current) {
      mouse.current.vx += mouse.current.x - e.pageX
      mouse.current.vy += mouse.current.y - e.pageY
      
      mouse.current.x = e.pageX
      mouse.current.y = e.pageY
    }
  }

  // Resize handler
  const onResize = () => {
    if (viewport.current) {
      viewport.current.width = window.innerWidth
      viewport.current.height = window.innerHeight
    }
    
    if (svgRef.current) {
      svgRef.current.style.width = viewport.current.width + 'px'
      svgRef.current.style.height = viewport.current.height + 'px'
    }
    
    if (wordRef.current) {
      const wordHeight = wordRef.current.clientHeight
      const maxScale = viewport.current.height / (wordRef.current.clientHeight * 0.75)
      wordRef.current.style.setProperty('--max-scale', maxScale.toString())
    }
  }

  // Particle class
  class ParticleClass implements Particle {
    size: number
    x: number
    y: number
    seed: number
    freq: number
    amplitude: number
    color: string
    el: SVGElement

    constructor(x: number, y: number, size: number) {
      this.size = size
      this.x = x
      this.y = y
      this.seed = Math.random() * 1000
      this.freq = (0.5 + Math.random() * 1) * 0.01
      this.amplitude = (1 - Math.random() * 2) * 0.5
      this.color = '#fff'

      this.el = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      this.el.setAttribute('cx', this.x.toString())
      this.el.setAttribute('cy', this.y.toString())
      this.el.setAttribute('r', this.size.toString())
      this.el.setAttribute('fill', this.color)
      
      // Lifetime animation
      const tl = gsap.timeline()
      tl.to(
        this,
        {
          size: this.size * 2,
          ease: 'power1.inOut',
          duration: 2
        }
      )
      
      tl.to(
        this,
        {
          size: 0,
          ease: 'power4.in',
          duration: 4
        },
        3
      )
      
      tl.call(this.kill.bind(this))
    }
    
    kill() {
      const self = this
      const currentParticles = particles.current

      currentParticles.forEach((particle, index) => {
        if (particle === self) {
          currentParticles.splice(index, 1)
        }
      })
   
      self.el.remove()
    }
    
    render(time: number) {
      this.el.setAttribute('cy', this.y.toString())
      this.el.setAttribute('cx', this.x.toString())
      this.el.setAttribute('r', this.size.toString())
    }
  }

  // Emit particle
  const emitParticle = () => {
    let x = 0
    let y = 0
    let size = 0
    
    if (mouse.current.diff > 0.01) {
      x = mouse.current.smoothX
      y = mouse.current.smoothY
      size = mouse.current.diff * 0.2
    }

    const particle = new ParticleClass(x, y, size)
    particleCnt.current += 5

    particles.current.push(particle)
    if (wrapperRef.current) {
      wrapperRef.current.prepend(particle.el)
    }
  }

  // Render function
  const render = (time: number) => {
    // Smooth mouse
    mouse.current.smoothX += (mouse.current.x - mouse.current.smoothX) * 0.1
    mouse.current.smoothY += (mouse.current.y - mouse.current.smoothY) * 0.1
    
    mouse.current.diff = Math.hypot(mouse.current.x - mouse.current.smoothX, mouse.current.y - mouse.current.smoothY)
    
    emitParticle()
    
    // Cursor
    if (cursorRef.current) {
      cursorRef.current.style.setProperty('--x', mouse.current.smoothX + 'px')
      cursorRef.current.style.setProperty('--y', mouse.current.smoothY + 'px')
    }
    
    // Render particles
    particles.current.forEach(particle => {
      particle.render(time)
    })
    
    // Continue animation
    animationFrameId.current = requestAnimationFrame(render)
  }

  useEffect(() => {
    // Add event listeners only for this component
    const handleMouseMove = (e: MouseEvent) => {
      // Only handle mouse events within this component's bounds
      const rect = heroRef.current?.getBoundingClientRect()
      if (rect && e.clientX >= rect.left && e.clientX <= rect.right && 
          e.clientY >= rect.top && e.clientY <= rect.bottom) {
        onMouseMove(e)
        // Show cursor when mouse is in bounds
        if (cursorRef.current) {
          cursorRef.current.style.opacity = '1'
        }
      } else {
        // Hide cursor when mouse is out of bounds
        if (cursorRef.current) {
          cursorRef.current.style.opacity = '0'
        }
      }
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('resize', onResize)
    
    // Initialize
    onResize()
    
    // Start render loop
    animationFrameId.current = requestAnimationFrame(render)

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', onResize)
      
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current)
      }
    }
  }, [])

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Hero Section */}
      <div ref={heroRef} className="s-hero">
        <h1 className="s__title">
          팬과<br/>
          아티스트가 만나는<br/>
          특별한 영상통화 플랫폼
        </h1>
        
        <div className="s__catcher">
          <img 
            src={museEumLogo} 
            alt="MUSE:EUM" 
            className="s__catcher__logo"
          />
        </div>
        
        <div className="s__burger">
          {/* Burger menu lines can be added here */}
        </div>
      </div>

      {/* Scene Section */}
      <div ref={sceneRef} className="s-scene">
        <div className="s__title">
          <div className="s__title__line">
            순간을 영원하게,
          </div>
          <div className="s__title__line">
            뮤즈이음
          </div>
        </div>
        
        <div className="s__catcher">
          <img 
            src={museEumWhiteLogo} 
            alt="MUSE:EUM" 
            className="s__catcher__logo"
          />
        </div>
        
        <div ref={wordRef} className="s__word js-word">
          {/* Animated characters can be added here */}
        </div>
      </div>

      {/* Custom Cursor */}
      <div ref={cursorRef} className="cursor js-cursor"></div>
      
      {/* SVG for particles */}
      <svg 
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg" 
        preserveAspectRatio="none" 
        width="100" 
        height="100" 
        className="s-svg js-svg"
      >
        <defs>
          <mask id="mask" ref={maskRef}>
            <g className="js-wrapper" ref={wrapperRef} filter="url(#gooey)"></g>
          </mask>
          <filter id="gooey">
            <feGaussianBlur in="SourceGraphic" stdDeviation="25" />
            <feColorMatrix 
              type="matrix" 
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -7" 
              result="goo" 
            />
          </filter>
        </defs>
      </svg>

      <style>{`
                 .s-hero {
           position: absolute;
           top: 0;
           left: 0;
           width: 100%;
           height: 100%;
           background: #ffe7ff;
           cursor: none;
           color: #0c0b0e;
           font-family: "Fira Sans", sans-serif;
           z-index: 1;
         }

                 .s__title {
           position: absolute;
           top: 2vw;
           left: 2vw;
           margin: 0;
           padding: 0;
           font-size: 1.25vw;
           font-weight: 600;
           text-align: left;
         }

        .s__catcher {
          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          text-align: center;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .s__catcher__logo {
          max-width: 67.5vw;
          height: auto;
          object-fit: contain;
        }

        .s__burger {
          position: absolute;
          top: 2vw;
          right: 2vw;
          display: flex;
          align-items: center;
          flex-direction: column;
          justify-content: center;
          width: 56px;
          height: 48px;
        }

                 .s-scene {
           position: absolute;
           top: 0;
           left: 0;
           width: 100%;
           height: 100%;
           background: #F56386;
           mask: url(#mask);
           color: #CCE9FF;
           pointer-events: none;
           z-index: 2;
         }

        .s-scene .s__title {
          position: absolute;
          top: 2vw;
          right: 2vw;
          left: 2vw;
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          font-weight: 700;
          font-size: 13vw;
          letter-spacing: -0.025em;
          line-height: 0.9;
        }

        .s__title__line:nth-child(2) {
          margin-left: auto;
        }

        .s__word {
          --max-scale: 3;
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          display: flex;
          justify-content: center;
          flex-direction: row;
          font-family: "Climate Crisis", sans-serif;
          font-size: 20vw;
          font-weight: 800;
          text-transform: uppercase;
        }

                 .cursor {
           position: absolute; 
           top: -1.5vw;
           left: -1.5vw;
           z-index: 999;
           width: 3vw;
           height: 3vw;
           background: #F9F2C9;
           border-radius: 50%;
           transform: translate3d(var(--x), var(--y), 0);
           pointer-events: none;
           opacity: 0;
           transition: opacity 0.3s ease;
         }

                 .s-svg {
           position: absolute;
           top: 0;
           left: 0;
           z-index: 3;
           width: 100%;
           height: 100%;
           pointer-events: none;
         }

        @keyframes char-scale {
          0% {
            scale: 1 0.1;
          }
          50% {
            scale: 1 var(--max-scale);
          }
          100% {
            scale: 1 0.1;
          }
        }

        .s__word__char {
          animation: char-scale 1.25s cubic-bezier(0.65, 0, 0.35, 1) infinite;
          transform-origin: 50% 86.5%;
        }

        .s__word__char:nth-child(1) {
          color: #fe6319;
        }

        .s__word__char:nth-child(2) {
          color: #ff68a8;
          animation-delay: 0.25s;
        }

        .s__word__char:nth-child(3) {
          color: #009800;
          animation-delay: 0.5s;
        }
      `}</style>
    </div>
  )
}

export default NewMainSection
