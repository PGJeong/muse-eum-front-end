import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Renderer, Program, Mesh, Triangle, Color } from 'ogl'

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
  id: string
  title: string
  date: string
  imageUrl: string
  status?: string
}

// Mock data for demonstration
const mockEvents: Event[] = [
  {
    id: '1',
    title: 'K-Pop 팬미팅 with BLACKPINK',
    date: '2024-03-15',
    imageUrl: 'https://via.placeholder.com/300x300/8B5CF6/FFFFFF?text=Event+1',
    status: '예정',
  },
  {
    id: '2',
    title: 'BTS 특별 영상통화',
    date: '2024-03-20',
    imageUrl: 'https://via.placeholder.com/300x300/EC4899/FFFFFF?text=Event+2',
    status: '진행중',
  },
  {
    id: '3',
    title: 'IU 미니콘서트',
    date: '2024-03-25',
    imageUrl: 'https://via.placeholder.com/300x300/06B6D4/FFFFFF?text=Event+3',
    status: '예정',
  },
  {
    id: '4',
    title: 'NewJeans 팬사인회',
    date: '2024-03-30',
    imageUrl: 'https://via.placeholder.com/300x300/10B981/FFFFFF?text=Event+4',
    status: '완료',
  },
]

function EventCard({ title, date, imageUrl, status }: Event) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 transform group overflow-hidden border border-white/20">
      <div className="aspect-square relative overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        {status && (
          <div className="absolute top-2 right-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
            {status}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{title}</h3>
        <p className="text-gray-600 text-sm">
          {new Date(date).toLocaleDateString('ko-KR')}
        </p>
      </div>
    </div>
  )
}

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [isAuthenticated] = useState(false) // Mock authentication state
  const [user] = useState<{ role: string } | null>(null) // Mock user
  const [events] = useState<Event[]>(mockEvents) // Using mock data
  const [loading] = useState(false)
  const [error] = useState<string | null>(null)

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
                      onClick={() => navigate('/login')}
                      className="bg-[#520542] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#420335] transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform backdrop-blur-sm"
                    >
                      지금 시작하기
                    </button>
                    <button
                      onClick={() => navigate('/events')}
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
        </section>

        {/* Features Section */}
        <section className="snap-start h-screen flex items-center bg-white/30 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4 drop-shadow-md">
                특별한 경험을 만나보세요
              </h2>
              <p className="text-xl text-gray-700 max-w-2xl mx-auto drop-shadow-sm">
                MUSE:EUM만의 독특한 기능들로 잊을 수 없는 추억을 만들어보세요
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:scale-105 transform group border border-white/30">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-2xl">🎥</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                  실시간 영상통화
                </h3>
                <p className="text-gray-700 text-center leading-relaxed">
                  좋아하는 아티스트와 1:1 영상통화를 즐겨보세요. 실시간 번역과
                  채팅 기능으로 더욱 특별한 소통을 경험하세요.
                </p>
              </div>

              <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:scale-105 transform group border border-white/30">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-2xl">📸</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                  포토북
                </h3>
                <p className="text-gray-700 text-center leading-relaxed">
                  특별한 순간을 포토북으로 영원히 간직하세요. 아티스트와의
                  추억을 아름다운 사진으로 남겨보세요.
                </p>
              </div>

              <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:scale-105 transform group border border-white/30">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-2xl">🎪</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                  이벤트
                </h3>
                <p className="text-gray-700 text-center leading-relaxed">
                  다양한 아티스트 이벤트에 참여해보세요. 팬미팅부터 특별한
                  공연까지, 다양한 경험을 만나보세요.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Events Section */}
        <section className="snap-start h-screen flex items-center bg-white/40 backdrop-blur-sm overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4 drop-shadow-md">
                전체 이벤트 목록
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="aspect-square bg-white/40 rounded-lg mb-4"></div>
                    <div className="h-4 bg-white/40 rounded mb-2"></div>
                    <div className="h-3 bg-white/40 rounded w-2/3"></div>
                  </div>
                ))
              ) : error ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-700 mb-4">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="text-purple-600 hover:text-purple-700 font-medium"
                  >
                    다시 시도
                  </button>
                </div>
              ) : events.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-700 mb-4">
                    등록된 이벤트가 없습니다.
                  </p>
                  <button className="text-purple-600 hover:text-purple-700 font-medium">
                    이벤트 페이지로 이동
                  </button>
                </div>
              ) : (
                events.map((event) => (
                  <EventCard
                    key={event.id}
                    id={event.id}
                    title={event.title}
                    date={event.date}
                    imageUrl={event.imageUrl}
                    status={event.status}
                  />
                ))
              )}
            </div>

            <div className="text-center">
              <button className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm">
                더 많은 이벤트 보기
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
          </div>
        </section>

        {/* CTA Section */}
        <section className="snap-start h-screen flex items-center bg-gradient-to-r from-purple-600/60 to-pink-600/60 backdrop-blur-sm">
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
                  <button className="bg-white text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm">
                    회원가입
                  </button>
                  <button className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all duration-300 backdrop-blur-sm">
                    로그인
                  </button>
                </>
              ) : (
                <>
                  <button className="bg-white text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm">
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
