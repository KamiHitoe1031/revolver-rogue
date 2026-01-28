// ResultScene.js - リザルト画面（クリア時）

class ResultScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ResultScene' });
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a2a1a, 0x1a2a1a, 0x2a4a2a, 0x2a4a2a, 1);
        bg.fillRect(0, 0, width, height);

        // クリアテキスト
        const clearText = this.add.text(width / 2, height / 4, 'GAME CLEAR!', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#ffff44',
            fontStyle: 'bold',
            stroke: '#886600',
            strokeThickness: 4
        }).setOrigin(0.5);

        // サブテキスト
        this.add.text(width / 2, height / 4 + 50, '～ 全ステージクリア ～', {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#aaffaa'
        }).setOrigin(0.5);

        // 結果表示
        this.add.text(width / 2, height / 2 - 40, '【結果】', {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // クリアステージ
        this.add.text(width / 2, height / 2, `クリアステージ: ${GAME_CONFIG.TOTAL_STAGES} / ${GAME_CONFIG.TOTAL_STAGES}`, {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#88ff88'
        }).setOrigin(0.5);

        // 獲得SP
        this.add.text(width / 2, height / 2 + 35, `総獲得SP: ${GameState.skillPoints}`, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        // パーティ表示
        this.displayParty();

        // タイトルへ戻るボタン
        createButton(
            this,
            width / 2,
            height - 60,
            'タイトルへ戻る',
            () => this.scene.start('TitleScene'),
            200,
            50
        );

        // アニメーション
        this.tweens.add({
            targets: clearText,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // 紙吹雪エフェクト
        this.createConfetti();
    }

    displayParty() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;
        const startX = width / 2 - (GameState.party.length - 1) * 45;
        const y = height / 2 + 100;

        this.add.text(width / 2, y - 30, '【クリアパーティ】', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        GameState.party.forEach((character, index) => {
            const x = startX + index * 90;
            this.createMiniCharCard(x, y + 30, character);
        });
    }

    createMiniCharCard(x, y, character) {
        const container = this.add.container(x, y);
        const cardWidth = 80;
        const cardHeight = 70;

        // 背景
        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 6);
        bg.lineStyle(2, getRarityColor(character.rarity), 1);
        bg.strokeRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 6);

        // キャラアイコン
        const iconBg = this.add.graphics();
        iconBg.fillStyle(getElementColor(character.element), 1);
        iconBg.fillRect(-15, -cardHeight / 2 + 5, 30, 30);

        // 属性
        const elementText = this.add.text(cardWidth / 2 - 12, -cardHeight / 2 + 5, getElementEmoji(character.element), {
            fontSize: '10px'
        }).setOrigin(0.5);

        // キャラ名
        const nameText = this.add.text(0, 10, character.name, {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // レアリティ
        const rarityText = this.add.text(0, 25, rarityToStars(character.rarity), {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#' + getRarityColor(character.rarity).toString(16).padStart(6, '0')
        }).setOrigin(0.5);

        container.add([bg, iconBg, elementText, nameText, rarityText]);
    }

    createConfetti() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const colors = [0xff4444, 0x44ff44, 0x4444ff, 0xffff44, 0xff44ff, 0x44ffff];

        for (let i = 0; i < 50; i++) {
            const confetti = this.add.graphics();
            const color = colors[Math.floor(Math.random() * colors.length)];
            confetti.fillStyle(color, 1);
            confetti.fillRect(0, 0, 8, 8);

            confetti.x = Math.random() * width;
            confetti.y = -20 - Math.random() * 200;

            this.tweens.add({
                targets: confetti,
                y: 650,
                x: confetti.x + (Math.random() - 0.5) * 200,
                angle: Math.random() * 720,
                duration: 2000 + Math.random() * 2000,
                delay: Math.random() * 1000,
                repeat: -1,
                ease: 'Power1'
            });
        }
    }
}
