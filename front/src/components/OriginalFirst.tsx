import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Renderer, Program, Mesh, Triangle } from 'ogl'
import { useAuthStore } from '@/store/useAuthStore'

interface ThreadsProps {
  color?: [number, number, number]
  amplitude?: number
  distance?: number
  enableMouseInteraction?: boolean
  className?: string
  style?: React.CSSProperties
}

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragmentShader = `
precision highp float;

uniform float iTime;
uniform vec3 iResolution;
uniform vec3 uColor;
uniform float uAmplitude;
uniform float uDistance;
uniform vec2 uMouse;

#define PI 3.1415926538

const int u_line_count = 40;
const float u_line_width = 7.0;
const float u_line_blur = 10.0;

float Perlin2D(vec2 P) {
    vec2 Pi = floor(P);
    vec4 Pf_Pfmin1 = P.xyxy - vec4(Pi, Pi + 1.0);
    vec4 Pt = vec4(Pi.xy, Pi.xy + 1.0);
    Pt = Pt - floor(Pt * (1.0 / 71.0)) * 71.0;
    Pt += vec2(26.0, 161.0).xyxy;
    Pt *= Pt;
    Pt = Pt.xzxz * Pt.yyww;
    vec4 hash_x = fract(Pt * (1.0 / 951.135664));
    vec4 hash_y = fract(Pt * (1.0 / 642.949883));
    vec4 grad_x = hash_x - 0.49999;
    vec4 grad_y = hash_y - 0.49999;
    vec4 grad_results = inversesqrt(grad_x * grad_x + grad_y * grad_y)
        * (grad_x * Pf_Pfmin1.xzxz + grad_y * Pf_Pfmin1.yyww);
    grad_results *= 1.4142135623730950;
    vec2 blend = Pf_Pfmin1.xy * Pf_Pfmin1.xy * Pf_Pfmin1.xy
               * (Pf_Pfmin1.xy * (Pf_Pfmin1.xy * 6.0 - 15.0) + 10.0);
    vec4 blend2 = vec4(blend, vec2(1.0 - blend));
    return dot(grad_results, blend2.zxzx * blend2.wwyy);
}

float pixel(float count, vec2 resolution) {
    return (1.0 / max(resolution.x, resolution.y)) * count;
}

float lineFn(vec2 st, float width, float perc, float offset, vec2 mouse, float time, float amplitude, float distance) {
    float split_offset = (perc * 0.4);
    float split_point = 0.1 + split_offset;

    float amplitude_normal = smoothstep(split_point, 0.7, st.x);
    float amplitude_strength = 0.5;
    float finalAmplitude = amplitude_normal * amplitude_strength
                           * amplitude * (1.0 + (mouse.y - 0.5) * 0.2);

    float time_scaled = time / 10.0 + (mouse.x - 0.5) * 1.0;
    float blur = smoothstep(split_point, split_point + 0.05, st.x) * perc;

    float xnoise = mix(
        Perlin2D(vec2(time_scaled, st.x + perc) * 2.5),
        Perlin2D(vec2(time_scaled, st.x + time_scaled) * 3.5) / 1.5,
        st.x * 0.3
    );

    float y = 0.5 + (perc - 0.5) * distance + xnoise / 2.0 * finalAmplitude;

    float line_start = smoothstep(
        width / 2.0 + blur,
        width / 2.0,
        abs(st.y - y)
    );

    float line_end = smoothstep(
        width / 2.0 + blur,
        width / 2.0,
        abs(st.y - y + offset)
    );

    return line_start - line_end;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;
    vec2 st = uv;
    st.x *= iResolution.x / iResolution.y;

    vec3 color = vec3(0.0);
    float time = iTime;

    for (int i = 0; i < u_line_count; i++) {
        float perc = float(i) / float(u_line_count);
        float offset = sin(time + perc * PI * 2.0) * 0.1;
        
        float line = lineFn(st, pixel(u_line_width, iResolution.xy), perc, offset, uMouse, time, uAmplitude, uDistance);
        color += line * uColor;
    }

    fragColor = vec4(color, 1.0);
}

void main() {
    mainImage(gl_FragColor, gl_FragCoord.xy);
}
`

