// AbilitySetScene.js - アビリティ編成画面

class AbilitySetScene extends Phaser.Scene {
    constructor() {
        super({ key: 'AbilitySetScene' });
    }

    init() {
        this.selectedCharIndex = 0;
        this.selectedAbilitySlot = null;
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x2a2a4e, 0x2a2a4e, 1);
        bg.fillRect(0, 0, width, height);

        // タイトル
        this.add.text(width / 2, 30, 'アビリティ編成', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // パーティ表示（キャラ選択用）
        this.createPartyDisplay();

        // 選択中キャラのアビリティスロット
        this.createAbilitySlots();

        // 所持アビリティブック
        this.createAbilityBookList();

        // 編成完了ボタン
        createButton(
            this,
            width / 2,
            height - 50,
            '編成完了',
            () => this.confirmAndStart(),
            180,
            45
        );

        // 説明テキスト
        this.add.text(width / 2, height - 95, '※スロット1は固有アビリティ（変更不可）', {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);
    }

    createPartyDisplay() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const startX = width / 2 - 200;
        const y = 80;

        this.add.text(width / 2, y - 15, '【パーティ】（タップでキャラ選択）', {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        this.partyButtons = [];

        GameState.party.forEach((character, index) => {
            const x = startX + index * 85;
            const btn = this.createPartyButton(x, y, character, index);
            this.partyButtons.push(btn);
        });

        this.updatePartySelection();
    }

    createPartyButton(x, y, character, index) {
        const container = this.add.container(x, y);
        const btnWidth = 75;
        const btnHeight = 70;

        // 背景
        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 6);
        bg.lineStyle(2, getElementColor(character.element), 1);
        bg.strokeRoundedRect(0, 0, btnWidth, btnHeight, 6);

        // キャラアイコン
        const iconBg = this.add.graphics();
        iconBg.fillStyle(getElementColor(character.element), 1);
        iconBg.fillRect(btnWidth / 2 - 15, 5, 30, 30);

        // キャラ名
        const nameText = this.add.text(btnWidth / 2, 45, character.name, {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // 属性
        const elementText = this.add.text(btnWidth - 10, 5, getElementEmoji(character.element), {
            fontSize: '10px'
        }).setOrigin(0.5);

        container.add([bg, iconBg, nameText, elementText]);
        container.bg = bg;
        container.character = character;
        container.charIndex = index;

        container.setSize(btnWidth, btnHeight);
        container.setInteractive({ useHandCursor: true });

        container.on('pointerup', () => {
            this.selectedCharIndex = index;
            this.updatePartySelection();
            this.updateAbilitySlots();
        });

        return container;
    }

    updatePartySelection() {
        this.partyButtons.forEach((btn, index) => {
            const btnWidth = 75;
            const btnHeight = 70;
            const character = btn.character;

            btn.bg.clear();
            if (index === this.selectedCharIndex) {
                btn.bg.fillStyle(0x445577, 1);
                btn.bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 6);
                btn.bg.lineStyle(3, 0x66aaff, 1);
            } else {
                btn.bg.fillStyle(0x333344, 1);
                btn.bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 6);
                btn.bg.lineStyle(2, getElementColor(character.element), 1);
            }
            btn.bg.strokeRoundedRect(0, 0, btnWidth, btnHeight, 6);
        });
    }

    createAbilitySlots() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const y = 200;

        this.add.text(width / 2, y - 20, '【アビリティスロット】', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        this.abilitySlotContainers = [];
        const startX = width / 2 - 150;

        for (let i = 0; i < GAME_CONFIG.ABILITY_SLOT_COUNT; i++) {
            const x = startX + i * 110;
            const slot = this.createAbilitySlot(x, y, i);
            this.abilitySlotContainers.push(slot);
        }

        this.updateAbilitySlots();
    }

    createAbilitySlot(x, y, slotIndex) {
        const container = this.add.container(x, y);
        const slotWidth = 100;
        const slotHeight = 80;

        // 背景
        const bg = this.add.graphics();
        container.add(bg);

        // スロットラベル
        const labelText = slotIndex === 0 ? '固有' : `スロット${slotIndex + 1}`;
        const label = this.add.text(slotWidth / 2, -10, labelText, {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: slotIndex === 0 ? '#ffaa44' : '#aaaaaa'
        }).setOrigin(0.5);
        container.add(label);

        // 内容テキスト（後で更新）
        const contentText = this.add.text(slotWidth / 2, slotHeight / 2, '', {
            fontSize: '11px',
            fontFamily: 'Arial',
            color: '#ffffff',
            wordWrap: { width: slotWidth - 10 },
            align: 'center'
        }).setOrigin(0.5);
        container.add(contentText);

        container.bg = bg;
        container.contentText = contentText;
        container.slotIndex = slotIndex;

        // スロット0（固有）以外はインタラクティブ
        if (slotIndex > 0) {
            container.setSize(slotWidth, slotHeight);
            container.setInteractive({ useHandCursor: true });

            container.on('pointerup', () => {
                this.selectedAbilitySlot = slotIndex;
                this.updateAbilitySlots();
            });
        }

        return container;
    }

    updateAbilitySlots() {
        const character = GameState.party[this.selectedCharIndex];
        if (!character) return;

        this.abilitySlotContainers.forEach((container, index) => {
            const slotWidth = 100;
            const slotHeight = 80;
            const ability = character.abilitySlots[index];

            container.bg.clear();

            if (index === 0) {
                // 固有スロット
                container.bg.fillStyle(0x554422, 1);
                container.bg.fillRoundedRect(0, 0, slotWidth, slotHeight, 6);
                container.bg.lineStyle(2, 0xffaa44, 1);
            } else if (index === this.selectedAbilitySlot) {
                // 選択中
                container.bg.fillStyle(0x445566, 1);
                container.bg.fillRoundedRect(0, 0, slotWidth, slotHeight, 6);
                container.bg.lineStyle(3, 0x66aaff, 1);
            } else {
                container.bg.fillStyle(0x333344, 1);
                container.bg.fillRoundedRect(0, 0, slotWidth, slotHeight, 6);
                container.bg.lineStyle(2, 0x556677, 1);
            }
            container.bg.strokeRoundedRect(0, 0, slotWidth, slotHeight, 6);

            if (ability) {
                container.contentText.setText(ability.name + '\n' + ability.description);
                container.contentText.setColor('#ffffff');
            } else {
                container.contentText.setText('空き');
                container.contentText.setColor('#666666');
            }
        });
    }

    createAbilityBookList() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        this.add.text(width / 2, 310, '【所持アビリティブック】', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        this.abilityBookContainer = this.add.container(0, 330);
        this.updateAbilityBookList();
    }

    updateAbilityBookList() {
        const width = GAME_CONFIG.SCREEN_WIDTH;

        // 既存のアイテムをクリア
        this.abilityBookContainer.removeAll(true);

        const unusedBooks = GameState.abilityBooks.filter(book => !book.isUsed);

        if (unusedBooks.length === 0) {
            const noBookText = this.add.text(width / 2, 20, 'アビリティブックがありません', {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#666666'
            }).setOrigin(0.5);
            this.abilityBookContainer.add(noBookText);
            return;
        }

        const startX = 50;
        const cardWidth = 100;
        const cardHeight = 70;
        const gap = 10;
        const cols = 7;

        unusedBooks.forEach((book, index) => {
            const row = Math.floor(index / cols);
            const col = index % cols;
            const x = startX + col * (cardWidth + gap);
            const y = row * (cardHeight + gap);

            const card = this.createAbilityBookCard(x, y, book);
            this.abilityBookContainer.add(card);
        });
    }

    createAbilityBookCard(x, y, book) {
        const container = this.add.container(x, y);
        const cardWidth = 95;
        const cardHeight = 65;
        const ability = book.ability;

        // 背景
        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
        bg.lineStyle(2, getRarityColor(ability.rarity), 1);
        bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);

        // アビリティ名
        const nameText = this.add.text(cardWidth / 2, 15, ability.name, {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // 効果
        const descText = this.add.text(cardWidth / 2, 35, ability.description, {
            fontSize: '9px',
            fontFamily: 'Arial',
            color: '#aaaaaa',
            wordWrap: { width: cardWidth - 10 },
            align: 'center'
        }).setOrigin(0.5);

        // レアリティ
        const rarityText = this.add.text(cardWidth / 2, 55, rarityToStars(ability.rarity), {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#' + getRarityColor(ability.rarity).toString(16).padStart(6, '0')
        }).setOrigin(0.5);

        container.add([bg, nameText, descText, rarityText]);

        container.setSize(cardWidth, cardHeight);
        container.setInteractive({ useHandCursor: true });
        container.book = book;

        container.on('pointerup', () => this.equipAbility(book));

        container.on('pointerover', () => {
            bg.clear();
            bg.fillStyle(0x445566, 1);
            bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
            bg.lineStyle(2, getRarityColor(ability.rarity), 1);
            bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);
        });

        container.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x333344, 1);
            bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 6);
            bg.lineStyle(2, getRarityColor(ability.rarity), 1);
            bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 6);
        });

        return container;
    }

    equipAbility(book) {
        if (this.selectedAbilitySlot === null || this.selectedAbilitySlot === 0) {
            return;
        }

        const character = GameState.party[this.selectedCharIndex];
        if (!character) return;

        // アビリティをセット
        const ability = book.use();
        if (ability) {
            character.setAbility(this.selectedAbilitySlot, ability);
            this.updateAbilitySlots();
            this.updateAbilityBookList();
        }
    }

    confirmAndStart() {
        // 全キャラクターにアビリティを適用
        GameState.party.forEach(character => {
            character.applyAbilities();
        });

        // バトル画面へ
        this.scene.start('BattleScene');
    }
}
