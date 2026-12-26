// All course content lives here. Edit text freely; keep each module, criterion and activity id unchanged so saved work still matches.
const MODULES = [
{id:'learn',title:'How adults learn',min:10,out:'Explain four conditions adults need in order to learn, and spot what breaks them.',
 sheet:['Relevance first','Little and often','Recall beats re-reading'],
 body:[
 ['Adults arrive with experience and a question','People at work ask “what will this let me do?” within the first few minutes. Malcolm Knowles described adult learners as self-directed, rich in experience, ready to learn what their role demands, and focused on solving problems. In practice: open with a problem they recognise, ask what they already do, and let them choose how to apply the skill.'],
 ['Working memory is small','People can hold only a few new things in mind at once. Teach one idea, let them use it, then add the next. Reading a dense slide aloud makes this worse, because people try to read and listen at the same time and do neither well.'],
 ['Memory grows when it is used','Pulling an answer from memory strengthens it more than hearing it again. Spacing practice over days beats one long block. Replace “any questions?” with a short recall task, and start each day by recalling the day before.'],
 ['Practice needs reflection','Kolb’s cycle is a useful planning check: have an experience, look back on it, draw out a principle, and try it again. Sessions often stop after the first step. Leave time for the other three.'],
 ['Drop learning styles','Matching delivery to “visual”, “auditory” or “kinaesthetic” learners is popular, but research reviews have not found good evidence that it improves results. Choose the format that fits the content, and combine words with pictures for everyone.']],
 task:'Think of the best training you ever attended. What did you do in it, and which of these ideas explain why it worked?',
 quiz:[
 ['You have 60 minutes to teach a new form. What is the best opening?',['A history of how the form was designed','A real case where a wrong entry caused a problem they recognise','A list of every field on the form'],1,'A recognisable problem gives adults the reason to learn before the detail arrives.'],
 ['Which action does the most to help people remember tomorrow?',['Showing the summary slide twice','Handing out the full slide deck','Asking them to write the three steps from memory'],2,'Recall practice strengthens memory more than seeing the material again.'],
 ['A colleague wants to split the group by learning style. What do you suggest?',['Pick the format that suits the content, and use it with everyone','Test each person’s style first','Offer three versions of the session'],0,'Matching to styles is not well supported. Content should decide the format.']]},
{id:'needs',title:'Find the real need',min:12,out:'Decide whether training is the right answer, and describe who it is for.',
 sheet:['What should people do?','What do they do now?','Why the gap?'],
 body:[
 ['Start with performance','Ask the sponsor what people should be doing differently, and how anyone would notice. “They need communication training” is a request. “Shift leads should hand over open faults in writing” is a need.'],
 ['Check the cause before you design','A useful test: could they do it if they really had to? If yes, the gap probably comes from unclear expectations, missing tools, time pressure or a lack of consequences. Training will not fix those. If no, they lack knowledge or skill, and training can help.'],
 ['Use more than one source','Combine at least two: talk to the sponsor, watch the work, interview a strong performer and a struggling one, or read error logs or customer complaints. Watching for an hour often reveals more than a survey.'],
 ['Write a short audience profile','Note how many people, their roles, what they already know, their language and access needs, how they feel about attending, and what happens to them the day after. Ask about access needs privately and early.'],
 ['Agree on what the manager will do','New skills fade when nobody at work expects them. Before the session, agree on what managers will ask for, notice and support afterwards.']],
 task:'Write one training request you have received. Rewrite it as: “After this, [who] will [do what], and we will see it in [evidence].”',
 quiz:[
 ['Staff know the safety check but skip it when it is busy. What is the likely gap?',['Workload or expectations, so look there before training','Knowledge, so run a refresher','Attitude, so run a motivational talk'],0,'They can already do it. More instruction will not create time or change expectations.'],
 ['Which statement describes a real need?',['The team needs Excel training','Everyone should understand Excel better','Coordinators should produce the monthly report without rework'],2,'It names who they are, what they do and a result you can observe.'],
 ['What is the strongest evidence for a needs analysis?',['A detailed conversation with the sponsor','Observation combined with interviews and error records','A survey of preferred topics'],1,'Several sources show both what happens and why. Preferences are not needs.']]},
{id:'outcomes',title:'Write clear outcomes',min:10,out:'Write outcomes that state an observable action, the conditions and the standard.',
 sheet:['A verb you can see','Under what conditions','To what standard'],
 body:[
 ['Outcomes drive everything else','An outcome says what a participant will be able to do by the end. It decides the practice, the check and what you cut. If a slide supports no outcome, remove it.'],
 ['Use verbs you can watch','“Understand”, “know” and “be aware of” cannot be observed. Use verbs such as list, explain, sort, complete, diagnose, demonstrate or justify.'],
 ['Add conditions and a standard','“Using the checklist (condition), complete a handover (action) with no missing fields in five minutes (standard).” You now know exactly what to practise and how to check it.'],
 ['Match the level to the job','Bloom’s revised taxonomy runs from remember and understand, through apply and analyse, to evaluate and create. If the job is to handle complaints, an outcome that only asks people to list the steps is too low.'],
 ['Keep them few','One to three outcomes is realistic for a half-day. Each needs time for input, practice and feedback, so more outcomes usually mean less learning.']],
 task:'Write one outcome for a session you plan to run. Include the action, the conditions and the standard.',
 quiz:[
 ['Which outcome can you observe?',['Understand the refund policy','Decide whether five sample cases qualify for a refund','Appreciate the importance of refunds'],1,'You can watch someone decide, and you can check the answers.'],
 ['In “using the price list, build a quote with no errors”, what is the standard?',['With no errors','Using the price list','Build a quote'],0,'The standard says how well it must be done. The price list is the condition.'],
 ['You have a two-hour session and seven outcomes. What should you do?',['Talk faster','Send the slides beforehand and keep all seven','Keep the one or two that matter most on the job'],2,'Practice and feedback take time. Fewer outcomes, properly practised, transfer better.']]},
{id:'design',title:'Design the session',min:15,out:'Build a timed plan where participants practise for at least half the session.',
 sheet:['Hook','Input','Practise','Check'],
 body:[
 ['Work backwards','Start with the outcome, then decide how you will check it, then the practice that prepares people for the check, and only then the input they need. Starting with the slides is how sessions become lectures.'],
 ['Use a simple rhythm','For each outcome: hook (why it matters), input (the minimum they need), practise (they do it, you watch), check (evidence that they can). Then repeat for the next outcome.'],
 ['Keep input short','Aim for 10 to 15 minutes of input before people do something. This is a planning guide, not a law of attention, but it stops talk from crowding out practice.'],
 ['Time the invisible parts','Forming groups, giving instructions and debriefing all take minutes. Plan enough time for the debrief, and never cut it to catch up.'],
 ['Plan for running late','Mark each block as must, should or could. Decide now what goes if you lose 15 minutes, and prepare one extra activity in case you finish early. Give a break at least every 90 minutes, and more often online.']],
 task:'List the blocks of your next session. Mark each one must, should or could.',
 quiz:[
 ['What should you design straight after the outcome?',['The slides','The icebreaker','The check that shows people can do it'],2,'The check defines what practice has to prepare people for.'],
 ['You are 20 minutes behind. What do you protect?',['The practice and its debrief','The remaining slides','The full introduction round'],0,'Practice and debrief are where learning happens. Input can move to a handout.'],
 ['Which plan suits a 60-minute skills session?',['45 minutes of input, 15 minutes of questions','10 minutes of hook and input, 35 of practice with feedback, 15 to check and close','Two 30-minute talks'],1,'More than half the time is practice, and there is still a check.']]},
{id:'materials',title:'Prepare materials and room',min:10,out:'Prepare slides, handouts and a room that support the activity you planned.',
 sheet:['One idea per slide','Handout ≠ slides','Room follows activity'],
 body:[
 ['Slides support you; they do not speak for you','Use one idea per slide, few words and large type. If a slide makes sense without you, it is a handout. If you would read it aloud, cut it.'],
 ['Make a job aid','A one-page checklist or worked example that people use at their desk is often worth more than a full manual. Practise with it in the session so that it gets used later.'],
 ['Set the room for the task','Small tables suit group work. A U-shape suits discussion and demonstration. Rows suit short talks only. Make sure you can reach every table to watch people practise.'],
 ['Make it accessible','Use strong contrast and at least 24-point text on slides. Do not rely on colour alone. Say aloud what is on screen, caption videos, share materials in advance and offer alternatives to activities that need standing or handwriting.'],
 ['Online sessions need a second pair of hands','Ask someone to run chat, breakout rooms and technical problems. Plan an interaction every few minutes, post instructions in writing before opening breakouts, and send a backup dial-in number.'],
 ['Rehearse out loud','Run the opening, every set of instructions and any demonstration aloud and on the real equipment. These are the parts most likely to fail.']],
 task:'Which single slide in your last presentation should have been a handout? What would the one-page job aid contain?',
 quiz:[
 ['A slide holds 120 words of procedure. What is best?',['Read it aloud slowly','Use a smaller font to fit an image','Move it to a job aid and show only the key step'],2,'People cannot read and listen well at once, and they need the procedure at their desk.'],
 ['Which layout suits a session built on small-group practice?',['Tables of four to six with space to walk between','Theatre rows','One long boardroom table'],0,'Groups can work together and you can observe each one.'],
 ['When should you give instructions for a breakout room?',['Once people are inside it','In writing, before you open it','Only if someone asks'],1,'Once rooms open, you cannot reach everyone at the same time.']]},
{id:'facilitate',title:'Facilitate, don’t lecture',min:15,out:'Lead an activity from instructions to debrief, using questions that make people think.',
 sheet:['Ask, then wait','Watch the work','What? So what? Now what?'],
 body:[
 ['Give instructions once, clearly','Say what they will produce, how long they have and who they will work with. Then say “start”. Show it in writing. Ask one person to repeat the task back. Hand out materials after the instructions, because people stop listening once they have something to read.'],
 ['Ask open questions and wait','“What would you do first, and why?” gets more than “does that make sense?”. After asking, wait three to five seconds. It feels long to you and normal to them.'],
 ['Spread participation','Use “think, pair, share”: a minute alone, two minutes with a neighbour, then the whole room. People who will not speak to twenty will speak to one, and they arrive with an answer.'],
 ['Return questions to the group','When asked something, try “what have others found?” before answering. If you do not know, say so, write it down, and say when you will reply.'],
 ['Debrief in three steps','What happened? So what does that tell us? Now what will you do differently? Hold back your own view until they have offered theirs.'],
 ['Demonstrate, then hand over','Show the whole task at normal speed, then again in steps with reasons. Next, have them talk you through it. Finally, have them do it while you watch.']],
 task:'Write three open questions you could ask during your next session, and where in the plan each belongs.',
 quiz:[
 ['You ask a question and the room is silent for two seconds. What now?',['Answer it yourself','Keep waiting, then offer a minute in pairs','Move on to the next slide'],1,'People need time to think. Pairs give quieter participants a way in.'],
 ['Which is the “so what” question in a debrief?',['What does that tell us about handovers?','What happened in your group?','What will you change on Monday?'],0,'It draws the principle from the experience. The others are “what” and “now what”.'],
 ['When should you hand out the worksheet?',['At the start of the day','Before you explain the task','After you explain the task'],2,'Paper in hand competes with your voice.']]},
{id:'moments',title:'Handle difficult moments',min:10,out:'Respond to common challenges calmly while protecting the group’s learning.',
 sheet:['Assume good intent','Lightest touch first','Talk privately'],
 body:[
 ['Prevent most of it early','In the first ten minutes, agree on how you will work together: phones, breaks, confidentiality and how to disagree. Ask what people expect, and say honestly which ones you will not meet.'],
 ['Look for the reason','Challenging behaviour usually has a cause: they were sent without explanation, they know this already, they are tired, or the content conflicts with their experience. Being curious lowers the temperature.'],
 ['Start with the lightest touch','Move closer, make eye contact, change the activity or redirect a question before you say anything to a person. If that fails, speak to them privately at a break. Address it in front of the group only when it harms others.'],
 ['Useful phrases','Dominant voice: “Thanks, that helps. Let’s hear from someone who hasn’t spoken yet.” Challenger: “You see it differently. What have you run into?” Tangent: “That matters. I’ll put it on the parking board and return to it at 3.” Then do return to it.'],
 ['When energy drops','Do not push through. Switch to something people do, open a window, or take five minutes. Low energy is information about your design.'],
 ['When you make a mistake','Correct it plainly and carry on. “I gave you the wrong figure. It should be 14.” Groups trust trainers who do this.'],
 ['Know the limits','If someone is distressed, or behaviour is discriminatory or threatening, pause the session and follow your organisation’s procedure. That comes before the timetable.']],
 task:'Which situation worries you most? Write the exact words you would use in the first ten seconds.',
 quiz:[
 ['One participant answers every question. What is the best first move?',['Ask them to stop, in front of the group','Ignore them','Thank them, then ask for a voice you have not heard'],2,'It is respectful and makes space for others. A private word at the break is the next step.'],
 ['Someone says, “This will never work here.” What do you reply?',['“What have you seen that makes you say that?”','“Management has decided.”','“Let’s stay positive.”'],0,'It treats the objection as information, and often reveals a real barrier you can plan for.'],
 ['The room goes flat at 14:00. What do you do?',['Speak louder','Move to an active task now and finish the input later','Skip the next break to end early'],1,'Doing something restores energy faster than more listening.']]},
{id:'evaluate',title:'Give feedback and evaluate',min:15,out:'Give specific feedback, and gather evidence that training changed what people do.',
 sheet:['Describe what you saw','Check at the end','Check at work'],
 body:[
 ['Feedback that people can use','Situation, behaviour, impact: “During the demo (situation), you explained why before each step (behaviour), so the group could predict the next one (impact).” Use it for praise as well as correction. Then ask what they would try next.'],
 ['Let them speak first','Ask the person how it went before you comment. Give one thing to keep and one thing to change. More than that rarely gets used.'],
 ['Check learning before they leave','Watch them perform the outcome, or use a short quiz or case. “Any questions?” and smiling faces are not evidence.'],
 ['Evaluate at four levels','Kirkpatrick’s model asks: did they find it relevant (reaction), can they do it (learning), do they do it at work (behaviour), and did it make the intended difference (results)? Decide the results first and work backwards.'],
 ['Plan the follow-up now','Ask each person to write one action, a date and who will ask about it. Send a recall question after a few days, and check in with participants and managers after four to six weeks.'],
 ['Improve your own session','Within a day, note what ran over, what confused people and one thing to change. Ask a fellow trainer to observe you with a rubric. The teach-back page here is built for that.']],
 task:'For your next session, write how you will check each of the four levels, and when.',
 quiz:[
 ['Which feedback is most useful?',['“Great job! Very confident.”','“You need more presence.”','“When you paused after the question, two quiet people answered.”'],2,'It names the situation, the behaviour and its effect, so it can be repeated.'],
 ['High satisfaction scores show that…',['people liked the session, and little more','people can use the skill','the business result will improve'],0,'Reaction is the first level only. Look for learning and behaviour separately.'],
 ['When do you check behaviour at work?',['As people leave the room','A few weeks later, with participants and managers','A year later'],1,'People need time and chances to apply it, but it should be soon enough to help them.']]}
];

