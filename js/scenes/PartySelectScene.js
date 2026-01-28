// PartySelectScene.js - パーティ編成画面

class PartySelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PartySelectScene' });
    }

    init() {
        this.selectedCharacters = [];
        this.characterCards = [];
        this.partySlots = [];
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x2a2a4e, 0x2a2a4e, 1);
        bg.fillRect(0, 0, width, height);

        // タイトル
        this.add.text(width / 2, 30, 'パーティ編成', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // ガチャ結果からキャラクターを取得
        const characters = GachaManager.extractCharacters(GameState.gachaResults);
        GameState.abilityBooks = GachaManager.extractAbilityBooks(GameState.gachaResults);

        // パーティスロットを表示
        this.createPartySlots();

        // 所持キャラクターを表示
        this.createCharacterList(characters);

        // 選択数表示
        this.countText = this.add.text(width / 2, 65, '選択中: 0/5', {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        // 編成完了ボタン
        this.confirmButton = createButton(
            this,
            width / 2,
            height - 50,
            '編成完了',
            () => this.confirmParty(),
            180,
            45
        );
        this.confirmButton.setAlpha(0.5);
    }

    createPartySlots() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const startX = width / 2 - 200;
        const y = 120;
        const slotWidth = 80;
        const gap = 10;

        this.add.text(width / 2, y - 20, '【パーティ】', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        for (let i = 0; i < GAME_CONFIG.PARTY_SIZE; i++) {
            const x = startX + i * (slotWidth + gap);
            const slot = this.createPartySlot(x, y, i);
            this.partySlots.push(slot);
        }
    }

    createPartySlot(x, y, index) {
        const container = this.add.container(x, y);
        const slotWidth = 75;
        const slotHeight = 90;

        // スロット背景
        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(0, 0, slotWidth, slotHeight, 6);
        bg.lineStyle(2, 0x556677, 1);
        bg.strokeRoundedRect(0, 0, slotWidth, slotHeight, 6);

        // スロット番号
        const numText = this.add.text(slotWidth / 2, slotHeight / 2, String(index + 1), {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#555555'
        }).setOrigin(0.5);

        container.add([bg, numText]);
        container.slotIndex = index;
        container.character = null;
        container.bg = bg;
        container.numText = numText;
        container.charDisplay = null;

        return container;
    }

    createCharacterList(characters) {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        this.add.text(width / 2, 230, '【所持キャラクター】', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        // スクロール可能なコンテナ
        const startX = 50;
        const startY = 260;
        const cardWidth = 90;
        const cardHeight = 120;
        const gap = 10;
        const cols = 7;

        characters.forEach((character, index) => {
            const row = Math.floor(index / cols);
            const col = index % cols;
            const x = startX + col * (cardWidth + gap);
            const y = startY + row * (cardHeight + gap);

            const card = this.createCharacterCard(x, y, character, index);
            this.characterCards.push(card);
        });
    }

    createCharacterCard(x, y, character, index) {
        const cardWidth = 85;
        const cardHeight = 110;
        const container = this.add.container(x, y);

        // カード背景
        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
        bg.lineStyle(2, getRarityColor(character.rarity), 1);
        bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);

        // キャラ画像（プレースホルダー）
        const charBg = this.add.graphics();
        charBg.fillStyle(getElementColor(character.element), 1);
        charBg.fillRect(cardWidth / 2 - 20, 8, 40, 40);

        // 属性アイコン
        const elementIcon = this.add.text(cardWidth - 12, 8, getElementEmoji(character.element), {
            fontSize: '12px'
        }).setOrigin(0.5);

        // キャラ名
        const nameText = this.add.text(cardWidth / 2, 60, character.name, {
            fontSize: '11px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // レアリティ
        const rarityText = this.add.text(cardWidth / 2, 78, rarityToStars(character.rarity), {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#' + getRarityColor(character.rarity).toString(16).padStart(6, '0')
        }).setOrigin(0.5);

        // ステータス概要
        const statsText = this.add.text(cardWidth / 2, 95, `HP${character.baseHp} ATK${character.baseAtk}`, {
            fontSize: '8px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        container.add([bg, charBg, elementIcon, nameText, rarityText, statsText]);

        // インタラクティブ設定
        container.setSize(cardWidth, cardHeight);
        container.setInteractive({ useHandCursor: true });

        container.character = character;
        container.bg = bg;
        container.isSelected = false;

        container.on('pointerup', () => this.toggleCharacterSelection(container));

        container.on('pointerover', () => {
            if (!container.isSelected) {
                bg.clear();
                bg.fillStyle(0x445566, 1);
                bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
                bg.lineStyle(2, getRarityColor(character.rarity), 1);
                bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);
            }
        });

        container.on('pointerout', () => {
            if (!container.isSelected) {
                bg.clear();
                bg.fillStyle(0x333344, 1);
                bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
                bg.lineStyle(2, getRarityColor(character.rarity), 1);
                bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);
            }
        });

        return container;
    }

    toggleCharacterSelection(card) {
        const character = card.character;
        const cardWidth = 85;
        const cardHeight = 110;

        if (card.isSelected) {
            // 選択解除
            card.isSelected = false;
            this.selectedCharacters = this.selectedCharacters.filter(c => c !== character);

            card.bg.clear();
            card.bg.fillStyle(0x333344, 1);
            card.bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
            card.bg.lineStyle(2, getRarityColor(character.rarity), 1);
            card.bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);
        } else {
            // 5体まで選択可能
            if (this.selectedCharacters.length >= GAME_CONFIG.PARTY_SIZE) {
                return;
            }

            card.isSelected = true;
            this.selectedCharacters.push(character);

            card.bg.clear();
            card.bg.fillStyle(0x44aa44, 1);
            card.bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
            card.bg.lineStyle(3, 0x66ff66, 1);
            card.bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);
        }

        this.updatePartySlots();
        this.updateUI();
    }

    updatePartySlots() {
        // パーティスロットを更新
        this.partySlots.forEach((slot, index) => {
            const slotWidth = 75;
            const slotHeight = 90;

            // 既存のキャラ表示をクリア
            if (slot.charDisplay) {
                slot.charDisplay.destroy();
                slot.charDisplay = null;
            }

            const character = this.selectedCharacters[index];
            if (character) {
                slot.numText.setVisible(false);

                // キャラ画像を表示
                const charBg = this.add.graphics();
                charBg.fillStyle(getElementColor(character.element), 1);
                charBg.fillRect(slotWidth / 2 - 20, 10, 40, 40);

                const nameText = this.add.text(slotWidth / 2, 60, character.name, {
                    fontSize: '10px',
                    fontFamily: 'Arial',
                    color: '#ffffff'
                }).setOrigin(0.5);

                const elementText = this.add.text(slotWidth - 10, 5, getElementEmoji(character.element), {
                    fontSize: '12px'
                }).setOrigin(0.5);

                const container = this.add.container(0, 0, [charBg, nameText, elementText]);
                slot.add(container);
                slot.charDisplay = container;
                slot.character = character;

                slot.bg.clear();
                slot.bg.fillStyle(0x334455, 1);
                slot.bg.fillRoundedRect(0, 0, slotWidth, slotHeight, 6);
                slot.bg.lineStyle(2, 0x66aaff, 1);
                slot.bg.strokeRoundedRect(0, 0, slotWidth, slotHeight, 6);
            } else {
                slot.numText.setVisible(true);
                slot.character = null;

                slot.bg.clear();
                slot.bg.fillStyle(0x333344, 1);
                slot.bg.fillRoundedRect(0, 0, slotWidth, slotHeight, 6);
                slot.bg.lineStyle(2, 0x556677, 1);
                slot.bg.strokeRoundedRect(0, 0, slotWidth, slotHeight, 6);
            }
        });
    }

    updateUI() {
        const count = this.selectedCharacters.length;
        this.countText.setText(`選択中: ${count}/5`);

        if (count === GAME_CONFIG.PARTY_SIZE) {
            this.confirmButton.setAlpha(1);
        } else {
            this.confirmButton.setAlpha(0.5);
        }
    }

    confirmParty() {
        if (this.selectedCharacters.length !== GAME_CONFIG.PARTY_SIZE) {
            return;
        }

        // パーティを保存
        GameState.party = this.selectedCharacters.map(c => c.clone());

        // アビリティ編成画面へ
        this.scene.start('AbilitySetScene');
    }
}
