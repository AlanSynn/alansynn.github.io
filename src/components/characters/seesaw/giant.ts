// Mo, who can lay its chin on something. Its head is as heavy as before, but now the wood under it says where it is.
import { Mo, type Mood } from '../stage/acts';
import { add, along, mix, sub, type V3 } from '../stage/math';
import { EYE_FAR, EYE_NEAR, HEAD, NECK_LONG } from '../stage/mo';

/** The lowest place under its muzzle, in the resting body. */
const CHIN: V3 = [0, -0.31, NECK_LONG + 0.5];

export class Giant extends Mo {
  /** 0 as usual, 1 when it can hardly believe it. */
  amazed = 0;
  private wide = 0;

  get chin() {
    return this.rig.at(HEAD, CHIN);
  }
  /** Between its eyes. */
  get eyes() {
    return this.rig.at(HEAD, [0, 0.075, NECK_LONG + 0.5]);
  }
  /**
   * Lays the chin exactly there. The head points along `way`, and half turns to the audience as always, so the nose
   * is wherever that puts it.
   */
  lay(seconds: number, mood: Omit<Mood, 'look'>, chin: V3, way: V3, calm?: number) {
    const nose = add(chin, sub(this.nose, this.chin));
    this.point.shift(nose);
    this.step(seconds, { ...mood, look: along(add(nose, [-0.6, 0.05, 0]), way, 5) }, nose, 3, calm);
  }
  override step(seconds: number, mood: Mood, goal: V3, heavy: number, calm?: number) {
    super.step(seconds, mood, goal, heavy, calm);
    this.wide += (this.amazed - this.wide) * Math.min(1, seconds * 7);
    if (this.wide < 0.02) return;
    const { rig, wide } = this;
    for (const eye of [EYE_FAR, EYE_NEAR]) {
      const [x, y, z] = rig.scale[eye];
      rig.scale[eye] = [x * (1 + 0.2 * wide), y * mix(1, 1.28, wide), z];
      rig.follow(eye);
    }
    rig.settle(0, 1, [0, 0, 0], 8.5, 0.3);
  }
}
