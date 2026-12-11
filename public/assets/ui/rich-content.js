/** Exam strings remain API 0.2.0 strings. Never accept raw HTML or remote images. */
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const MAX_RICH_LENGTH = 20000;

export function internalImagePath(value, basePath = '') {
    const base = /^\/[A-Za-z0-9_/-]+$/.test(basePath) ? basePath.replace(/\/$/, '') : '';
    let path = String(value ?? '');
    if (base && path.startsWith(base + '/assets/')) path = path.slice(base.length);
    // A small canonical namespace: no encoding, traversal, scheme, SVG, query or fragment.
    if (!/^\/assets\/images\/exams\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/i.test(path)) return null;
    return base + path;
}

/** Find an unescaped closing delimiter outside TeX braces. */
function mathEnd(source, start, close) {
    let braces = 0;
    for (let i = start; i < source.length; i++) {
        if (source[i] === '\\') {
            if (!braces && source.startsWith(close, i)) return i;
            i++;
        } else if (source[i] === '{') braces++;
        else if (source[i] === '}') braces = Math.max(0, braces - 1);
    }
    return -1;
}

export function createRichRenderer({MarkdownIt, katex, basePath = ''}) {
    const md = new MarkdownIt({html:false, linkify:false, typographer:false, breaks:true, maxNesting:20});
    const renderMath = (source, displayMode) => {
        const original = displayMode ? `\\[${source}\\]` : `\\(${source}\\)`;
        try {
            if (source.length > 4000) throw new Error('bounded math');
            const html = katex.renderToString(source, {displayMode, throwOnError:true, trust:false,
                strict:'error', maxExpand:1000, maxSize:20, macros:Object.create(null), output:'htmlAndMathml'});
            return `<span class="math-content${displayMode?' math-block':''}" tabindex="0" aria-label="Công thức">${html}</span>`;
        } catch {
            return `<span class="math-fallback"><span class="small">Công thức chưa hiển thị được; nội dung gốc:</span> <code>${escape(original)}</code></span>`;
        }
    };
    md.inline.ruler.before('escape', 'vizo_math', (state, silent) => {
        const open = state.src.slice(state.pos, state.pos + 2);
        if (open !== '\\(' && open !== '\\[') return false;
        const end = mathEnd(state.src, state.pos + 2, open === '\\(' ? '\\)' : '\\]');
        if (end < 0) {
            // An unfinished delimiter stays visible, including its backslash.
            if (!silent) { const token = state.push('text', '', 0); token.content = state.src.slice(state.pos); }
            state.pos = state.src.length;
            return true;
        }
        if (!silent) {
            const token = state.push('vizo_math', '', 0);
            token.content = state.src.slice(state.pos + 2, end);
            token.meta = {display:open === '\\['};
        }
        state.pos = end + 2;
        return true;
    });
    md.block.ruler.before('paragraph', 'vizo_math_block', (state, startLine, endLine, silent) => {
        const start = state.bMarks[startLine] + state.tShift[startLine];
        if (state.src.slice(start, start + 2) !== '\\[') return false;
        const end = mathEnd(state.src, start + 2, '\\]');
        if (end < 0 || end >= (state.bMarks[endLine] ?? state.src.length)) return false;
        let next = startLine;
        while (next < endLine && state.eMarks[next] < end + 2) next++;
        if (state.src.slice(end + 2, state.eMarks[next]).trim()) return false;
        if (silent) return true;
        const token = state.push('vizo_math', '', 0);
        token.block = true;
        token.content = state.src.slice(start + 2, end);
        token.meta = {display:true};
        state.line = next + 1;
        return true;
    });
    md.renderer.rules.vizo_math = (tokens, index) => renderMath(tokens[index].content, tokens[index].meta.display);
    // Content links are readable text, not exits from the current examination.
    md.renderer.rules.link_open = () => '<span class="content-link">';
    md.renderer.rules.link_close = () => '</span>';
    md.renderer.rules.image = (tokens, index) => {
        const token = tokens[index], src = internalImagePath(token.attrGet('src'), basePath);
        const alt = token.children?.map(t => t.content).join('').trim() || '';
        if (!src || !alt) return '<span class="image-fallback">Ảnh chưa hiển thị: cần đường dẫn ảnh nội bộ hợp lệ và mô tả hình.</span>';
        return `<span class="exam-image"><img src="${escape(src)}" alt="${escape(alt)}" decoding="async"><button type="button" class="image-zoom" data-action="zoom-image" data-image-src="${escape(src)}" data-image-alt="${escape(alt)}" disabled>Phóng to ảnh<span class="visually-hidden">: ${escape(alt)}</span></button><span class="image-fallback" hidden>Không tải được ảnh. Mô tả: ${escape(alt)}. Bạn có thể tải lại trang để thử lại.</span></span>`;
    };
    return value => {
        const source = String(value ?? '');
        if (source.length > MAX_RICH_LENGTH) return `<div class="rich-content plain-content"><p class="small">Nội dung dài được hiển thị dạng chữ để giữ đầy đủ đề.</p>${escape(source)}</div>`;
        // Preserve legacy prose exactly unless it explicitly uses the documented syntax.
        if (!/\\[([]|!\[|\*\*|`|^\s*(?:[-*+] |\d+\. )/m.test(source)) return `<div class="rich-content plain-content">${escape(source)}</div>`;
        return `<div class="rich-content">${md.render(source)}</div>`;
    };
}

export function hydrateImages(root) {
    root.querySelectorAll('.exam-image').forEach(frame => {
        const img = frame.querySelector('img'), button = frame.querySelector('button'), fallback = frame.querySelector('.image-fallback');
        const update = () => {
            const ok = img.complete && img.naturalWidth > 0;
            button.disabled = !ok;
            img.hidden = img.complete && !ok;
            fallback.hidden = !img.complete || ok;
        };
        img.addEventListener('load', update, {once:true});
        img.addEventListener('error', update, {once:true});
        update();
    });
}
