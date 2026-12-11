/** Pure presentation: no fetch, grading, deadlines or answer keys in the exam view. */
import {escapeHtml as esc} from './shell.js';

const button = (text, action, attributes = '', style = '') => `<button type="button" class="btn ${style}" data-action="${action}" ${attributes}>${text}</button>`;

export function renderExam({attempt:a, index, answers, renderRich}) {
    const questions = a.exam.questions, q = questions[index], count = Object.keys(answers).length;
    return `<div class="exam-top"><div><h1>${esc(a.exam.title)}</h1><p>${esc(a.exam.class_name)} · Phiên bản ${a.version_number} · Lượt ${a.attempt_number} · Thời gian theo máy chủ</p><p id="mobile-exam-progress" class="mobile-only">Đã trả lời ${count}/${questions.length} câu</p></div><div><span class="small">Còn lại</span><div id="timer" class="timer" role="timer" aria-label="Thời gian còn lại"></div></div></div>
    <div class="exam-layout"><section class="panel question-panel" aria-labelledby="question-title"><h2 id="question-title" tabindex="-1" class="question-position">Câu ${index+1} / ${questions.length} · Chọn một đáp án</h2><div class="question-content">${renderRich(q.content)}</div>
    <fieldset><legend class="visually-hidden">Các phương án cho câu ${index+1}</legend>${q.options.map((o,i) => `<div class="answer-option"><input id="answer-${o.id}" type="radio" name="answer" value="${o.id}" data-question="${q.id}" aria-describedby="option-${o.id}" ${answers[q.id]===o.id?'checked':''}><label for="answer-${o.id}"><b aria-hidden="true">${'ABCD'[i]}</b><span class="visually-hidden">Phương án ${'ABCD'[i]}</span></label><div id="option-${o.id}" class="option-content">${renderRich(o.content)}</div></div>`).join('')}</fieldset>
    <div class="question-actions">${button('Câu trước','question',`data-index="${index-1}" ${index===0?'disabled':''}`)}${button(index===questions.length-1?'Kiểm tra và nộp':'Câu tiếp theo',index===questions.length-1?'submit':'question',`data-index="${index+1}"`,index===questions.length-1?'primary':'')}</div></section>
    <aside class="exam-aside"><div id="save-status" class="save-status" role="status" aria-live="polite"></div><p id="deadline-status" class="inline-note" hidden></p><section class="panel"><h2>Tiến trình làm bài</h2><div class="exam-progress"><span>Đã trả lời</span><strong id="answered-count">${count}/${questions.length}</strong></div><progress id="answer-progress" max="${questions.length}" value="${count}" aria-label="Số câu đã trả lời"></progress>${button('Đến câu chưa trả lời ('+(questions.length-count)+')','next-unanswered','id="unanswered-button"','small-btn unanswered-button')}<nav class="question-nav" aria-label="Chọn câu hỏi">${questions.map((q,i)=>`<button type="button" data-action="question" data-index="${i}" data-qid="${q.id}" class="${answers[q.id]?'answered':''}" aria-label="Câu ${i+1}, ${answers[q.id]?'đã trả lời':'chưa trả lời'}" ${i===index?'aria-current="true"':''}>${i+1}</button>`).join('')}</nav><div class="nav-legend"><span><i class="answered" aria-hidden="true"></i>Đã trả lời</span><span><i aria-hidden="true"></i>Chưa trả lời</span><span>Viền xanh dương: câu hiện tại</span></div>${button('Nộp bài','submit','','primary exam-submit')}<p class="exam-notice">Bài đã nộp không thể sửa. Vizo tự kết thúc lượt khi hết giờ; thời gian vẫn chạy nếu bạn rời trang.</p></section></aside></div>`;
}

export function renderReview(attempt, renderRich) {
    if (attempt.status !== 'submitted' || !attempt.review_available) return '';
    return `<section class="section"><h2>Xem lại câu trả lời</h2>${attempt.exam.questions.map((q,i)=>{
        const selected = attempt.answers.find(x=>x.question_id===q.id)?.option_id;
        return `<article class="review-question"><h3>Câu ${i+1}</h3>${renderRich(q.content)}<ol class="review-options" type="A">${q.options.map(o=>`<li class="${o.is_correct?'correct':''}">${renderRich(o.content)}<p class="review-mark">${o.id===selected?'<strong>Bạn chọn</strong>':''}${o.is_correct?`${o.id===selected?' · ':''}Đáp án đúng`:''}</p></li>`).join('')}</ol>${!selected?'<p class="small">Bạn chưa trả lời câu này.</p>':''}</article>`;
    }).join('')}</section>`;
}

/** Announce each threshold once per attempt; never announce on every timer tick. */
export class DeadlineWarnings {
    constructor() { this.attemptId = null; this.seen = new Set(); }
    next(attempt, seconds) {
        const attemptId = attempt.id;
        // API 0.2.0 exposes timestamps, not exam.duration_minutes in an attempt DTO.
        const durationSeconds = (Date.parse(attempt.deadline_at) - Date.parse(attempt.started_at)) / 1000;
        if (this.attemptId !== attemptId) { this.attemptId = attemptId; this.seen.clear(); }
        if (seconds <= 0) return '';
        for (const threshold of [60, 300]) {
            if (seconds <= threshold && durationSeconds > threshold && !this.seen.has(threshold)) {
                this.seen.add(threshold);
                if (threshold === 60) this.seen.add(300);
                return threshold === 60 ? 'Còn tối đa 1 phút. Kiểm tra đáp án và trạng thái lưu trước khi hết giờ.' : 'Còn tối đa 5 phút. Bạn có thể kiểm tra các câu chưa trả lời trong bảng câu hỏi.';
            }
        }
        return '';
    }
}