const Threads: React.FC<ThreadsProps> = ({
  color = [0.4, 0.2, 0.8],
  amplitude = 1.2,
  distance = 0.3,
  enableMouseInteraction = true,
  className = '',
  style = {}
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const rendererRef = React.useRef<Renderer | null>(null)
  const programRef = React.useRef<Program | null>(null)
  const meshRef = React.useRef<Mesh | null>(null)
  const mouseRef = React.useRef({ x: 0.5, y: 0.5 })
  const timeRef = React.useRef(0)

  React.useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl')
    if (!gl) return

    const renderer = new Renderer({ canvas, alpha: true })
    rendererRef.current = renderer

    const geometry = new Triangle(gl)

    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: [canvas.width, canvas.height, 1] },
        uColor: { value: color },
        uAmplitude: { value: amplitude },
        uDistance: { value: distance },
        uMouse: { value: [0.5, 0.5] }
      }
    })
    programRef.current = program

    const mesh = new Mesh(gl, { geometry, program })
    meshRef.current = mesh

    const handleMouseMove = (e: MouseEvent) => {
      if (!enableMouseInteraction) return
      const rect = canvas.getBoundingClientRect()
      mouseRef.current.x = (e.clientX - rect.left) / rect.width
      mouseRef.current.y = 1.0 - (e.clientY - rect.top) / rect.height
    }

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * window.devicePixelRatio
      canvas.height = rect.height * window.devicePixelRatio
      gl.viewport(0, 0, canvas.width, canvas.height)
      
      if (programRef.current) {
        programRef.current.uniforms.iResolution.value = [canvas.width, canvas.height, 1]
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('resize', handleResize)
    handleResize()

    const animate = (time: number) => {
      timeRef.current = time * 0.001
      
      if (programRef.current) {
        programRef.current.uniforms.iTime.value = timeRef.current
        programRef.current.uniforms.uMouse.value = [mouseRef.current.x, mouseRef.current.y]
      }
      
      renderer.render({ scene: mesh })
      requestAnimationFrame(animate)
    }
    
    requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
    }
  }, [color, amplitude, distance, enableMouseInteraction])

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full ${className}`}
      style={style}
    />
  )
}

const OriginalFirst: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  const handleNavigation = (path: string) => {
    if (path === '/enter' && !isAuthenticated) {
      navigate('/login')
      return
    }
    navigate(path)
  }

  return (
    <section className="snap-start relative overflow-hidden h-screen flex items-center">
      {/* Background Threads Effect - First Section Only */}
      <div className="absolute inset-0 z-0">
        <Threads
          color={[0.4, 0.2, 0.8]} // Purple color
          amplitude={1.2}
          distance={0.3}
          enableMouseInteraction={true}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10 z-10"></div>
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 animate-fade-in drop-shadow-lg">
            <span className="text-[#520542]">MUSE:EUM</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-3xl mx-auto leading-relaxed drop-shadow-md">
            팬과 아티스트가 만나는 특별한 영상통화 플랫폼
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={() => handleNavigation('/signup')}
                  className="bg-[#520542] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white/80 hover:text-[#520542] hover:border-2 hover:border-[#520542] transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm"
                >
                  지금 시작하기
                </button>
                <button
                  onClick={() => handleNavigation('/events')}
                  className="border-2 border-[#520542] text-[#520542] bg-white/80 backdrop-blur-sm px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#520542] hover:text-white transition-all duration-300"
                >
                  이벤트 둘러보기
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNavigation('/events')}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform backdrop-blur-sm"
                >
                  이벤트 둘러보기
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Scroll indicator at bottom */}
      <div className="absolute bottom-8 left-0 right-0 flex flex-col items-center gap-2 animate-bounce">
        <p className="text-lg text-gray-700 font-medium">아래로 스크롤하여 더 많은 내용을 확인하세요</p>
        <svg 
          className="w-8 h-8 text-[#520542]" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M19 14l-7 7m0 0l-7-7m7 7V3" 
          />
        </svg>
      </div>
    </section>
  )
}

export default OriginalFirst
