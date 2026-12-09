import pathlib

files = sorted(pathlib.Path('el').glob('*.html'))
for f in files:
    text = f.read_text(encoding='utf-8')
    orig = text

    def replace_in_blocks(text, start_pattern, end_pattern):
        out = []
        pos = 0
        while True:
            s = text.find(start_pattern, pos)
            if s == -1:
                out.append(text[pos:])
                break
            e = text.find(end_pattern, s)
            if e == -1:
                out.append(text[pos:])
                break
            e += len(end_pattern)
            block = text[s:e]
            block = block.replace('Άρθρα', 'Ενημέρωση')
            out.append(text[pos:s])
            out.append(block)
            pos = e
        return ''.join(out)

    text = replace_in_blocks(text, '<header>', '</header>')
    text = replace_in_blocks(text, '<nav class="mobile-menu">', '</nav>')
    if text != orig:
        f.write_text(text, encoding='utf-8')
        print('updated', f.name)
    else:
        print('no change', f.name)
