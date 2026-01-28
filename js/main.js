// main.js - ゲーム設定・Phaser起動

// ゲーム全体で共有する状態
const GameState = {
    // ガチャ結果
    gachaResults: [],

    // 選択したパーティ
    party: [],

    // 所持アビリティブック
    abilityBooks: [],

    // 所持スキル（ドロップで獲得）
    acquiredSkills: [],

    // 現在のステージ
    currentStage: 1,

    // スキルポイント
    skillPoints: 0,

    // リセット関数
    reset: function () {
        this.gachaResults = [];
        this.party = [];
        this.abilityBooks = [];
        this.acquiredSkills = [];
        this.currentStage = 1;
        this.skillPoints = 0;
    }
};

// Phaserゲーム設定
const config = {
    type: Phaser.AUTO,
    width: GAME_CONFIG.SCREEN_WIDTH,
    height: GAME_CONFIG.SCREEN_HEIGHT,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: {
            width: 400,
            height: 300
        },
        max: {
            width: 1600,
            height: 1200
        }
    },
    scene: [
        BootScene,
        PreloadScene,
        TitleScene,
        GachaScene,
        PartySelectScene,
        AbilitySetScene,
        BattleScene,
        RewardScene,
        SkillEditScene,
        ResultScene,
        GameOverScene
    ]
};

// ゲーム開始
const game = new Phaser.Game(config);
