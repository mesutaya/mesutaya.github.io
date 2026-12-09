import pathlib
d=pathlib.Path(__file__).parent
js='\n'.join((d/f).read_text() for f in ['geo.js','data.js','logic.js','imm.js','tajemnica.js','lvl.js','ui.js'])
(d/'index.html').write_text((d/'shell.html').read_text().replace('/*JS*/',js))
print(len((d/'index.html').read_text().encode()))
