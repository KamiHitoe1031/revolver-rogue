// BattleScene.js - バトル画面

class BattleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BattleScene' });
    }

    init() {
        this.battleManager = null;
        this.enemyDisplays = [];
        this.allyDisplays = [];
        this.logTexts = [];
        this.currentSpeed = 1;
        this.revolverAnimation = null;
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        this.createBackground();

        // ステージ情報
        this.createStageInfo();

        // 速度ボタン
        this.createSpeedButtons();

        // 敵を生成
        const stagesData = this.registry.get('stagesData') || [];
        const enemyGenerator = new EnemyGenerator(stagesData);
        const enemies = enemyGenerator.generateEnemies(GameState.currentStage);

        // キャラクター表示
        this.createCharacterDisplays(enemies);

        // バトルログエリア
        this.createBattleLog();

        // バトルマネージャーを作成
        this.battleManager = new BattleManager(this, GameState.party, enemies);
        this.battleManager.onLogUpdate = (message) => this.addLogMessage(message);
        this.battleManager.onCharacterUpdate = () => this.updateCharacterDisplays();
        this.battleManager.onBattleEnd = (isVictory) => this.onBattleEnd(isVictory);

        // リボルバー演出コールバック（味方ターン時）
        this.battleManager.onAllyTurn = (actor, selectedIndex, callback) => {
            this.showRevolverAnimation(actor, selectedIndex, callback);
        };

        // バトル開始
        this.time.delayedCall(500, () => {
            this.battleManager.startBattle();
        });
    }

    // リボルバー演出表示
    showRevolverAnimation(actor, selectedIndex, callback) {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 既存のアニメーションを破棄
        if (this.revolverAnimation) {
            this.revolverAnimation.destroy();
        }

        // アクターのスキルスロットでリボルバー作成
        this.revolverAnimation = new RevolverAnimation(
            this,
            width / 2,
            height / 2 + 50,
            actor.skillSlots
        );
        this.revolverAnimation.create();

        // スピン実行
        this.revolverAnimation.spin(selectedIndex, this.currentSpeed, () => {
            if (callback) callback();
        });
    }

    createBackground() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景グラデーション
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x2a3a4e, 0x2a3a4e, 1);
        bg.fillRect(0, 0, width, height);

        // VSライン
        const vsLine = this.add.graphics();
        vsLine.lineStyle(2, 0x556677, 0.5);
        vsLine.lineBetween(50, height / 2, width - 50, height / 2);

        this.add.text(width / 2, height / 2, '⚔ VS ⚔', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#556677'
        }).setOrigin(0.5);
    }

    createStageInfo() {
        const width = GAME_CONFIG.SCREEN_WIDTH;

        // ステージ番号
        this.add.text(width - 100, 15, `Stage ${GameState.currentStage}/${GAME_CONFIG.TOTAL_STAGES}`, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // ステージ名（取得できれば）
        const stagesData = this.registry.get('stagesData') || [];
        const currentStageData = stagesData.find(s => s.stageNumber === GameState.currentStage);
        if (currentStageData) {
            this.add.text(width - 100, 38, currentStageData.name, {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#aaaaaa'
            }).setOrigin(0.5);
        }
    }

    createSpeedButtons() {
        const startX = 60;
        const y = 25;

        // スキップボタン
        this.skipButton = this.createSpeedButton(startX, y, 'Skip', () => {
            this.battleManager.setSkipping(true);
            this.updateSpeedButtons();
        });

        // 速度ボタン
        this.speed1Button = this.createSpeedButton(startX + 70, y, '×1', () => this.setSpeed(1));
        this.speed2Button = this.createSpeedButton(startX + 120, y, '×2', () => this.setSpeed(2));
        this.speed3Button = this.createSpeedButton(startX + 170, y, '×3', () => this.setSpeed(3));

        this.updateSpeedButtons();
    }

    createSpeedButton(x, y, text, onClick) {
        const btnWidth = 45;
        const btnHeight = 30;
        // コンテナ位置を左上基点に変換（ヒットエリアと描画を一致させる）
        const container = this.add.container(x - btnWidth / 2, y - btnHeight / 2);

        const bg = this.add.graphics();
        bg.fillStyle(0x444466, 1);
        bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 5);
        bg.lineStyle(1, 0x666688, 1);
        bg.strokeRoundedRect(0, 0, btnWidth, btnHeight, 5);

        const btnText = this.add.text(btnWidth / 2, btnHeight / 2, text, {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        container.add([bg, btnText]);
        container.setSize(btnWidth, btnHeight);
        container.setInteractive({ useHandCursor: true });
        container.on('pointerup', onClick);

        container.bg = bg;
        container.btnText = btnText;
        container.isActive = false;

        return container;
    }

    setSpeed(speed) {
        this.currentSpeed = speed;
        this.battleManager.setSpeed(speed);
        this.battleManager.setSkipping(false);
        this.updateSpeedButtons();
    }

    updateSpeedButtons() {
        const buttons = [
            { btn: this.speed1Button, speed: 1 },
            { btn: this.speed2Button, speed: 2 },
            { btn: this.speed3Button, speed: 3 }
        ];

        const isSkipping = this.battleManager && this.battleManager.isSkipping;

        buttons.forEach(({ btn, speed }) => {
            const isActive = !isSkipping && this.currentSpeed === speed;
            const btnWidth = 45;
            const btnHeight = 30;

            btn.bg.clear();
            if (isActive) {
                btn.bg.fillStyle(0x4488aa, 1);
                btn.bg.lineStyle(2, 0x66aacc, 1);
            } else {
                btn.bg.fillStyle(0x444466, 1);
                btn.bg.lineStyle(1, 0x666688, 1);
            }
            btn.bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 5);
            btn.bg.strokeRoundedRect(0, 0, btnWidth, btnHeight, 5);
        });

        // スキップボタン
        const skipWidth = 45;
        const skipHeight = 30;
        this.skipButton.bg.clear();
        if (isSkipping) {
            this.skipButton.bg.fillStyle(0xaa4444, 1);
            this.skipButton.bg.lineStyle(2, 0xcc6666, 1);
        } else {
            this.skipButton.bg.fillStyle(0x444466, 1);
            this.skipButton.bg.lineStyle(1, 0x666688, 1);
        }
        this.skipButton.bg.fillRoundedRect(0, 0, skipWidth, skipHeight, 5);
        this.skipButton.bg.strokeRoundedRect(0, 0, skipWidth, skipHeight, 5);
    }

    createCharacterDisplays(enemies) {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 敵の表示（上部）
        this.add.text(width / 2, 70, '【敵パーティ】', {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#ff8888'
        }).setOrigin(0.5);

        const enemyStartX = width / 2 - (enemies.length - 1) * 75 / 2;
        enemies.forEach((enemy, index) => {
            const x = enemyStartX + index * 75;
            const display = this.createCharacterDisplay(x, 140, enemy, true);
            this.enemyDisplays.push(display);
        });

        // 味方の表示（下部）
        this.add.text(width / 2, height / 2 + 60, '【味方パーティ】', {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#88ff88'
        }).setOrigin(0.5);

        const allyStartX = width / 2 - (GameState.party.length - 1) * 75 / 2;
        GameState.party.forEach((ally, index) => {
            const x = allyStartX + index * 75;
            const display = this.createCharacterDisplay(x, height / 2 + 130, ally, false);
            this.allyDisplays.push(display);
        });
    }

    createCharacterDisplay(x, y, character, isEnemy) {
        const container = this.add.container(x, y);
        const charWidth = 65;
        const charHeight = 90;

        // 背景
        const bg = this.add.graphics();
        bg.fillStyle(isEnemy ? 0x442233 : 0x223344, 1);
        bg.fillRoundedRect(-charWidth / 2, -charHeight / 2, charWidth, charHeight, 6);
        bg.lineStyle(2, getElementColor(character.element), 1);
        bg.strokeRoundedRect(-charWidth / 2, -charHeight / 2, charWidth, charHeight, 6);

        // キャラアイコン
        const iconBg = this.add.graphics();
        iconBg.fillStyle(getElementColor(character.element), 1);
        iconBg.fillRect(-20, -charHeight / 2 + 8, 40, 40);

        // 属性アイコン
        const elementText = this.add.text(charWidth / 2 - 10, -charHeight / 2 + 8, getElementEmoji(character.element), {
            fontSize: '12px'
        }).setOrigin(0.5);

        // キャラ名
        const nameText = this.add.text(0, 10, character.name, {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // HPバー背景
        const hpBarBg = this.add.graphics();
        hpBarBg.fillStyle(0x333333, 1);
        hpBarBg.fillRect(-charWidth / 2 + 5, 25, charWidth - 10, 8);

        // HPバー
        const hpBar = this.add.graphics();
        this.updateHpBar(hpBar, character, charWidth);

        // HP数値
        const hpText = this.add.text(0, 38, `${character.currentHp}/${character.maxHp}`, {
            fontSize: '9px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        container.add([bg, iconBg, elementText, nameText, hpBarBg, hpBar, hpText]);

        container.character = character;
        container.bg = bg;
        container.hpBar = hpBar;
        container.hpText = hpText;
        container.charWidth = charWidth;

        return container;
    }

    updateHpBar(hpBar, character, charWidth) {
        hpBar.clear();
        const hpRatio = character.currentHp / character.maxHp;
        const barWidth = (charWidth - 10) * hpRatio;

        // HPの割合に応じて色を変更
        let color = 0x44ff44; // 緑
        if (hpRatio < 0.3) color = 0xff4444; // 赤
        else if (hpRatio < 0.6) color = 0xffaa44; // オレンジ

        hpBar.fillStyle(color, 1);
        hpBar.fillRect(-charWidth / 2 + 5, 25, barWidth, 8);
    }

    updateCharacterDisplays() {
        // 敵の更新
        this.enemyDisplays.forEach(display => {
            const character = display.character;
            this.updateHpBar(display.hpBar, character, display.charWidth);
            display.hpText.setText(`${Math.max(0, character.currentHp)}/${character.maxHp}`);

            // 死亡時の表示
            if (!character.isAlive) {
                display.setAlpha(0.4);
            }
        });

        // 味方の更新
        this.allyDisplays.forEach(display => {
            const character = display.character;
            this.updateHpBar(display.hpBar, character, display.charWidth);
            display.hpText.setText(`${Math.max(0, character.currentHp)}/${character.maxHp}`);

            // 死亡時の表示
            if (!character.isAlive) {
                display.setAlpha(0.4);
            }
        });
    }

    createBattleLog() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // ログエリア背景
        const logBg = this.add.graphics();
        logBg.fillStyle(0x111122, 0.8);
        logBg.fillRect(20, height - 120, width - 40, 100);
        logBg.lineStyle(1, 0x334455, 1);
        logBg.strokeRect(20, height - 120, width - 40, 100);

        this.add.text(30, height - 115, '【バトルログ】', {
            fontSize: '11px',
            fontFamily: 'Arial',
            color: '#666688'
        });

        // ログテキストコンテナ
        this.logContainer = this.add.container(30, height - 95);
    }

    addLogMessage(message) {
        // 新しいログテキストを追加
        const y = this.logTexts.length * 14;
        const logText = this.add.text(0, y, message, {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#ffffff'
        });
        this.logContainer.add(logText);
        this.logTexts.push(logText);

        // 古いログを削除（5行まで）
        while (this.logTexts.length > 5) {
            const oldText = this.logTexts.shift();
            oldText.destroy();
        }

        // ログの位置を更新
        this.logTexts.forEach((text, index) => {
            text.setY(index * 14);
        });
    }

    onBattleEnd(isVictory) {
        // リボルバーアニメーション破棄
        if (this.revolverAnimation) {
            this.revolverAnimation.destroy();
            this.revolverAnimation = null;
        }

        if (isVictory) {
            // 勝利演出
            this.showVictoryEffect();

            // ステージ8クリアで終了、それ以外は報酬画面へ
            if (GameState.currentStage >= GAME_CONFIG.TOTAL_STAGES) {
                this.time.delayedCall(1500, () => {
                    this.scene.start('ResultScene', { victory: true });
                });
            } else {
                this.time.delayedCall(1500, () => {
                    // 報酬画面へ（SP獲得とスキル選択はRewardSceneで処理）
                    this.scene.start('RewardScene');
                });
            }
        } else {
            // 敗北演出
            this.showDefeatEffect();

            this.time.delayedCall(1500, () => {
                this.scene.start('GameOverScene');
            });
        }
    }

    showVictoryEffect() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        const victoryText = this.add.text(width / 2, height / 2, '勝利！', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#ffff44',
            fontStyle: 'bold',
            stroke: '#886600',
            strokeThickness: 4
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: victoryText,
            alpha: 1,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            repeat: 1,
            ease: 'Bounce.easeOut'
        });
    }

    showDefeatEffect() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        const defeatText = this.add.text(width / 2, height / 2, '敗北...', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#ff4444',
            fontStyle: 'bold',
            stroke: '#660000',
            strokeThickness: 4
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: defeatText,
            alpha: 1,
            duration: 500,
            ease: 'Power2'
        });
    }
}
