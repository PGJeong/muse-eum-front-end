import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Renderer, Program, Mesh, Triangle, Color } from 'ogl'
import CircularGallery from '../components/CircularGallery'
import CardSwap, { Card } from '@/components/CardSwap'
import InfiniteScroll from '@/components/InfiniteScroll'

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

interface Event {
  id: number
  name: string
  imageUrl: string
  startAt: string
  endAt: string
  status: string
}

interface ApiResponse {
  result: {
    content: Event[]
    nextCursor: number
    hasNext: boolean
    pageSize: number
    pageNo: number
  }
}

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [isAuthenticated] = useState(false)
  const [user] = useState<{ role: string } | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // API 호출 함수
  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call - 실제 환경에서는 실제 API 엔드포인트로 교체
      // const response = await fetch('/api/v1/events')

      // Mock 데이터로 시뮬레이션 (실제 환경에서는 위 주석 해제하고 아래 삭제)
      await new Promise((resolve) => setTimeout(resolve, 1000)) // 로딩 시뮬레이션

      const mockData: ApiResponse = {
        result: {
          content: [
            {
              id: 1,
              name: 'K-Pop 팬미팅 with BLACKPINK',
              imageUrl: 'https://picsum.photos/seed/event1/800/600',
              startAt: '2025-03-15T10:00:00Z',
              endAt: '2025-03-15T12:00:00Z',
              status: 'WAITING',
            },
            {
              id: 2,
              name: 'BTS 특별 영상통화',
              imageUrl: 'https://picsum.photos/seed/event2/800/600',
              startAt: '2025-03-20T14:00:00Z',
              endAt: '2025-03-20T16:00:00Z',
              status: 'IN_PROGRESS',
            },
            {
              id: 3,
              name: 'IU 미니콘서트',
              imageUrl: 'https://picsum.photos/seed/event3/800/600',
              startAt: '2025-03-25T19:00:00Z',
              endAt: '2025-03-25T21:00:00Z',
              status: 'WAITING',
            },
            {
              id: 4,
              name: 'NewJeans 팬사인회',
              imageUrl: 'https://picsum.photos/seed/event4/800/600',
              startAt: '2025-03-30T15:00:00Z',
              endAt: '2025-03-30T17:00:00Z',
              status: 'COMPLETED',
            },
            {
              id: 5,
              name: 'TWICE 온라인 만남',
              imageUrl: 'https://picsum.photos/seed/event5/800/600',
              startAt: '2025-04-05T13:00:00Z',
              endAt: '2025-04-05T15:00:00Z',
              status: 'WAITING',
            },
            {
              id: 6,
              name: 'STRAY KIDS 특별 이벤트',
              imageUrl: 'https://picsum.photos/seed/event6/800/600',
              startAt: '2025-04-10T16:00:00Z',
              endAt: '2025-04-10T18:00:00Z',
              status: 'WAITING',
            },
          ],
          nextCursor: 0,
          hasNext: false,
          pageSize: 10,
          pageNo: 0,
        },
      }

      setEvents(mockData.result.content)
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


  // CircularGallery용 데이터 변환
  const galleryItems = events.map((event) => ({
    image: event.imageUrl,
    text: event.name,
  }))

  const handleNavigation = (path: string) => {
    // 비로그인 상태에서 /enter 접근 시 로그인 페이지로 리다이렉트
    if (path === '/enter' && !localStorage.getItem('accessToken')) {
      navigate('/login')
      return
    }
    navigate(path)
  }

  return (
    <div className="relative">
      {/* Background Threads Effect */}
      <div className="fixed inset-0 z-0">
        <Threads
          color={[0.4, 0.2, 0.8]} // Purple color
          amplitude={1.2}
          distance={0.3}
          enableMouseInteraction={true}
        />
      </div>

      {/* Content */}
      <div
        className="relative z-10 snap-y snap-mandatory h-screen overflow-y-scroll bg-gradient-to-br from-purple-50/20 via-pink-50/20 to-blue-50/20"
        style={{ scrollBehavior: 'smooth' }}
      >
        {/* Hero Section */}
        <section className="snap-start relative overflow-hidden h-screen flex items-center">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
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
                      onClick={() => handleNavigation('/enter')}
                      className="bg-[#520542] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white/80 hover:text-[#520542] hover:border-2 hover:border-[#520542] transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm"
                    >
                      지금 입장하기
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
                    <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform backdrop-blur-sm">
                      이벤트 둘러보기
                    </button>
                    {user?.role === 'MANAGER' ? (
                      <button className="border-2 border-purple-600 text-purple-700 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300">
                        1:1 채팅
                      </button>
                    ) : (
                      <button className="border-2 border-purple-600 text-purple-700 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300">
                        입장하기
                      </button>
                    )}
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

        {/* Features Section */}
        <section className="snap-start h-screen flex items-center bg-white/30 backdrop-blur-sm relative overflow-hidden pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full flex items-center">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 w-full">
              {/* Left side - Text */}
              <div className="flex flex-col justify-center px-4 lg:px-8">
                <h2 className="text-4xl lg:text-5xl font-bold text-[#31003C] mb-6 drop-shadow-md">
                  특별한 경험을 만나보세요
                </h2>
                <p className="text-xl lg:text-2xl text-[#31003C] leading-relaxed drop-shadow-sm">
                  MUSE:EUM만의 독특한 기능들로 잊을 수 없는 추억을 만들어보세요
                </p>
                {/* <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🎥</span>
                    <div>
                      <h4 className="font-semibold text-gray-900">실시간 영상통화</h4>
                      <p className="text-gray-600 text-sm">아티스트와 1:1로 소통하세요</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">📸</span>
                    <div>
                      <h4 className="font-semibold text-gray-900">포토북</h4>
                      <p className="text-gray-600 text-sm">특별한 순간을 영원히 간직하세요</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🎪</span>
                    <div>
                      <h4 className="font-semibold text-gray-900">이벤트</h4>
                      <p className="text-gray-600 text-sm">다양한 팬미팅과 공연을 즐기세요</p>
                    </div>
                  </div>
                </div> */}
              </div>

              {/* Right side - Cards */}
              <div className="relative h-[400px] lg:h-[600px] flex items-center justify-center">
                <CardSwap
                  width="min(500px, 80vw)"
                  height="min(400px, 65vw)"
                  cardDistance={60}
                  verticalDistance={70}
                  delay={4000}
                  pauseOnHover={true}
                  skewAmount={5}
                  easing="elastic"
                >
                  <Card className="bg-white/95 backdrop-blur-md shadow-2xl border-2 border-purple-100">
                    <div className="p-8 lg:p-10 h-full flex flex-col items-center justify-center">
                      <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6">
                        <span className="text-white text-2xl lg:text-3xl">🎥</span>
                      </div>
                      <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">실시간 영상통화</h3>
                      <p className="text-gray-700 text-center leading-relaxed text-sm lg:text-base">
                        좋아하는 아티스트와 1:1 영상통화를 즐겨보세요. 
                        실시간 번역과 채팅 기능으로 더욱 특별한 소통을 경험하세요.
                      </p>
                    </div>
                  </Card>
                  
                  <Card className="bg-white/95 backdrop-blur-md shadow-2xl border-2 border-pink-100">
                    <div className="p-8 lg:p-10 h-full flex flex-col items-center justify-center">
                      <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gradient-to-r from-pink-500 to-red-500 rounded-2xl flex items-center justify-center mb-6">
                        <span className="text-white text-2xl lg:text-3xl">📸</span>
                      </div>
                      <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">포토북</h3>
                      <p className="text-gray-700 text-center leading-relaxed text-sm lg:text-base">
                        특별한 순간을 포토북으로 영원히 간직하세요. 
                        아티스트와의 추억을 아름다운 사진으로 남겨보세요.
                      </p>
                    </div>
                  </Card>
                  
                  <Card className="bg-white/95 backdrop-blur-md shadow-2xl border-2 border-blue-100">
                    <div className="p-8 lg:p-10 h-full flex flex-col items-center justify-center">
                      <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6">
                        <span className="text-white text-2xl lg:text-3xl">🎪</span>
                      </div>
                      <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">이벤트</h3>
                      <p className="text-gray-700 text-center leading-relaxed text-sm lg:text-base">
                        다양한 아티스트 이벤트에 참여해보세요. 
                        팬미팅부터 특별한 공연까지, 다양한 경험을 만나보세요.
                      </p>
                    </div>
                  </Card>
                </CardSwap>
              </div>
            </div>
          </div>
        </section>

        {/* Photobook Section */}
        <section className="snap-start h-screen flex items-center bg-gradient-to-br from-pink-50/60 to-purple-50/60 backdrop-blur-sm relative overflow-hidden pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full flex items-center">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 w-full">
              {/* Left side - InfiniteScroll */}
              <div className="relative h-[400px] lg:h-[600px] flex items-center justify-center">
                <InfiniteScroll
                  width="25rem"
                  maxHeight="600px"
                  itemMinHeight={125}
                  isTilted={true}
                  tiltDirection="right"
                  autoplay={true}
                  autoplaySpeed={1}
                  autoplayDirection="down"
                  pauseOnHover={true}
                  items={[
                    {
                      content: (
                        <div className="w-full h-[140px] overflow-hidden">
                          <img 
                            src="./src/assets/ticket.png"
                            alt="Kiaf Seoul 2025 포토북"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )
                    },
                    {
                      content: (
                        <div className="w-full h-[140px] overflow-hidden">
                          <img 
                            src="./src/assets/ticket.png"
                            alt="Kiaf Seoul 2025 포토북"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )
                    },
                    {
                      content: (
                        <div className="w-full h-[140px] overflow-hidden">
                          <img 
                            src="./src/assets/ticket.png"
                            alt="Kiaf Seoul 2025 포토북"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )
                    },
                    {
                      content: (
                        <div className="w-full h-[140px] overflow-hidden">
                          <img 
                            src="./src/assets/ticket.png"
                            alt="Kiaf Seoul 2025 포토북"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )
                    },
                    {
                      content: (
                        <div className="w-full h-[140px] overflow-hidden">
                          <img 
                            src="./src/assets/ticket.png"
                            alt="Kiaf Seoul 2025 포토북"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )
                    }
                  ]}
                />
              </div>

              {/* Right side - Text */}
              <div className="flex flex-col justify-center px-4 lg:px-8">
                <h2 className="text-4xl lg:text-5xl font-bold text-[#31003C] mb-6 drop-shadow-md">
                  특별한 순간을 포토북으로
                </h2>
                <p className="text-xl lg:text-2xl text-[#31003C] leading-relaxed drop-shadow-sm mb-8">
                  아티스트와의 소중한 추억을 아름다운 포토북으로 영원히 간직하세요
                </p>
                {/* <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xl">📸</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 text-lg mb-1">고품질 인쇄</h4>
                      <p className="text-gray-600">프리미엄 용지와 생생한 컬러로 제작되는 포토북</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xl">🎨</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 text-lg mb-1">맞춤 디자인</h4>
                      <p className="text-gray-600">나만의 스타일로 꾸밀 수 있는 다양한 템플릿</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xl">💝</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 text-lg mb-1">선물 포장</h4>
                      <p className="text-gray-600">소중한 사람에게 선물할 수 있는 특별한 패키징</p>
                    </div>
                  </div>
                </div> */}
              </div>
            </div>
          </div>
        </section>

        {/* Recent Events Section with Circular Gallery */}
        <section className="snap-start h-screen bg-white/40 backdrop-blur-sm relative overflow-hidden pt-20">
          {/* Header - Absolute positioned to not interfere with gallery */}
          <div className="absolute top-32 left-0 right-0 z-20 text-center">
            <h2 className="text-4xl font-bold text-[#31003C] mb-4 drop-shadow-md">
              전체 이벤트 목록
            </h2>
            <p className="text-xl text-[#31003C] max-w-2xl mx-auto drop-shadow-sm">
              마우스로 드래그해서 이벤트들을 둘러보세요
            </p>
          </div>

          {/* Gallery container - Respects header and button space */}
          <div className="absolute top-44 bottom-24 left-0 right-0 w-full">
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
              <CircularGallery
                items={galleryItems}
                bend={2.5}
                textColor="#520542"
                borderRadius={0.08}
                font="bold 28px Figtree"
                scrollSpeed={1.5}
                scrollEase={0.08}
              />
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
                    회원가입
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
                  {user?.role === 'MANAGER' ? (
                    <button className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all duration-300 backdrop-blur-sm">
                      1:1 채팅
                    </button>
                  ) : (
                    <button className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all duration-300 backdrop-blur-sm">
                      입장하기
                    </button>
                  )}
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
