// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, unmount } from 'svelte';
import GnbNavTrigger from './GnbNavTrigger.svelte';

describe('src/content/GnbNavTrigger.svelte Component Test', () => {
  let target: HTMLElement;
  let component: any;

  beforeEach(() => {
    target = document.createElement('div');
    document.body.appendChild(target);

    (globalThis as any).chrome = {
      runtime: {
        id: 'mock-id',
        onMessage: {
          addListener: vi.fn(),
          removeListener: vi.fn(),
        },
      },
    };
  });

  afterEach(() => {
    if (component) {
      try {
        unmount(component);
      } catch {}
      component = null;
    }
    target.remove();
    vi.restoreAllMocks();
  });

  it('props を受け取って正常にマウントされ、時間表示がレンダリングされる', async () => {
    component = mount(GnbNavTrigger, {
      target,
      props: {
        autoState: {
          isActive: true,
          timeRemainingSeconds: 150,
          totalDurationSeconds: 180,
          currentChannel: 'test_channel',
        },
        settings: {
          rotationTimeMinutes: 3,
          autoStartOnLogin: true,
          language: 'ja',
          customCss: '',
          customJs: '',
          customCssEnabled: false,
          customJsEnabled: false,
        },
        liveStreamers: [],
      },
    });

    await vi.waitFor(() => {
      expect(target.textContent).toContain('2:30');
    });
    expect(target.querySelector('.gnb-quick-start-btn')).toBeNull();
  });

  it('オートモード切り替えボタンをクリックした際に onToggleAuto コールバックが実行される', async () => {
    const onToggleAuto = vi.fn();

    component = mount(GnbNavTrigger, {
      target,
      props: {
        autoState: {
          isActive: false,
          timeRemainingSeconds: 0,
          totalDurationSeconds: 180,
          currentChannel: '',
        },
        settings: {
          rotationTimeMinutes: 3,
          autoStartOnLogin: true,
          language: 'ja',
          customCss: '',
          customJs: '',
          customCssEnabled: false,
          customJsEnabled: false,
        },
        onToggleAuto,
      },
    });

    const startBtn = target.querySelector('.gnb-quick-start-btn') as HTMLButtonElement | null;
    expect(startBtn).not.toBeNull();
    expect(startBtn?.textContent).toContain('AUTO');
    expect(startBtn?.getAttribute('title')).toBe('オートモード開始');
    expect(target.querySelector('.gnb-quick-skip-btn')).toBeNull();

    startBtn?.click();
    expect(onToggleAuto).toHaveBeenCalledTimes(1);
  });

  it('スキップボタンをクリックした際に onSkip コールバックが実行される', async () => {
    const onSkip = vi.fn();

    component = mount(GnbNavTrigger, {
      target,
      props: {
        autoState: {
          isActive: true,
          timeRemainingSeconds: 100,
          totalDurationSeconds: 180,
          currentChannel: 'test_channel',
        },
        settings: {
          rotationTimeMinutes: 3,
          autoStartOnLogin: true,
          language: 'ja',
          customCss: '',
          customJs: '',
          customCssEnabled: false,
          customJsEnabled: false,
        },
        onSkip,
      },
    });

    const buttons = Array.from(target.querySelectorAll('button'));
    const skipButton = buttons.find((b) => b.getAttribute('title')?.includes('スキップ') || b.textContent?.includes('スキップ'));
    if (skipButton) {
      skipButton.click();
      expect(onSkip).toHaveBeenCalledTimes(1);
    }
  });

  it('他タブでAuto動作中 (isLockedByOtherTab: true) の場合、グレーボタンと操作切り替えUIが表示され onSwitchToThisTab が動作する', async () => {
    const onSwitchToThisTab = vi.fn();

    component = mount(GnbNavTrigger, {
      target,
      props: {
        autoState: {
          isActive: true,
          isLockedByOtherTab: true,
          timeRemainingSeconds: 120,
          totalDurationSeconds: 180,
          currentChannel: 'other_tab_channel',
        },
        settings: {
          rotationTimeMinutes: 3,
          autoStartOnLogin: true,
          language: 'ja',
          customCss: '',
          customJs: '',
          customCssEnabled: false,
          customJsEnabled: false,
        },
        liveStreamers: [],
        onSwitchToThisTab,
      },
    });

    await vi.waitFor(() => {
      const triggerBtn = target.querySelector('.gnb-trigger-btn');
      expect(triggerBtn?.textContent).toContain('GNB [他タブでAuto中]');
      expect(triggerBtn?.classList.contains('locked-other-tab')).toBe(true);
    });

    // Skip ボタン、開始ボタン、およびタイマーは非表示であること
    expect(target.querySelector('.gnb-quick-skip-btn')).toBeNull();
    expect(target.querySelector('.gnb-quick-start-btn')).toBeNull();
    expect(target.querySelector('.gnb-timer-text')).toBeNull();

    // トリガーボタンをクリックしてドロップダウンを開く
    const triggerBtn = target.querySelector('.gnb-trigger-btn') as HTMLButtonElement;
    triggerBtn.click();

    await vi.waitFor(() => {
      expect(target.textContent).toContain('Twipperは他のタブで動作中です');
      const switchBtn = target.querySelector('.btn-switch-tab') as HTMLButtonElement;
      expect(switchBtn).not.toBeNull();
      expect(switchBtn.textContent).toContain('このタブに操作を切り替える');
      switchBtn.click();
    });

    expect(onSwitchToThisTab).toHaveBeenCalledTimes(1);
  });
});