const RUBRIC = [
 ['opening','Opening','No purpose given','Purpose stated','Purpose linked to their work','Group wants to begin; outcome is clear'],
 ['clarity','Clear explanation','Hard to follow','Mostly clear, some jargon','Clear steps with an example','Simple, well chosen, checked as they go'],
 ['involve','Participation','Talk only','A few people respond','Most people do something','Everyone practises with a purpose'],
 ['questions','Questions','None, or answers their own','Mainly yes-or-no questions','Open questions with a pause','Questions deepen thinking across the room'],
 ['instructions','Instructions','People ask what to do','Instructions repeated several times','Clear task, time and output','Clear, written and checked before starting'],
 ['presence','Voice and presence','Reads notes, faces screen','Some eye contact','Audible, steady, faces the group','Relaxed and responsive to the room'],
 ['time','Time','Well over or unfinished','Rushed at the end','On time','On time and adjusts smoothly'],
 ['check','Checking learning','No check','Asks “any questions?”','Checks some people','Everyone shows they can do it']
];

// kind: open, input, practise, check, break, close
const ACTIVITIES = [
 {id:'expect',t:'Hopes and concerns',kind:'open',min:10,size:'6–25',online:1,use:'Learn what the group needs and settle nerves.',steps:['Each person writes one hope and one concern on separate notes.','Post and group similar notes together.','Say which you will meet, and which you will not.','Return to the notes at the close.']},
 {id:'line',t:'Line up',kind:'open',min:10,size:'8–30',online:0,use:'See the spread of experience quickly.',steps:['Label the two ends of the room, such as “new to this” and “do it daily”.','People stand where they fit. Offer a seated show of hands as an option.','Ask three people along the line why they chose that spot.','Use the spread to form mixed groups.']},
 {id:'case',t:'What went wrong?',kind:'open',min:10,size:'Any',online:1,use:'Open with a problem instead of an agenda.',steps:['Tell a short real story that ends badly. Remove names.','Pairs decide where it first went wrong.','Collect answers without correcting them.','Link the answers to today’s outcome.']},
 {id:'demo',t:'Show, tell, swap',kind:'input',min:15,size:'Up to 12',online:1,use:'Teach a physical or software skill.',steps:['Show the whole task at normal speed.','Repeat it in steps, giving the reason for each.','The group talks you through it.','Hand over to practice straight away.']},
 {id:'story',t:'Worked example',kind:'input',min:10,size:'Any',online:1,use:'Give beginners a model before they try alone.',steps:['Show a finished example.','Reveal how each part was decided.','Show a second example with one step missing.','Pairs complete the missing step.']},
 {id:'tps',t:'Think, pair, share',kind:'practise',min:8,size:'Any',online:1,use:'Get everyone thinking, not only the confident people.',steps:['Ask one open question and give a minute alone, in silence.','Two to three minutes in pairs.','Ask some pairs for their partner’s idea.','Draw out one principle.']},
 {id:'jigsaw',t:'Jigsaw',kind:'practise',min:30,size:'9–30',online:1,use:'Cover several topics through the participants.',steps:['Give each group one topic to master.','Re-form so that each new group has one expert per topic.','Experts teach their topic for three minutes.','Finish with a question that needs all the topics.']},
 {id:'role',t:'Practice in threes',kind:'practise',min:30,size:'6–24',online:1,use:'Rehearse conversations with feedback.',steps:['Roles: one practises, one plays the other person, one observes.','Five minutes to practise, three for feedback. Observer speaks last.','Rotate until everyone has practised.','Debrief: what worked, and what will you say at work?']},
 {id:'gallery',t:'Gallery walk',kind:'practise',min:20,size:'10–40',online:1,use:'Build on ideas and get people moving.',steps:['Put a question on each of four sheets around the room.','Groups spend three minutes at each, adding rather than repeating.','Return to the first sheet and choose the strongest idea.','Each group reports one idea only.']},
 {id:'fishbowl',t:'Fishbowl',kind:'practise',min:25,size:'10–25',online:1,use:'Explore a sensitive or complex topic.',steps:['Four people discuss in the middle while the rest listen.','Leave one empty chair for anyone to join.','Listeners note one point that shifted their view.','Swap groups or debrief together.']},
 {id:'sort',t:'Card sort',kind:'check',min:10,size:'Any',online:1,use:'Check understanding of steps or categories.',steps:['Give pairs a shuffled set of steps or cases.','They sort them and agree on the reasons.','Compare with another pair.','Discuss only the cards people disagreed on.']},
 {id:'recall',t:'Blank page recall',kind:'check',min:5,size:'Any',online:1,use:'Strengthen memory and show the gaps.',steps:['Close all notes.','Write everything you remember for two minutes.','Compare with a neighbour and add what is missing.','Ask what nobody remembered, and reteach that.']},
 {id:'teach',t:'Mini teach-back',kind:'check',min:30,size:'4–12',online:1,use:'New trainers show the whole skill.',steps:['Each person teaches one point for five minutes.','They reflect first: one thing to keep, one to change.','Peers give one observation each.','Score it with the teach-back rubric.']},
 {id:'stretch',t:'Move and match',kind:'break',min:5,size:'Any',online:1,use:'Restore energy when the group is flagging.',steps:['Call out statements about what you have covered.','People move, stand or raise a hand for true or false.','Ask one person on each side for the reason.','Go straight into the next task.']},
 {id:'exit',t:'Exit ticket',kind:'close',min:5,size:'Any',online:1,use:'Get honest evidence on the way out.',steps:['Ask for one thing they learned, one thing that is still unclear and one thing they will use.','People answer in writing before leaving.','Read them the same day.','Send a short reply about what was unclear.']},
 {id:'action',t:'One action, one date',kind:'close',min:10,size:'Any',online:1,use:'Turn intentions into follow-up.',steps:['Each person writes one action with a date.','Pairs test it: is it specific, and what could get in the way?','Agree on who will ask about it, and when.','Send it to their manager if everyone agreed to that.']}
];

