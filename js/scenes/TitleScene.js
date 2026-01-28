// TitleScene.js - タイトル画面

class TitleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TitleScene' });
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        if (this.textures.exists('bg_title')) {
            this.add.image(width / 2, height / 2, 'bg_title');
        } else {
            // プレースホルダー背景
            const bg = this.add.graphics();
            bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x2a2a4e, 0x2a2a4e, 1);
            bg.fillRect(0, 0, width, height);
        }

        // タイトルロゴ
        const titleContainer = this.add.container(width / 2, height / 3);

        // タイトル背景
        const titleBg = this.add.graphics();
        titleBg.fillStyle(0x000000, 0.5);
        titleBg.fillRoundedRect(-200, -50, 400, 100, 15);

        // タイトルテキスト
        const titleText = this.add.text(0, 0, 'リボルバーローグ', {
            fontSize: '42px',
            fontFamily: 'Arial, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#4466aa',
            strokeThickness: 4
        }).setOrigin(0.5);

        // サブタイトル
        const subText = this.add.text(0, 50, 'Revolver Rogue', {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#aaccff'
        }).setOrigin(0.5);

        titleContainer.add([titleBg, titleText, subText]);

        // タイトルアニメーション
        this.tweens.add({
            targets: titleContainer,
            y: height / 3 - 10,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // スタートボタン
        const startButton = createButton(
            this,
            width / 2,
            height / 2 + 80,
            'ゲームスタート',
            () => this.startGame(),
            250,
            60
        );

        // ボタンのパルスアニメーション
        this.tweens.add({
            targets: startButton,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // バージョン表示
        this.add.text(width / 2, height - 30, 'ver 1.0.0', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#666666'
        }).setOrigin(0.5);

        // 説明テキスト
        this.add.text(width / 2, height / 2 + 160, '～ スキル構築型ローグライクRPG ～', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        // ゲーム状態をリセット
        GameState.reset();
    }

    startGame() {
        // ガチャ画面へ遷移
        this.scene.start('GachaScene');
    }
}
