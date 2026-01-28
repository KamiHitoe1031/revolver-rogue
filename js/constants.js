// constants.js - ゲーム定数定義

const ELEMENTS = {
    FIRE: 'fire',
    WATER: 'water',
    WOOD: 'wood',
    LIGHT: 'light',
    DARK: 'dark',
    NONE: 'none'
};

const ELEMENT_ADVANTAGES = {
    fire: 'wood',
    water: 'fire',
    wood: 'water',
    light: 'dark',
    dark: 'light'
};

const ELEMENT_COLORS = {
    fire: 0xff4444,
    water: 0x4488ff,
    wood: 0x44cc44,
    light: 0xffffaa,
    dark: 0x8844aa,
    none: 0xaaaaaa
};

const ELEMENT_EMOJI = {
    fire: '🔥',
    water: '💧',
    wood: '🌿',
    light: '✨',
    dark: '🌙',
    none: '⚪'
};

const RARITIES = {
    R: 'R',
    SR: 'SR',
    SSR: 'SSR'
};

const RARITY_COLORS = {
    R: 0x888888,
    SR: 0xffaa00,
    SSR: 0xff44ff
};

const RARITY_RATES = {
    R: 0.70,
    SR: 0.25,
    SSR: 0.05
};

const RARITY_STAT_MULTIPLIERS = {
    R: 1.0,
    SR: 1.2,
    SSR: 1.5
};

const STATUS_EFFECTS = {
    BIND: 'bind',
    PARALYSIS: 'paralysis',
    HEAL_BLOCK: 'heal_block',
    CONFUSION: 'confusion',
    POISON: 'poison'
};

const STATUS_EFFECT_CONFIG = {
    bind: { duration: 2, name: '束縛' },
    paralysis: { cureChance: 0.5, name: '麻痺' },
    heal_block: { duration: 3, healReduction: 0.25, name: '回復阻害' },
    confusion: { duration: 2, allyTargetChance: 0.5, name: '混乱' },
    poison: { duration: 4, damagePercent: 0.125, name: '猛毒' }
};

const SKILL_TYPES = {
    ATTACK_SINGLE: 'attack_single',
    ATTACK_ALL: 'attack_all',
    HEAL_SINGLE: 'heal_single',
    HEAL_ALL: 'heal_all',
    BUFF: 'buff',
    DEBUFF: 'debuff',
    STATUS: 'status'
};

const SKILL_LEVEL_MULTIPLIERS = [1.0, 1.2, 1.5, 1.8, 2.2];
const SKILL_UPGRADE_COSTS = [0, 3, 5, 8, 12];
const MAX_SKILL_LEVEL = 5;

const ABILITY_TYPES = {
    STAT_BUFF: 'stat_buff',
    ELEMENT_BOOST: 'element_boost',
    STATUS_RESIST: 'status_resist',
    HEAL_BOOST: 'heal_boost',
    CRIT_BOOST: 'crit_boost'
};

const GAME_CONFIG = {
    SCREEN_WIDTH: 800,
    SCREEN_HEIGHT: 600,
    PARTY_SIZE: 5,
    SKILL_SLOT_COUNT: 5,
    ABILITY_SLOT_COUNT: 3,
    GACHA_PULL_COUNT: 10,
    CHARACTER_RATIO: 0.7,
    TOTAL_STAGES: 8,
    BASE_CRIT_RATE: 0.1,
    BASE_CRIT_DAMAGE: 1.5,
    DAMAGE_VARIANCE: 0.1,
    ELEMENT_ADVANTAGE_MULTIPLIER: 1.25,
    ELEMENT_DISADVANTAGE_MULTIPLIER: 0.75
};