const TEMPLATES = [
 {name:'60-minute skill session',target:60,blocks:[['Welcome and why it matters',5,'open'],['Demonstration',10,'input'],['Practice in pairs',25,'practise'],['Debrief',8,'practise'],['Check: do it unaided',7,'check'],['One action, one date',5,'close']]},
 {name:'Half-day workshop',target:180,blocks:[['Hopes and concerns',10,'open'],['What went wrong?',10,'open'],['Input: first outcome',15,'input'],['Practice in threes',35,'practise'],['Blank page recall',5,'check'],['Break',15,'break'],['Input: second outcome',15,'input'],['Case work in groups',35,'practise'],['Debrief',10,'practise'],['Check: sample case',20,'check'],['Action plan and close',10,'close']]}
];

// The three-day course: 2 hours a day. Modules are read in the app before class, so class time is mostly practice.
// If you change a schedule a lot, give it a new id so people get the new version instead of their saved one.
const DAYS = [
 {id:'day1-2h',name:'Day 1: Foundations',modules:['learn','needs','outcomes'],target:120,goal:'Using the outcome checklist, write one training outcome with an action, a condition and a standard',
  end:'Everyone leaves with a teach-back topic and a clear outcome.',
  blocks:[['Welcome, hopes and concerns',10,'open'],['Recall: key ideas from the reading',10,'check'],['Rewrite a training request',20,'practise'],['Debrief',5,'practise'],['Break',10,'break'],['Writing clear outcomes',10,'input'],['Write and swap outcomes',25,'practise'],['Card sort: strong or weak outcome',10,'check'],['Choose a teach-back topic',15,'practise'],['One action and close',5,'close']]},
 {id:'day2-2h',name:'Day 2: Design and facilitate',modules:['design','materials','facilitate'],target:120,goal:'Using the session plan, rehearse a 10-minute teach-back within the time',
  end:'Everyone leaves with a rehearsed 10-minute session, and makes a one-page handout at home.',
  blocks:[['Quick review of day 1',10,'check'],['Designing a session',10,'input'],['Plan a 10-minute teach-back',25,'practise'],['Swap plans and give feedback',10,'check'],['Break',10,'break'],['Practise asking and waiting',10,'practise'],['Practise giving instructions',10,'practise'],['Rehearse teach-backs in pairs',25,'practise'],['Debrief',5,'practise'],['Exit ticket and close',5,'close']]},
 {id:'day3-2h',name:'Day 3: Teach and improve',modules:['moments','evaluate'],target:120,goal:'Using their own plan, teach a 10-minute session where every participant practises',
  end:'Everyone teaches, gets feedback and plans a first real session.',
  blocks:[['Quick review of day 2',5,'check'],['Practise difficult moments',15,'practise'],['Giving useful feedback',5,'input'],['Teach-backs, first round',30,'check'],['Break',10,'break'],['Teach-backs, second round',30,'check'],['Second try at one weak part',10,'practise'],['Plan a first real session',10,'practise'],['Course close',5,'close']]}
];
const PRACTICE = {id:'practice-day',name:'Practice day: teach a real session',target:195,goal:'Using their own plan, teach a real session where every participant practises',
  blocks:[['Check the plan together',15,'check'],['Teach a real session, observed',75,'practise'],['Break',15,'break'],['Reflect, then feedback',30,'practise'],['Second try at the weak part',40,'practise'],['Next steps and close',20,'close']]};

