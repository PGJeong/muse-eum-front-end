import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Renderer, Program, Mesh, Triangle, Color } from 'ogl'
import EventCard from '../components/events/EventCard'
import InfiniteScroll from '@/components/InfiniteScroll'
import TicketVer2 from '../components/common/TicketVer2'
import { eventAPI } from '@/api/event'
import type { Event } from '@/types/event'
import { useAuthStore } from '@/store/useAuthStore'

// 날짜를 yyyy-mm-dd 형식으로 포맷하는 함수
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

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
        y + (width / 2.0) + (u_line_blur * pixel(1.0, iResolution.xy) * blur),
        y,
        st.y
    );

    float line_end = smoothstep(
        y,
        y - (width / 2.0) - (u_line_blur * pixel(1.0, iResolution.xy) * blur),
        st.y
    );

    return clamp(
        (line_start - line_end) * (1.0 - smoothstep(0.0, 1.0, pow(perc, 0.3))),
        0.0,
        1.0
    );
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;

    float line_strength = 1.0;
    for (int i = 0; i < u_line_count; i++) {
        float p = float(i) / float(u_line_count);
        line_strength *= (1.0 - lineFn(
            uv,
            u_line_width * pixel(1.0, iResolution.xy) * (1.0 - p),
            p,
            (PI * 1.0) * p,
            uMouse,
            iTime,
            uAmplitude,
            uDistance
        ));
    }

    float colorVal = 1.0 - line_strength;
    fragColor = vec4(uColor * colorVal, colorVal);
}

void main() {
    mainImage(gl_FragColor, gl_FragCoord.xy);
}
`

const Threads: React.FC<ThreadsProps> = ({
  color = [1, 1, 1],
  amplitude = 1,
  distance = 0,
  enableMouseInteraction = false,
  className,
  style,
  ...rest
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const animationFrameId = useRef<number | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const container = containerRef.current

    const renderer = new Renderer({ alpha: true })
    const gl = renderer.gl
    gl.clearColor(0, 0, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    container.appendChild(gl.canvas)

    const geometry = new Triangle(gl)
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        iTime: { value: 0 },
        iResolution: {
          value: new Color(
            gl.canvas.width,
            gl.canvas.height,
            gl.canvas.width / gl.canvas.height,
          ),
        },
        uColor: { value: new Color(...color) },
        uAmplitude: { value: amplitude },
        uDistance: { value: distance },
        uMouse: { value: new Float32Array([0.5, 0.5]) },
      },
    })

    const mesh = new Mesh(gl, { geometry, program })

    function resize() {
      const { clientWidth, clientHeight } = container
      renderer.setSize(clientWidth, clientHeight)
      program.uniforms.iResolution.value.r = clientWidth
      program.uniforms.iResolution.value.g = clientHeight
      program.uniforms.iResolution.value.b = clientWidth / clientHeight
    }
    window.addEventListener('resize', resize)
    resize()

    const currentMouse = [0.5, 0.5]
    let targetMouse = [0.5, 0.5]

    function handleMouseMove(e: MouseEvent) {
      const rect = container.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = 1.0 - (e.clientY - rect.top) / rect.height
      targetMouse = [x, y]
    }
    function handleMouseLeave() {
      targetMouse = [0.5, 0.5]
    }
    if (enableMouseInteraction) {
      container.addEventListener('mousemove', handleMouseMove)
      container.addEventListener('mouseleave', handleMouseLeave)
    }

    function update(t: number) {
      if (enableMouseInteraction) {
        const smoothing = 0.05
        currentMouse[0] += smoothing * (targetMouse[0] - currentMouse[0])
        currentMouse[1] += smoothing * (targetMouse[1] - currentMouse[1])
        program.uniforms.uMouse.value[0] = currentMouse[0]
        program.uniforms.uMouse.value[1] = currentMouse[1]
      } else {
        program.uniforms.uMouse.value[0] = 0.5
        program.uniforms.uMouse.value[1] = 0.5
      }
      program.uniforms.iTime.value = t * 0.001

      renderer.render({ scene: mesh })
      animationFrameId.current = requestAnimationFrame(update)
    }
    animationFrameId.current = requestAnimationFrame(update)

    return () => {
      if (animationFrameId.current)
        cancelAnimationFrame(animationFrameId.current)
      window.removeEventListener('resize', resize)

      if (enableMouseInteraction) {
        container.removeEventListener('mousemove', handleMouseMove)
        container.removeEventListener('mouseleave', handleMouseLeave)
      }
      if (container.contains(gl.canvas)) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [color, amplitude, distance, enableMouseInteraction])

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative ${className}`}
      style={style}
      {...rest}
    />
  )
}

