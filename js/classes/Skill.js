// Skill.js - スキルクラス

class Skill {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.type = data.type;
        this.element = data.element;
        this.basePower = data.power || data.basePower || 0;
        this.rarity = data.rarity;
        this.iconKey = data.iconKey;
        this.description = data.description;

        // 状態異常付与（オプション）
        this.statusEffect = data.statusEffect || null;

        // 現在レベル
        this.level = 1;
    }

    // 現在の威力を計算
    getPower() {
        return this.basePower * SKILL_LEVEL_MULTIPLIERS[this.level - 1];
    }

    // 強化に必要なSP
    getUpgradeCost() {
        if (this.level >= MAX_SKILL_LEVEL) return Infinity;
        return SKILL_UPGRADE_COSTS[this.level];
    }

    // スキルを強化
    upgrade() {
        if (this.level < MAX_SKILL_LEVEL) {
            this.level++;
            return true;
        }
        return false;
    }

    // スキルが攻撃系かどうか
    isAttack() {
        return this.type === SKILL_TYPES.ATTACK_SINGLE || this.type === SKILL_TYPES.ATTACK_ALL;
    }

    // スキルが回復系かどうか
    isHeal() {
        return this.type === SKILL_TYPES.HEAL_SINGLE || this.type === SKILL_TYPES.HEAL_ALL;
    }

    // スキルが全体対象かどうか
    isAoE() {
        return this.type === SKILL_TYPES.ATTACK_ALL || this.type === SKILL_TYPES.HEAL_ALL;
    }

    // スキルをコピー（セット用）
    clone() {
        const cloned = new Skill({
            id: this.id,
            name: this.name,
            type: this.type,
            element: this.element,
            power: this.basePower,
            rarity: this.rarity,
            iconKey: this.iconKey,
            description: this.description,
            statusEffect: this.statusEffect ? { ...this.statusEffect } : null
        });
        cloned.level = this.level;
        return cloned;
    }

    // スキル情報の文字列を取得
    getInfoString() {
        let info = `${this.name} Lv${this.level}`;
        if (this.basePower > 0) {
            info += ` (威力: ${Math.floor(this.getPower())}%)`;
        }
        return info;
    }

    // 属性のカラーコードを取得
    getElementColor() {
        return ELEMENT_COLORS[this.element] || 0xaaaaaa;
    }
}

// 通常攻撃を生成
function createNormalAttack() {
    return new Skill({
        id: 'normal_attack',
        name: '通常攻撃',
        type: SKILL_TYPES.ATTACK_SINGLE,
        element: ELEMENTS.NONE,
        power: 100,
        rarity: RARITIES.R,
        iconKey: 'icon_skill_normal',
        description: '敵単体に無属性の100%ダメージ'
    });
}
