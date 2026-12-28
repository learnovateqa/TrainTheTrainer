// Class discussion: the slides people see, and the trainee handouts.
// Speaking notes are private and are NOT in this folder.
// Slide: b = schedule block (0 is the first), min = minutes, t = title, l = short lines, steps = numbered task, task = the one thing to do, pair = two boxes.
const SLIDES = [
[
 {b:0,min:3,t:'Welcome to Train the Trainer',art:'scene',l:['Find the real need','Write a clear outcome','Choose your teach-back topic']},
 {b:0,min:7,t:'One hope, one concern',steps:['Write one hope and one concern on separate notes','Post them on the wall','Put similar notes together']},
 {b:1,min:5,t:'What do you remember?',steps:['Close your notes','Write everything you remember about how adults learn','Compare with a neighbour'],task:'2 minutes alone, 3 minutes together'},
 {b:1,min:5,t:'Adults need four things',l:['A reason that matters to them','Small steps','A chance to remember without looking','Practice, then time to think about it']},
 {b:2,min:5,t:'A request is not yet a need',art:'needs',pair:[['The request','“They need communication training.”'],['The need','“Shift leads should hand over open faults in writing.”']]},
 {b:2,min:3,t:'Could they do it if they really had to?',pair:[['Yes','Look at time, tools and expectations'],['No','Training can help']]},
 {b:2,min:12,t:'Rewrite a training request',steps:['Write a training request you have heard','Rewrite it with the sentence below','Test it with your partner: can we see it?'],task:'After this, [who] will [do what], and we will see it in [evidence].'},
 {b:3,min:5,t:'Let’s talk about it',l:['What happened?','So what does that tell us?','Now what will you do differently?']},
 {b:4,min:10,t:'Break',art:'materials',task:'Back in 10 minutes'},
 {b:5,min:5,t:'An outcome has three parts',l:['Action: complete a handover','Condition: using the checklist','Standard: with no missing fields, in five minutes']},
 {b:5,min:5,t:'Can you see it?',art:'outcomes',pair:[['Hard to see','understand, know, be aware of'],['Easy to see','sort, explain, complete, demonstrate']]},
 {b:6,min:10,t:'Write your outcome',steps:['Choose a real session you might teach','Write the action first','Add the condition and the standard'],task:'By the end, participants will be able to…'},
 {b:6,min:15,t:'Swap and improve',steps:['Swap outcomes with a partner','Find the action, the condition and the standard','Suggest one change, then rewrite your own']},
 {b:7,min:10,t:'Strong or weak?',l:['Understand the refund policy','Using the price list, build a quote with no errors','Know about fire safety','Sort ten items into the correct bins, with no mistakes','Be aware of good customer service','Using the script, greet a caller within 20 seconds'],task:'Agree with your partner, and say why'},
 {b:8,min:15,t:'Choose your teach-back topic',steps:['Pick one small skill you know well','Check that people can practise it in 5 minutes','Tell your partner the topic and the outcome'],task:'You will teach it for 10 minutes on day 3'},
 {b:9,min:5,t:'One action before day 2',art:'activities',l:['Read: Design the session','Read: Prepare materials and room','Read: Facilitate, don’t lecture'],task:'Write one action and a date'}
],
[
 {b:0,min:5,t:'Welcome back',art:'design',steps:['Close your notes','Write three things you remember from day 1','Tell your partner']},
 {b:0,min:5,t:'Check your outcome',l:['Can we see the action?','Is the condition clear?','How well must they do it?'],task:'Read your outcome to a new partner'},
 {b:1,min:4,t:'Plan backwards',steps:['Outcome: what will they do?','Check: how will I see it?','Practice: what prepares them?','Input: what is the least they need?']},
 {b:1,min:6,t:'A 10-minute session',l:['Hook: 1 minute','Input: 2 minutes','Practise: 5 minutes','Check: 2 minutes']},
 {b:2,min:20,t:'Plan your teach-back',steps:['Write your outcome at the top','Plan the check first','Plan 5 minutes of practice','Add the input, then the hook'],task:'Use the Session planner or a paper plan'},
 {b:2,min:5,t:'What if you run late?',l:['Must: we cannot cut it','Should: we can make it shorter','Could: we can leave it out'],task:'Mark each part of your plan'},
 {b:3,min:10,t:'Swap plans',steps:['Read your partner’s plan','Say one thing to keep','Say one thing to change'],task:'Do participants practise for at least half the time?'},
 {b:4,min:10,t:'Break',art:'materials',task:'Back in 10 minutes'},
 {b:5,min:3,t:'Ask, then wait',art:'facilitate',pair:[['Closed','“Does that make sense?”'],['Open','“What would you do first, and why?”']],task:'Wait three to five seconds'},
 {b:5,min:7,t:'Practise asking and waiting',steps:['Write two open questions for your session','Ask your partner one question','Count to five in your head before you speak','Change roles']},
 {b:6,min:3,t:'Clear instructions',l:['What you will make','How long you have','Who you work with','“Start”'],task:'Give out the paper after you explain'},
 {b:6,min:7,t:'Practise giving instructions',steps:['Give the instructions for your teach-back activity','Your partner repeats the task back','Fix anything that was unclear','Change roles']},
 {b:7,min:25,t:'Rehearse in pairs',steps:['Teach your session: 10 minutes','Get feedback: 2 minutes','Change roles and repeat'],task:'Stop when the timer ends, even if you have not finished'},
 {b:8,min:5,t:'What did you notice?',l:['What happened when you taught?','What does that tell you about your plan?','What will you change before day 3?']},
 {b:9,min:5,t:'Before day 3',art:'activities',l:['Fix your plan','Make a one-page handout','Read: Handle difficult moments','Read: Give feedback and evaluate'],task:'Exit ticket: what is still unclear?'}
],
[
 {b:0,min:5,t:'Teach-back day',art:'evaluate',steps:['Close your notes','Name the four parts of a session','Tell your partner the one thing you will do well today']},
 {b:1,min:3,t:'Difficult moments',art:'moments',l:['Assume good intent','Use the lightest touch first','Talk privately']},
 {b:1,min:12,t:'What would you say?',steps:['One person answers every question','“This will never work here.”','People are looking at their phones','Someone asks a question and you do not know the answer'],task:'In threes: 3 minutes for each. Say the exact words.'},
 {b:2,min:5,t:'Feedback people can use',l:['Situation: during the demonstration','Behaviour: you explained why before each step','Impact: the group could predict the next one'],task:'One thing to keep, one thing to change'},
 {b:3,min:30,t:'Teach-backs: first round',steps:['Teach for 10 minutes','The trainer speaks first: how did it go?','The group gives feedback for 5 minutes'],task:'Two people, 15 minutes each'},
 {b:4,min:10,t:'Break',art:'materials',task:'Back in 10 minutes'},
 {b:5,min:30,t:'Teach-backs: second round',steps:['Teach for 10 minutes','The trainer speaks first: how did it go?','The group gives feedback for 5 minutes'],task:'Two people, 15 minutes each'},
 {b:6,min:10,t:'Try one part again',steps:['Choose the weakest 2 minutes','Change one thing','Teach it again to a partner'],task:'Partner: what was better?'},
 {b:7,min:4,t:'Did the training work?',l:['Reaction: was it relevant?','Learning: can they do it?','Behaviour: do they do it at work?','Results: did it make a difference?']},
 {b:7,min:6,t:'Plan your first real session',steps:['Who, what and when?','How will you check it at the end?','How will you check it at work?'],task:'Write the date now'},
 {b:8,min:5,t:'You are ready to train',art:'scene',l:['Look back at your hopes and concerns','Say one thing you are proud of','Tell the group your date']}
]
];

