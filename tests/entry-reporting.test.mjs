import test from 'node:test';
import assert from 'node:assert/strict';
import {roomState} from '../public/assets/ui/entry.js';
import {assignmentStatistics} from '../public/assets/ui/reporting.js';

const now = Date.parse('2026-12-10T10:00:00Z');
const room = {attempts:[],opens_at:'2026-12-10T09:00:00Z',closes_at:'2026-12-10T11:00:00Z'};
test('room boundaries use the server clock, with the close boundary exclusive',()=>{
    assert.equal(roomState(room, now).kind,'open');
    assert.equal(roomState(room, Date.parse(room.opens_at)-1).kind,'upcoming');
    assert.equal(roomState(room, Date.parse(room.opens_at)).kind,'open');
    assert.equal(roomState(room, Date.parse(room.closes_at)).kind,'closed');
});
test('existing attempts take priority over starting, including expired and locked attempts',()=>{
    const attempt={id:3,status:'in_progress',deadline_at:'2026-12-10T10:01:00Z'};
    assert.equal(roomState({...room,attempts:[attempt]},now).kind,'resume');
    assert.equal(roomState({...room,attempts:[attempt]},Date.parse(attempt.deadline_at)).kind,'completed');
    assert.equal(roomState({...room,attempts:[{...attempt,status:'locked'}]},now).kind,'locked');
    assert.equal(roomState({...room,attempts:[{...attempt,status:'submitted'}]},now).kind,'completed');
});
test('old multiple-attempt history stays intact and the latest attempt is used',()=>{
    const attempts=[{id:9,status:'submitted'},{id:2,status:'submitted'}];
    assert.equal(roomState({...room,attempts},now).attempt.id,9);
    assert.equal(attempts[0].id,9);
});
test('assignment histogram includes boundary scores and excludes other assignments, legacy, ungraded and locked rows',()=>{
    const rows=[0,1.99,2,3.99,4,5.99,6,7.99,8,10].map((score,id)=>({id,score,status:'submitted',class_exam_id:7}));
    rows.push({score:10,status:'submitted',class_exam_id:8},{score:10,status:'submitted',class_exam_id:null},
        {score:null,status:'submitted',class_exam_id:7},{score:10,status:'in_progress',class_exam_id:7},{score:10,status:'locked',class_exam_id:7});
    const stats=assignmentStatistics(rows,7);
    assert.deepEqual(stats.histogram,[2,2,2,2,2]);
    assert.equal(stats.submitted_count,11);assert.equal(stats.active_count,1);
    assert.equal(stats.unscored_submitted_count,1);assert.equal(stats.legacy_submitted_count,0);
    assert.equal(stats.histogram.reduce((a,b)=>a+b,0),stats.scored_submitted_count);
});
test('an assignment with no attempts yields an empty histogram',()=>{
    assert.deepEqual(assignmentStatistics([],1).histogram,[0,0,0,0,0]);
});
test('out-of-range historical scores are not clamped into valid SQL histogram bins',()=>{
    const rows=[-1,11].map(score=>({score,status:'submitted',class_exam_id:1}));
    const stats=assignmentStatistics(rows,1);
    assert.equal(stats.scored_submitted_count,2);
    assert.deepEqual(stats.histogram,[0,0,0,0,0]);
});
