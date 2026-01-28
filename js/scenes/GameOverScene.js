// GameOverScene.js - ゲームオーバー画面

class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a0a0a, 0x1a0a0a, 0x2a1a1a, 0x2a1a1a, 1);
        bg.fillRect(0, 0, width, height);

        // ゲームオーバーテキスト
        const gameOverText = this.add.text(width / 2, height / 3, 'GAME OVER', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#ff4444',
            fontStyle: 'bold',
            stroke: '#880000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // 到達ステージ
        this.add.text(width / 2, height / 2, `到達ステージ: ${GameState.currentStage} / ${GAME_CONFIG.TOTAL_STAGES}`, {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        // 獲得SP
        this.add.text(width / 2, height / 2 + 40, `獲得SP: ${GameState.skillPoints}`, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        // タイトルへ戻るボタン
        createButton(
            this,
            width / 2,
            height / 2 + 120,
            'タイトルへ戻る',
            () => this.scene.start('TitleScene'),
            200,
            50
        );

        // アニメーション
        this.tweens.add({
            targets: gameOverText,
            alpha: { from: 0, to: 1 },
            y: height / 3 - 20,
            duration: 1000,
            ease: 'Bounce.easeOut'
        });
    }
}