// ---- Tools content ----
const GLOSSARY = [
 ['Active learning','People learn by doing something, such as discussing, solving or practising, instead of only listening.'],
 ['Audience profile','Short notes about who is coming: how many, their roles, what they know and what they need.'],
 ['Backward design','Planning from the end: first the outcome, then the check, then the practice, then the input.'],
 ['Bloom’s taxonomy','A list of thinking levels, from remembering facts up to creating something new.'],
 ['Breakout group','A small group that works on a task before coming back to the main room.'],
 ['Case study','A real or realistic story that people analyse to practise making decisions.'],
 ['Cognitive load','How much new information the mind has to hold at one time. Too much stops learning.'],
 ['Condition','The part of an outcome that says what people have to hand, such as “using the checklist”.'],
 ['Debrief','A guided talk after an activity: what happened, what it means, and what to do next.'],
 ['Energiser','A short activity that wakes the group up.'],
 ['Evaluation','Finding out if the training worked, both in the room and later at work.'],
 ['Exit ticket','One or two quick questions that people answer before they leave.'],
 ['Facilitator','Someone who guides people to think and take part, instead of giving all the answers.'],
 ['Formative check','A quick check during the session, so you can fix problems while there is time.'],
 ['Icebreaker','A short opening activity that helps people feel comfortable with each other.'],
 ['Job aid','A one-page guide that people use while they work, such as a checklist.'],
 ['Kirkpatrick model','Four levels of evaluation: reaction, learning, behaviour and results.'],
 ['Learning outcome','A sentence that says what people will be able to do by the end.'],
 ['Needs analysis','Finding out what people should do, what they do now, and why there is a gap.'],
 ['Open question','A question that cannot be answered with only yes or no.'],
 ['Parking board','A place to write questions that matter, but that you will answer later.'],
 ['Recall practice','Trying to remember something without looking. It makes memory stronger.'],
 ['Rubric','A table that describes each level of performance, so that scoring is fair.'],
 ['Scaffolding','Extra help at the start that you slowly take away as people improve.'],
 ['Standard','The part of an outcome that says how well it must be done, such as “with no errors”.'],
 ['Teach-back','A trainee teaches a short session, then gets feedback on it.'],
 ['Transfer','Using at work what you learned in training.'],
 ['Wait time','The three to five seconds of silence you leave after asking a question.']
];

