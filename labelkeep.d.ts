export as namespace Labelkeep;
export = Labelkeep;

declare namespace Labelkeep {
  type PartType = 'text' | 'size' | 'price' | 'edition';

  interface Part {
    type: PartType;
    value: string;
  }

  /** Split a plain-text label without changing its characters or whitespace. */
  function split(text: string): Part[];

  /** Return an escaped HTML fragment for element content. */
  function html(text: string): string;
}
