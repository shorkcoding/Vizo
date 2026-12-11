/** Same 5 half-open bins as server reporting. The full overview is the source, never sample scores. */
export const scoreLabels = ['0–<2', '2–<4', '4–<6', '6–<8', '8–10'];

export function assignmentStatistics(attempts, assignmentId) {
    const rows = attempts.filter(a => a.class_exam_id === assignmentId);
    const submitted = rows.filter(a => a.status === 'submitted');
    const scored = submitted.filter(a => a.score !== null && Number.isFinite(Number(a.score)));
    const histogram = [0, 0, 0, 0, 0];
    for (const row of scored) {
        const score = Number(row.score);
        if (score >= 0 && score <= 10) histogram[Math.min(4, Math.floor(score / 2))]++;
    }
    return {submitted_count: submitted.length, active_count: rows.filter(a => a.status === 'in_progress').length,
        scored_submitted_count: scored.length, unscored_submitted_count: submitted.length - scored.length,
        legacy_submitted_count: 0, histogram};
}
