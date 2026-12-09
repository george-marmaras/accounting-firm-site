import pathlib

for name in ['404.html', '503-mentainence.html', 'index.html']:
    f = pathlib.Path('el') / name
    text = f.read_text(encoding='utf-8')
    orig = text
    out = []
    pos = 0
    while True:
        s = text.find('<h4>Πλοήγηση</h4>', pos)
        if s == -1:
            out.append(text[pos:])
            break
        e = text.find('</ul>', s)
        if e == -1:
            out.append(text[pos:])
            break
        e += len('</ul>')
        block = text[s:e]
        block = block.replace('Άρθρα', 'Ενημέρωση')
        out.append(text[pos:s])
        out.append(block)
        pos = e
    text = ''.join(out)
    if text != orig:
        f.write_text(text, encoding='utf-8')
        print('updated', name)
    else:
        print('no change', name)
