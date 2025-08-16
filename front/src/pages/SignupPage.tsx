import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Renderer, Program, Mesh, Triangle, Color } from 'ogl'
import { useAuthStore } from '@/store/useAuthStore'
import { useFormValidation } from '@/hooks/useFormValidation'
import type { FanSignupRequest, ManagerSignupRequest } from '@/types/auth'
import FormField from '@/components/forms/FormField'
import SelectField from '@/components/forms/SelectField'
import ErrorMessage from '@/components/forms/ErrorMessage'
import SubmitButton from '@/components/forms/SubmitButton'
import UserTypeSelector from '@/components/forms/UserTypeSelector'
import EmailVerification from '@/components/forms/EmailVerification'
import PasswordConfirmField from '@/components/forms/PasswordConfirmField'
import EmailDuplicateCheck from '@/components/forms/EmailDuplicateCheck'
import museeumLogo from '@/assets/muse-eum-black.png'

type UserType = 'fan' | 'manager'

interface SignupFormData {
  userType: UserType
  name: string
  email: string
  password: string
  confirmPassword: string
  // Fan specific fields
  birthDate: string
  identificationVerified: boolean
  language: string
  // Manager specific fields
  agencyName: string // 소속사명 추가
  groupName: string
  profileImg: File | undefined // groupImage를 profileImg로 변경
}

interface ThreadsProps {
  color?: [number, number, number]
  amplitude?: number
  distance?: number
  enableMouseInteraction?: boolean
  className?: string
  style?: React.CSSProperties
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

// 기본 유효성 검사 규칙 (공통 필드)
const BASE_VALIDATION_RULES = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 50,
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: {
    required: true,
    minLength: 8,
  },
  confirmPassword: {
    required: true,
    custom: (value: string, formData?: Record<string, string>) => {
      if (formData && value !== formData.password) {
        return '비밀번호가 일치하지 않습니다.'
      }
      return null
    },
  },
}

// FAN 전용 유효성 검사 규칙
const FAN_VALIDATION_RULES = {
  ...BASE_VALIDATION_RULES,
  birthDate: {
    required: true,
  },
  language: {
    required: true,
  },
}

// MANAGER 전용 유효성 검사 규칙
const MANAGER_VALIDATION_RULES = {
  ...BASE_VALIDATION_RULES,
  agencyName: {
    required: true,
    minLength: 2,
  },
  groupName: {
    required: true,
    minLength: 2,
  },
}

const LANGUAGE_OPTIONS = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'zh', label: '中文' },
]

