// Works next to the page, so that nothing stutters while the two of them are being sculpted.
import { sculptBori } from './bori';
import { sculptMo } from './mo';

onmessage = ({ data: [who, hairs] }: MessageEvent<['bori' | 'mo', number]>) => {
  const creature = (who === 'bori' ? sculptBori : sculptMo)(hairs);
  postMessage(creature, { transfer: [creature.hair.data] });
};
