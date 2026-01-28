// Character.js - キャラクタークラス

class Character {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.rarity = data.rarity;        // 'R' | 'SR' | 'SSR'
        this.element = data.element;      // 'fire' | 'water' | 'wood' | 'light' | 'dark' | 'none'
        this.spriteKey = data.spriteKey;

        // レアリティによるステータス倍率を適用
        const multiplier = RARITY_STAT_MULTIPLIERS[this.rarity] || 1.0;

        // 基礎ステータス
        this.baseHp = Math.floor(data.hp * multiplier);
        this.baseAtk = Math.floor(data.atk * multiplier);
        this.baseDef = Math.floor(data.def * multiplier);
        this.baseSpd = Math.floor(data.spd * multiplier);

        // 現在ステータス（アビリティ適用後）
        this.currentHp = this.baseHp;
        this.maxHp = this.baseHp;
        this.atk = this.baseAtk;
        this.def = this.baseDef;
        this.spd = this.baseSpd;

        // 固有アビリティ（変更不可）
        this.innateAbility = data.innateAbility ? new Ability(data.innateAbility) : null;

        // アビリティスロット（3枠：固有1 + 自由2）
        this.abilitySlots = [
            this.innateAbility,  // スロット0: 固有（ロック）
            null,                // スロット1: 自由
            null                 // スロット2: 自由
        ];

        // スキルスロット（5枠）
        this.skillSlots = [null, null, null, null, null];

        // 状態異常
        this.statusEffects = [];

        // 戦闘フラグ
        this.isAlive = true;

