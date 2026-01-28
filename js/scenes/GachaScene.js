// GachaScene.js - ガチャ画面

class GachaScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GachaScene' });
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x2a2a4e, 0x2a2a4e, 1);
        bg.fillRect(0, 0, width, height);

        // タイトル
        this.add.text(width / 2, 50, '無料10連ガチャ', {
            fontSize: '32px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // 説明テキスト
        this.add.text(width / 2, 100, 'キャラクターとアビリティを獲得しよう！', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        this.add.text(width / 2, 130, 'キャラクター(70%) / アビリティ(30%)', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        // レアリティ確率表示
        this.add.text(width / 2, 160, 'SSR: 5%  /  SR: 25%  /  R: 70%', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        // ガチャを引くボタン（大きく目立つ）
        this.pullButton = createButton(
            this,
            width / 2,
            height / 2 + 20,
            '10連ガチャを引く！',
            () => this.startGacha(),
            280,
            70
        );

        // ボタンのパルスアニメーション
        this.tweens.add({
            targets: this.pullButton,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // 結果表示用コンテナ（最初は非表示）
        this.resultContainer = this.add.container(0, 0);
        this.resultContainer.setVisible(false);
    }

    startGacha() {
        // ボタンを消す
        this.pullButton.destroy();

        // ガチャ演出
        this.showGachaAnimation(() => {
            this.performGacha();
        });
    }

    showGachaAnimation(onComplete) {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 画面フラッシュ
        const flash = this.add.graphics();
        flash.fillStyle(0xffffff, 0.8);
        flash.fillRect(0, 0, width, height);

        // 演出テキスト
        const gachaText = this.add.text(width / 2, height / 2, '✨ ガチャ実行中... ✨', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#ffff44',
            fontStyle: 'bold'
        }).setOrigin(0.5).setAlpha(0);

        // フラッシュ→テキスト表示→結果
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 300,
            onComplete: () => flash.destroy()
        });

        this.tweens.add({
            targets: gachaText,
            alpha: 1,
            duration: 300,
            delay: 100,
            onComplete: () => {
                this.tweens.add({
                    targets: gachaText,
                    alpha: 0,
                    duration: 300,
                    delay: 500,
                    onComplete: () => {
                        gachaText.destroy();
                        if (onComplete) onComplete();
                    }
                });
            }
        });
    }

    performGacha() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // マスターデータを取得
        const charactersData = this.registry.get('charactersData') || [];
        const abilitiesData = this.registry.get('abilitiesData') || [];

        // ガチャマネージャーを作成
        const gachaManager = new GachaManager(charactersData, abilitiesData);

        // ガチャ実行
        let results = gachaManager.performGacha(GAME_CONFIG.GACHA_PULL_COUNT);

        // 結果が空の場合のフォールバック（最低限キャラ5体を保証）
        if (results.filter(r => r.type === 'character').length < GAME_CONFIG.PARTY_SIZE) {
            console.warn('ガチャ結果のキャラが不足。フォールバック生成を実行');
            results = this.generateFallbackResults(charactersData, abilitiesData);
        }

        GameState.gachaResults = results;

        // タイトルを変更
        this.add.text(width / 2, 40, '10連ガチャ結果', {
            fontSize: '32px',
            fontFamily: 'Arial',
            color: '#ffff44',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // 結果を表示
        this.displayResults(results);
    }

    // フォールバック結果生成（最低5キャラ保証）
    generateFallbackResults(charactersData, abilitiesData) {
        const results = [];
        const shuffledChars = shuffleArray([...charactersData]);

        // 最低7キャラ + 3アビリティ
        for (let i = 0; i < Math.min(7, shuffledChars.length); i++) {
            const charData = shuffledChars[i];
            results.push({
                type: 'character',
                rarity: charData.rarity,
                item: new Character(charData)
            });
        }

        const shuffledAbs = shuffleArray([...abilitiesData]);
        for (let i = 0; i < Math.min(3, shuffledAbs.length); i++) {
            const abData = shuffledAbs[i];
            results.push({
                type: 'ability',
                rarity: abData.rarity,
                item: new AbilityBook(abData)
            });
        }

        return results;
    }

    displayResults(results) {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 結果カードを配置（2行5列）
        const cols = 5;
        const cardWidth = 130;
        const cardHeight = 160;
        const gapX = 10;
        const gapY = 20;
        const totalWidth = cols * cardWidth + (cols - 1) * gapX;
        const startX = (width - totalWidth) / 2 + cardWidth / 2;
        const startY = 130;

        results.forEach((result, index) => {
            const row = Math.floor(index / cols);
            const col = index % cols;
            const x = startX + col * (cardWidth + gapX);
            const y = startY + row * (cardHeight + gapY);

            this.createResultCard(x, y, result, index);
        });

        // 統計表示
        this.displayStats(results);

        // 確認ボタン
        createButton(
            this,
            width / 2,
            height - 50,
            '確認して次へ',
            () => this.goToPartySelect(),
            200,
            50
        );
    }

    createResultCard(x, y, result, index) {
        const cardWidth = 120;
        const cardHeight = 150;
        const container = this.add.container(x, y);

        // カード背景
        const bg = this.add.graphics();
        const rarityColor = getRarityColor(result.rarity);
        bg.fillStyle(0x222233, 1);
        bg.fillRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);
        bg.lineStyle(3, rarityColor, 1);
        bg.strokeRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);

        container.add(bg);

        if (result.type === 'character') {
            const character = result.item;

            // キャラ画像（プレースホルダー）
            const charBg = this.add.graphics();
            charBg.fillStyle(getElementColor(character.element), 1);
            charBg.fillRect(-25, -cardHeight / 2 + 15, 50, 50);
            container.add(charBg);

            // 属性アイコン
            const elementIcon = this.add.text(cardWidth / 2 - 15, -cardHeight / 2 + 10, getElementEmoji(character.element), {
                fontSize: '16px'
            }).setOrigin(0.5);
            container.add(elementIcon);

            // キャラ名
            const nameText = this.add.text(0, 10, character.name, {
                fontSize: '12px',
                fontFamily: 'Arial',
                color: '#ffffff',
                fontStyle: 'bold'
            }).setOrigin(0.5);
            container.add(nameText);

            // タイプ表示
            const typeText = this.add.text(0, 28, 'キャラクター', {
                fontSize: '10px',
                fontFamily: 'Arial',
                color: '#88aaff'
            }).setOrigin(0.5);
            container.add(typeText);

            // レアリティ
            const rarityText = this.add.text(0, 50, rarityToStars(result.rarity), {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#' + rarityColor.toString(16).padStart(6, '0')
            }).setOrigin(0.5);
            container.add(rarityText);

        } else {
            // アビリティブックカード
            const abilityBook = result.item;
            const ability = abilityBook.ability;

            // アビリティアイコン背景
            const iconBg = this.add.graphics();
            iconBg.fillStyle(0x44aaff, 1);
            iconBg.fillRect(-25, -cardHeight / 2 + 15, 50, 50);
            container.add(iconBg);

            // 本のアイコン
            const bookIcon = this.add.text(0, -cardHeight / 2 + 40, '📖', {
                fontSize: '24px'
            }).setOrigin(0.5);
            container.add(bookIcon);

            // アビリティ名
            const nameText = this.add.text(0, 10, ability.name, {
                fontSize: '11px',
                fontFamily: 'Arial',
                color: '#ffffff',
                fontStyle: 'bold',
                wordWrap: { width: cardWidth - 10 },
                align: 'center'
            }).setOrigin(0.5);
            container.add(nameText);

            // タイプ表示
            const typeText = this.add.text(0, 28, 'アビリティ', {
                fontSize: '10px',
                fontFamily: 'Arial',
                color: '#ffaa44'
            }).setOrigin(0.5);
            container.add(typeText);

            // レアリティ
            const rarityText = this.add.text(0, 50, rarityToStars(result.rarity), {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#' + rarityColor.toString(16).padStart(6, '0')
            }).setOrigin(0.5);
            container.add(rarityText);
        }

        // 出現アニメーション
        container.setAlpha(0);
        container.setScale(0.5);
        this.tweens.add({
            targets: container,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            delay: index * 100,
            ease: 'Back.easeOut'
        });
    }

    displayStats(results) {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        const stats = {
            characters: results.filter(r => r.type === 'character').length,
            abilities: results.filter(r => r.type === 'ability').length,
            SSR: results.filter(r => r.rarity === 'SSR').length,
            SR: results.filter(r => r.rarity === 'SR').length,
            R: results.filter(r => r.rarity === 'R').length
        };

        const statsText = `キャラ: ${stats.characters}  アビリティ: ${stats.abilities}  |  SSR: ${stats.SSR}  SR: ${stats.SR}  R: ${stats.R}`;
        this.add.text(width / 2, height - 100, statsText, {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);
    }

    goToPartySelect() {
        this.scene.start('PartySelectScene');
    }
}