const QUESTIONS = {
 'Start the session':['What would make today worth your time?','What do you already do well in this area?','When did you last see this go wrong? What happened?','What is one question you hope we answer today?','What does a good result look like in your job?'],
 'Make people think':['What would you do first, and why?','What could go wrong with that idea?','How would you explain this to a new colleague?','What is the difference between these two examples?','What would change if you had half the time?'],
 'Check understanding':['Can you show me the first two steps?','What are the three key points, without looking at your notes?','Which part is still unclear?','How would you know that it was done correctly?','What mistake would a beginner make here?'],
 'Debrief an activity':['What happened in your group?','What surprised you?','What does that tell us about how we work?','What helped, and what got in the way?','What will you do differently next time?'],
 'When the room is quiet':['Take one minute and write down one idea. Who will share a neighbour’s idea?','Which side do you agree with, A or B? Why?','What would your most difficult customer say about this?','On a scale of 1 to 5, how confident do you feel? What would move you up by one?','What question do you think others are too polite to ask?']
};

// Block types: ['h', heading], ['p', text], ['c', checklist items], ['t', table rows]
const DOCS = [
 {name:'Needs analysis questions',use:'Ask these before you agree to run any training.',blocks:[['h','About the request'],['t',[['Question','Answer'],['Who asked for this training?',''],['What should people do differently afterwards?',''],['How will we see the change?',''],['What happens if we do nothing?','']]],['h','About the gap'],['t',[['Question','Answer'],['Could they do it if they really had to?',''],['Do they have the tools and the time?',''],['Do they know what is expected?',''],['Is training the right answer? Why?','']]],['h','About the people'],['t',[['Question','Answer'],['How many people, and in what roles?',''],['What do they already know?',''],['Language and access needs',''],['What will their manager do afterwards?','']]]]},
 {name:'Session plan',use:'A blank plan to fill in by hand or on a computer.',blocks:[['t',[['Session title',''],['Date, time and place',''],['Number of people',''],['Outcome: what participants will be able to do','']]],['h','Timetable'],['t',[['Time','What the trainer does','What participants do','Materials'],['','','',''],['','','',''],['','','',''],['','','',''],['','','',''],['','','','']]],['h','If we run late, we will cut'],['p','______________________________________________']]},
 {name:'Training day checklist',use:'Go through it the day before and on the morning.',blocks:[['h','The day before'],['c',['Send the joining message with time, place and pre-reading','Print handouts and one spare set','Test slides, sound and videos','Rehearse the opening and all the instructions aloud','Confirm access and language needs']],['h','One hour before'],['c',['Set out tables for the activity','Check that the screen can be read from the back','Put out pens, sticky notes and name cards','Write the outcome where everyone can see it','Set the timer']],['h','Afterwards'],['c',['Read the exit tickets the same day','Send the notes and any answers you promised','Write down one thing to change next time','Put the follow-up date in the calendar']]]},
 {name:'Participant feedback form',use:'Hand it out in the last five minutes.',blocks:[['t',[['Session',''],['Date','']]],['h','Please tick one box in each row'],['t',[['','Not at all','A little','Mostly','Completely'],['I can use this in my job','','','',''],['I had enough time to practise','','','',''],['The instructions were clear','','','',''],['I felt comfortable asking questions','','','','']]],['h','Your own words'],['t',[['The most useful part was',''],['One thing that is still unclear',''],['One thing I would change','']]]]},
 {name:'Teach-back observation form',use:'A paper version of the teach-back rubric. Score 1 to 4.',blocks:[['t',[['Trainer',''],['Topic',''],['Observer','']]],['t',[['Skill','Score 1 to 4','What I saw or heard'],...RUBRIC.map(c=>[c[1],'',''])]],['t',[['One thing to keep',''],['One thing to change','']]]]},
 {name:'Action plan',use:'Each person leaves with one clear action.',blocks:[['t',[['Name',''],['One thing I will do',''],['By this date',''],['What could get in the way',''],['Who will help me',''],['Who will ask me about it, and when','']]],['h','Follow-up after four weeks'],['t',[['Did I do it?',''],['What changed?',''],['What is next?','']]]]}
];

