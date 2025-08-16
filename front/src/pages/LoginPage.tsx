import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Renderer, Program, Mesh, Triangle, Color } from 'ogl'
import { useAuthStore } from '@/store/useAuthStore'
import { useFormValidation } from '@/hooks/useFormValidation'
import FormField from '@/components/forms/FormField'
import ErrorMessage from '@/components/forms/ErrorMessage'
import SubmitButton from '@/components/forms/SubmitButton'
import museeumLogo from '@/assets/muse-eum-black.png'

interface LoginFormData {
  email: string
  password: string
}

interface ThreadsProps {
  color?: [number, number, number]
  amplitude?: number
  distance?: number
  enableMouseInteraction?: boolean
  className?: string
  style?: React.CSSProperties
}

const VALIDATION_RULES = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: {
    required: true,
    minLength: 1,
  },
}

// 홈페이지와 완전히 동일한 셰이더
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

// 홈페이지와 완전히 동일한 Threads 컴포넌트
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

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading, error, clearError } = useAuthStore()
  const { errors, validateForm, validateSingleField } =
    useFormValidation(VALIDATION_RULES)

  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  })

  // 회원가입 성공 메시지 처리
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message)
      // URL에서 state 제거
      navigate(location.pathname, { replace: true })
    }
  }, [location.state, navigate])

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target

      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))

      // 실시간 유효성 검사
      validateSingleField(name, value)

      // 전역 에러 메시지 초기화
      if (error) {
        clearError()
      }
    },
    [validateSingleField, error, clearError],
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      // 폼 유효성 검사
      if (!validateForm(formData as unknown as Record<string, string>)) {
        return
      }

      try {
        await login(formData)
        navigate('/')
      } catch (loginError) {
        console.error('Login error:', loginError)
      }
    },
    [formData, validateForm, login, navigate],
  )

  return (
    <div className="relative">
      {/* Background Threads Effect */}
      <div className="fixed inset-0 z-0">
        <Threads
          color={[0.96, 0.39, 0.53]} // #F56386 색상으로 변경
          amplitude={1.2}
          distance={0.3}
          enableMouseInteraction={true}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen bg-gradient-to-br from-purple-50/20 via-pink-50/20 to-blue-50/20 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Hero Section과 동일한 스타일링 */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10"></div>

          <div className="relative text-center">
                         <div
               className="mx-auto h-20 w-80 cursor-pointer hover:opacity-80 transition-opacity duration-200"
               onClick={() => navigate('/')}
             >
               <img
                 src={museeumLogo}
                 alt="Museeum Logo"
                 className="h-full w-full object-contain drop-shadow-lg"
               />
             </div>
            <h2 className="mt-6 text-center text-4xl font-extrabold text-gray-900 drop-shadow-lg">
              로그인
            </h2>
            <p className="mt-2 text-center text-lg text-gray-700 drop-shadow-md leading-relaxed">
              뮤즈이음에 오신 것을 환영합니다
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 space-y-6">
              {successMessage && (
                <div className="bg-green-50/90 backdrop-blur-sm border border-green-200 rounded-lg p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-green-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-green-800">
                        {successMessage}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              <ErrorMessage message={error} />

              <FormField
                id="email"
                name="email"
                type="email"
                label="이메일"
                placeholder="example@email.com"
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={isLoading}
                error={errors.email || undefined}
              />

              <FormField
                id="password"
                name="password"
                type="password"
                label="비밀번호"
                placeholder="비밀번호를 입력해주세요"
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={isLoading}
                error={errors.password || undefined}
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <label
                    htmlFor="remember-me"
                    className="ml-3 block text-lg text-gray-700"
                  >
                    비밀번호를 잊으셨나요?
                  </label>
                </div>

                <div className="text-lg">
                  <a
                    href="#"
                    className="font-semibold text-[#F56386] hover:text-[#e54b6b] transition-colors duration-200"
                  >
                    비밀번호 찾기
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <SubmitButton isLoading={isLoading} loadingText="로그인 중...">
                로그인
              </SubmitButton>
            </div>

            <div className="text-center">
              <p className="text-lg text-gray-700 drop-shadow-sm">
                  계정이 없으신가요?&nbsp;&nbsp;
                  <Link
                  to="/signup"
                  className="font-semibold text-[#F56386] hover:text-[#e54b6b] transition-colors duration-200"
                >
                  회원가입 하기
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
