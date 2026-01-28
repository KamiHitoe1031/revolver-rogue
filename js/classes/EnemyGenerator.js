// EnemyGenerator.js - 敵生成ロジック

class EnemyGenerator {
    constructor(stageData) {
        this.stageData = stageData || [];
        this.enemyTypes = ['slime', 'goblin', 'skeleton', 'wolf', 'golem', 'demon'];
        this.elements = ['fire', 'water', 'wood', 'light', 'dark', 'none'];
    }

    // ステージの敵を生成
    generateEnemies(stageNumber) {
        const stage = this.stageData.find(s => s.stageNumber === stageNumber);
        if (!stage) {
            console.warn(`ステージ${stageNumber}のデータが見つかりません`);
            return [];
        }

        const enemyCount = randomRange(stage.enemyCountMin, stage.enemyCountMax);
        const enemies = [];

        for (let i = 0; i < enemyCount; i++) {
            enemies.push(this.generateEnemy(stage, i));
        }

        return enemies;
    }

    // 単体の敵を生成
    generateEnemy(stage, index) {
        const type = randomChoice(this.enemyTypes);
        const element = randomChoice(this.elements);

        const hp = randomRange(stage.hpMin, stage.hpMax);
        const atk = randomRange(stage.atkMin, stage.atkMax);
        const def = randomRange(stage.defMin, stage.defMax);
        const spd = randomRange(8, 22);

        // 敵用スキルを2-3個ランダム付与
        const skills = this.generateEnemySkills(stage.stageNumber);

        const enemy = new Character({
            id: `enemy_${stage.stageNumber}_${index}_${Date.now()}`,
            name: this.getEnemyName(type, element),
            rarity: 'R',
            element: element,
            hp: hp,
            atk: atk,
            def: def,
            spd: spd,
            spriteKey: `enemy_${type}`,
            innateAbility: null
        });

        // レアリティ倍率をリセット（敵には適用しない）
        enemy.baseHp = hp;
        enemy.baseAtk = atk;
        enemy.baseDef = def;
        enemy.baseSpd = spd;

        // スキルをセット
        skills.forEach((skill, i) => {
            if (i < GAME_CONFIG.SKILL_SLOT_COUNT) {
                enemy.skillSlots[i] = skill;
            }
        });

        enemy.applyAbilities();
        return enemy;
    }

    // 敵用スキルを生成
    generateEnemySkills(stageNumber) {
        const skillPool = [
            { id: 'enemy_attack', name: '攻撃', type: 'attack_single', power: 100, element: 'none', iconKey: 'icon_skill_normal' },
            { id: 'enemy_heavy', name: '強撃', type: 'attack_single', power: 150, element: 'none', iconKey: 'icon_skill_power' },
            { id: 'enemy_sweep', name: '薙ぎ払い', type: 'attack_all', power: 70, element: 'none', iconKey: 'icon_skill_sweep' }
        ];

        // ステージ3以降は状態異常スキル追加
        if (stageNumber >= 3) {
            skillPool.push(
                {
                    id: 'enemy_poison', name: '毒撃', type: 'attack_single', power: 80, element: 'wood',
                    iconKey: 'icon_skill_poison',
                    statusEffect: { type: 'poison', chance: 0.3, duration: 4 }
                },
                {
                    id: 'enemy_bind', name: '拘束', type: 'attack_single', power: 60, element: 'wood',
                    iconKey: 'icon_skill_bind',
                    statusEffect: { type: 'bind', chance: 0.4, duration: 2 }
                }
            );
        }

        // ステージ5以降
        if (stageNumber >= 5) {
            skillPool.push(
                {
                    id: 'enemy_paralyze', name: '麻痺攻撃', type: 'attack_single', power: 90, element: 'light',
                    iconKey: 'icon_skill_paralyze',
                    statusEffect: { type: 'paralysis', chance: 0.25, duration: 1 }
                },
                {
                    id: 'enemy_curse', name: '呪詛', type: 'status', power: 0, element: 'dark',
                    iconKey: 'icon_skill_curse',
                    statusEffect: { type: 'heal_block', chance: 0.5, duration: 3 }
                }
            );
        }

        // ボスステージ
        if (stageNumber >= 8) {
            skillPool.push(
                {
                    id: 'enemy_confuse', name: '混乱の霧', type: 'status', power: 0, element: 'dark',
                    iconKey: 'icon_skill_confuse',
                    statusEffect: { type: 'confusion', chance: 0.35, duration: 2 }
                }
            );
        }

        // 2-3個選択
        const count = randomRange(2, 3);
        const shuffled = shuffleArray(skillPool);
        return shuffled.slice(0, count).map(s => new Skill(s));
    }

    // 敵の名前を生成
    getEnemyName(type, element) {
        const elementNames = {
            fire: '炎の', water: '水の', wood: '森の',
            light: '光の', dark: '闇の', none: ''
        };
        const typeNames = {
            slime: 'スライム', goblin: 'ゴブリン', skeleton: 'スケルトン',
            wolf: 'ウルフ', golem: 'ゴーレム', demon: 'デーモン'
        };
        return elementNames[element] + typeNames[type];
    }
}
