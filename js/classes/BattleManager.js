// BattleManager.js - バトル進行管理

class BattleManager {
    constructor(scene, allies, enemies) {
        this.scene = scene;
        this.allies = allies;
        this.enemies = enemies;
        this.turnOrder = [];
        this.currentTurnIndex = 0;
        this.battleLog = [];
        this.battleSpeed = 1; // 1, 2, 3
        this.isSkipping = false;
        this.isPaused = false;
        this.isFinished = false;
        this.onBattleEnd = null;
        this.onLogUpdate = null;
        this.onCharacterUpdate = null;
        this.onAllyTurn = null; // 味方ターン時のリボルバー演出コールバック
    }

    // バトル開始
    startBattle() {
        // 全キャラにアビリティ適用
        [...this.allies, ...this.enemies].forEach(char => {
            char.resetForBattle();
        });

        this.addLog('バトル開始！');

        // ターン順決定
        this.calculateTurnOrder();

        // バトルループ開始
        this.scheduleNextTurn(500);
    }

    // ターン順計算（速度順、高い順）
    calculateTurnOrder() {
        const allCharacters = [...this.allies, ...this.enemies]
            .filter(c => c.isAlive);

        this.turnOrder = allCharacters.sort((a, b) => b.spd - a.spd);
        this.currentTurnIndex = 0;
    }

    // 次のターン実行
    nextTurn() {
        if (this.isPaused || this.isFinished) return;

        // 勝敗判定
        if (this.allies.every(c => !c.isAlive)) {
            this.endBattle(false); // 敗北
            return;
        }
        if (this.enemies.every(c => !c.isAlive)) {
            this.endBattle(true); // 勝利
            return;
        }

        // ターン順リスト更新
        if (this.currentTurnIndex >= this.turnOrder.length) {
            this.currentTurnIndex = 0;
            this.calculateTurnOrder();
        }

        const actor = this.turnOrder[this.currentTurnIndex];
        this.currentTurnIndex++;

        // 死亡者スキップ
        if (!actor || !actor.isAlive) {
            this.scheduleNextTurn(0);
            return;
        }

        // 状態異常処理
        const statusResult = actor.processStatusEffects();

        // 状態異常のログ出力
        statusResult.results.forEach(result => {
            this.addLog(result.message);
        });

        // 死亡チェック（毒ダメージ等）
        if (!actor.isAlive) {
            this.addLog(`${actor.name}は倒れた！`);
            if (this.onCharacterUpdate) this.onCharacterUpdate();
            this.scheduleNextTurn(this.getDelay());
            return;
        }

        if (!statusResult.canAct) {
            this.scheduleNextTurn(this.getDelay());
            return;
        }

        // スキル発動
        this.executeAction(actor);
    }

    // スキル発動処理
    executeAction(actor) {
        const isAlly = this.allies.includes(actor);

        // リボルバーからスキル選択（内部でランダム決定）
        const selectedIndex = Math.floor(Math.random() * GAME_CONFIG.SKILL_SLOT_COUNT);

        // 味方ターンでリボルバー演出コールバックがあれば呼び出し
        if (isAlly && this.onAllyTurn && !this.isSkipping) {
            this.onAllyTurn(actor, selectedIndex, () => {
                this.executeSkill(actor, selectedIndex, isAlly);
            });
        } else {
            // 敵ターンまたはスキップ中は即座に実行
            this.executeSkill(actor, selectedIndex, isAlly);
        }
    }

    // スキル実行（アニメーション後に呼ばれる）
    executeSkill(actor, selectedIndex, isAlly) {
        let skill = actor.skillSlots[selectedIndex];

        // 空スロットなら通常攻撃
        if (!skill) {
            skill = createNormalAttack();
        }

        // 状態異常による変更
        skill = this.modifySkillByStatus(actor, skill);

        // スキル発動ログ
        const skillInfo = skill.level ? `${skill.name}Lv${skill.level}` : skill.name;
        this.addLog(`${actor.name}の【${skillInfo}】が発動！`);

        // ターゲット決定
        const targets = this.selectTargets(actor, skill);

        // ダメージ/回復計算と適用
        const results = DamageCalculator.applySkillEffect(actor, targets, skill, isAlly);

        // 結果をログ出力
        results.forEach(result => {
            this.logSkillResult(actor, result);
        });

        // キャラクター表示更新
        if (this.onCharacterUpdate) this.onCharacterUpdate();

        // 次のターンへ
        this.scheduleNextTurn(this.getDelay());
    }

