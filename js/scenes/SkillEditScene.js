// SkillEditScene.js - スキル編成・強化画面

class SkillEditScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SkillEditScene' });
    }

    init() {
        this.selectedCharIndex = 0;
        this.selectedSlotIndex = null;
        this.selectedInventorySkill = null;
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x2a2a4e, 0x2a2a4e, 1);
        bg.fillRect(0, 0, width, height);

        // タイトル
        this.add.text(width / 2, 25, 'スキル編成・強化', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // SP表示
        this.spText = this.add.text(width - 100, 25, `SP: ${GameState.skillPoints}`, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#44ff44',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // パーティキャラ選択
        this.createPartySelector();

        // 選択キャラのスキルスロット
        this.createSkillSlots();

        // 所持スキル一覧
        this.createSkillInventory();

        // 操作説明
        this.add.text(width / 2, height - 90, 'スロットをタップ → 所持スキルをタップでセット / スロットの「強化」でレベルアップ', {
            fontSize: '11px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        // 次へボタン
        createButton(
            this,
            width / 2,
            height - 45,
            '次のステージへ',
            () => this.goToNextStage(),
            200,
            45
        );
    }

    createPartySelector() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const startX = width / 2 - 180;
        const y = 70;

        this.add.text(width / 2, y - 15, '【キャラ選択】', {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        this.partyButtons = [];

        GameState.party.forEach((character, index) => {
            const x = startX + index * 75;
            const btn = this.createPartyButton(x, y, character, index);
            this.partyButtons.push(btn);
        });

        this.updatePartySelection();
    }

    createPartyButton(x, y, character, index) {
        const container = this.add.container(x, y);
        const btnWidth = 65;
        const btnHeight = 55;

        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 5);

        const iconBg = this.add.graphics();
        iconBg.fillStyle(getElementColor(character.element), 1);
        iconBg.fillRect(btnWidth / 2 - 12, 5, 24, 24);

        const nameText = this.add.text(btnWidth / 2, 38, character.name, {
            fontSize: '9px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        const elementText = this.add.text(btnWidth - 8, 5, getElementEmoji(character.element), {
            fontSize: '10px'
        }).setOrigin(0.5);

        container.add([bg, iconBg, nameText, elementText]);
        container.bg = bg;
        container.charIndex = index;

        container.setSize(btnWidth, btnHeight);
        container.setInteractive({ useHandCursor: true });
        container.on('pointerup', () => {
            this.selectedCharIndex = index;
            this.selectedSlotIndex = null;
            this.updatePartySelection();
            this.updateSkillSlots();
        });

        return container;
    }

    updatePartySelection() {
        this.partyButtons.forEach((btn, index) => {
            const btnWidth = 65;
            const btnHeight = 55;
            btn.bg.clear();

            if (index === this.selectedCharIndex) {
                btn.bg.fillStyle(0x445577, 1);
                btn.bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 5);
                btn.bg.lineStyle(2, 0x66aaff, 1);
                btn.bg.strokeRoundedRect(0, 0, btnWidth, btnHeight, 5);
            } else {
                btn.bg.fillStyle(0x333344, 1);
                btn.bg.fillRoundedRect(0, 0, btnWidth, btnHeight, 5);
            }
        });
    }

    createSkillSlots() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const y = 180;

        this.add.text(width / 2, y - 30, '【スキルスロット】（リボルバー）', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#ffaa44'
        }).setOrigin(0.5);

        // 確率表示
        this.add.text(width / 2, y - 12, '同じスキルを複数セットすると発動確率UP（1枠=20%, 2枠=40%...）', {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#666666'
        }).setOrigin(0.5);

        this.skillSlotContainer = this.add.container(0, y);
        this.updateSkillSlots();
    }

    updateSkillSlots() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        this.skillSlotContainer.removeAll(true);

        const character = GameState.party[this.selectedCharIndex];
        if (!character) return;

        const startX = width / 2 - 220;
        const slotWidth = 85;
        const slotHeight = 100;

        for (let i = 0; i < GAME_CONFIG.SKILL_SLOT_COUNT; i++) {
            const x = startX + i * 90;
            const skill = character.skillSlots[i];

            const container = this.add.container(x, 0);

            // スロット背景
            const bg = this.add.graphics();
            const isSelected = this.selectedSlotIndex === i;

            if (isSelected) {
                bg.fillStyle(0x445566, 1);
                bg.lineStyle(3, 0x66aaff, 1);
            } else {
                bg.fillStyle(0x333344, 1);
                bg.lineStyle(2, 0x556677, 1);
            }
            bg.fillRoundedRect(0, 0, slotWidth, slotHeight, 6);
            bg.strokeRoundedRect(0, 0, slotWidth, slotHeight, 6);

            // スロット番号
            const slotNum = this.add.text(slotWidth / 2, -8, `[${i + 1}]`, {
                fontSize: '10px',
                fontFamily: 'Arial',
                color: '#666666'
            }).setOrigin(0.5);

            container.add([bg, slotNum]);

            if (skill) {
                // スキルアイコン背景
                const iconBg = this.add.graphics();
                iconBg.fillStyle(getElementColor(skill.element), 0.7);
                iconBg.fillRect(slotWidth / 2 - 15, 8, 30, 30);
                container.add(iconBg);

                // スキル名
                const nameText = this.add.text(slotWidth / 2, 48, skill.name, {
                    fontSize: '10px',
                    fontFamily: 'Arial',
                    color: '#ffffff'
                }).setOrigin(0.5);
                container.add(nameText);

                // レベル
                const levelText = this.add.text(slotWidth / 2, 62, `Lv${skill.level}`, {
                    fontSize: '11px',
                    fontFamily: 'Arial',
                    color: '#ffaa44',
                    fontStyle: 'bold'
                }).setOrigin(0.5);
                container.add(levelText);

                // 強化ボタン（最大レベル未満なら）
                if (skill.level < MAX_SKILL_LEVEL) {
                    const upgradeCost = skill.getUpgradeCost();
                    const canUpgrade = GameState.skillPoints >= upgradeCost;

                    // 左上基点に変換（ヒットエリアと描画を一致させる）
                    const upgradeBtn = this.add.container(slotWidth / 2 - 30, 82 - 9);
                    const upgradeBg = this.add.graphics();
                    upgradeBg.fillStyle(canUpgrade ? 0x44aa44 : 0x444444, 1);
                    upgradeBg.fillRoundedRect(0, 0, 60, 18, 4);

                    const upgradeText = this.add.text(30, 9, `強化(${upgradeCost}SP)`, {
                        fontSize: '9px',
                        fontFamily: 'Arial',
                        color: canUpgrade ? '#ffffff' : '#888888'
                    }).setOrigin(0.5);

                    upgradeBtn.add([upgradeBg, upgradeText]);
                    upgradeBtn.setSize(60, 18);
                    upgradeBtn.setInteractive({ useHandCursor: canUpgrade });

                    if (canUpgrade) {
                        upgradeBtn.on('pointerup', (pointer, localX, localY, event) => {
                            event.stopPropagation();
                            this.upgradeSkill(i);
                        });
                    }

                    container.add(upgradeBtn);
                } else {
                    const maxText = this.add.text(slotWidth / 2, 82, 'MAX', {
                        fontSize: '10px',
                        fontFamily: 'Arial',
                        color: '#ff44ff'
                    }).setOrigin(0.5);
                    container.add(maxText);
                }

                // 解除ボタン
                const removeBtn = this.add.text(slotWidth - 5, 5, '×', {
                    fontSize: '14px',
                    fontFamily: 'Arial',
                    color: '#ff6666'
                }).setOrigin(0.5);
                removeBtn.setInteractive({ useHandCursor: true });
                removeBtn.on('pointerup', (pointer, localX, localY, event) => {
                    event.stopPropagation();
                    this.removeSkillFromSlot(i);
                });
                container.add(removeBtn);
            } else {
                // 空スロット
                const emptyText = this.add.text(slotWidth / 2, slotHeight / 2, '空き\n(通常攻撃)', {
                    fontSize: '10px',
                    fontFamily: 'Arial',
                    color: '#555555',
                    align: 'center'
                }).setOrigin(0.5);
                container.add(emptyText);
            }

            // スロット選択
            container.setSize(slotWidth, slotHeight);
            container.setInteractive({ useHandCursor: true });
            container.slotIndex = i;
            container.on('pointerup', () => {
                this.selectedSlotIndex = i;
                this.updateSkillSlots();
            });

            this.skillSlotContainer.add(container);
        }
    }

    createSkillInventory() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        this.add.text(width / 2, 310, '【所持スキル】', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);

        this.inventoryContainer = this.add.container(0, 330);
        this.updateSkillInventory();
    }

    updateSkillInventory() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        this.inventoryContainer.removeAll(true);

        if (GameState.acquiredSkills.length === 0) {
            const noSkillText = this.add.text(width / 2, 30, 'スキルがありません', {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#666666'
            }).setOrigin(0.5);
            this.inventoryContainer.add(noSkillText);
            return;
        }

        const startX = 40;
        const cardWidth = 90;
        const cardHeight = 70;
        const gap = 8;
        const cols = 8;

        GameState.acquiredSkills.forEach((skill, index) => {
            const row = Math.floor(index / cols);
            const col = index % cols;
            const x = startX + col * (cardWidth + gap);
            const y = row * (cardHeight + gap);

            const card = this.createInventorySkillCard(x, y, skill, index);
            this.inventoryContainer.add(card);
        });
    }

    createInventorySkillCard(x, y, skill, index) {
        const container = this.add.container(x, y);
        const cardWidth = 85;
        const cardHeight = 65;

        // 背景
        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 5);
        bg.lineStyle(2, getRarityColor(skill.rarity), 1);
        bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 5);

        // 属性アイコン
        const elementBg = this.add.graphics();
        elementBg.fillStyle(getElementColor(skill.element), 0.6);
        elementBg.fillRect(cardWidth - 20, 3, 17, 17);

        const elementText = this.add.text(cardWidth - 11, 11, getElementEmoji(skill.element), {
            fontSize: '10px'
        }).setOrigin(0.5);

        // スキル名
        const nameText = this.add.text(cardWidth / 2, 18, skill.name, {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // レベルと威力
        const infoText = this.add.text(cardWidth / 2, 35, `Lv${skill.level} / ${skill.basePower}%`, {
            fontSize: '9px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        // レアリティ
        const rarityText = this.add.text(cardWidth / 2, 52, rarityToStars(skill.rarity), {
            fontSize: '10px',
            fontFamily: 'Arial',
            color: '#' + getRarityColor(skill.rarity).toString(16).padStart(6, '0')
        }).setOrigin(0.5);

        container.add([bg, elementBg, elementText, nameText, infoText, rarityText]);

        container.setSize(cardWidth, cardHeight);
        container.setInteractive({ useHandCursor: true });
        container.skill = skill;
        container.skillIndex = index;

        container.on('pointerup', () => this.equipSkillToSlot(skill, index));

        container.on('pointerover', () => {
            bg.clear();
            bg.fillStyle(0x445566, 1);
            bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 5);
            bg.lineStyle(2, getRarityColor(skill.rarity), 1);
            bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 5);
        });

        container.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x333344, 1);
            bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 5);
            bg.lineStyle(2, getRarityColor(skill.rarity), 1);
            bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 5);
        });

        return container;
    }

    equipSkillToSlot(skill, inventoryIndex) {
        if (this.selectedSlotIndex === null) {
            // スロット未選択時は最初の空きスロットに入れる
            const character = GameState.party[this.selectedCharIndex];
            const emptySlot = character.skillSlots.findIndex(s => s === null);
            if (emptySlot !== -1) {
                this.selectedSlotIndex = emptySlot;
            } else {
                return; // 空きがない
            }
        }

        const character = GameState.party[this.selectedCharIndex];

        // スキルをクローンしてスロットにセット
        character.skillSlots[this.selectedSlotIndex] = skill.clone();

        // 所持スキルから削除
        GameState.acquiredSkills.splice(inventoryIndex, 1);

        this.selectedSlotIndex = null;
        this.updateSkillSlots();
        this.updateSkillInventory();
    }

    removeSkillFromSlot(slotIndex) {
        const character = GameState.party[this.selectedCharIndex];
        const skill = character.skillSlots[slotIndex];

        if (skill) {
            // 所持スキルに戻す
            GameState.acquiredSkills.push(skill.clone());
            character.skillSlots[slotIndex] = null;

            this.updateSkillSlots();
            this.updateSkillInventory();
        }
    }

    upgradeSkill(slotIndex) {
        const character = GameState.party[this.selectedCharIndex];
        const skill = character.skillSlots[slotIndex];

        if (!skill) return;

        const cost = skill.getUpgradeCost();
        if (GameState.skillPoints < cost) return;
        if (skill.level >= MAX_SKILL_LEVEL) return;

        // SP消費
        GameState.skillPoints -= cost;
        skill.upgrade();

        // UI更新
        this.spText.setText(`SP: ${GameState.skillPoints}`);
        this.updateSkillSlots();

        // 強化エフェクト
        this.showUpgradeEffect(slotIndex);
    }

    showUpgradeEffect(slotIndex) {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const x = width / 2 - 220 + slotIndex * 90 + 42;
        const y = 220;

        const effectText = this.add.text(x, y, 'Lv UP!', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#ffff44',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: effectText,
            y: y - 30,
            alpha: 0,
            duration: 800,
            ease: 'Power2',
            onComplete: () => effectText.destroy()
        });
    }

    goToNextStage() {
        // ステージ進行
        GameState.currentStage++;

        // バトル画面へ
        this.scene.start('BattleScene');
    }
}
