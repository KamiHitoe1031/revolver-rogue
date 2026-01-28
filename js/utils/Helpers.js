// Helpers.js - ユーティリティ関数

// 属性相性倍率を返す関数
function getElementMultiplier(attackElement, defenseElement) {
    if (ELEMENT_ADVANTAGES[attackElement] === defenseElement) {
        return GAME_CONFIG.ELEMENT_ADVANTAGE_MULTIPLIER; // 有利 1.25
    }
    if (ELEMENT_ADVANTAGES[defenseElement] === attackElement) {
        return GAME_CONFIG.ELEMENT_DISADVANTAGE_MULTIPLIER; // 不利 0.75
    }
    return 1.0; // 等倍
}

// 範囲内のランダム整数を返す
function randomRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 配列からランダムに1つ選択
function randomChoice(array) {
    if (!array || array.length === 0) return null;
    return array[Math.floor(Math.random() * array.length)];
}

// 配列をシャッフル（Fisher-Yates）
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// レアリティに応じた色を取得
function getRarityColor(rarity) {
    return RARITY_COLORS[rarity] || 0x888888;
}

// 属性に応じた色を取得
function getElementColor(element) {
    return ELEMENT_COLORS[element] || 0xaaaaaa;
}

// 属性に応じた絵文字を取得
function getElementEmoji(element) {
    return ELEMENT_EMOJI[element] || '⚪';
}

// レアリティ文字列を星に変換
function rarityToStars(rarity) {
    const stars = {
        R: '★',
        SR: '★★',
        SSR: '★★★'
    };
    return stars[rarity] || '★';
}

// ダメージ計算
function calculateDamage(attacker, defender, skill) {
    // 基礎ダメージ = 攻撃力 × スキル威力%
    let damage = attacker.atk * (skill.getPower() / 100);

    // 防御力による軽減 (DEF100で約50%軽減)
    const defenseMultiplier = 100 / (100 + defender.def);
    damage *= defenseMultiplier;

    // 属性相性（1.25倍 / 0.75倍 / 1.0倍）
    const elementMultiplier = getElementMultiplier(skill.element, defender.element);
    damage *= elementMultiplier;

    // 属性ブースト（アビリティ効果）
    if (attacker.elementBoost && attacker.elementBoost[skill.element]) {
        damage *= (1 + attacker.elementBoost[skill.element]);
    }

    // クリティカル（10%で1.5倍）
    const critRate = attacker.critRate || GAME_CONFIG.BASE_CRIT_RATE;
    const critDamage = attacker.critDamage || GAME_CONFIG.BASE_CRIT_DAMAGE;
    let isCritical = false;
    if (Math.random() < critRate) {
        damage *= critDamage;
        isCritical = true;
    }

    // ダメージ乱数（±10%）
    const variance = GAME_CONFIG.DAMAGE_VARIANCE;
    damage *= (1 - variance + Math.random() * variance * 2);

    return {
        damage: Math.floor(Math.max(1, damage)),
        isCritical: isCritical,
        elementAdvantage: elementMultiplier > 1 ? 'advantage' :
            elementMultiplier < 1 ? 'disadvantage' : 'neutral'
    };
}

// 回復量計算
function calculateHealAmount(healer, target, skill) {
    let healAmount = healer.atk * (skill.getPower() / 100);

    // ヒールブースト（アビリティ効果）
    if (healer.healBoost) {
        healAmount *= (1 + healer.healBoost);
    }

    // 回復阻害チェック
    if (target.statusEffects && target.statusEffects.some(e => e.type === STATUS_EFFECTS.HEAL_BLOCK)) {
        healAmount *= STATUS_EFFECT_CONFIG.heal_block.healReduction;
    }

    return Math.floor(healAmount);
}

// ボタン描画ヘルパー（内部用）
function _drawButton(bg, width, height, fillColor, lineColor) {
    bg.clear();
    bg.fillStyle(fillColor, 1);
    bg.fillRoundedRect(0, 0, width, height, 10);
    bg.lineStyle(2, lineColor, 1);
    bg.strokeRoundedRect(0, 0, width, height, 10);
}

// ボタン作成ヘルパー
// x, y はボタン中心座標。内部でオフセットして描画原点を(0,0)にする
function createButton(scene, x, y, text, onClick, width = 200, height = 50) {
    // コンテナ位置を左上基点に変換（ヒットエリアと描画を一致させる）
    const container = scene.add.container(x - width / 2, y - height / 2);

    // ボタン背景（(0,0)から描画）
    const bg = scene.add.graphics();
    _drawButton(bg, width, height, 0x4466aa, 0x6688cc);

    // ボタンテキスト（中央配置）
    const buttonText = scene.add.text(width / 2, height / 2, text, {
        fontSize: '20px',
        fontFamily: 'Arial',
        color: '#ffffff',
        fontStyle: 'bold'
    }).setOrigin(0.5);

    container.add([bg, buttonText]);

    // インタラクティブ設定（ヒットエリアは(0,0,w,h)で描画と一致）
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
        _drawButton(bg, width, height, 0x5577bb, 0x88aaee);
    });

    container.on('pointerout', () => {
        _drawButton(bg, width, height, 0x4466aa, 0x6688cc);
    });

    container.on('pointerdown', () => {
        _drawButton(bg, width, height, 0x335588, 0x6688cc);
    });

    container.on('pointerup', () => {
        _drawButton(bg, width, height, 0x5577bb, 0x88aaee);
        if (onClick) onClick();
    });

    return container;
}

// キャラクターカード作成ヘルパー
// x, y はカード中心座標。内部でオフセットして描画原点を(0,0)にする
function createCharacterCard(scene, x, y, character, onClick = null, isSelected = false) {
    const cardWidth = 90;
    const cardHeight = 120;
    // コンテナ位置を左上基点に変換（ヒットエリアと描画を一致させる）
    const container = scene.add.container(x - cardWidth / 2, y - cardHeight / 2);

    // カード背景（(0,0)から描画）
    const bg = scene.add.graphics();
    const bgColor = isSelected ? 0x44aa44 : 0x333344;
    bg.fillStyle(bgColor, 1);
    bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 8);

    // レアリティ枠
    const rarityColor = getRarityColor(character.rarity);
    bg.lineStyle(3, rarityColor, 1);
    bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 8);

    // キャラクター画像（プレースホルダー使用）
    let charSprite;
    if (scene.textures.exists(character.spriteKey)) {
        charSprite = scene.add.image(cardWidth / 2, 40, character.spriteKey).setDisplaySize(50, 50);
    } else {
        // プレースホルダー
        const placeholder = scene.add.graphics();
        placeholder.fillStyle(getElementColor(character.element), 1);
        placeholder.fillRect(20, 15, 50, 50);
        charSprite = placeholder;
    }

    // 属性アイコン
    const elementText = scene.add.text(75, 10, getElementEmoji(character.element), {
        fontSize: '14px'
    }).setOrigin(0.5);

    // キャラ名
    const nameText = scene.add.text(cardWidth / 2, 80, character.name, {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#ffffff'
    }).setOrigin(0.5);

    // レアリティ
    const rarityText = scene.add.text(cardWidth / 2, 100, rarityToStars(character.rarity), {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#' + rarityColor.toString(16).padStart(6, '0')
    }).setOrigin(0.5);

    container.add([bg, charSprite, elementText, nameText, rarityText]);

    if (onClick) {
        container.setSize(cardWidth, cardHeight);
        container.setInteractive({ useHandCursor: true });
        container.on('pointerup', () => onClick(character));
    }

    container.character = character;
    return container;
}
