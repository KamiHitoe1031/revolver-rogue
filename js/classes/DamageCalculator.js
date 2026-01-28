// DamageCalculator.js - ダメージ計算

class DamageCalculator {
    // ダメージ計算
    static calculate(attacker, defender, skill) {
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

        // クリティカル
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
    static calculateHeal(healer, target, skill) {
        let healAmount = healer.atk * (skill.getPower() / 100);

        // ヒールブースト（アビリティ効果）
        if (healer.healBoost) {
            healAmount *= (1 + healer.healBoost);
        }

        // 回復阻害チェック
        if (target.hasStatusEffect(STATUS_EFFECTS.HEAL_BLOCK)) {
            healAmount *= STATUS_EFFECT_CONFIG.heal_block.healReduction;
        }

        return Math.floor(healAmount);
    }

    // 状態異常付与判定
    static tryApplyStatusEffect(attacker, target, skill) {
        if (!skill.statusEffect) return null;

        const effect = skill.statusEffect;

        // 付与確率チェック
        if (Math.random() > effect.chance) {
            return { success: false, reason: 'miss' };
        }

        // ターゲットに状態異常を付与
        return target.applyStatusEffect({
            type: effect.type,
            duration: effect.duration
        });
    }

    // スキル効果を適用
    static applySkillEffect(attacker, targets, skill, isAlly) {
        const results = [];

        for (const target of targets) {
            if (!target.isAlive) continue;

            const result = {
                target: target,
                skill: skill
            };

            if (skill.isAttack()) {
                // 攻撃スキル
                const damageResult = this.calculate(attacker, target, skill);
                const actualDamage = target.takeDamage(damageResult.damage);
                result.type = 'damage';
                result.damage = actualDamage;
                result.isCritical = damageResult.isCritical;
                result.elementAdvantage = damageResult.elementAdvantage;
                result.targetDied = !target.isAlive;

                // 状態異常付与
                if (skill.statusEffect) {
                    const statusResult = this.tryApplyStatusEffect(attacker, target, skill);
                    result.statusEffect = statusResult;
                }

            } else if (skill.isHeal()) {
                // 回復スキル
                const healAmount = this.calculateHeal(attacker, target, skill);
                const actualHeal = target.heal(healAmount);
                result.type = 'heal';
                result.healAmount = actualHeal;

            } else if (skill.type === SKILL_TYPES.STATUS) {
                // 状態異常スキル
                result.type = 'status';
                if (skill.statusEffect) {
                    const statusResult = this.tryApplyStatusEffect(attacker, target, skill);
                    result.statusEffect = statusResult;
                }
            }

            results.push(result);
        }

        return results;
    }
}
