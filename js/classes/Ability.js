// Ability.js - アビリティクラス

class Ability {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.rarity = data.rarity || 'R';
        this.type = data.type;
        this.iconKey = data.iconKey;

        // タイプに応じた追加プロパティ
        this.stat = data.stat || null;           // stat_buff用
        this.element = data.element || null;      // element_boost用
        this.statusType = data.statusType || null; // status_resist用
        this.value = data.value || 0;
    }

    // アビリティをコピー
    clone() {
        return new Ability({
            id: this.id,
            name: this.name,
            description: this.description,
            rarity: this.rarity,
            type: this.type,
            iconKey: this.iconKey,
            stat: this.stat,
            element: this.element,
            statusType: this.statusType,
            value: this.value
        });
    }

    // アビリティ情報の文字列を取得
    getInfoString() {
        return `${this.name}: ${this.description}`;
    }

    // 効果の数値を百分率文字列で取得
    getValueString() {
        return `${Math.floor(this.value * 100)}%`;
    }
}

// アビリティブック（ガチャで獲得、キャラにセット可能）
class AbilityBook {
    constructor(ability) {
        this.ability = ability instanceof Ability ? ability : new Ability(ability);
        this.isUsed = false;
    }

    // アビリティブックを使用（キャラクターにセット）
    use() {
        if (!this.isUsed) {
            this.isUsed = true;
            return this.ability.clone();
        }
        return null;
    }

    // クローン
    clone() {
        const cloned = new AbilityBook(this.ability.clone());
        cloned.isUsed = this.isUsed;
        return cloned;
    }
}
