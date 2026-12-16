# Contributing to Labelkeep

A good example pairs a caption that should group with a similar one that should stay plain. For instance, `Ed. 3/12` is an edition and a bare `3/12` stays plain text.

Use fictional captions and invented numbers. Keep exact spaces and line breaks. Leave out names, private links and unpublished copy.

## Pull requests

1. Describe the intended grouping or line break and the result before the change.
2. For parser changes, add both examples to `labelkeep.test.mjs`. Check that joining token values reproduces the input exactly and that HTML output escapes the caption.
3. Run `node --test` from the project root with Node.js 26. No installation step is needed.
4. Include the test result. For a layout change, check a narrow column and a wide one. Report their widths, browser, font, font size and zoom.

The code uses the [MIT License](LICENSE). The bundled font has a [separate license](OFL.txt).
