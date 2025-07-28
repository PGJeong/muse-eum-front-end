// .eslintrc.js
module.exports = {
  root: true, // 루트 설정이라는 의미 (하위 폴더에 다른 ESLint 설정이 있어도 무시됨)
  parser: '@typescript-eslint/parser', // TypeScript 코드 파싱
  parserOptions: {
    ecmaVersion: 2020, // 최신 ECMAScript 문법 지원
    sourceType: 'module', // import/export 사용 가능
    ecmaFeatures: {
      jsx: true, // JSX 문법 지원
    },
  },
  settings: {
    react: {
      version: 'detect', // 설치된 React 버전을 자동으로 감지
    },
  },
  env: {
    browser: true, // 브라우저 전역 변수(window, document 등) 사용 가능
    es2021: true, // ES2021 문법 허용
    node: true, // Node.js 전역 변수도 사용 가능 (빌드 스크립트 등에서 필요)
  },
  extends: [
    'eslint:recommended', // ESLint 기본 권장 규칙
    'plugin:react/recommended', // React 권장 규칙
    'plugin:@typescript-eslint/recommended', // TypeScript 권장 규칙
    'plugin:prettier/recommended', // Prettier와 충돌하지 않도록 설정 + Prettier 실행
  ],
  plugins: ['react', '@typescript-eslint'],
  rules: {
    // 규칙 커스터마이징 (프로젝트 스타일에 맞게 수정 가능)
    'react/react-in-jsx-scope': 'off', // React 17+에서는 필요 없음
    'no-unused-vars': 'off', // TypeScript가 잡아주므로 ESLint에서 비활성화
    '@typescript-eslint/no-unused-vars': ['warn'], // TS 버전으로 경고 처리
  },
}