const HANDOUTS = [
 [['p','Outcome: '+DAYS[0].goal+'.'],['h','Four things adults need'],['c',['A reason that matters to them','Small steps','A chance to remember without looking','Practice, then time to think about it']],['h','Is it a training need?'],['p','Ask: could they do it if they really had to? If yes, look at time, tools and expectations. If no, training can help.'],['t',[['The request I heard',''],['After this, who…',''],['…will do what',''],['We will see it in','']]],['h','My outcome'],['t',[['Action (a verb you can see)',''],['Condition (using what?)',''],['Standard (how well?)',''],['My full outcome','']]],['h','My teach-back'],['t',[['Topic',''],['What people will practise',''],['My action before day 2, and the date','']]]],
 [['p','Outcome: '+DAYS[1].goal+'.'],['h','My 10-minute plan'],['t',[['Part','Minutes','What I do','What they do'],['Hook','1','',''],['Input','2','',''],['Practise','5','',''],['Check','2','','']]],['h','If I run late'],['t',[['Must keep',''],['Should keep, but shorter',''],['Could cut','']]],['h','Clear instructions'],['c',['What they will make','How long they have','Who they work with','Say “start”, then give out the paper']],['h','Two open questions I will ask'],['t',[['Question 1',''],['Question 2','']]],['h','Feedback from my partner'],['t',[['Keep',''],['Change','']]]],
 [['p','Outcome: '+DAYS[2].goal+'.'],['h','Words for difficult moments'],['t',[['Moment','What I will say'],['One person answers everything',''],['“This will never work here.”',''],['People are on their phones',''],['I do not know the answer','']]],['h','Feedback for each trainer'],['p','Situation, behaviour, impact. One thing to keep, one thing to change.'],['t',[['Trainer','Keep','Change'],['','',''],['','',''],['','',''],['','','']]],['h','My first real session'],['t',[['Who and what',''],['Date',''],['How I will check it at the end',''],['How I will check it at work',''],['Who will ask me about it','']]]]
];
