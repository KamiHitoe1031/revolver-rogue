// BootScene.js - 最小アセット読み込み

class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // ローディング画面用の最小アセットをここで読み込む
        // 現在はプレースホルダーを使用するため、何も読み込まない
    }

    create() {
        // ローディングテキストを表示
        const loadingText = this.add.text(
            GAME_CONFIG.SCREEN_WIDTH / 2,
            GAME_CONFIG.SCREEN_HEIGHT / 2,
            'Loading...',
            {
                fontSize: '32px',
                fontFamily: 'Arial',
                color: '#ffffff'
            }
        ).setOrigin(0.5);

        // 次のシーンへ
        this.scene.start('PreloadScene');
    }
}