    // 状態異常によるスキル変更
    modifySkillByStatus(actor, skill) {
        let modifiedSkill = skill.clone ? skill.clone() : { ...skill };

        // 束縛: 範囲攻撃が単体攻撃に
        if (actor.hasStatusEffect(STATUS_EFFECTS.BIND)) {
            if (skill.type === SKILL_TYPES.ATTACK_ALL) {
                modifiedSkill.type = SKILL_TYPES.ATTACK_SINGLE;
                this.addLog('束縛の影響で単体攻撃になった！');
            }
        }

        // 混乱: 50%で味方を攻撃
        if (actor.hasStatusEffect(STATUS_EFFECTS.CONFUSION)) {
            if (Math.random() < STATUS_EFFECT_CONFIG.confusion.allyTargetChance && skill.isAttack()) {
                modifiedSkill.targetAlly = true;
                this.addLog(`${actor.name}は混乱している！`);
            }
        }

        return modifiedSkill;
    }

    // ターゲット選択
    selectTargets(actor, skill) {
        const isAlly = this.allies.includes(actor);
        let targetPool;

        // 混乱で味方攻撃の場合
        if (skill.targetAlly && skill.isAttack && skill.isAttack()) {
            targetPool = isAlly ? this.allies : this.enemies;
        } else if (skill.isHeal && skill.isHeal()) {
            targetPool = isAlly ? this.allies : this.enemies;
        } else if (skill.type === SKILL_TYPES.BUFF) {
            targetPool = isAlly ? this.allies : this.enemies;
        } else {
            // 攻撃系は相手を狙う
            targetPool = isAlly ? this.enemies : this.allies;
        }

        const aliveTargets = targetPool.filter(t => t.isAlive);

        if (aliveTargets.length === 0) {
            return [];
        }

        if (skill.isAoE && skill.isAoE()) {
            return aliveTargets;
        } else {
            // 単体はランダム選択
            return [randomChoice(aliveTargets)];
        }
    }

    // スキル結果をログ出力
    logSkillResult(actor, result) {
        const target = result.target;

        if (result.type === 'damage') {
            let message = `→ ${target.name}に ${result.damage} ダメージ`;
            if (result.isCritical) message += '（クリティカル！）';
            if (result.elementAdvantage === 'advantage') message += '（属性有利！）';
            if (result.elementAdvantage === 'disadvantage') message += '（属性不利）';
            this.addLog(message);

            if (result.targetDied) {
                this.addLog(`${target.name}を倒した！`);
            }

            if (result.statusEffect && result.statusEffect.success) {
                const effectName = STATUS_EFFECT_CONFIG[result.skill.statusEffect.type]?.name || result.skill.statusEffect.type;
                this.addLog(`${target.name}に${effectName}を付与！`);
            }
        } else if (result.type === 'heal') {
            this.addLog(`→ ${target.name}のHPが ${result.healAmount} 回復！`);
        } else if (result.type === 'status') {
            if (result.statusEffect && result.statusEffect.success) {
                const effectName = STATUS_EFFECT_CONFIG[result.skill.statusEffect.type]?.name || '';
                this.addLog(`→ ${target.name}に${effectName}を付与！`);
            } else {
                this.addLog(`→ ${target.name}には効かなかった...`);
            }
        }
    }

    // 遅延時間を取得
    getDelay() {
        if (this.isSkipping) return 50;
        return Math.floor(1000 / this.battleSpeed);
    }

    // 次ターンのスケジュール
    scheduleNextTurn(delay) {
        this.scene.time.delayedCall(delay, () => this.nextTurn());
    }

    // バトル終了
    endBattle(isVictory) {
        this.isFinished = true;

        if (isVictory) {
            this.addLog('勝利！');
        } else {
            this.addLog('敗北...');
        }

        if (this.onBattleEnd) {
            this.scene.time.delayedCall(1000, () => {
                this.onBattleEnd(isVictory);
            });
        }
    }

    // ログ追加
    addLog(message) {
        this.battleLog.push(message);
        if (this.onLogUpdate) {
            this.onLogUpdate(message);
        }
    }

    // バトル速度設定
    setSpeed(speed) {
        this.battleSpeed = Math.min(3, Math.max(1, speed));
    }

    // スキップモード設定
    setSkipping(isSkipping) {
        this.isSkipping = isSkipping;
    }

    // 一時停止
    pause() {
        this.isPaused = true;
    }

    // 再開
    resume() {
        this.isPaused = false;
        this.nextTurn();
    }
}
