import { useEffect, useRef } from 'react'

class Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string

  constructor(x: number, y: number) {
    this.x = x
    this.y = y
    // Velocity: drift slightly outwards and upwards
    this.vx = (Math.random() - 0.5) * 1.5
    this.vy = (Math.random() - 0.5) * 1.5 - 0.5
    this.life = 0
    this.maxLife = Math.random() * 60 + 40 // frames
    this.size = Math.random() * 2 + 1
    
    // Choose a random color from our modern palette (whites, purples, blues)
    const colors = ['#ffffff', '#c4b5fd', '#8b5cf6', '#3b82f6', '#e5e5e5']
    this.color = colors[Math.floor(Math.random() * colors.length)]
  }

  update() {
    this.x += this.vx
    this.y += this.vy
    this.life++
  }

  draw(ctx: CanvasRenderingContext2D) {
    const progress = this.life / this.maxLife
    // Fade out based on life
    const alpha = Math.max(0, 1 - progress)
    
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.globalAlpha = alpha
    
    // Add a subtle glow
    ctx.shadowBlur = 10
    ctx.shadowColor = this.color
    
    ctx.fill()
    
    // Reset alpha/shadow for next draw
    ctx.globalAlpha = 1.0
    ctx.shadowBlur = 0
  }
}

export default function MouseParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let particles: Particle[] = []
    
    // Mouse coordinates
    let mouseX = -1000
    let mouseY = -1000
    let lastMouseX = -1000
    let lastMouseY = -1000
    
    // Resize canvas to fill window
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', resize)
    resize()

    // Track mouse
    const onMouseMove = (e: MouseEvent) => {
      lastMouseX = mouseX
      lastMouseY = mouseY
      mouseX = e.clientX
      mouseY = e.clientY
      
      // Spawn particles when mouse moves
      const distance = Math.hypot(mouseX - lastMouseX, mouseY - lastMouseY)
      // Only spawn if moved enough to prevent flooding
      if (distance > 2) {
        // Spawn 1 to 3 particles per movement tick
        const count = Math.floor(Math.random() * 3) + 1
        for (let i = 0; i < count; i++) {
          // Add slight scatter around mouse
          const scatterX = mouseX + (Math.random() - 0.5) * 15
          const scatterY = mouseY + (Math.random() - 0.5) * 15
          particles.push(new Particle(scatterX, scatterY))
        }
      }
    }
    window.addEventListener('mousemove', onMouseMove)

    // Render loop
    const render = () => {
      // Clear canvas (with slight fade effect if we didn't use clearRect, but clearRect is cleaner for sharp particles)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Update & Draw
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.update()
        p.draw(ctx)
        
        // Remove dead particles
        if (p.life >= p.maxLife) {
          particles.splice(i, 1)
        }
      }
      
      animationFrameId = requestAnimationFrame(render)
    }
    render()

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 50 // Above background, below text
      }}
      aria-hidden="true"
    />
  )
}
