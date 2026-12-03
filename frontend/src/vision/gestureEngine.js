export class GestureEngine {
    constructor() {
        this.target = null;
        this.targetSince = 0;
        this.latched = false;
        this.holdTime = 700;
    }

    distance(a, b) {
        return Math.hypot(
            a.x - b.x,
            a.y - b.y,
            (a.z || 0) - (b.z || 0)
        );
    }

    fingerExtended(hand, tip, pip) {
        return (
            this.distance(hand[tip], hand[0]) >
            this.distance(hand[pip], hand[0]) * 1.15
        );
    }

    recognize(results) {
        if (!results ||
            !results.landmarks ||
            !results.landmarks.length
        ) {
            return "No Hand";
        }

        const hand = results.landmarks[0];

        const index = this.fingerExtended(hand, 8, 6);
        const middle = this.fingerExtended(hand, 12, 10);
        const ring = this.fingerExtended(hand, 16, 14);
        const pinky = this.fingerExtended(hand, 20, 18);

        if (index && middle && ring && pinky) {
            return "Open Palm";
        }

        if (index && middle && !ring && !pinky) {
            return "Select";
        }

        return "Move";
    }

    reset() {
        this.target = null;
        this.targetSince = 0;
        this.latched = false;
    }

    select(target, now) {
        if (!target) {
            this.reset();
            return false;
        }

        if (target !== this.target) {
            this.target = target;
            this.targetSince = now;
            this.latched = false;
            return false;
        }

        if (!this.latched &&
            now - this.targetSince >= this.holdTime
        ) {
            this.latched = true;
            return true;
        }

        return false;
    }

    progress(now) {
        if (!this.target) return 0;

        return Math.min(
            1,
            (now - this.targetSince) / this.holdTime
        );
    }
}