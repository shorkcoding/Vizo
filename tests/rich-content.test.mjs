import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import MarkdownIt from 'markdown-it';
import katex from 'katex';
import {createRichRenderer,internalImagePath,MAX_RICH_LENGTH} from '../public/assets/ui/rich-content.js';
import {renderExam,renderReview,DeadlineWarnings} from '../public/assets/ui/exam.js';
const render=createRichRenderer({MarkdownIt,katex});
test('legacy text preserves Vietnamese, line breaks, comparison signs and incidental underscores',()=>{
 const value='Tìm user_name: 2 < 3 & 5 > 4\nĐáp án của bạn.';const html=render(value);
 assert.ok(html.includes('plain-content'));assert.ok(html.includes('user_name: 2 &lt; 3 &amp; 5 &gt; 4\nĐáp án'));assert.ok(!html.includes('<em>'));
});
test('inline, multiline block and escaped braces render real accessible math',()=>{
 for(const value of ['Giá trị \\(x^2 + 1\\).','\\[\n\\frac{1}{2} + \\sqrt{4}\n\\]','\\(\\{x\\}\\)']){
  const html=render(value);assert.match(html,/class="katex"/);assert.match(html,/<math/);assert.doesNotMatch(html,/math-fallback/);
 }
});
test('code spans are not interpreted as math',()=>assert.doesNotMatch(render('`\\(x^2\\)`'),/class="katex"/));
test('malformed and unfinished formulae keep escaped original content and the surrounding question',()=>{
 const html=render('Trước \\(\\badcommand{<img onerror=x>}\\) sau.');assert.match(html,/math-fallback/);assert.match(html,/&lt;img/);assert.match(html,/sau\./);assert.ok(!html.includes('<img onerror'));
 assert.ok(render('Câu \\(x^2').includes('\\(x^2'));
});
test('raw HTML and attribute payloads cannot become DOM elements',()=>{
 const html=render('**Đề** <script>alert(1)</script> <img src=x onerror="alert(1)">');
 assert.doesNotMatch(html,/<script|<img/);assert.match(html,/&lt;script&gt;/);
 const image=render('![mô tả " onclick="alert(1)](/assets/images/exams/safe.png)');assert.doesNotMatch(image,/ onclick="/);assert.match(image,/&quot;/);
});
test('only canonical internal raster paths are accepted, including subdirectory deployments',()=>{
 assert.equal(internalImagePath('/assets/images/exams/math/figure-1.png','/vizo'),'/vizo/assets/images/exams/math/figure-1.png');
 assert.equal(internalImagePath('/vizo/assets/images/exams/a.webp','/vizo'),'/vizo/assets/images/exams/a.webp');
 for(const src of ['https://evil.test/a.png','//evil/a.png','data:image/png;base64,abc','javascript:alert(1)','/assets/images/exams/../secret.png','/assets/images/exams/%2e%2e/a.png','/assets/images/exams/a.svg','/assets/images/exams/a.png?x=1','/assets/images/exams/a.png#fragment','/assets/images/exams/a\\b.png','/assets/images/other/a.png'])assert.equal(internalImagePath(src),null,src);
});
test('invalid/missing-alt image renders a visible fallback with no image request',()=>{
 for(const value of ['![remote](https://evil.test/a.png)','![](/assets/images/exams/a.png)','![traversal](/assets/images/exams/../a.png)']){const html=render(value);assert.doesNotMatch(html,/<img/);assert.match(html,/Ảnh chưa hiển thị/);}
});
test('valid internal images use separate native zoom buttons, escaped alt and base path',()=>{
 const html=createRichRenderer({MarkdownIt,katex,basePath:'/vizo'})('![Tam giác](/assets/images/exams/triangle.png)');
 assert.match(html,/src="\/vizo\/assets\/images\/exams\/triangle.png"/);assert.match(html,/alt="Tam giác"/);assert.match(html,/data-action="zoom-image"/);assert.doesNotMatch(html,/onerror=|<label/);
});
test('TeX cannot inject trusted HTML or remote resources; macros cannot leak across questions',()=>{
 for(const value of ['\\(\\href{javascript:alert(1)}{x}\\)','\\(\\htmlClass{evil}{x}\\)','\\(\\includegraphics{https://evil.test/a.png}\\)']){
 const html=render(value);assert.doesNotMatch(html,/<a\b|<img\b|class="evil"/);
 }
 render('\\(\\gdef\\vizoTestMacro{42}\\vizoTestMacro\\)');assert.match(render('\\(\\vizoTestMacro\\)'),/math-fallback/);
 assert.match(render('\\(\\def\\a{\\a}\\a\\)'),/math-fallback/);
});
test('overlong content remains complete and escaped instead of silently truncating the exam',()=>{
 const value='x'.repeat(MAX_RICH_LENGTH)+'<tail>';const html=render(value);assert.ok(html.includes('x'.repeat(MAX_RICH_LENGTH)));assert.match(html,/&lt;tail&gt;/);assert.doesNotMatch(html,/<tail>/);
});
test('content links are inert readable text and lists stay semantic',()=>{
 const html=render('- **Một**\n- [Hai](https://example.test)');assert.match(html,/<ul>/);assert.match(html,/<strong>Một/);assert.doesNotMatch(html,/<a\b|href=/);assert.match(html,/Hai/);
});
const attempt={id:1,status:'in_progress',version_number:2,attempt_number:1,exam:{title:'Đề mẫu',class_name:'Lớp mẫu',questions:[{id:10,content:'Câu hỏi',options:[{id:11,content:'A',is_correct:true},{id:12,content:'B',is_correct:false}]}]},answers:[{question_id:10,option_id:12}],review_available:true};
test('active exam ignores answer-key fields even if mistakenly supplied; radio and rich content are separate',()=>{
 const html=renderExam({attempt,index:0,answers:{10:12},renderRich:render});assert.doesNotMatch(html,/Đáp án đúng|is_correct|class="correct"/);assert.match(html,/value="12"[^>]*checked/);assert.doesNotMatch(html,/<label[^>]*>[^]*?<button[^]*?<\/label>/);
});
test('review requires submitted state AND explicit review permission',()=>{
 for(const status of ['in_progress','locked'])assert.equal(renderReview({...attempt,status},render),'');
 assert.equal(renderReview({...attempt,status:'submitted',review_available:false},render),'');
 const html=renderReview({...attempt,status:'submitted'},render);assert.match(html,/Đáp án đúng/);assert.match(html,/Bạn chọn/);
});
test('deadline announcements fire once, in urgency order, reset by attempt and avoid misleading short exams',()=>{
 const warnings=new DeadlineWarnings(), clock=(id,duration=1200)=>({id,started_at:'2026-12-09T10:00:00Z',deadline_at:new Date(Date.parse('2026-12-09T10:00:00Z')+duration*1000).toISOString()});assert.equal(warnings.next(clock(1),400),'');assert.match(warnings.next(clock(1),299),/5 phút/);assert.equal(warnings.next(clock(1),250),'');assert.match(warnings.next(clock(1),60),/1 phút/);assert.equal(warnings.next(clock(1),59),'');assert.equal(warnings.next(clock(1),0),'');assert.match(warnings.next(clock(2),30),/1 phút/);assert.equal(warnings.next(clock(2),29),'');assert.equal(warnings.next(clock(3,60),50),'');
});
test('all KaTeX font URLs resolve to shipped local WOFF2 files',async()=>{
 const css=await readFile(new URL('../public/assets/vendor/katex.min.css',import.meta.url),'utf8');const urls=[...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]);assert.ok(urls.length>10);
 for(const url of urls){assert.ok(url.endsWith('.woff2'));assert.ok((await readFile(new URL('../public/assets/vendor/'+url,import.meta.url))).length>0);}
});
