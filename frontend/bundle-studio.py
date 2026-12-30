from pathlib import Path
import subprocess
root=Path(__file__).resolve().parent
d=root/'public'/'studio'
subprocess.run(['node','-e',"require('esbuild').buildSync({entryPoints:['src/legacy-player.jsx'],bundle:true,minify:true,outfile:'public/studio/scene-player.js'})"],cwd=root,check=True)
catalog=(root.parent/'data'/'syllabus_catalog_1_10.json').read_bytes()
media=(d/'media'/'manifest.json').read_bytes()
names='reader voice9 catalog platform school-data notes scenes scene-player depth units school words story topics curious visual-beats teaching-scenes document-lesson assessment easy-cards storyboard hotspots visual-lessons movie extra7 teach8 lex10 follow10 garden11 demo chapters models'.split()
(d/'classroom11.js').write_bytes(b'\n;\n'.join([b'const syllabusCatalog='+catalog, b'const lessonMedia='+media, *((d/(n+'.js')).read_bytes() for n in names)]))