// ---- Warm-up games ----
// [id, name, what it is, colour, minutes, day it suits (0 = any), how to play]
const GAMES = [
 ['wheel','Spin the wheel','Spin it and answer a fun question about yourself.','open',5,1,'Take turns to spin. Answer in 20 seconds. Anyone may pass and spin again.'],
 ['match','Match the pairs','Find each training word and its meaning. Two teams take turns.','input',7,2,'Turn over two cards. A pair wins a point and another turn. If they do not match, the other team plays.'],
 ['myth','Myth or fact','Eight statements about training. Can the group spot the myths?','check',6,3,'Read the statement aloud. People stand for fact and stay seated for myth, or show a thumb up or down. Then tap the group’s answer.'],
 ['choose','This or that','Two choices, no wrong answer. Move to a side and say why.','close',5,0,'Point to one side of the room for each choice. People move, then tap each card to count them. Ask one person from each side why.'],
 ['scramble','Word scramble','The letters are mixed up. The first team to solve the word wins a point.','practise',5,0,'Teams shout the word. Tap the team that was first. Use the hint if everyone is stuck.']
];
const WHEEL = ['What is one small thing that made you smile this week?','What is something you can teach someone in one minute?','Who was your favourite teacher, and why?','Which food could you eat every day?','What was your first job?','Act out your job without speaking. Can we guess it?','What is one thing you hope to do better after today?','Which song gives you energy in the morning?'];
const CHOICES = [['Tea','Coffee'],['Early bird','Night owl'],['Learn by watching','Learn by trying'],['Teach 5 people','Teach 50 people'],['A quiet group','A very noisy group'],['No slides','No handouts'],['Plan every minute','Go with the flow'],['Speak first','Speak last']];
const PAIRS = [['Icebreaker','Helps people relax at the start'],['Debrief','A guided talk after an activity'],['Outcome','What people will be able to do'],['Rubric','A table for fair scoring'],['Job aid','A one-page guide to use at work'],['Exit ticket','A quick question before leaving'],['Wait time','Silence after you ask a question'],['Open question','Needs more than yes or no'],['Energiser','Wakes the group up'],['Parking board','Keeps questions for later']];
// [statement, is it a fact?, why]
const MYTHS = [
 ['A short quiz helps people remember, even without a grade.',true,'Trying to remember something makes the memory stronger.'],
 ['Each person has one learning style, and training must match it.',false,'Studies have not shown that matching a style improves learning. Everyone gains from words, pictures and practice together.'],
 ['Silence after a question means nobody knows the answer.',false,'People often just need time to think. Wait three to five seconds.'],
 ['Practice spread over several days works better than one long practice.',true,'Coming back to a skill after a break helps it last.'],
 ['People remember 10% of what they read and 90% of what they do.',false,'Practice does help, but these neat numbers do not come from real research.'],
 ['If people liked the training, it worked.',false,'Enjoyment is good, but check what people can do, in the room and later at work.'],
 ['Training can fix any problem at work.',false,'Sometimes the problem is time, tools or unclear rules. Find the cause first.'],
 ['Giving clear instructions before you hand out materials helps people listen.',true,'Once people have something in their hands, they start to read it.'],
 ['“Any questions?” is the best way to check understanding.',false,'Many people stay quiet. Ask them to show or explain it instead.'],
 ['Adults learn more easily when they can connect new ideas to their own experience.',true,'New ideas are easier to keep when they join something people already know.']
];
const SCRAMBLE = ['Debrief','Rubric','Icebreaker','Energiser','Evaluation','Facilitator','Standard','Condition','Transfer','Scaffolding'];
