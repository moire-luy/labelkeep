# Labelkeep

[한국어로 실행](https://moire-luy.github.io/labelkeep/) · [Try in English](https://moire-luy.github.io/labelkeep/?lang=en)

![Labelkeep · artwork captions](preview.png)

Keep dimensions, edition numbers and Korean won prices together in artwork captions.

한국어와 영어가 섞인 작품 캡션에서 `72.7 × 60.6 cm`의 단위만 다음 줄로 넘어가면 작품 크기를 한눈에 읽기 어렵습니다. Labelkeep은 크기, 에디션, 원화 가격을 찾아 각각 한 줄에 묶습니다. 캡션 너비보다 긴 묶음은 줄이 바뀝니다. [index.html](./index.html)에서 캡션 너비를 바꿔 가며 묶기 전과 뒤를 비교하고 구절도 직접 묶을 수 있습니다.

## Try the lab

Download the repository, extract it and open [index.html](./index.html) in a modern browser. No build, server or account is required. Choose **EN** or append `?lang=en` to the page URL to start in English.

1. Adjust **Caption width** and watch where the unit in `72.7 × 60.6 cm` lands.
2. Select a phrase in the editor, such as an artist’s full name, and press **Group selection**. Use Shift and the arrow keys to select text with the keyboard.
3. Turn off **Highlight groups** to see the plain result. **Copy code** gives you a standalone HTML and CSS sample at the selected width.

Text stays in the browser. Manual groups belong to the lab and its exported markup. They expand to include any overlapping automatic group. Editing the text clears manual groups.

## Use in a page

Copy [labelkeep.js](./labelkeep.js) and [labelkeep.css](./labelkeep.css) into your project. These files have no runtime dependencies. The demo’s font and controls are optional.

```html
<link rel="stylesheet" href="./labelkeep.css">
<p class="lk-caption" id="caption" style="max-width: 15rem"></p>
<script src="./labelkeep.js"></script>
<script>
  const text = '종이에 실크스크린, 72.7 × 60.6 cm\nEd. 3/12, KRW 2,400,000';
  document.getElementById('caption').innerHTML = Labelkeep.html(text);
</script>
```

The parser accepts **plain text**. `Labelkeep.html(text)` escapes the input and returns an HTML fragment for element content. It wraps each matched unit in a span with one of three classes. Use the fragment only in an HTML element’s content, never inside an attribute, script or style.

```html
<span class="lk-size">72.7 × 60.6 cm</span>
<span class="lk-edition">Ed. 3/12</span>
<span class="lk-price">KRW 2,400,000</span>
```

For custom rendering, `Labelkeep.split(text)` returns an ordered array of `{type, value}` objects. Concatenating the values reproduces the original input, including its spaces and line breaks. TypeScript declarations are in [labelkeep.d.ts](./labelkeep.d.ts).

```js
// Node.js, CommonJS
const Labelkeep = require('./labelkeep.js');
Labelkeep.split('한정판 Ed. 3/12');
// [{ type: 'text', value: '한정판 ' }, { type: 'edition', value: 'Ed. 3/12' }]
```

## What gets grouped

| Type | Examples |
| --- | --- |
| `size` | `72.7 × 60.6 cm`, `10 x 20 x 8 mm`, `30 × 40 ㎝`, `1.5×2 m` |
| `edition` | `Ed. 3/12`, `Edition 2/50`, `에디션 05 / 20`, `판화 3/12` |
| `price` | `1억 2,000만 원`, `3,200,000원`, `₩2,000,000`, `KRW 3,200,000` |
| `text` | Other content, including bare fractions and dates |

The stylesheet uses inline blocks capped at the available width. If a group is wider than the caption, the browser can wrap its contents. Hard line breaks stay in place. Widths and line endings can vary with the font and browser.

The parser recognizes a limited set of patterns. It does not validate prices or editions. It skips bare fractions such as `3/12`, units followed immediately by Korean particles, inches and foreign currencies. It requires JavaScript support for regular expression lookbehind, Unicode property escapes and `String.prototype.matchAll`.

## Test and contribute

Run `node --test` or `npm test` from the repository root with a recent Node.js release. There are no dependencies to install.

For a reproducible line-break report, include a fictional caption, the expected grouping, the column width, font and browser. Avoid sharing confidential copy or images.

## License

Code is distributed under the MIT license. The demo uses `moire-sans.woff2`, a renamed subset of [Pretendard](https://github.com/orioncactus/pretendard) that covers only the characters on the page, under the [SIL Open Font License 1.1](./OFL.txt).
