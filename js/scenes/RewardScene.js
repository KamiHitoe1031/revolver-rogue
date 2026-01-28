// RewardScene.js - 報酬選択画面

class RewardScene extends Phaser.Scene {
    constructor() {
        super({ key: 'RewardScene' });
    }

    init() {
        this.selectedSkill = null;
        this.skillChoices = [];
        this.skillCards = [];
    }

    create() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        // 背景
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x2a2a4e, 0x2a2a4e, 1);
        bg.fillRect(0, 0, width, height);

        // タイトル
        this.add.text(width / 2, 40, '報酬選択', {
            fontSize: '32px',
            fontFamily: 'Arial',
            color: '#ffff44',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // ステージクリア表示
        this.add.text(width / 2, 80, `ステージ ${GameState.currentStage} クリア！`, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#88ff88'
        }).setOrigin(0.5);

        // SP獲得表示
        const earnedSP = 3 + GameState.currentStage;
        GameState.skillPoints += earnedSP;

        this.add.text(width / 2, 110, `SP +${earnedSP} 獲得！（合計: ${GameState.skillPoints} SP）`, {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#44ff44'
        }).setOrigin(0.5);

        // スキル3択を生成
        this.generateSkillChoices();

        // スキル選択UI
        this.add.text(width / 2, 155, '【スキルを1つ選択してください】', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        this.displaySkillChoices();

        // スキップボタン
        createButton(
            this,
            width / 2,
            height - 120,
            'スキップ',
            () => this.skipSkill(),
            150,
            40
        );

        // 次へボタン（選択後に有効化）
        this.nextButton = createButton(
            this,
            width / 2,
            height - 60,
            'スキル編成へ',
            () => this.goToSkillEdit(),
            200,
            50
        );
    }

    generateSkillChoices() {
        const skillsData = this.registry.get('skillsData') || [];
        if (skillsData.length === 0) return;

        // レアリティ重み付け（ステージが進むほど良いスキルが出やすい）
        const stageBonus = Math.min(GameState.currentStage * 0.02, 0.15);

        // 3つのスキルを選択
        const shuffled = shuffleArray([...skillsData]);
        this.skillChoices = [];

        for (let i = 0; i < Math.min(3, shuffled.length); i++) {
            const skillData = shuffled[i];
            const skill = new Skill(skillData);
            this.skillChoices.push(skill);
        }
    }

    displaySkillChoices() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const startX = width / 2 - 260;
        const y = 320;

        this.skillChoices.forEach((skill, index) => {
            const x = startX + index * 180;
            const card = this.createSkillCard(x, y, skill, index);
            this.skillCards.push(card);
        });
    }

    createSkillCard(x, y, skill, index) {
        const cardWidth = 160;
        const cardHeight = 220;
        // コンテナ位置を左上基点に変換（ヒットエリアと描画を一致させる）
        const container = this.add.container(x - cardWidth / 2, y - cardHeight / 2);

        // カード背景（(0,0)から描画）
        const bg = this.add.graphics();
        bg.fillStyle(0x333344, 1);
        bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 10);
        bg.lineStyle(3, getRarityColor(skill.rarity), 1);
        bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 10);

        // 属性アイコン背景
        const elementBg = this.add.graphics();
        elementBg.fillStyle(getElementColor(skill.element), 1);
        elementBg.fillCircle(cardWidth / 2, 50, 30);

        // 属性アイコン
        const elementIcon = this.add.text(cardWidth / 2, 50, getElementEmoji(skill.element), {
            fontSize: '28px'
        }).setOrigin(0.5);

        // スキル名
        const nameText = this.add.text(cardWidth / 2, 90, skill.name, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // タイプ表示
        const typeNames = {
            attack_single: '攻撃・単体',
            attack_all: '攻撃・全体',
            heal_single: '回復・単体',
            heal_all: '回復・全体',
            status: '状態異常',
            buff: 'バフ',
            debuff: 'デバフ'
        };
        const typeText = this.add.text(cardWidth / 2, 115, typeNames[skill.type] || skill.type, {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#88aaff'
        }).setOrigin(0.5);

        // 威力表示
        let powerText = '';
        if (skill.basePower > 0) {
            powerText = `威力: ${skill.basePower}%`;
        }
        const powerDisplay = this.add.text(cardWidth / 2, 135, powerText, {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#ffaa44'
        }).setOrigin(0.5);

        // 説明文
        const descText = this.add.text(cardWidth / 2, 170, skill.description, {
            fontSize: '11px',
            fontFamily: 'Arial',
            color: '#aaaaaa',
            wordWrap: { width: cardWidth - 20 },
            align: 'center'
        }).setOrigin(0.5);

        // レアリティ
        const rarityText = this.add.text(cardWidth / 2, cardHeight - 25, rarityToStars(skill.rarity), {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#' + getRarityColor(skill.rarity).toString(16).padStart(6, '0')
        }).setOrigin(0.5);

        container.add([bg, elementBg, elementIcon, nameText, typeText, powerDisplay, descText, rarityText]);

        // インタラクティブ設定
        container.setSize(cardWidth, cardHeight);
        container.setInteractive({ useHandCursor: true });
        container.skill = skill;
        container.bg = bg;
        container.isSelected = false;
        container.cardWidth = cardWidth;
        container.cardHeight = cardHeight;

        container.on('pointerup', () => this.selectSkill(container));

        container.on('pointerover', () => {
            if (!container.isSelected) {
                container.setScale(1.05);
            }
        });

        container.on('pointerout', () => {
            if (!container.isSelected) {
                container.setScale(1);
            }
        });

        return container;
    }

    selectSkill(selectedCard) {
        // 他のカードの選択を解除
        this.skillCards.forEach(card => {
            card.isSelected = false;
            card.setScale(1);
            card.bg.clear();
            card.bg.fillStyle(0x333344, 1);
            card.bg.fillRoundedRect(0, 0, card.cardWidth, card.cardHeight, 10);
            card.bg.lineStyle(3, getRarityColor(card.skill.rarity), 1);
            card.bg.strokeRoundedRect(0, 0, card.cardWidth, card.cardHeight, 10);
        });

        // 選択したカードをハイライト
        selectedCard.isSelected = true;
        selectedCard.setScale(1.08);
        selectedCard.bg.clear();
        selectedCard.bg.fillStyle(0x445566, 1);
        selectedCard.bg.fillRoundedRect(0, 0, selectedCard.cardWidth, selectedCard.cardHeight, 10);
        selectedCard.bg.lineStyle(4, 0x66ff66, 1);
        selectedCard.bg.strokeRoundedRect(0, 0, selectedCard.cardWidth, selectedCard.cardHeight, 10);

        this.selectedSkill = selectedCard.skill;
    }

    skipSkill() {
        this.selectedSkill = null;
        this.goToSkillEdit();
    }

    goToSkillEdit() {
        // 選択したスキルを所持スキルに追加
        if (this.selectedSkill) {
            GameState.acquiredSkills.push(this.selectedSkill.clone());
        }

        // スキル編成画面へ
        this.scene.start('SkillEditScene');
    }
}