        // 追加ステータス（アビリティによる）
        this.elementBoost = {};
        this.critRate = GAME_CONFIG.BASE_CRIT_RATE;
        this.critDamage = GAME_CONFIG.BASE_CRIT_DAMAGE;
        this.healBoost = 0;
        this.statusResist = {};
    }

    // アビリティ効果を適用
    applyAbilities() {
        // 基礎値にリセット
        this.maxHp = this.baseHp;
        this.atk = this.baseAtk;
        this.def = this.baseDef;
        this.spd = this.baseSpd;
        this.elementBoost = {};
        this.critRate = GAME_CONFIG.BASE_CRIT_RATE;
        this.critDamage = GAME_CONFIG.BASE_CRIT_DAMAGE;
        this.healBoost = 0;
        this.statusResist = {};

        // 各アビリティの効果を適用
        for (const ability of this.abilitySlots) {
            if (!ability) continue;

            switch (ability.type) {
                case ABILITY_TYPES.STAT_BUFF:
                    if (ability.stat === 'hp') this.maxHp *= (1 + ability.value);
                    if (ability.stat === 'atk') this.atk *= (1 + ability.value);
                    if (ability.stat === 'def') this.def *= (1 + ability.value);
                    if (ability.stat === 'spd') this.spd *= (1 + ability.value);
                    break;

                case ABILITY_TYPES.ELEMENT_BOOST:
                    this.elementBoost[ability.element] = (this.elementBoost[ability.element] || 0) + ability.value;
                    break;

                case ABILITY_TYPES.CRIT_BOOST:
                    if (ability.stat === 'rate') this.critRate += ability.value;
                    if (ability.stat === 'damage') this.critDamage += ability.value;
                    break;

                case ABILITY_TYPES.HEAL_BOOST:
                    this.healBoost += ability.value;
                    break;

                case ABILITY_TYPES.STATUS_RESIST:
                    this.statusResist[ability.statusType] = (this.statusResist[ability.statusType] || 0) + ability.value;
                    break;
            }
        }

        // ステータスを整数に
        this.maxHp = Math.floor(this.maxHp);
        this.atk = Math.floor(this.atk);
        this.def = Math.floor(this.def);
        this.spd = Math.floor(this.spd);

        // HPを最大値に設定
        this.currentHp = this.maxHp;
    }

    // ダメージを受ける
    takeDamage(amount) {
        this.currentHp = Math.max(0, this.currentHp - amount);
        if (this.currentHp <= 0) {
            this.isAlive = false;
        }
        return amount;
    }

    // 回復する
    heal(amount) {
        const actualHeal = Math.min(amount, this.maxHp - this.currentHp);
        this.currentHp += actualHeal;
        return actualHeal;
    }

    // 状態異常を付与
    applyStatusEffect(effect) {
        // 耐性チェック
        const resistValue = this.statusResist[effect.type] || 0;
        if (Math.random() < resistValue) {
            return { success: false, reason: 'resisted' };
        }

        // 同じ状態異常は重複しない（持続ターンリセット）
        const existing = this.statusEffects.find(e => e.type === effect.type);
        if (existing) {
            existing.remainingTurns = effect.duration;
            return { success: true, reason: 'refreshed' };
        }

        this.statusEffects.push({
            type: effect.type,
            remainingTurns: effect.duration
        });
        return { success: true, reason: 'applied' };
    }

    // 状態異常を持っているかチェック
    hasStatusEffect(type) {
        return this.statusEffects.some(e => e.type === type);
    }

    // 状態異常を解除
    removeStatusEffect(type) {
        this.statusEffects = this.statusEffects.filter(e => e.type !== type);
    }

    // ターン開始時の状態異常処理
    processStatusEffects() {
        let canAct = true;
        const results = [];

        for (const effect of this.statusEffects) {
            switch (effect.type) {
                case STATUS_EFFECTS.POISON:
                    // 猛毒: 最大HPの12.5%ダメージ
                    const poisonDamage = Math.floor(this.maxHp * STATUS_EFFECT_CONFIG.poison.damagePercent);
                    this.takeDamage(poisonDamage);
                    results.push({
                        type: 'poison',
                        damage: poisonDamage,
                        message: `${this.name}は猛毒で ${poisonDamage} ダメージ！`
                    });
                    break;

                case STATUS_EFFECTS.PARALYSIS:
                    // 麻痺: 50%で解除、解除されなければ行動スキップ
                    if (Math.random() < STATUS_EFFECT_CONFIG.paralysis.cureChance) {
                        effect.remainingTurns = 0; // 解除
                        results.push({
                            type: 'paralysis_cured',
                            message: `${this.name}は麻痺から回復した！`
                        });
                    } else {
                        canAct = false;
                        results.push({
                            type: 'paralysis_active',
                            message: `${this.name}は麻痺で動けない！`
                        });
                    }
                    break;
            }
        }

        // ターン経過で持続減少
        this.statusEffects = this.statusEffects.filter(e => {
            e.remainingTurns--;
            return e.remainingTurns > 0;
        });

        return { canAct, results };
    }

    // スキルをセット
    setSkill(slotIndex, skill) {
        if (slotIndex >= 0 && slotIndex < GAME_CONFIG.SKILL_SLOT_COUNT) {
            this.skillSlots[slotIndex] = skill;
            return true;
        }
        return false;
    }

    // アビリティをセット
    setAbility(slotIndex, ability) {
        // スロット0は固有アビリティなので変更不可
        if (slotIndex > 0 && slotIndex < GAME_CONFIG.ABILITY_SLOT_COUNT) {
            this.abilitySlots[slotIndex] = ability;
            this.applyAbilities();
            return true;
        }
        return false;
    }

    // 戦闘開始時のリセット
    resetForBattle() {
        this.applyAbilities();
        this.statusEffects = [];
        this.isAlive = true;
    }

    // キャラクターをクローン（ガチャ結果用）
    clone() {
        const cloned = new Character({
            id: this.id,
            name: this.name,
            rarity: this.rarity,
            element: this.element,
            hp: this.baseHp,
            atk: this.baseAtk,
            def: this.baseDef,
            spd: this.baseSpd,
            spriteKey: this.spriteKey,
            innateAbility: this.innateAbility ? {
                id: this.innateAbility.id,
                name: this.innateAbility.name,
                description: this.innateAbility.description,
                type: this.innateAbility.type,
                element: this.innateAbility.element,
                stat: this.innateAbility.stat,
                statusType: this.innateAbility.statusType,
                value: this.innateAbility.value,
                iconKey: this.innateAbility.iconKey
            } : null
        });
        // クローンはレアリティ倍率を二重に適用しないように基礎値を直接設定
        cloned.baseHp = this.baseHp;
        cloned.baseAtk = this.baseAtk;
        cloned.baseDef = this.baseDef;
        cloned.baseSpd = this.baseSpd;
        // 現在ステータスも正しくリセット
        cloned.currentHp = this.baseHp;
        cloned.maxHp = this.baseHp;
        cloned.atk = this.baseAtk;
        cloned.def = this.baseDef;
        cloned.spd = this.baseSpd;
        return cloned;
    }

    // ステータス文字列を取得
    getStatsString() {
        return `HP:${this.maxHp} ATK:${this.atk} DEF:${this.def} SPD:${this.spd}`;
    }
}
