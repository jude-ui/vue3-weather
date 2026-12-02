import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  // 빌드 결과물
  { ignores: ['docs/'] },

  js.configs.recommended,
  ...vue.configs['flat/strongly-recommended'],
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    rules: {
      // 'Weather', 'Loader'처럼 HTML 태그와 겹치지 않는 한 단어 컴포넌트명 허용
      'vue/multi-word-component-names': 'off',
      'vue/html-self-closing': ['error', {
        html: {
          void: 'always',
          normal: 'never',
          component: 'always'
        },
        svg: 'always',
        math: 'always'
      }],
      'vue/html-closing-bracket-newline': ['error', {
        singleline: 'never',
        multiline: 'never'
      }]
    }
  },
  {
    // Node 스크립트(require 사용)
    files: ['scripts/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs'
    }
  }
]
