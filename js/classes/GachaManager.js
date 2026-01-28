// GachaManager.js - ガチャ処理

class GachaManager {
    constructor(charactersData, abilitiesData) {
        this.characters = charactersData || [];
        this.abilities = abilitiesData || [];

        // レアリティ別にキャラクターを分類
        this.charactersByRarity = {
            R: this.characters.filter(c => c.rarity === 'R'),
            SR: this.characters.filter(c => c.rarity === 'SR'),
            SSR: this.characters.filter(c => c.rarity === 'SSR')
        };

        // レアリティ別にアビリティを分類
        this.abilitiesByRarity = {
            R: this.abilities.filter(a => a.rarity === 'R'),
            SR: this.abilities.filter(a => a.rarity === 'SR'),
            SSR: this.abilities.filter(a => a.rarity === 'SSR')
        };
    }

    // レアリティを抽選
    rollRarity() {
        const rand = Math.random();
        if (rand < RARITY_RATES.SSR) return 'SSR';
        if (rand < RARITY_RATES.SSR + RARITY_RATES.SR) return 'SR';
        return 'R';
    }

    // キャラクター/アビリティを抽選（7:3）
    rollIsCharacter() {
        return Math.random() < GAME_CONFIG.CHARACTER_RATIO;
    }

    // 指定レアリティからランダムにキャラクターを取得
    getRandomCharacter(rarity) {
        const pool = this.charactersByRarity[rarity];
        if (!pool || pool.length === 0) {
            // フォールバック: 全キャラから選択
            return randomChoice(this.characters);
        }
        return randomChoice(pool);
    }

    // 指定レアリティからランダムにアビリティを取得
    getRandomAbility(rarity) {
        const pool = this.abilitiesByRarity[rarity];
        if (!pool || pool.length === 0) {
            // フォールバック: 全アビリティから選択
            return randomChoice(this.abilities);
        }
        return randomChoice(pool);
    }

    // ガチャを実行
    performGacha(count = 10) {
        const results = [];

        for (let i = 0; i < count; i++) {
            const rarity = this.rollRarity();
            const isCharacter = this.rollIsCharacter();

            if (isCharacter) {
                const charData = this.getRandomCharacter(rarity);
                if (charData) {
                    const character = new Character(charData);
                    results.push({
                        type: 'character',
                        rarity: rarity,
                        item: character
                    });
                }
            } else {
                const abilityData = this.getRandomAbility(rarity);
                if (abilityData) {
                    const abilityBook = new AbilityBook(abilityData);
                    results.push({
                        type: 'ability',
                        rarity: rarity,
                        item: abilityBook
                    });
                }
            }
        }

        return results;
    }

    // ガチャ結果からキャラクターのみを抽出
    static extractCharacters(gachaResults) {
        return gachaResults
            .filter(r => r.type === 'character')
            .map(r => r.item);
    }

    // ガチャ結果からアビリティブックのみを抽出
    static extractAbilityBooks(gachaResults) {
        return gachaResults
            .filter(r => r.type === 'ability')
            .map(r => r.item);
    }
}
