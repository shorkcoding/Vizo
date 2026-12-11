import test from 'node:test';
import assert from 'node:assert/strict';
import {renderAssignments,renderClassList,renderExamList,renderResults,renderAssignmentForm} from '../public/assets/ui/workspace.js';
import {renderHeader} from '../public/assets/ui/shell.js';

const user={role:'student',full_name:'Học sinh'};
const serverMs=Date.parse('2026-12-11T05:00:00Z');
const assignment={id:4,title:'Đề thử',class_name:'Lớp thử',question_count:2,duration_minutes:10,opens_at:null,closes_at:null};
const data={classes:[],exams:[],assignments:[assignment],attempts:[]};
test('a completed assignment links directly to its existing result; an active one resumes its exact ID',()=>{
    for(const status of ['submitted','locked','in_progress']){
        const attempt={id:9,class_exam_id:4,status,deadline_at:'2026-12-11T06:00:00Z'};
        const html=renderAssignments({...data,attempts:[attempt]},user,serverMs);
        assert.match(html,/#\/attempt\/9/);assert.doesNotMatch(html,/#\/wait\/4/);
        assert.match(html,status==='in_progress'?/Tiếp tục làm bài/:/Xem bài làm/);
    }
});
test('an elapsed active attempt is checked instead of claiming there is time left',()=>{
    const html=renderAssignments({...data,attempts:[{id:10,class_exam_id:4,status:'in_progress',deadline_at:'2026-12-11T04:00:00Z'}]},user,serverMs);
    assert.match(html,/Kiểm tra bài làm/);assert.doesNotMatch(html,/Tiếp tục làm bài/);
});
test('workspace views escape teacher and learner content, including HTML-like names',()=>{
    const malicious='<img src=x onerror=alert(1)>';
    const sample={...data,classes:[{id:1,name:malicious,code:malicious,is_active:true,member_count:0}],
        exams:[{id:1,title:malicious,is_published:true,question_count:1,duration_minutes:1,exam_code:malicious,version_number:1}],
        attempts:[{id:1,full_name:malicious,title:malicious,class_name:malicious,status:'submitted',score:5,attempt_number:1,submitted_at:null}]};
    for(const html of [renderClassList(sample,user),renderExamList(sample),renderResults(sample,{role:'teacher'}),renderAssignmentForm(sample,[],serverMs)]){
        assert.doesNotMatch(html,/<img src=x/);assert.match(html,/&lt;img/);
    }
});
test('auth header offers the alternate account action, without a blank navigation region',()=>{
    const html=renderHeader({page:'login'});assert.match(html,/#\/register/);assert.doesNotMatch(html,/<nav/);
});
test('child screens retain the navigation context of their parent',()=>{
    assert.match(renderHeader({user:{role:'teacher',full_name:'GV'},page:'new-exam'}),/href="#\/exams" aria-current="page"/);
    assert.match(renderHeader({user,page:'wait'}),/href="#\/student" aria-current="page"/);
});
