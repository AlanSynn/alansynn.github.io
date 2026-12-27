// What the visitor has decided so far. The bench, the plan and the printed sheets all read it here.

import { BORI, ROD, type Body, type Part } from './bori';
import { HELLO } from './line';
import { saw, squeeze, type Cut } from './short';

export type Way = 'all' | 'part';
export type News = 'body' | 'name' | 'hello' | 'wheels' | 'kept';
export class Maker {
  body: Body = { ...BORI };
  constructor(public name: string) {}
  hello: Float32Array = HELLO;
  wheels: Record<Part, number> = { ...ROD };
  /** The shorter hello they said is still her. Until then it is the whole one. */
  kept: { way: Way; long: number } | null = null;
  private heard: ((news: News) => void)[] = [];
  on(tell: (news: News) => void) {
    this.heard.push(tell);
  }
  say(news: News) {
    this.heard.forEach((tell) => tell(news));
  }
  cut(): Cut {
    return this.kept?.way === 'part'
      ? saw(this.hello, this.kept.long)
      : squeeze(this.hello, this.kept?.long ?? this.hello.length);
  }
}
