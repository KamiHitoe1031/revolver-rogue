// RevolverAnimation.js - リボルバー演出システム（Phase 2で詳細実装）
// MVP版では基本構造のみ

class RevolverAnimation {
    constructor(scene, x, y, skillSlots) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.skillSlots = skillSlots;
        this.container = null;
        this.slotSprites = [];
        this.indicator = null;
        this.targetSlotIndex = 0;
        this.timing = null;
    }

    create() {
        this.container = this.scene.add.container(this.x, this.y);
        this.container.setDepth(1000);

        // リボルバー本体
        const revolverBase = this.scene.add.graphics();
        revolverBase.fillStyle(0x222233, 0.95);
        revolverBase.fillCircle(0, 0, 90);
        revolverBase.lineStyle(4, 0x6688aa, 1);
        revolverBase.strokeCircle(0, 0, 90);
        revolverBase.lineStyle(2, 0x445566, 0.5);
        revolverBase.strokeCircle(0, 0, 70);
        this.container.add(revolverBase);

        // 5つのスキルスロット
        const slotRadius = 55;
        for (let i = 0; i < 5; i++) {
            const angle = (i * 72 - 90) * Math.PI / 180;
            const slotX = Math.cos(angle) * slotRadius;
            const slotY = Math.sin(angle) * slotRadius;

            const slotBg = this.scene.add.graphics();
            slotBg.fillStyle(0x333344, 1);
            slotBg.fillCircle(slotX, slotY, 24);
            slotBg.lineStyle(2, 0x556677, 1);
            slotBg.strokeCircle(slotX, slotY, 24);
            this.container.add(slotBg);

            const skill = this.skillSlots[i];
            let slotContent;

            if (skill) {
                slotContent = this.scene.add.text(slotX, slotY, skill.name.substring(0, 2), {
                    fontSize: '14px',
                    fontFamily: 'Arial',
                    color: '#ffffff',
                    fontStyle: 'bold'
                }).setOrigin(0.5);
            } else {
                slotContent = this.scene.add.text(slotX, slotY, '通常', {
                    fontSize: '12px',
                    fontFamily: 'Arial',
                    color: '#888888'
                }).setOrigin(0.5);
            }
            this.container.add(slotContent);

            this.slotSprites.push({
                bg: slotBg,
                content: slotContent,
                x: slotX,
                y: slotY,
                baseAngle: i * 72 - 90
            });
        }

        // インジケーター
        this.indicator = this.scene.add.triangle(0, -100, 0, 15, -12, 0, 12, 0, 0xffcc00);
        this.indicator.setStrokeStyle(2, 0xffffff, 1);
        this.container.add(this.indicator);

        // 中央装飾
        const centerDeco = this.scene.add.graphics();
        centerDeco.fillStyle(0x445566, 1);
        centerDeco.fillCircle(0, 0, 15);
        centerDeco.lineStyle(2, 0x6688aa, 1);
        centerDeco.strokeCircle(0, 0, 15);
        this.container.add(centerDeco);

        this.container.setAlpha(0);
        this.container.setScale(0.3);
    }

    spin(selectedIndex, battleSpeed, onComplete) {
        this.targetSlotIndex = selectedIndex;

        const durations = {
            1: { fadeIn: 200, spin: 1500, hold: 300, fadeOut: 200 },
            2: { fadeIn: 100, spin: 750, hold: 150, fadeOut: 100 },
            3: { fadeIn: 50, spin: 300, hold: 100, fadeOut: 50 }
        };
        this.timing = durations[battleSpeed] || durations[1];

        // フェードイン
        this.scene.tweens.add({
            targets: this.container,
            alpha: 1,
            scale: 1,
            duration: this.timing.fadeIn,
            ease: 'Back.easeOut',
            onComplete: () => this.startSpin(onComplete)
        });
    }

    startSpin(onComplete) {
        const baseRotation = 360 * 2;
        const targetOffset = this.targetSlotIndex * 72;
        const targetAngle = baseRotation + targetOffset;

        this.scene.tweens.add({
            targets: this.container,
            angle: targetAngle,
            duration: this.timing.spin,
            ease: 'Cubic.easeOut',
            onComplete: () => this.onSpinComplete(onComplete)
        });
    }

    onSpinComplete(onComplete) {
        this.scene.cameras.main.shake(80, 0.008);

        // フラッシュ
        const flash = this.scene.add.graphics();
        flash.fillStyle(0xffffff, 0.7);
        flash.fillCircle(this.x, this.y, 120);
        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 150,
            onComplete: () => flash.destroy()
        });

        this.scene.time.delayedCall(this.timing.hold, () => {
            this.hide(onComplete);
        });
    }

    hide(onComplete) {
        this.scene.tweens.add({
            targets: this.container,
            alpha: 0,
            scale: 0.5,
            duration: this.timing.fadeOut,
            ease: 'Back.easeIn',
            onComplete: () => {
                if (onComplete) onComplete();
            }
        });
    }

    destroy() {
        if (this.container) {
            this.container.destroy();
            this.container = null;
        }
        this.slotSprites = [];
    }
}
