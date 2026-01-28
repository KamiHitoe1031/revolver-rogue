// PreloadScene.js - 全アセット読み込み・プレースホルダー生成

class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    preload() {
        // プログレスバーを表示
        this.createProgressBar();

        // JSONデータファイルを読み込み（file://でも失敗時はフォールバック）
        this.load.json('characters', 'assets/data/characters.json');
        this.load.json('skills', 'assets/data/skills.json');
        this.load.json('abilities', 'assets/data/abilities.json');
        this.load.json('stages', 'assets/data/stages.json');
        this.load.json('config', 'assets/data/config.json');

        // 画像読み込みエラー時のハンドリング
        this.load.on('loaderror', (file) => {
            console.warn(`アセット読み込み失敗: ${file.key} - フォールバックデータを使用します`);
        });
    }

    createProgressBar() {
        const width = GAME_CONFIG.SCREEN_WIDTH;
        const height = GAME_CONFIG.SCREEN_HEIGHT;

        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

        const progressBar = this.add.graphics();

        const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        const percentText = this.add.text(width / 2, height / 2, '0%', {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0x4488ff, 1);
            progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
            percentText.setText(Math.floor(value * 100) + '%');
        });

        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
            percentText.destroy();
        });
    }

    create() {
        // JSONデータを取得（失敗時はフォールバック）
        const charactersData = this.cache.json.get('characters');
        const skillsData = this.cache.json.get('skills');
        const abilitiesData = this.cache.json.get('abilities');
        const stagesData = this.cache.json.get('stages');

        const characters = (charactersData && charactersData.characters) ? charactersData.characters : null;
        const skills = (skillsData && skillsData.skills) ? skillsData.skills : null;
        const abilities = (abilitiesData && abilitiesData.abilities) ? abilitiesData.abilities : null;
        const stages = (stagesData && stagesData.stages) ? stagesData.stages : null;

        // フォールバックデータを使用（JSON読み込み失敗時）
        this.registry.set('charactersData', characters || PreloadScene.getFallbackCharacters());
        this.registry.set('skillsData', skills || PreloadScene.getFallbackSkills());
        this.registry.set('abilitiesData', abilities || PreloadScene.getFallbackAbilities());
        this.registry.set('stagesData', stages || PreloadScene.getFallbackStages());

        // デバッグ用
        const charsLoaded = this.registry.get('charactersData');
        const skillsLoaded = this.registry.get('skillsData');
        const absLoaded = this.registry.get('abilitiesData');
        console.log(`データ読込: キャラ=${charsLoaded.length}, スキル=${skillsLoaded.length}, アビリティ=${absLoaded.length}`);

        // プレースホルダーテクスチャを生成
        this.generatePlaceholders();

        // タイトル画面へ遷移
        this.scene.start('TitleScene');
    }

    generatePlaceholders() {
        const characterKeys = [
            'char_fire_warrior', 'char_water_mage', 'char_wood_archer',
            'char_light_priest', 'char_dark_assassin', 'char_knight',
            'char_thief', 'char_fire_mage', 'char_water_knight',
            'char_wood_druid', 'char_light_angel', 'char_dark_reaper'
        ];
        const enemyKeys = [
            'enemy_slime', 'enemy_goblin', 'enemy_skeleton',
            'enemy_wolf', 'enemy_golem', 'enemy_demon'
        ];
        const bgKeys = [
            'bg_title', 'bg_gacha', 'bg_grassland', 'bg_forest',
            'bg_cave', 'bg_ruins', 'bg_volcano', 'bg_snowfield',
            'bg_castle', 'bg_throne'
        ];

        const allKeys = [...characterKeys, ...enemyKeys, ...bgKeys];
        allKeys.forEach(key => {
            if (!this.textures.exists(key)) {
                this.createPlaceholder(key);
            }
        });
    }

    createPlaceholder(key) {
        const color = getAssetPlaceholderColor(key);
        const size = getAssetPlaceholderSize(key);
        const { width, height } = size;

        const graphics = this.add.graphics();
        graphics.fillStyle(color, 1);
        graphics.fillRect(0, 0, width, height);
        graphics.lineStyle(2, 0xffffff, 0.5);
        graphics.strokeRect(0, 0, width, height);

        const fontSize = width < 100 ? 10 : 14;
        const displayText = key.length > 12 ? key.substring(0, 12) + '...' : key;
        const text = this.add.text(width / 2, height / 2, displayText, {
            fontSize: `${fontSize}px`,
            fontFamily: 'Arial',
            color: '#ffffff',
            backgroundColor: '#00000080',
            padding: { x: 2, y: 2 }
        }).setOrigin(0.5);

        const rt = this.add.renderTexture(0, 0, width, height);
        rt.draw(graphics);
        rt.draw(text);
        rt.saveTexture(key);

        graphics.destroy();
        text.destroy();
        rt.destroy();
    }

    // --- フォールバックデータ ---

    static getFallbackCharacters() {
        return [
            { id: "char_fire_warrior", name: "炎戦士", rarity: "SSR", element: "fire", hp: 130, atk: 45, def: 22, spd: 14, spriteKey: "char_fire_warrior", innateAbility: { id: "ab_fire_boost", name: "炎の加護", description: "火属性ダメージ+30%", type: "element_boost", element: "fire", value: 0.3 } },
            { id: "char_water_mage", name: "水魔道士", rarity: "SR", element: "water", hp: 85, atk: 52, def: 12, spd: 16, spriteKey: "char_water_mage", innateAbility: { id: "ab_water_boost", name: "水の加護", description: "水属性ダメージ+25%", type: "element_boost", element: "water", value: 0.25 } },
            { id: "char_wood_archer", name: "森の狩人", rarity: "SR", element: "wood", hp: 90, atk: 48, def: 15, spd: 20, spriteKey: "char_wood_archer", innateAbility: { id: "ab_crit_rate", name: "狙撃の心得", description: "クリティカル率+15%", type: "crit_boost", stat: "rate", value: 0.15 } },
            { id: "char_light_priest", name: "光の司祭", rarity: "SSR", element: "light", hp: 110, atk: 30, def: 18, spd: 17, spriteKey: "char_light_priest", innateAbility: { id: "ab_heal_boost", name: "癒しの祈り", description: "回復量+35%", type: "heal_boost", value: 0.35 } },
            { id: "char_dark_assassin", name: "闇の暗殺者", rarity: "SR", element: "dark", hp: 75, atk: 55, def: 10, spd: 24, spriteKey: "char_dark_assassin", innateAbility: { id: "ab_crit_damage", name: "急所狙い", description: "クリティカルダメージ+50%", type: "crit_boost", stat: "damage", value: 0.5 } },
            { id: "char_knight", name: "重騎士", rarity: "R", element: "none", hp: 140, atk: 32, def: 28, spd: 8, spriteKey: "char_knight", innateAbility: { id: "ab_def_boost", name: "鉄壁", description: "防御力+25%", type: "stat_buff", stat: "def", value: 0.25 } },
            { id: "char_thief", name: "盗賊", rarity: "R", element: "none", hp: 80, atk: 38, def: 12, spd: 22, spriteKey: "char_thief", innateAbility: { id: "ab_spd_boost", name: "疾風", description: "速度+20%", type: "stat_buff", stat: "spd", value: 0.2 } },
            { id: "char_fire_mage", name: "炎術師", rarity: "R", element: "fire", hp: 70, atk: 50, def: 8, spd: 15, spriteKey: "char_fire_mage", innateAbility: { id: "ab_atk_boost_s", name: "魔力増幅", description: "攻撃力+15%", type: "stat_buff", stat: "atk", value: 0.15 } },
            { id: "char_water_knight", name: "海騎士", rarity: "R", element: "water", hp: 100, atk: 35, def: 20, spd: 12, spriteKey: "char_water_knight", innateAbility: { id: "ab_hp_boost_s", name: "生命力", description: "最大HP+15%", type: "stat_buff", stat: "hp", value: 0.15 } },
            { id: "char_wood_druid", name: "森のドルイド", rarity: "SR", element: "wood", hp: 95, atk: 40, def: 15, spd: 16, spriteKey: "char_wood_druid", innateAbility: { id: "ab_heal_boost_s", name: "自然の恵み", description: "回復量+20%", type: "heal_boost", value: 0.2 } },
            { id: "char_light_angel", name: "天使", rarity: "SSR", element: "light", hp: 100, atk: 48, def: 20, spd: 18, spriteKey: "char_light_angel", innateAbility: { id: "ab_light_boost", name: "神聖なる光", description: "光属性ダメージ+30%", type: "element_boost", element: "light", value: 0.3 } },
            { id: "char_dark_reaper", name: "死神", rarity: "SSR", element: "dark", hp: 85, atk: 58, def: 12, spd: 20, spriteKey: "char_dark_reaper", innateAbility: { id: "ab_dark_boost", name: "死の支配", description: "闇属性ダメージ+30%", type: "element_boost", element: "dark", value: 0.3 } }
        ];
    }

    static getFallbackSkills() {
        return [
            { id: "sk_fire_slash", name: "火炎斬り", rarity: "R", element: "fire", type: "attack_single", basePower: 120, description: "火属性の単体攻撃" },
            { id: "sk_water_shot", name: "水弾", rarity: "R", element: "water", type: "attack_single", basePower: 110, description: "水属性の単体攻撃" },
            { id: "sk_leaf_blade", name: "リーフブレード", rarity: "R", element: "wood", type: "attack_single", basePower: 115, description: "木属性の単体攻撃" },
            { id: "sk_holy_light", name: "聖光", rarity: "SR", element: "light", type: "attack_single", basePower: 140, description: "光属性の単体攻撃" },
            { id: "sk_dark_fang", name: "闇の牙", rarity: "SR", element: "dark", type: "attack_single", basePower: 145, description: "闇属性の単体攻撃" },
            { id: "sk_flame_burst", name: "炎の爆発", rarity: "SR", element: "fire", type: "attack_all", basePower: 80, description: "火属性の全体攻撃" },
            { id: "sk_tidal_wave", name: "大津波", rarity: "SR", element: "water", type: "attack_all", basePower: 75, description: "水属性の全体攻撃" },
            { id: "sk_heal", name: "ヒール", rarity: "R", element: "light", type: "heal_single", basePower: 100, description: "味方単体を回復" },
            { id: "sk_heal_all", name: "全体回復", rarity: "SR", element: "light", type: "heal_all", basePower: 60, description: "味方全体を回復" },
            { id: "sk_poison_fang", name: "毒牙", rarity: "R", element: "dark", type: "status", basePower: 90, description: "闇属性攻撃+猛毒付与", statusEffect: { type: "poison", chance: 0.5, duration: 3 } },
            { id: "sk_paralyze", name: "麻痺打撃", rarity: "SR", element: "light", type: "status", basePower: 100, description: "光属性攻撃+麻痺付与", statusEffect: { type: "paralysis", chance: 0.4, duration: 2 } },
            { id: "sk_atk_buff", name: "攻撃強化", rarity: "R", element: "none", type: "buff", basePower: 0, description: "味方単体の攻撃力UP", buffEffect: { stat: "atk", value: 0.3, duration: 3 } },
            { id: "sk_inferno", name: "インフェルノ", rarity: "SSR", element: "fire", type: "attack_single", basePower: 200, description: "火属性の超強力単体攻撃" },
            { id: "sk_absolute_zero", name: "絶対零度", rarity: "SSR", element: "water", type: "attack_all", basePower: 120, description: "水属性の超強力全体攻撃" },
            { id: "sk_divine_heal", name: "神聖回復", rarity: "SSR", element: "light", type: "heal_all", basePower: 90, description: "味方全体を大回復" }
        ];
    }

    static getFallbackAbilities() {
        return [
            { id: "ab_atk_up_s", name: "攻撃力強化・小", description: "攻撃力+10%", rarity: "R", type: "stat_buff", stat: "atk", value: 0.1 },
            { id: "ab_atk_up_m", name: "攻撃力強化・中", description: "攻撃力+20%", rarity: "SR", type: "stat_buff", stat: "atk", value: 0.2 },
            { id: "ab_atk_up_l", name: "攻撃力強化・大", description: "攻撃力+30%", rarity: "SSR", type: "stat_buff", stat: "atk", value: 0.3 },
            { id: "ab_hp_up_s", name: "HP強化・小", description: "最大HP+15%", rarity: "R", type: "stat_buff", stat: "hp", value: 0.15 },
            { id: "ab_hp_up_m", name: "HP強化・中", description: "最大HP+25%", rarity: "SR", type: "stat_buff", stat: "hp", value: 0.25 },
            { id: "ab_def_up_s", name: "防御力強化・小", description: "防御力+15%", rarity: "R", type: "stat_buff", stat: "def", value: 0.15 },
            { id: "ab_def_up_m", name: "防御力強化・中", description: "防御力+25%", rarity: "SR", type: "stat_buff", stat: "def", value: 0.25 },
            { id: "ab_spd_up_s", name: "速度強化・小", description: "速度+10%", rarity: "R", type: "stat_buff", stat: "spd", value: 0.1 },
            { id: "ab_spd_up_m", name: "速度強化・中", description: "速度+20%", rarity: "SR", type: "stat_buff", stat: "spd", value: 0.2 },
            { id: "ab_crit_rate", name: "会心の眼", description: "クリティカル率+10%", rarity: "SR", type: "crit_boost", stat: "rate", value: 0.1 },
            { id: "ab_crit_damage", name: "会心の極意", description: "クリティカルダメージ+30%", rarity: "SR", type: "crit_boost", stat: "damage", value: 0.3 },
            { id: "ab_poison_resist", name: "毒耐性", description: "猛毒耐性+50%", rarity: "SR", type: "status_resist", statusType: "poison", value: 0.5 },
            { id: "ab_heal_boost_s", name: "回復強化・小", description: "回復量+15%", rarity: "R", type: "heal_boost", value: 0.15 },
            { id: "ab_heal_boost_m", name: "回復強化・中", description: "回復量+25%", rarity: "SR", type: "heal_boost", value: 0.25 }
        ];
    }

    static getFallbackStages() {
        return [
            { stageNumber: 1, name: "草原", hpMin: 30, hpMax: 50, atkMin: 10, atkMax: 18, defMin: 5, defMax: 10, enemyCountMin: 3, enemyCountMax: 5, baseSP: 3, backgroundKey: "bg_grassland" },
            { stageNumber: 2, name: "森林", hpMin: 40, hpMax: 70, atkMin: 15, atkMax: 25, defMin: 8, defMax: 15, enemyCountMin: 4, enemyCountMax: 5, baseSP: 3, backgroundKey: "bg_forest" },
            { stageNumber: 3, name: "洞窟", hpMin: 55, hpMax: 95, atkMin: 20, atkMax: 32, defMin: 10, defMax: 20, enemyCountMin: 5, enemyCountMax: 5, baseSP: 3, backgroundKey: "bg_cave" },
            { stageNumber: 4, name: "廃墟", hpMin: 75, hpMax: 125, atkMin: 26, atkMax: 40, defMin: 13, defMax: 25, enemyCountMin: 5, enemyCountMax: 5, baseSP: 3, backgroundKey: "bg_ruins" },
            { stageNumber: 5, name: "火山", hpMin: 100, hpMax: 165, atkMin: 33, atkMax: 50, defMin: 17, defMax: 32, enemyCountMin: 5, enemyCountMax: 5, baseSP: 3, backgroundKey: "bg_volcano" },
            { stageNumber: 6, name: "氷原", hpMin: 130, hpMax: 215, atkMin: 42, atkMax: 62, defMin: 22, defMax: 40, enemyCountMin: 5, enemyCountMax: 5, baseSP: 3, backgroundKey: "bg_snowfield" },
            { stageNumber: 7, name: "魔城", hpMin: 170, hpMax: 280, atkMin: 52, atkMax: 78, defMin: 28, defMax: 50, enemyCountMin: 5, enemyCountMax: 5, baseSP: 3, backgroundKey: "bg_castle" },
            { stageNumber: 8, name: "魔王の間", hpMin: 300, hpMax: 500, atkMin: 70, atkMax: 110, defMin: 40, defMax: 70, enemyCountMin: 5, enemyCountMax: 5, baseSP: 0, backgroundKey: "bg_throne", isBoss: true }
        ];
    }
}
