import { defineConfig } from '@apps-in-toss/web-framework/config';

/**
 * 앱인토스 미니앱 설정.
 * - appName: 콘솔 등록 ID (한 번 등록 후 수정 불가)
 * - displayName: 사용자 노출 이름 (콘솔 등록값과 일치 필수)
 * - icon: 콘솔 업로드 후 우클릭 → 링크 복사한 URL로 교체
 * - webViewProps.type: 'partner' (비게임)
 */
export default defineConfig({
  appName: 'pupcon',
  brand: {
    displayName: '댕콘',
    primaryColor: '#3182F6',
    icon: 'https://pupcon.vercel.app/icon-light.png', // TODO: 콘솔 업로드 후 실제 URL로 교체
  },
  web: {
    host: 'localhost',
    port: 3000,
    commands: {
      dev: 'next dev',
      build: 'next build',
    },
  },
  permissions: [
    { name: 'camera', access: 'access' },
    { name: 'photos', access: 'read' },
  ],
  outdir: '.next',
  webViewProps: {
    type: 'partner',
  },
});
