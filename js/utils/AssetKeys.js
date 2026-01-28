// AssetKeys.js - アセットキー定数

const AssetKeys = {
    // キャラクター
    CHAR_FIRE_WARRIOR: 'char_fire_warrior',
    CHAR_WATER_MAGE: 'char_water_mage',
    CHAR_WOOD_ARCHER: 'char_wood_archer',
    CHAR_LIGHT_PRIEST: 'char_light_priest',
    CHAR_DARK_ASSASSIN: 'char_dark_assassin',
    CHAR_KNIGHT: 'char_knight',
    CHAR_THIEF: 'char_thief',
    CHAR_FIRE_MAGE: 'char_fire_mage',

    // 敵
    ENEMY_SLIME: 'enemy_slime',
    ENEMY_GOBLIN: 'enemy_goblin',
    ENEMY_SKELETON: 'enemy_skeleton',
    ENEMY_WOLF: 'enemy_wolf',
    ENEMY_GOLEM: 'enemy_golem',
    ENEMY_DEMON: 'enemy_demon',

    // スキルアイコン
    ICON_SKILL_FIRE_SLASH: 'icon_skill_fire_slash',
    ICON_SKILL_FIRE_BURST: 'icon_skill_fire_burst',
    ICON_SKILL_ICE_LANCE: 'icon_skill_ice_lance',
    ICON_SKILL_BLIZZARD: 'icon_skill_blizzard',
    ICON_SKILL_VINE: 'icon_skill_vine',
    ICON_SKILL_HOLY: 'icon_skill_holy',
    ICON_SKILL_DARK_CLAW: 'icon_skill_dark_claw',
    ICON_SKILL_HEAL: 'icon_skill_heal',
    ICON_SKILL_MASS_HEAL: 'icon_skill_mass_heal',
    ICON_SKILL_POISON: 'icon_skill_poison',
    ICON_SKILL_PARALYZE: 'icon_skill_paralyze',
    ICON_SKILL_CONFUSE: 'icon_skill_confuse',
    ICON_SKILL_CURSE: 'icon_skill_curse',
    ICON_SKILL_POWER: 'icon_skill_power',
    ICON_SKILL_QUICK: 'icon_skill_quick',

    // アビリティアイコン
    ICON_AB_ATK: 'icon_ab_atk',
    ICON_AB_HP: 'icon_ab_hp',
    ICON_AB_DEF: 'icon_ab_def',
    ICON_AB_SPD: 'icon_ab_spd',
    ICON_AB_CRIT: 'icon_ab_crit',
    ICON_AB_FIRE: 'icon_ab_fire',
    ICON_AB_WATER: 'icon_ab_water',
    ICON_AB_HEAL: 'icon_ab_heal',
    ICON_AB_RESIST: 'icon_ab_resist',

    // 状態異常アイコン
    ICON_STATUS_POISON: 'icon_status_poison',
    ICON_STATUS_PARALYSIS: 'icon_status_paralysis',
    ICON_STATUS_BIND: 'icon_status_bind',
    ICON_STATUS_CONFUSION: 'icon_status_confusion',
    ICON_STATUS_HEAL_BLOCK: 'icon_status_heal_block',

    // UI
    UI_BUTTON: 'ui_button',
    UI_BUTTON_SMALL: 'ui_button_small',
    UI_PANEL: 'ui_panel',
    UI_CARD: 'ui_card',
    UI_SLOT: 'ui_slot',
    UI_SLOT_LOCKED: 'ui_slot_locked',
    UI_HP_BAR_BG: 'ui_hp_bar_bg',
    UI_HP_BAR_FILL: 'ui_hp_bar_fill',

    // 背景
    BG_TITLE: 'bg_title',
    BG_GACHA: 'bg_gacha',
    BG_GRASSLAND: 'bg_grassland',
    BG_FOREST: 'bg_forest',
    BG_CAVE: 'bg_cave',
    BG_RUINS: 'bg_ruins',
    BG_VOLCANO: 'bg_volcano',
    BG_SNOWFIELD: 'bg_snowfield',
    BG_CASTLE: 'bg_castle',
    BG_THRONE: 'bg_throne',

    // エフェクト
    FX_HIT: 'fx_hit',
    FX_HEAL: 'fx_heal'
};

// アセットキーのプレフィックスに応じた色を返す
function getAssetPlaceholderColor(key) {
    const colors = {
        'char_': 0x4488ff,   // キャラクター: 青
        'enemy_': 0xff4444,  // 敵: 赤
        'icon_skill_': 0xffaa00,   // スキルアイコン: オレンジ
        'icon_ab_': 0x44aaff,  // アビリティアイコン: 水色
        'icon_status_': 0xff66aa, // 状態異常: ピンク
        'ui_': 0x888888,     // UI: グレー
        'bg_': 0x224422,     // 背景: 深緑
        'fx_': 0xffff00      // エフェクト: 黄
    };

    for (const [prefix, color] of Object.entries(colors)) {
        if (key.startsWith(prefix)) {
            return color;
        }
    }
    return 0x888888;
}

// アセットキーに応じたサイズを返す
function getAssetPlaceholderSize(key) {
    if (key.startsWith('bg_')) {
        return { width: 800, height: 600 };
    }
    if (key.startsWith('icon_status_')) {
        return { width: 32, height: 32 };
    }
    if (key.startsWith('icon_')) {
        return { width: 48, height: 48 };
    }
    if (key.startsWith('char_') || key.startsWith('enemy_')) {
        return { width: 64, height: 64 };
    }
    if (key.startsWith('ui_button_small')) {
        return { width: 120, height: 40 };
    }
    if (key.startsWith('ui_button')) {
        return { width: 200, height: 60 };
    }
    if (key.startsWith('ui_panel')) {
        return { width: 300, height: 200 };
    }
    if (key.startsWith('ui_card')) {
        return { width: 150, height: 200 };
    }
    if (key.startsWith('ui_slot')) {
        return { width: 60, height: 60 };
    }
    if (key.startsWith('ui_hp_bar')) {
        return { width: 100, height: 12 };
    }
    if (key.startsWith('fx_')) {
        return { width: 64, height: 64 };
    }
    return { width: 64, height: 64 };
}
