// Words on top of the picture: one caption, two buttons, the list of typos, the end.
import { url } from './clay'
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
/** Lines break after commas and full stops first, and inside a clause only when they must. */
const words = (el: Element, t: string) => el.replaceChildren(...(t.match(/[^，。！？…：；]+[，。！？…：；」]*|[，。！？…：；]+/g) ?? [t]).map((x) => { const s = document.createElement('span'); s.textContent = x; return s }))
const WHO: Record<string, string> = { E: '小編', I: '輸入法', S: '聖誕老公公', H: '哈姆', D: '麋鹿', G: '阿嬤', C: '企鵝老師', N: '雪人', K: '母雞', T: '剩蛋樹', B: '小雞' }, HEADS = 'EISHDGCNKTB'
export const TYPOS = [['耶誕', '噎蛋'], ['哈姆立克', '哈姆立刻'], ['麋鹿', '迷路'], ['煙囪', '醃蔥'], ['平安夜', '平安噎'], ['聖誕樹', '剩蛋樹'], ['你', '噎到了'], ['耶誕', '液氮']] as const
export class UI {
  cap = $('cap'); private p = this.cap.querySelector('p')!; private head = this.cap.querySelector('i')!; snd = $<HTMLButtonElement>('snd'); book = $<HTMLButtonElement>('book'); private act = $<HTMLButtonElement>('act'); private list = $('list'); private end = $('end'); private timer = 0; go: (n: number) => void = () => {}
  constructor() {
    this.head.style.backgroundImage = `url(${url('heads.webp')})`; this.book.onclick = () => this.open(this.list.hidden); this.list.onclick = (e) => { if (e.target === this.list) this.open(false) }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !this.list.hidden) { this.open(false); this.book.focus() } })
    const ol = this.list.querySelector('ol')!; TYPOS.forEach(([a, b], i) => { const li = document.createElement('li'), k = document.createElement('button'); k.innerHTML = `<s>${a}</s><b>${b}</b>`; k.setAttribute('aria-label', `${a}打成${b}`); k.onclick = () => { this.open(false); this.go(i) }; li.append(k); ol.append(li) })
  }
  open(on: boolean) { this.list.hidden = !on; this.book.setAttribute('aria-expanded', String(on)); if (on) (this.list.querySelector('.now') as HTMLElement | null ?? this.list.querySelector('button'))?.focus({ preventScroll: true }) }
  get listOpen() { return !this.list.hidden }
  now(n: number) { this.list.querySelectorAll('button').forEach((b, i) => b.classList.toggle('now', i === Math.min(7, n))) }
  caption(w: string, t: string) { clearTimeout(this.timer); this.cap.hidden = false; words(this.p, t); this.p.setAttribute('aria-label', `${WHO[w]}：${t}`); this.head.style.backgroundPosition = `${HEADS.indexOf(w) * 10}% 0`; this.cap.classList.remove('in'); void this.cap.offsetWidth; this.cap.classList.add('in') }
  /** Takes the caption away once nobody has talked for a while. */
  hush() { if (!this.cap.hidden) { this.cap.hidden = true } }
  action(label: string, go?: () => void) { this.act.hidden = !label; this.act.textContent = label; this.act.onclick = go ?? null }
  /** The last card: at most three buttons. */
  finish(b: [string, () => void][]) { this.end.replaceChildren(...b.map(([t, f]) => { const k = document.createElement('button'); k.textContent = t; k.onclick = f; return k })); this.end.hidden = false }
  /** A word on the last button for a moment. */
  said(t: string) { const b = this.end.lastElementChild as HTMLElement, w = b.textContent!; b.style.minWidth = b.offsetWidth + 'px'; b.textContent = t; setTimeout(() => { b.textContent = w }, 1600) }
  unfinish() { this.end.hidden = true }
  safe(s: 't' | 'b') { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s' + s)) || 0 }
  /** Room the picture leaves free: a fixed strip for the caption, so nothing moves when somebody talks. */
  room(H: number, seen: number) { return { top: 12 + this.safe('t'), bottom: H - seen + parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--strip')) + this.safe('b') } }
}