const SignupPage: React.FC = () => {
  const navigate = useNavigate()
  const { signupFan, signupManager, isLoading, error, clearError } =
    useAuthStore()

  const [userType, setUserType] = useState<UserType>('fan')
  const [isEmailVerified, setIsEmailVerified] = useState(false)
  const [isEmailDuplicateChecked, setIsEmailDuplicateChecked] = useState(false)
  const [isEmailAvailable, setIsEmailAvailable] = useState(false)

  // 사용자 타입에 따른 유효성 검사 규칙 선택
  const validationRules =
    userType === 'fan' ? FAN_VALIDATION_RULES : MANAGER_VALIDATION_RULES
  const { errors, validateSingleField } = useFormValidation(validationRules)
  const [formData, setFormData] = useState<SignupFormData>({
    userType: 'fan',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    // Fan specific fields
    birthDate: '',
    identificationVerified: false,
    language: 'ko',
    // Manager specific fields
    agencyName: '',
    groupName: '',
    profileImg: undefined,
  })

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target
      const checked = (e.target as HTMLInputElement).checked

      const newValue = type === 'checkbox' ? checked : value

      setFormData((prev: SignupFormData) => ({
        ...prev,
        [name]: newValue,
      }))

      // 실시간 유효성 검사
      if (type !== 'checkbox') {
        validateSingleField(name, value)
      }

      // 전역 에러 메시지 초기화
      if (error) {
        clearError()
      }

      // 이메일이 변경되면 인증 상태와 중복 확인 상태 초기화
      if (name === 'email') {
        setIsEmailVerified(false)
        setIsEmailDuplicateChecked(false)
        setIsEmailAvailable(false)
      }
    },
    [validateSingleField, error, clearError],
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] || undefined
      setFormData((prev: SignupFormData) => ({
        ...prev,
        profileImg: file,
      }))
    },
    [],
  )

  const handleUserTypeChange = useCallback((type: UserType) => {
    setUserType(type)
    setFormData((prev: SignupFormData) => ({
      ...prev,
      userType: type,
    }))
  }, [])

  const handleEmailVerificationComplete = useCallback((verified: boolean) => {
    setIsEmailVerified(verified)
  }, [])

  const handleEmailDuplicateCheck = useCallback((isAvailable: boolean) => {
    setIsEmailDuplicateChecked(true)
    setIsEmailAvailable(isAvailable)
  }, [])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      console.log('회원가입 폼 제출 시작:', {
        userType,
        formData,
        isEmailVerified,
      })

      // 이메일 인증 확인
      if (!isEmailVerified) {
        console.error('이메일 인증이 완료되지 않았습니다.')
        return
      }

      // 이메일 중복 확인 확인
      if (!isEmailDuplicateChecked || !isEmailAvailable) {
        console.error('이메일 중복 확인이 완료되지 않았습니다.')
        return
      }

      // 폼 유효성 검사 - 사용자 타입에 따라 필요한 필드만 검증
      const formDataForValidation = { ...formData } as unknown as Record<
        string,
        string
      >

      console.log('현재 유효성 검사 규칙:', Object.keys(validationRules))
      console.log('검증할 폼 데이터:', formDataForValidation)

      // 사용자 타입별 수동 유효성 검사
      let isValid = true
      const newErrors: Record<string, string | null> = {}

      // 공통 필드 검증
      const commonFields = ['name', 'email', 'password', 'confirmPassword']
      commonFields.forEach((field) => {
        const error = validateSingleField(
          field,
          formDataForValidation[field] || '',
        )
        if (error) {
          newErrors[field] = error
          isValid = false
        }
      })

      // FAN 전용 필드 검증
      if (userType === 'fan') {
        const fanFields = ['birthDate', 'language']
        fanFields.forEach((field) => {
          const error = validateSingleField(
            field,
            formDataForValidation[field] || '',
          )
          if (error) {
            newErrors[field] = error
            isValid = false
          }
        })
      }

      // MANAGER 전용 필드 검증
      if (userType === 'manager') {
        const managerFields = ['agencyName', 'groupName']
        managerFields.forEach((field) => {
          const error = validateSingleField(
            field,
            formDataForValidation[field] || '',
          )
          if (error) {
            newErrors[field] = error
            isValid = false
          }
        })
      }

      if (!isValid) {
        console.error('폼 유효성 검사 실패:', newErrors)
        return
      }

      try {
        if (userType === 'fan') {
          const fanSignupData: FanSignupRequest = {
            name: formData.name || '',
            email: formData.email || '',
            password: formData.password || '',
            birthDate: formData.birthDate || '',
            language: formData.language || '',
            identificationVerified: formData.identificationVerified,
          }

          await signupFan(fanSignupData)
        } else {
          const managerSignupData: ManagerSignupRequest = {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            agencyName: formData.agencyName,
            groupName: formData.groupName,
            profileImg: formData.profileImg,
          }

          await signupManager(managerSignupData)
        }

        // 회원가입 성공 시 성공 알림과 함께 로그인 페이지로 이동
        alert('회원가입이 완료되었습니다! 로그인 페이지로 이동합니다.')
        navigate('/login', {
          state: {
            message: '회원가입이 완료되었습니다. 로그인해주세요.',
          },
        })
      } catch (error) {
        console.error('회원가입 에러:', error)
      }
    },
    [
      userType,
      formData,
      isEmailVerified,
      validateSingleField,
      signupFan,
      signupManager,
      navigate,
    ],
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
      <div className="relative z-10 min-h-screen bg-gradient-to-br from-[#fcc6e8]/20 via-[#fcc6e8]/20 to-[#fcc6e8]/20 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Hero Section과 동일한 스타일링 */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F56386]/10 to-[#F56386]/10"></div>

          {/* Logo */}
          <div className="relative flex justify-center">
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
          </div>

          {/* 회원가입 폼 */}
          <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2 drop-shadow-sm">
                회원가입
              </h2>
              <p className="text-gray-700 drop-shadow-sm">
                계정을 생성하고 뮤즈이음을 경험하세요
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 사용자 타입 선택 */}
              <UserTypeSelector
                selectedType={userType}
                onTypeChange={handleUserTypeChange}
              />

              {/* 이름 */}
              <FormField
                id="name"
                label="이름"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="이름을 입력하세요"
                error={errors.name || undefined}
              />

              {/* 이메일 */}
              <div className="space-y-3">
                <FormField
                  id="email"
                  label="이메일"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="이메일을 입력하세요"
                  error={errors.email || undefined}
                />

                {/* 이메일 중복 확인 */}
                {formData.email && !errors.email && (
                  <EmailDuplicateCheck
                    email={formData.email}
                    onDuplicateCheck={handleEmailDuplicateCheck}
                    disabled={!formData.email || !!errors.email}
                  />
                )}

                {/* 이메일 인증 */}
                {formData.email &&
                  !errors.email &&
                  isEmailDuplicateChecked &&
                  isEmailAvailable && (
                    <EmailVerification
                      email={formData.email}
                      onVerificationComplete={handleEmailVerificationComplete}
                      disabled={!formData.email || !!errors.email}
                    />
                  )}
              </div>

              {/* 비밀번호 */}
              <FormField
                id="password"
                label="비밀번호"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="비밀번호를 입력하세요"
                error={errors.password || undefined}
              />

              {/* 비밀번호 확인 */}
              <PasswordConfirmField
                id="confirmPassword"
                label="비밀번호 확인"
                name="confirmPassword"
                value={formData.confirmPassword}
                password={formData.password}
                onChange={handleInputChange}
                placeholder="비밀번호를 다시 입력하세요"
                error={errors.confirmPassword || undefined}
              />

              {/* 사용자 타입별 필드 */}
              {userType === 'fan' ? (
                <>
                  {/* 생년월일 */}
                  <FormField
                    id="birthDate"
                    label="생년월일"
                    name="birthDate"
                    type="date"
                    value={formData.birthDate}
                    onChange={handleInputChange}
                    placeholder="생년월일을 선택하세요"
                    error={errors.birthDate || undefined}
                  />

                  {/* 언어 선택 */}
                  <SelectField
                    id="language"
                    label="언어"
                    name="language"
                    value={formData.language}
                    onChange={handleInputChange}
                    options={LANGUAGE_OPTIONS}
                    error={errors.language || undefined}
                  />
                </>
              ) : (
                <>
                  {/* 소속사명 */}
                  <FormField
                    id="agencyName"
                    label="소속사명"
                    name="agencyName"
                    type="text"
                    value={formData.agencyName}
                    onChange={handleInputChange}
                    placeholder="소속사명을 입력하세요"
                    error={errors.agencyName || undefined}
                  />

                  {/* 그룹명 */}
                  <FormField
                    id="groupName"
                    label="그룹명"
                    name="groupName"
                    type="text"
                    value={formData.groupName}
                    onChange={handleInputChange}
                    placeholder="그룹명을 입력하세요"
                    error={errors.groupName || undefined}
                  />

                  {/* 그룹 이미지 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      그룹 이미지
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F56386] focus:border-transparent backdrop-blur-sm bg-white/50"
                    />
                  </div>
                </>
              )}

              {/* 에러 메시지 */}
              {error && <ErrorMessage message={error} />}

              {/* 제출 버튼 */}
              <SubmitButton
                isLoading={isLoading}
                loadingText="가입 중..."
                disabled={
                  !isEmailVerified ||
                  !isEmailDuplicateChecked ||
                  !isEmailAvailable
                }
              >
                회원가입
              </SubmitButton>
            </form>

            {/* 로그인 링크 */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-700 drop-shadow-sm">
                이미 계정이 있으신가요?&nbsp;&nbsp;
                <Link
                  to="/login"
                  className="font-medium text-[#F56386] hover:text-[#e54b6b] transition-colors"
                >
                  로그인 하기
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SignupPage
