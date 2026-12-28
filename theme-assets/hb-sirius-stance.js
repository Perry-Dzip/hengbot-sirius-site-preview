// Sirius Learning, gait track R359, balanced stance (simulation)
// https://hengbot-software.pages.dev/learning/academy/films/?film=5a49b975f6fce728a1a5
// The rig uses metres in the robot's local frame, +X forward, +Y left, +Z up.
const HALF_LENGTH = .092;
const HALF_WIDTH = .074;
const PLATFORM_DROP = .015;
const CROUCH = .030;
const smooth = t => t * t * (3 - 2 * t);
const approach = (x, target, step) => x + Math.max(-step, Math.min(step, target - x));

/** A standing layer for the existing leg solver. Authored moves keep their own feet. */
export class SiriusStance {
  low = 0;
  platform = 0;

  update(dt, motion, pose, standing) {
    const ground = standing && motion.rig.ground;
    this.low = approach(this.low, ground && motion.isLowStance ? 1 : 0, dt / .46);
    this.platform = approach(this.platform, ground ? 1 : 0, dt / .42);
    // Ease out with the existing IK blend when a clip takes over. Zeroing
    // the stance instantly would pull the paws inward on the first frame.
    pose.planted = standing ? 1 : motion.ik;
    // Centre the hips over the support rectangle. The standing clip is 10 mm aft.
    // Reserve travel for the downhill foot, as in the product studio's tilt demo.
    const slope = ground ? Math.abs(ground(HALF_LENGTH, 0)) + Math.abs(ground(0, HALF_WIDTH)) : 0;
    const reserve = Math.max(0, slope - .020);
    pose.bodyX += .010 * motion.ik;
    pose.bodyZ -= (PLATFORM_DROP + reserve) * smooth(this.platform)
                + (CROUCH - reserve) * smooth(this.low);
  }

  get stability() {
    return smooth(this.low);
  }
}

// Replace only the neutral footprint. The player's own gait and manual lift are
// additive, and its terrain callback samples the final target of each paw.
export function plantedTarget(target, id, clipTip, weight) {
  target.x += weight * ((id[0] === 'F' ? HALF_LENGTH : -HALF_LENGTH) - clipTip.x);
  target.y += weight * ((id[1] === 'L' ? HALF_WIDTH : -HALF_WIDTH) - clipTip.y);
  target.z -= weight * clipTip.z;
}
