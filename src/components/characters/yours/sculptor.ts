// Sews next to the page, so that nothing stutters while a drawing gets its coat.
import { sew, type Order } from './plush';

onmessage = ({ data: [name, order] }: MessageEvent<[number, Order]>) => {
  const made = sew(order);
  postMessage([name, made], { transfer: [made.creature.hair.data] });
};