// Event 타입은 이제 @/types/event에서 import하므로 제거

// EventCardCarousel 컴포넌트
const EventCardCarousel: React.FC<{ events: Event[] }> = ({ events }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  // 자동 스크롤 애니메이션
  useEffect(() => {
    if (!containerRef.current || isPaused || isDragging || isHovered) return

    const container = containerRef.current
    const scrollSpeed = 1 // 스크롤 속도 (픽셀/프레임)
    let animationId: number

    const autoScroll = () => {
      if (container.scrollLeft >= container.scrollWidth - container.clientWidth) {
        // 끝에 도달하면 처음으로 돌아가기
        container.scrollLeft = 0
      } else {
        container.scrollLeft += scrollSpeed
      }
      animationId = requestAnimationFrame(autoScroll)
    }

    animationId = requestAnimationFrame(autoScroll)

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [isPaused, isDragging, isHovered])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return
    setIsDragging(true)
    setIsPaused(true)
    setStartX(e.pageX - containerRef.current.offsetLeft)
    setScrollLeft(containerRef.current.scrollLeft)
    containerRef.current.style.cursor = 'grabbing'
  }

  const handleMouseLeave = () => {
    setIsDragging(false)
    setIsPaused(false)
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grab'
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setIsPaused(false)
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grab'
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return
    e.preventDefault()
    const x = e.pageX - containerRef.current.offsetLeft
    const walk = (x - startX) * 2 // 스크롤 속도 조절
    containerRef.current.scrollLeft = scrollLeft - walk
  }

  // 터치 이벤트 핸들러
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!containerRef.current) return
    setIsDragging(true)
    setIsPaused(true)
    setStartX(e.touches[0].pageX - containerRef.current.offsetLeft)
    setScrollLeft(containerRef.current.scrollLeft)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !containerRef.current) return
    const x = e.touches[0].pageX - containerRef.current.offsetLeft
    const walk = (x - startX) * 2
    containerRef.current.scrollLeft = scrollLeft - walk
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    setIsPaused(false)
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-x-auto overflow-y-hidden px-8 py-4 cursor-grab select-none"
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <style>{`
        div::-webkit-scrollbar {
          display: none;
        }
      `}</style>
             <div 
         className="flex gap-6 items-center h-full" 
         style={{ minWidth: 'max-content' }}
         onMouseEnter={() => setIsHovered(true)}
         onMouseLeave={() => setIsHovered(false)}
       >
         {/* 첫 번째 세트 */}
        {events.map((event) => (
          <div 
            key={event.id} 
            className="flex-shrink-0" 
            style={{ width: '320px', height: '320px' }}
            onMouseDown={(e) => e.preventDefault()} // 이미지 드래그 방지
          >
            <EventCard
              id={event.id.toString()}
              title={event.name}
              date={event.startAt}
              imageUrl={event.imageUrl || ''}
              status={event.status}
            />
          </div>
        ))}
         {/* 두 번째 세트 (무한 스크롤을 위해) */}
        {events.map((event) => (
          <div 
            key={`dup-${event.id}`} 
            className="flex-shrink-0" 
            style={{ width: '320px', height: '320px' }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <EventCard
              id={event.id.toString()}
              title={event.name}
              date={event.startAt}
              imageUrl={event.imageUrl || ''}
              status={event.status}
            />
          </div>
        ))}
         {/* 세 번째 세트 (더 부드러운 무한 스크롤을 위해) */}
         {events.map((event) => (
           <div 
             key={`dup2-${event.id}`} 
            className="flex-shrink-0" 
            style={{ width: '320px', height: '320px' }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <EventCard
              id={event.id.toString()}
              title={event.name}
              date={event.startAt}
              imageUrl={event.imageUrl || ''}
              status={event.status}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // API 호출 함수
  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError(null)

      // API 호출 - eventAPI 사용
      const response = await eventAPI.getEvents()
      
      // 응답 데이터 처리
      if (response.isSuccess && response.result?.content) {
        setEvents(response.result.content)
      } else {
        setError('이벤트 데이터를 불러올 수 없습니다.')
      }
    } catch (err) {
      console.error('이벤트 데이터를 가져오는 중 오류 발생:', err)
      setError('이벤트 데이터를 불러올 수 없습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 컴포넌트 마운트 시 API 호출
  useEffect(() => {
    fetchEvents()
  }, [])


  const handleNavigation = (path: string) => {
    // 비로그인 상태에서 /enter 접근 시 로그인 페이지로 리다이렉트
    if (path === '/enter' && !isAuthenticated) {
      navigate('/login')
      return
    }
    navigate(path)
  }

  return (
    <div className="relative">
      {/* Content */}
      <div
        className="relative z-10 snap-y snap-mandatory h-screen overflow-y-scroll bg-gradient-to-br from-purple-50/20 via-pink-50/20 to-blue-50/20"
        style={{ scrollBehavior: 'smooth' }}
      >
        {/* Hero Section */}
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

                 {/* Photobook Section */}
         <section className="snap-start h-screen bg-gradient-to-br from-[#eaf6ff] to-[#7aacff] font-['Fira_Sans',sans-serif] relative overflow-hidden">
           <div className="flex flex-wrap w-full overflow-hidden max-w-[1300px] mx-auto h-full">
             {/* Strip 1 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it hover:animate-pause">
                 {events.slice(0, 4).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         imageUrl={event.imageUrl}
                         className="w-full"
                       />
                </div>
              </div>
                 ))}
                </div>
              </div>

             {/* Strip 2 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it-2 hover:animate-pause">
                 {events.slice(4, 8).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         imageUrl={event.imageUrl}
                         className="w-full"
                       />
              </div>
            </div>
                 ))}
                </div>
              </div>

             {/* Strip 3 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it-3 hover:animate-pause">
                 {events.slice(8, 12).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         imageUrl={event.imageUrl}
                         className="w-full"
                       />
                </div>
              </div>
                 ))}
            </div>
          </div>

             {/* Strip 4 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it-4 hover:animate-pause">
                 {events.slice(12, 16).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         imageUrl={event.imageUrl}
                         className="w-full"
                          />
                        </div>
                        </div>
                 ))}
              </div>
            </div>
          </div>
        </section>

        {/* Recent Events Section with Circular Gallery */}
        <section className="snap-start h-screen bg-white/40 backdrop-blur-sm relative overflow-hidden pt-20">
          {/* Header - Absolute positioned to not interfere with gallery */}
          <div className="absolute top-32 left-0 right-0 z-20 text-center">
            <h2 className="text-4xl font-bold text-[#31003C] mb-4 drop-shadow-md">
              전체 이벤트
            </h2>
            <p className="text-xl text-[#31003C] max-w-2xl mx-auto drop-shadow-sm">
              마우스로 드래그하여 이벤트들을 둘러보세요
            </p>
          </div>

          {/* Gallery container - Respects header and button space */}
          <div className="absolute top-48 bottom-32 left-0 right-0 w-full flex items-center">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-full">
                <p className="text-gray-700 mb-4">{error}</p>
                <button
                  onClick={fetchEvents}
                  className="text-purple-600 hover:text-purple-700 font-medium bg-white/80 px-4 py-2 rounded-lg backdrop-blur-sm"
                >
                  다시 시도
                </button>
              </div>
            ) : events.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full">
                <p className="text-gray-700 mb-4">등록된 이벤트가 없습니다.</p>
                <button
                  onClick={() => handleNavigation('/events')}
                  className="text-purple-600 hover:text-purple-700 font-medium bg-white/80 px-4 py-2 rounded-lg backdrop-blur-sm"
                >
                  이벤트 페이지로 이동
                </button>
              </div>
            ) : (
               <EventCardCarousel events={events} />
            )}
          </div>

          {/* Bottom button - Absolute positioned */}
          <div className="absolute bottom-8 left-0 right-0 z-20 text-center">
            <button
              onClick={() => handleNavigation('/events')}
              className="inline-flex items-center bg-[#520542] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white/80 hover:text-[#520542] hover:border-2 hover:border-[#520542] transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm"
            >
              더 많은 이벤트 보러가기
              <svg
                className="ml-2 w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </button>
          </div>
        </section>

        {/* CTA Section */}
        <section className="snap-start h-screen flex items-center bg-gradient-to-r from-purple-600/60 to-pink-600/60 backdrop-blur-sm pt-nav">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
            <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">
              지금 바로 시작하세요
            </h2>
            <p className="text-xl text-purple-100 mb-8 drop-shadow-md">
              MUSE:EUM과 함께 특별한 추억을 만들어보세요
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated ? (
                <>
                  <button
                    onClick={() => handleNavigation('/signup')}
                    className="bg-white text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm"
                  >
                    무료 회원가입
                  </button>
                  <button
                    onClick={() => handleNavigation('/login')}
                    className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all duration-300 backdrop-blur-sm"
                  >
                    로그인
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleNavigation('/events')}
                    className="bg-white text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm"
                  >
                    이벤트 둘러보기
                  </button>

                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default HomePage