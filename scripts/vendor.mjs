import {copyFile,mkdir,readFile,writeFile,readdir} from 'node:fs/promises';
import {build} from 'esbuild';
await mkdir('public/assets/vendor',{recursive:true});
for(const [source,target] of Object.entries({'bootstrap/dist/css/bootstrap.min.css':'bootstrap.min.css','sweetalert2/dist/sweetalert2.all.min.js':'sweetalert2.min.js','chart.js/dist/chart.umd.js':'chart.min.js','jquery/dist/jquery.min.js':'jquery.min.js','datatables.net/js/dataTables.min.js':'datatables.min.js','datatables.net-dt/css/dataTables.dataTables.min.css':'datatables.min.css'}))await copyFile('node_modules/'+source,'public/assets/vendor/'+target);
// markdown-it 15 ships package imports: bundle them for browsers, without CDN/import maps.
await build({stdin:{contents:"export {default as MarkdownIt} from 'markdown-it'; export {default as katex} from 'katex';",resolveDir:process.cwd()},bundle:true,format:'esm',platform:'browser',target:'es2020',minify:true,legalComments:'eof',outfile:'public/assets/vendor/exam-content.mjs'});
await mkdir('public/assets/vendor/fonts',{recursive:true});
for(const font of await readdir('node_modules/katex/dist/fonts'))if(font.endsWith('.woff2'))await copyFile('node_modules/katex/dist/fonts/'+font,'public/assets/vendor/fonts/'+font);
// Supported browsers use WOFF2. Keep only the shipped sources; never reference missing font files.
const css=(await readFile('node_modules/katex/dist/katex.min.css','utf8')).replace(/src:([^;}]+)/g,(_,sources)=>'src:'+sources.split(',').filter(source=>source.includes('.woff2')).join(','));
await writeFile('public/assets/vendor/katex.min.css',css);
for(const name of ['katex','markdown-it'])await copyFile('node_modules/'+name+'/LICENSE','public/assets/vendor/'+name+'-LICENSE.txt');
