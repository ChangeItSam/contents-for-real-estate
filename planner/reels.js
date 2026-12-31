// Reels Studio: keep reel scripts with the goals, read them on a scrolling teleprompter,
// and record straight from the phone's front camera with the script on screen.
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
  function monday(d) { d = new Date(d || new Date()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d }
  function uid() { return Math.random().toString(36).slice(2, 9) }
  var TUT = null;
  // DealPro Academy lessons (Leads to Deals Formula) as teleprompter scripts, from /checklist/data/academy.json (Sam, 9 Dec 2026)
  var LES = null, LESDONE = {};
  function lesLoad(cb) {
    if (LES) return cb();
    fetch('/checklist/data/academy.json?' + Date.now()).then(function (r) { return r.json() }).then(function (j) {
      LES = []; var n = 0;
      (j.modules || []).forEach(function (m) { (m.lessons || []).forEach(function (l) { if (!l.script) return; n++;
        LES.push({ id: 'dp_' + l.id, mod: (m.n === 'Bonus' ? 'Bonus' : 'Module ' + m.n) + ' · ' + m.title, title: 'Lesson ' + n + ' · ' + l.title, text: l.script, hooks: l.hooks || [], st: 'draft', yt: l.yt || '' });
        if (l.yt) LESDONE['dp_' + l.id] = 1 }) });
      cb();
    }).catch(function () { LES = []; cb() });
  }
  var ST = { idea: ['💡', 'Idea'], draft: ['✍️', 'Script ready'], rec: ['🎥', 'Recorded'], post: ['✅', 'Posted'] };
  var SEED = { id: 'palm2', title: 'Palm Springs Phase 2', st: 'rec', at: '2026-12-04', bg: 'palm', hooks: ['Before you choose a villa…\nunderstand where Dubai is growing.', 'Not every plot in Palm Springs is equal.\nLet me show you why.', '977 homes sold out in Phase 1.\nSo where does Phase 2 sit?', 'Everyone\'s asking the price.\nI mean… ask WHERE first.', 'This is the masterplan Nakheel just opened.\nWatch the green line.'], text:
    'Before you choose a villa…\nunderstand where Dubai is growing.\n\n977 homes sold out in Phase 1.\nSo where does Phase 2 sit?\n\nSo this is Palm Springs…\nNakheel\'s new community, right next to Palm Jebel Ali.\n\n3.8 million square metres…\n15 neighbourhoods…\nplanned for around 50,000 people.\n\nNow, a community this big…\nyour cluster decides everything.\nYour daily walk, your view, your neighbours…\nand, you know, your resale story later.\n\nSo let me show you exactly where Phase 2 sits.\n\nPhase 2 is six clusters.\nAliso Three… Aliso Four… Aliso Five… Aliso Six… and Aliso Seven.\nThese are the Aliso townhouses… three and four bedrooms.\n\nAnd this one… Rancho Three.\nThe four and five bedroom villas.\nAnd look where it sits… right on Canyon Park.\n\nCanyon Park is the heart of the whole community.\nStreams, ponds, waterfalls… even sandy beaches…\nrunning through every neighbourhood.\n\nOn one side, the Thousand Palms Country Club.\nFurther on, the Silver Spur Racquet Club.\nSo wherever you live here…\nI mean, the lifestyle is a short walk away.\n\nAnd location-wise?\nAbout 14 minutes to Palm Jebel Ali… 20 to Bluewaters… 23 to DWC, the new airport.\nThat\'s the corridor Dubai is growing into.\n\nSo here\'s how I see it.\nLook beyond today\'s best-known addresses.\n\nSo tell me…\npark-side villa… or townhouse closer to the clubs?\nDrop your pick below.\nSave this before you choose your plot…\nand send it to whoever you\'re buying with.' };

  // Planner tutorial series (5 Dec 2026): Sam's scripts, spoken lines only, ready in Work in progress (admin only, added once)
  var SERIES = [{"id": "ny2027_thanks", "title": "Happy New Year 2027 · Thank you to my clients (60 s)", "st": "draft", "text": "As we welcome 2027, I want to take just 60 seconds to say something truly important.\nTo everyone who trusted me with their property journey… thank you. From the bottom of my heart.\n\nEvery property you purchased represents more than an investment.\nIt represents your dreams, your family's future, your hard work… and the trust you placed in me.\nAnd I genuinely value every single one of those relationships.\n\nAnd this year, I wanted to give something back.\nSo, as a small thank-you gift for being my valued client, I've built something especially for you.\nIntroducing the Wealth Path Planner.\nYour personal property and investment companion, designed to help you track your properties, payment plans, portfolio and wealth journey… all in one place.\nAnd the best part?\nIt's absolutely free, for life, for my valued buyers.\n\nBecause I don't want our relationship to end when you receive your keys.\nI want to continue supporting you, guiding you, and bringing you opportunities to grow your wealth for many years to come.\n\nMay 2027 bring you and your family happiness, good health, prosperity and abundance.\nThank you for your business. Thank you for your trust.\nHere's to growing together.\nHappy New Year 2027!", "hooks": ["As we welcome 2027, I want to say something truly important.", "To everyone who trusted me this year… thank you.", "My New Year gift to every one of my buyers.", "2027 starts with a thank-you. And a gift.", "I don't want our relationship to end at the keys."]}, {"id": "grounds_p2", "title": "The Grounds Phase 2 · A Lifetime of Memories (≈3 min)", "st": "draft", "text": "Because a home is not just a townhouse.\nIt's not just a villa.\nIt's where your children will take their first bicycle ride… without you holding the seat anymore.\nIt's where your parents will sit in the evening, look around, smile, and finally say…\n\"We're home.\"\nIt's where birthdays, Ramadan evenings, school mornings and quiet Sunday afternoons become memories.\nAnd that's something money cannot simply measure.\nThat's what a home is really about.\n\nAnd that's exactly why I want to talk to you about The Grounds by Aldar, in partnership with Dubai Holding.\nA master-planned community designed around something we often forget when buying property…\nThe quality of everyday life.\nLocated along Sheikh Zayed Bin Hamdan Al Nahyan Street, D54, opposite Nad Al Sheba, The Grounds sits within Dubai's eastern growth corridor.\nWith access to Dubai Silicon Oasis, Academic City, Business Bay and Downtown Dubai, it's designed to connect family life with the opportunities of the city.\nAnd there's another important part…\nThe planned Dubai Metro Blue Line connectivity.\n\nBut let me tell you what makes this development different.\nWe're talking about a master community spanning almost 4 million square metres.\nImagine having more than 680,000 square metres of parks, open spaces and green corridors.\nA planned 29-kilometre trail network.\nSchools, healthcare, retail, workplaces, recreation and community facilities integrated into one destination.\nThis isn't simply about having a beautiful house.\nIt's about having more reasons to step outside.\nMore opportunities for your children to play.\nMore places to exercise, connect and spend time together.\nAnd hopefully, less time travelling for the everyday things that matter.\n\nNow, let's talk about the residential experience.\nThe community is planned around neighbourhoods and residential clusters, creating a sense of belonging rather than simply placing houses next to each other.\nThink of children recognising their neighbours.\nFamilies meeting during evening walks.\nFriends gathering at the clubhouse.\nAnd familiar faces becoming part of your everyday life.\nBecause sometimes, the best thing about a home isn't what's inside your front door.\nIt's the community waiting outside it.\n\nAnd when it comes to choosing your home, Phase 2 gives us a reason to look closely at the different residential options.\nThe townhouses are designed for families who want practical space, comfortable living and a community lifestyle.\nAnd then you have the four-bedroom twin villas.\nFor families looking for more space, greater privacy and that additional sense of independence.\nDifferent homes.\nDifferent family needs.\nBut one shared idea…\nCreating a place where your family can grow.\n\nSo let me leave you with one thought.\nTen years from now, your children might not remember the price you paid for your house.\nBut they'll remember the garden where they played.\nThe neighbours they grew up with.\nThe birthdays you celebrated.\nThe evenings you spent together.\nAnd the feeling of coming home.\nThat's what The Grounds is really selling.\nNot just square footage.\nNot just bedrooms.\nA place for your family's next chapter.\nPhase 2 at The Grounds by Aldar.\nAnd perhaps, your family's next beautiful beginning.\nIf you're considering a home for your family or a long-term investment, get in touch.\nLet's find the right home for your next chapter.", "hooks": ["You're not buying a house. You're buying a lifetime of memories.", "Your kids won't remember the price. They'll remember this.", "Where will your parents finally say, \"We're home\"?", "1,575 homes sold in one launch. Phase 2 is next.", "A home is not just a townhouse. Let me show you why."]}, {"id": "mira_bentley", "title": "Mira Villas by Bentley Home · price reel", "st": "draft", "text": "This is Mira Villas, at Mira Coral Bay in Ras Al Khaimah.\nDesigned and furnished by Bentley Home.\nAnd there are only nineteen of them.\nSixteen cluster villas, three beach villas.\nFive levels each, private pools, sea views.\nPhase one is around one thousand and fifty to eleven fifty dirhams a square foot, depending on the plot.\nPhase two is expected to launch higher…\nI'm hearing closer to fifteen hundred.\nTwenty minutes from the Wynn on Al Marjan Island, opening in 2027.\nAnd Ras Al Khaimah is aiming for three and a half million visitors a year by 2030.\nSo tell me…\nwould you take phase one, or wait for phase two?\nSave this, and send it to someone who'd love a Bentley villa.", "hooks": ["Bentley designed these villas. Phase one is about a thousand dirhams a foot.", "Only nineteen of these villas will ever exist.", "Phase one: 1,050 a foot. Phase two? Probably 1,500.", "Would you live in a villa furnished by Bentley?", "This is phase one pricing. Here's why that matters."]}, {"id": "why_buyers", "title": "Why my buyers come back · 3-min reel", "st": "draft", "text": "People ask me this all the time.\nWhy do my buyers keep coming back? Why do they send me their friends?\nI mean… fifteen years in Dubai real estate.\nOver seven hundred million dirhams in deals.\nMore than two hundred repeat buyers.\nBut honestly, that's not the real reason.\nThe real reason is this.\nFrom the day you buy until the day you exit, I work like your investment advisor.\nThe kind of advisor you'd normally pay a fee for.\nExcept… you don't pay me a fee.\nAfter you buy, the legwork is mine.\nPaperwork, payment follow-ups, dealing with the developer.\nYou don't have to chase anyone.\nNow, today everyone wants everything on their phone, instantly. Right?\nSo I built my own app for my buyers. The Wealth Path Planner.\nWhen you buy with me, I send you one link and a private code.\nYou sign up with your name and email, enter the code…\nand your property is already there. Unit, price, payment plan. Nothing to type.\nDuring construction, it reminds you well before every payment. No surprises.\nIt shows how far construction has reached, from the Dubai Land Department's own data.\nWhen something big and positive happens in your community, a new road, a metro station, a school, you hear about it from me.\nNew document from the developer? Just take a photo. The app reads it and puts the details in the right place.\nYou can see what your unit could be worth today, estimated from real sales registered with the Land Department, and what rent it could bring.\nThen handover. Want to rent it out?\nThe landlord section tracks your tenant, your cheques and your renewal. Not much left for you to do.\nOn the home screen there are eight levels of wealth, from Dreamer to Legacy.\nA short questionnaire puts you on your level, and as you grow, your level grows with you.\nAnd I'm still here. Call me, text me, anytime.\nWhen I'm busy, everything's still in your pocket.\nHonestly? I haven't seen another agent in Dubai do this for their buyers after the sale.\nThat's why they come back.\nSo if you're tired of buy-and-forget agents and running to developer offices… why take that stress?\nBuy through me, and you're looked after from entry to exit.\nThinking about your first property, or your next one?\nCall me or WhatsApp me, and let's plan it.\nAnd if you know someone buying in Dubai, send this to them.", "hooks": ["Why do my buyers keep coming back to me? I'll show you.", "Most agents disappear after you sign. I don't. Here's what I do instead.", "What do you actually get when you buy property through me?", "I gave my buyers their own app. Let me show you why.", "Two hundred repeat buyers. This is the reason."]}, {"id": "why_buyers_yt", "title": "Why my buyers come back · YouTube-only parts (5 short clips)", "st": "draft", "text": "Part 1 (after \"you don't pay me a fee\"):\nBefore you buy, ah, I check the deal properly.\nThe developer, the location, the price against real sales in that area, and whether it actually fits your plan.\nIf it doesn't fit, I'll tell you.\n\nPart 2 (after \"No surprises\"):\nYou see every payment on one screen: what's paid, what's next, and how much.\nEven the land department fee, and it's the right fee for that emirate, not just Dubai's.\n\nPart 3 (after \"what rent it could bring\"):\nYou can also see the latest sales registered in your project, and how prices in your area have moved.\nSo you're never guessing. I mean, it's your money, you should see it.\n\nPart 4 (after \"Not much left for you to do\"):\nAnd when the time comes to sell, or to buy the next one, the app checks what you can afford and when.\nBecause one property is the start, not the finish line.\n\nPart 5 (after \"your level grows with you\"):\nMy clients actually message me, \"Sam, where do I see my portfolio?\"\nAnd I just say, open the app, it's right there.\nThat's the kind of conversation I like.", "hooks": []}, {"id": "pl_r1", "title": "Planner reel 1 · Why I built it", "text": "Let me ask you something.\nWhere are you right now… on the way to owning property?\nDreamer? Saver? Or already an owner?\nI mean… most people never write it down. So they never get there.\nSo I built something for my clients.\nIt's called the Wealth Path Planner. And right now it's free for founding members.\nYou write your goal… it breaks it into small steps… it tracks your money… and every day it shows you the next thing to do.\nHonestly? When I started using it myself, I didn't expect much.\nNow I open it every morning.\nOver the next few days, I'll show you exactly how to set it up. Step by step.\nSo save this one… and tell me in the comments: which level are you on right now?", "hooks": ["Most people don't fail at buying property. They fail at planning it.", "I built a free app to get my clients to their first property.", "Where are you right now? Dreamer… or Owner?", "I didn't see the value of this… until I used it myself."], "st": "draft"}, {"id": "pl_r2", "title": "Planner reel 2 · Set it up in 60 seconds", "text": "Yesterday I told you about my free Planner. Today… let's open it together.\nOpen the link. Tap \"Create your free Planner\".\nYour name, your email, your WhatsApp, a password. That's it.\nNo card. No bank login. Nothing to pay.\nYou get a code by email. Type it in… and you're in.\nNow the important part. Tap \"Get the app\" and add it to your home screen.\nBecause… if it's not on your phone, you won't open it. I mean, be honest.\nNow it opens like an app. Every morning.\nTomorrow, I'll show you the first thing to write inside. And that one thing changes everything.\nSave this, and send it to the person you want to buy with.", "hooks": ["Set up your wealth plan in 60 seconds. Watch.", "Step 1 of owning property: open this link.", "No card. No bank login. Just your goal.", "This takes one minute. Most people never do it."], "st": "draft"}, {"id": "pl_r3", "title": "Planner reel 3 · Write your goal and get your first 10 steps", "text": "\"I want to buy property someday.\"\nThat's not a goal. That's a wish.\nIn the Planner, the first thing you do is write your goal. One sentence. What, where… and by when.\nLike this: \"Own my first Dubai apartment by 2029.\"\nAnd then it gives you your first 10 steps.\nWrite why it matters. Write what you earn and spend. Find three expenses to cut…\nYou answer each one, right there. And you see yourself moving.\nDon't have time today? Tap \"Plan this step\", pick a day, and it goes into your calendar with a reminder.\nTen steps… then the next stage. Five stages… then the next level.\nThat's how a dream becomes a date.\nSo tell me… what's your goal? Write it in the comments. One sentence.", "hooks": ["Write one sentence. Get 10 steps to your first property.", "\"I want to buy property someday\" is not a goal.", "This is how a dream becomes a date.", "The first step costs nothing. You just write it."], "st": "draft"}, {"id": "pl_r4", "title": "Planner reel 4 · Your money, in one screen", "text": "Quick question.\nHow much is left at the end of your month? Exactly?\nMost people don't know. And that's why the deposit never comes.\nIn the Money tab, you add what comes in… and what goes out.\nAnd straight away, you see what's left to save.\nThen you set your target. For example, your property deposit.\nEvery month, you add what you saved… and the bar fills up.\nI mean… there's something about watching that bar move. You don't want to stop.\nAnd the Moment of Truth shows you, honestly, where your money is going.\nSave this. And tomorrow I'll show you your net worth… and the date you hit your number.", "hooks": ["How much is left at the end of your month? Exactly?", "Your deposit has a deadline. Do you know it?", "I watched a client find AED 2,000 a month. In one screen.", "Saving without a target is just… hoping."], "st": "draft"}, {"id": "pl_r5", "title": "Planner reel 5 · Your net worth and the date you hit your number", "text": "\"Sam, when can I actually afford it?\"\nI get this question every week. So now the app answers it.\nIn Portfolio, you add what you own… and what you owe. No bank login. Just the numbers.\nIt shows your net worth. And this meter shows how much of what you own is really yours.\nToo much debt? It tells you which one to pay first… and when you'll be debt-free.\nAnd here's my favourite part.\nPut your target and what you can add each month… and it shows you the month you hit your number.\nThat's your date. Now you can plan around it.\nTell me in the comments: do you know your number?\nAnd share this with someone who keeps saying \"one day\".", "hooks": ["This app tells you the month you can buy your property.", "What are you really worth? Owned minus owed.", "Good debt vs bad debt. In one meter.", "\"When can I afford it?\" Here's the answer."], "st": "draft"}, {"id": "pl_r6", "title": "Planner reel 6 · A big goal, broken into today", "text": "A yearly goal is too big to act on.\n\"Earn more.\" \"Save more.\" OK… but what do I do today?\nIn the Goals tab, you tell it your work and your yearly number.\nAnd it breaks it down for you: what to do today… this week… this month… this year.\nThen you just tap plus as you go. The week, the month, the year… they add up by themselves.\nAnd the bar at the top keeps reminding you what's still pending.\nThis is exactly how I run my own year. Now it's yours, for free.\nSave this… and tell me: what's your number for 2027?", "hooks": ["A yearly goal is useless… until it's split into today.", "What do you need to do TODAY to hit your year?", "This is how I plan my year. Daily, weekly, monthly.", "Big goals scare people. Small steps don't."], "st": "draft"}, {"id": "pl_r7", "title": "Planner reel 7 · Five minutes a day", "text": "People think wealth comes from one big decision.\nHonestly? It comes from small things, done every day.\nSo the Planner has your daily routine. You tick what you did… and your streak grows.\nYour habits for the week, in one look.\nAnd a two-minute journal: your win today, what you're grateful for, what you learned.\nIt saves by itself. No button.\nThat's it. Five minutes a day.\nGoal, steps, money, habits… all in one place, on your phone.\nI built this for my clients. And now it's free for you.\nSo… are you starting today, or \"someday\"? Tell me in the comments.", "hooks": ["Five minutes a day. That's all this takes.", "Rich habits are boring. That's the secret.", "The habit that got me through my hardest year.", "Day 7. Here's how to actually stick with it."], "st": "draft"}, {"id": "pl_r8", "title": "Planner reel 8 · Record your reels with a teleprompter", "text": "Agents… if you make reels, this one's for you.\nType your idea… and you get a full reel script with five hooks to test.\nThen the teleprompter opens with your camera, and the words follow your voice. You pause, it waits.\nDubai backgrounds, a beauty filter, and the Instagram safe zones so nothing gets covered.\nThen save it straight to your phone.\nIt's for members of my team for now. Want access? Tell me in the comments.", "hooks": ["Agents, stop reading your script off your phone like this.", "I record my reels with this. It's inside the planner.", "Your script follows your voice. Watch.", "From idea to reel script in 30 seconds."], "st": "draft"}, {"id": "pl_r9", "title": "Planner reel 9 · Add your property in 2 minutes", "text": "If you bought off-plan… you know this feeling.\nYou paid the booking… and then? Silence. Until the next payment email.\nSo I made this for my clients.\nIn the Planner, go to Portfolio… Properties… and tap \"Add my property\".\nType your project name. It pulls it up straight from Dubai Land Department data.\nTap it… and it fills everything for you. The developer, the area, how much is built, the handover date… even the usual size of your unit.\nI mean, you just pick your bedrooms and put what you paid. That's it.\nTwo minutes. And now your property lives on your phone.\nSo tell me… which project are you waiting for right now?\nSave this, and share it with someone who's waiting for their keys.", "hooks": ["Bought off-plan? Your property should live on your phone.", "Type your project name. Watch what happens.", "Two minutes, and your whole property is tracked.", "Waiting for handover? This is for you.", "Dubai Land Department data… right inside your app."], "st": "draft"}, {"id": "pl_r10", "title": "Planner reel 10 · Your payment plan, from one photo", "text": "Quick question. When is your next payment… exactly?\nMost buyers have to dig through emails to find out.\nIn the Planner, open your property, tap Payments… and add a photo or a screenshot of your payment plan.\nIt reads the photo, right on your phone. The percentages, the dates, the amounts… and builds your schedule.\nYou check it, and tap \"Yes, remind me\".\nNow you get a reminder two weeks before every payment. And on the day.\nAnd if you're late? Ah… it doesn't let you forget. It reminds you every week until you tick it as paid.\nHonestly, late fees are the most avoidable cost in off-plan.\nWhat do you use right now to track your payments? Tell me.\nSave this one for your next payment.", "hooks": ["Never miss an off-plan payment again.", "One photo of your payment plan. Watch.", "When is your next payment… exactly?", "Late fees are the most avoidable cost in off-plan.", "Your payment plan, turned into reminders."], "st": "draft"}, {"id": "pl_r11", "title": "Planner reel 11 · How far is my building, and what's it worth now?", "text": "\"Sam, how far is my building?\"\nI get this every week. So now the app answers it for you.\nOpen your property… and you see the construction percentage, straight from Dubai Land Department. Updated every day.\nThe handover date. And where you are on the journey, from booking to keys.\nThen tap Market.\nWhat units in your building sold for in the last twelve months… and what you paid.\nThe area's price, quarter by quarter. The rents, and the yield.\nAnd when your property goes up ten, twenty, thirty percent… it tells you.\nI mean, that's the moment to sit down and think: hold, sell, or buy the next one?\nIs your property up or down right now? Tell me.\nSave this, and share it with someone who keeps asking \"how far is it?\"", "hooks": ["How far is your building? Ask the app, not the developer.", "Your property went up 20%. Would you even know?", "Construction %, straight from Dubai Land Department.", "What is your off-plan worth today?", "Hold, sell, or buy the next one? Start here."], "st": "draft"}, {"id": "pl_r12", "title": "Planner reel 12 · Landlords: rent, cheques and the RERA cap", "text": "Landlords… this one's for you.\nAdd your property as rented. Put the yearly rent, the cheques, and when the lease ends.\nNow it reminds you before every cheque… and two months before renewal.\nAnd here's the part most landlords get wrong.\nAt renewal, how much can you actually raise the rent?\nThe app compares your rent with the area average for your unit type, and shows you the RERA cap. Zero, five, ten percent… whatever applies to you.\nIt also shows your service charge for the year, so your real return isn't a surprise.\nI mean… it's your income. You should know these numbers.\nDo you think your rent is below the market right now? Tell me.\nSave this before your next renewal.", "hooks": ["Landlords, can you raise your rent at renewal? Check this.", "Your rent vs the area average. In one screen.", "The RERA rule most landlords get wrong.", "Never miss a rent cheque again.", "Is your rent below the market?"], "st": "draft"}, {"id": "pl_r13", "title": "Planner reel 13 · Your property papers, in one safe place", "text": "Where is your SPA right now?\nYour Oqood? Your receipts?\nIf you have to think about it… this one's for you.\nOpen your property, tap Papers.\nSPA, Oqood, title deed, payment receipts, Ejari, mortgage papers. Tap one, add a photo or a PDF.\nAnd here's the important part. They stay on your phone. They're not uploaded anywhere. Not even to me.\nSo next time the bank, or the developer, or I ask for a document… it's two taps away.\nKeep your originals safe, of course.\nHow many documents do you think you've lost in your emails? Be honest.\nSave this, and share it with someone who always says \"I'll find it later\".", "hooks": ["Where is your SPA right now?", "All your property papers. Two taps away.", "Your documents stay on your phone. Not on anyone's server.", "The bank asks for your Oqood. Can you find it?", "Stop digging through emails for your property papers."], "st": "draft"}, {"id": "pl_r14", "title": "Planner reel 14 · Goals that fill from real money", "text": "Most goal apps lie to you.\nYour net worth goes up… and suddenly your goal says a hundred percent. Without you doing anything.\nSo I changed it.\nIn the Planner, a goal only fills from what you put in. Your salary, your commission, your bonus.\nAnd when money lands, it asks you: how do you want to split it? A bit to the trip, a bit to the watch, a bit to the deposit.\nOr tap auto-split, and it shares it out by what each goal still needs.\nEach goal gets its own picture… and you watch it fill.\nI mean, that's real progress. Not fake progress.\nWhich goal would you fill first? Tell me.\nSave this, and send it to the person you're saving with.", "hooks": ["Most goal apps lie to you. Here's why.", "Money landed. How do you split it across your goals?", "Real progress, not fake progress.", "Your goals should fill from your money, not by magic.", "The trip, the watch, or the deposit first?"], "st": "draft"}, {"id": "pl_r15", "title": "Planner reel 15 · Shubh Muhurat for your property", "text": "A lot of my clients ask me… \"Sam, which day should I sign?\"\nFor some people, the date matters. And I respect that.\nSo inside the Planner, under Money and Invest, there's Shubh Muhurat.\nPick what you're doing. Booking, signing, handover, griha pravesh, starting a business, investing…\nPut your birth details, or add a photo of your cheena and fill in your chart.\nAnd it shows you the good days coming up.\nIt's a guide, of course. Not a promise. But if it matters to you, now it's in one place.\nDo you check the muhurat before a big decision? Tell me, I'm curious.\nSave this, and share it with your family.", "hooks": ["Which day should you sign? Some people check this first.", "Shubh Muhurat for your property handover.", "Booking, signing, griha pravesh. Pick your good day.", "Do you check the muhurat before buying?", "Your cheena, inside your property planner."], "st": "draft"}, {"id": "pl_yt", "title": "YouTube · Planner full walkthrough", "text": "So… you want to own property. Maybe in Dubai, maybe back home.\nBut if I ask you \"when?\"… most people say \"one day\".\nIn this video, I'll show you a free app I built for my clients that turns \"one day\" into an actual date.\nAnd, ah, I'll set it up with you, step by step. Stay till the end, because I'll show you the screen that tells you the month you can buy.\nI'm Sam Surya. I help people invest in Dubai off-plan property.\nAnd the biggest problem I see is not money. It's planning.\nPeople earn well… but they don't know where it goes, they don't have a target, and they don't have steps.\nSo I built the Wealth Path Planner. It's free for founding members.\nThere are 8 levels. Dreamer, Decider, Saver, Owner, Builder, Multiplier, Free Earner and Legacy.\nEach level has 5 stages… and each stage has 10 small steps.\nSo you always know exactly where you are, and exactly what's next.\nOpen the link in the description. Tap \"Create your free Planner\".\nName, email, WhatsApp, password. You get a code by email, type it in.\nThen tap \"Get the app\" and add it to your home screen. On a computer, you can install it too.\nYour data is private: only you and I can see it, so I can help you.\nFirst thing: write your goal. One sentence. What, where, by when.\nNow open Path. These are your first 10 steps. You answer each one right in the app.\nI mean, look, step 3: \"Write down what you earn and spend every month.\" Most people have never done that.\nTap \"Plan this step\" and it goes into your calendar with a reminder on your phone.\nFinish the 10, and you move to the next stage.\nIn Money, add your income and your expenses. Start with the biggest ones.\nNow you can see what's left every month to save and invest.\nSet your savings target, for example your deposit, and add what you save each month.\nAnd the Moment of Truth shows you, honestly, how your money flows.\nIn Portfolio, add what you own and what you owe. A property: what you paid, and what it's worth today.\nIt shows your net worth, and this meter shows how much of it is really yours.\nIf your debt is too high, it tells you which one to pay first, and when you'll be debt-free.\nAnd here's the screen I promised you. Put your target and what you can add every month…\nand it shows you the month you hit your number. That's your date.\nIn Goals, tell it what you do (job, business, or sales like me) and your yearly number.\nIt breaks your year into today, this week, this month.\nYou tap plus as you go, and it adds up.\nThen the daily part: your routine, your habits, and a two-minute journal.\nFive minutes a day. That's what builds the streak… and the streak builds the result.\nSo that's it. Goal, steps, money, net worth, your date, your daily habits.\nAll free, all on your phone.\nTell me in the comments what your goal is, and which level you're on right now.\nIf this helped, save it, share it with someone you're planning with… and the link to the Planner is in the description.\nI'll see you in the next one.", "hooks": [], "st": "draft"}];
  function serOpen(r, id, save, k) {
    var sc = r.list.filter(function (x) { return x.id === id })[0];
    if (!sc) { var src = SERIES.filter(function (x) { return x.id === id })[0] || (LES || []).filter(function (x) { return x.id === id })[0]; if (!src) return; sc = JSON.parse(JSON.stringify(src)); r.list.unshift(sc); k.save() }
    gate(function () { prompter(r, sc, true, save) });
  }
  function init(D) {
    var p = D.plan = D.plan || {}, r = p.reels = p.reels || {};
    if (!r.list) r.list = [SEED];
    r.list.forEach(function (x) { if (x.id === 'palm2' && !x.hooks) { x.hooks = SEED.hooks; if (!x.bg) x.bg = 'palm' } });
    try { if (window.PLAPI && PLAPI.me().admin) { r.seeded = r.seeded || {}; var sd = r.seeded.ids = r.seeded.ids || (r.seeded.plser ? ['pl_r1', 'pl_r2', 'pl_r3', 'pl_r4', 'pl_r5', 'pl_r6', 'pl_r7', 'pl_r8', 'pl_yt'] : []); if (SERIES.some(function (x) { return sd.indexOf(x.id) < 0 })) { r.seeded.plser = 1; var have = {}; r.list.forEach(function (x) { have[x.id] = 1 }); sd.forEach(function (i) { have[i] = 1 }); SERIES.forEach(function (x) { if (sd.indexOf(x.id) < 0) sd.push(x.id) }); r.list = SERIES.filter(function (x) { return !have[x.id] }).map(function (x) { return JSON.parse(JSON.stringify(x)) }).concat(r.list) } } } catch (e) {}
    if (!r.goal) r.goal = 7;
    if (!r.set) r.set = { speed: 55, size: 34, mirror: 0 };
    r.log = r.log || {};
    return r;
  }
  function weekCount(r) { var m = monday(), n = 0; Object.keys(r.log).forEach(function (d) { if (new Date(d + 'T12:00') >= m) n += r.log[d] }); return n }

  // ---------- the card at the bottom of Goals ----------
  function render(D, k) {
    var r = init(D), wk = weekCount(r), pc = Math.min(100, Math.round(wk / r.goal * 100));
    var row = function (s, i) {
      var t = ST[s.st] || ST.draft, words = (s.text || '').split(/\s+/).filter(Boolean).length, secs = Math.round(words / 2.6);
      return '<div class="li rs"><span class="tx"><b>' + t[0] + ' ' + esc(s.title || 'Untitled') + '</b><br><small class="sub">' + t[1] + (s.hooks && s.hooks.length ? ' · ' + s.hooks.length + ' hooks' : '') + ' · ' + words + ' words · ~' + (secs >= 60 ? Math.floor(secs / 60) + 'm ' : '') + (secs % 60) + 's</small>' +
        '<span class="rsb"><button class="btn sm" data-rr="' + i + '">🎬 Teleprompter + Camera</button><button class="btn ghost sm" data-re="' + i + '">✏️ Edit</button></span></span>' +
        '<button class="x" data-rx="' + i + '" aria-label="Delete">✕</button></div>' };
    var idx = r.list.map(function (x, i) { return i }), done = function (i) { return r.list[i].st === 'rec' || r.list[i].st === 'post' };
    var todo = idx.filter(function (i) { return !done(i) }), past = idx.filter(done);
    var rows = function (ids) { return ids.map(function (i) { return row(r.list[i], i) }).join('') };
    var nx = todo[0];
    // 🎬 ✨ 🧴 three sections in Studio (Sam, 27 Dec 2026): Reels · Beauty filter · Skin check
    var SSEC = 'reel'; try { SSEC = localStorage.getItem('pl_stsec') || 'reel' } catch (e) {}
    var C = function (sec, html) { var c = k.card(html); c.setAttribute('data-ssec', sec); if (sec !== SSEC) c.style.display = 'none'; return c };
    var tabc = k.card('<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + [['reel', '🎬', 'Reels'], ['beauty', '✨', 'Beauty filter'], ['skin', '🧴', 'Skin check']].map(function (x) { var on = x[0] === SSEC; return '<button data-stsec="' + x[0] + '" style="padding:12px 4px;border-radius:16px;border:1.5px solid ' + (on ? '#F3C448' : 'rgba(255,255,255,.18)') + ';background:' + (on ? 'rgba(243,196,72,.16)' : 'transparent') + ';color:inherit;font:800 13px Montserrat,system-ui;cursor:pointer"><div style="font-size:26px;line-height:1.2">' + x[1] + '</div>' + x[2] + '</button>' }).join('') + '</div>');
    tabc.classList.add('stsec');
    [].forEach.call(tabc.querySelectorAll('[data-stsec]'), function (b) { b.onclick = function () { SSEC = b.getAttribute('data-stsec'); try { localStorage.setItem('pl_stsec', SSEC) } catch (e) {}
      [].forEach.call(document.querySelectorAll('[data-ssec]'), function (c) { c.style.display = c.getAttribute('data-ssec') === SSEC ? '' : 'none' });
      [].forEach.call(tabc.querySelectorAll('[data-stsec]'), function (x) { var on = x === b; x.style.borderColor = on ? '#F3C448' : 'rgba(255,255,255,.18)'; x.style.background = on ? 'rgba(243,196,72,.16)' : 'transparent' }) } });
    // 1 · create a script
    C('reel', '<div class="h2">✍️ Create script</div><p class="sub">Turn an idea into a teleprompter script (up to 3 minutes) with 5 hooks to test, or write your own.</p>' +
      '<div style="display:grid;gap:8px;margin-top:12px"><button class="btn full" id="rsi">💡 Idea → Reel script</button><button class="btn ghost full" id="rsn">+ Write my own</button></div>');
    // 2 · create a reel (record)
    C('reel', '<div class="h2">🎬 Create reel</div><p class="sub">Read your script on the teleprompter and record with your camera.</p>' +
      '<div style="margin:12px 0 4px;font-weight:800">Reels this week: ' + wk + ' of ' + r.goal + '</div><div class="gmb gmbig"><i style="width:' + pc + '%"></i></div>' +
      '<div style="display:grid;gap:8px;margin-top:12px">' + (nx != null ? '<button class="btn full" data-rr="' + nx + '">🎥 Record next: ' + esc(r.list[nx].title || 'Untitled') + '</button>' : '<button class="btn full" id="rsf">🎥 Record without a script</button>') +
      '<button class="btn ghost full" id="rsa">📝 Add a script &amp; record now</button>' +
      '<button class="btn ghost sm" id="rsg">🎯 Weekly goal: ' + r.goal + ' reels</button></div>');
    // ✨ Beauty filter section (Sam, 27 Dec 2026): try the beauty, make-up and background filters on the live camera
    var bfc = C('beauty', '<div class="h2">✨ Beauty filter</div><p class="sub">Smooth skin, make-up and backgrounds on your live camera, recorded as you see them.</p>' +
      '<div class="ic4" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;text-align:center;font-weight:800;font-size:12.5px"><div style="padding:12px 4px;border-radius:14px;background:rgba(255,255,255,.06)"><div style="font-size:28px">🪄</div>Beauty</div><div style="padding:12px 4px;border-radius:14px;background:rgba(255,255,255,.06)"><div style="font-size:28px">💄</div>Make-up</div><div style="padding:12px 4px;border-radius:14px;background:rgba(255,255,255,.06)"><div style="font-size:28px">🖼️</div>Background</div></div>' +
      '<div style="display:grid;gap:8px;margin-top:12px"><button class="btn full" id="rsbf">✨ Open camera with filters</button></div>');
    try { bfc.querySelector('#rsbf').onclick = function () { var sc = r.list.filter(function (x) { return x.id === 'beauty_try' })[0]; if (!sc) { sc = { id: 'beauty_try', title: 'Beauty filter try-on', text: 'Try your filters. Record when you like the look.', st: 'draft' }; r.list.push(sc); k.save() }
      gate(function () { prompter(r, sc, true, function () { k.save() }); setTimeout(function () { var bb = document.querySelector('[data-pp="fx"]'); if (bb) bb.click() }, 900) }) } } catch (e) {}
    // ✨ skin check on the Studio's front page too (Sam, 26 Dec 2026): it was only inside the camera's filter panel
    // 🧴 Skin Studio beside Reel Studio (Sam, 27 Dec 2026, blueprint Phase 1): profile, consent, selfie check, privacy
    // 🧴 Skin check card, design B "Your skin today" (Sam picked B, 27 Dec 2026): score ring, 4 bars, focus tip, one gold action
    var skc = (function () {
      var es = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
      var D0 = D || {};
      var A = D0 && D0.skin && D0.skin.ai, r = A && A.r, sc = (r && r.scores) || {}, mt = (r && r.metrics) || {};
      var IC = function (d) { return '<svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round">' + d + '</svg>' };
      var icScan = IC('<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="4"/>');
      var icCam = IC('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>');
      var icStar = IC('<path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z"/>');
      var n10 = function (v) { v = +v; return isFinite(v) ? Math.max(0, Math.min(10, v)) : null };
      var B = r ? [['Even tone', n10(sc.evenness)], ['Smoothness', n10(sc.smoothness)], ['Calm (less redness)', mt.redness != null ? n10((100 - mt.redness) / 10) : null], ['Under-eye', n10(sc.under_eye)]].filter(function (b) { return b[1] != null }) : [];
      var vals = ['evenness', 'smoothness', 'oil_balance', 'radiance', 'under_eye'].map(function (q) { return n10(sc[q]) }).filter(function (v) { return v != null });
      var score = vals.length ? Math.round(vals.reduce(function (a, b) { return a + b }, 0) / vals.length * 10) : null;
      var ago = ''; if (A && A.at) { var dt = new Date(A.at), dd = Math.floor((Date.now() - dt) / 864e5); if (!isNaN(dd)) ago = 'Last deep scan ' + dt.getDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[dt.getMonth()] + ' · ' + (dd <= 0 ? 'today' : dd === 1 ? 'yesterday' : dd + ' days ago') }
      var C2 = 264, dash = score == null ? 0 : Math.round(C2 * score / 100);
      var ring = '<svg viewBox="0 0 100 100" style="width:104px;height:104px;flex:none"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9"/>' + (score == null ? '' : '<circle cx="50" cy="50" r="42" fill="none" stroke="#F3C448" stroke-width="9" stroke-dasharray="' + dash + ' ' + C2 + '" stroke-linecap="round" transform="rotate(-90 50 50)"/>') + '<text x="50" y="' + (score == null ? 56 : 53) + '" text-anchor="middle" font-size="' + (score == null ? 22 : 27) + '" font-weight="800" fill="#fff" font-family="Montserrat,system-ui">' + (score == null ? '–' : score) + '</text>' + (score == null ? '' : '<text x="50" y="69" text-anchor="middle" font-size="9" fill="#fff" opacity=".7" font-family="system-ui">of 100</text>') + '</svg>';
      var bars = B.length ? B.map(function (b, i) { var v = b[1], low = v < 5.5; return '<div style="' + (i ? 'margin-top:7px' : '') + '"><div style="display:flex;justify-content:space-between;gap:6px"><span>' + b[0] + '</span><span>' + v.toFixed(1) + '</span></div><div style="height:6px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:4px"><span style="display:block;height:100%;width:' + v * 10 + '%;border-radius:4px;background:' + (low ? '#FFFFFF' : '#F3C448') + '"></span></div></div>' }).join('')
        : '<div style="opacity:.8;font-weight:600;line-height:1.45">Your score and a zone-by-zone map of 9 skin metrics appear here after your first deep scan.</div>';
      var tip = r && r.top_priorities && r.top_priorities[0] ? String(r.top_priorities[0]) : ''; if (tip.length > 90) tip = tip.slice(0, 88).replace(/\s+\S*$/, '') + '…';
      var focus = '<div style="display:flex;gap:10px;align-items:center;margin-top:14px;padding:12px;border-radius:16px;background:rgba(255,255,255,.06);font-size:12.5px;line-height:1.4"><span style="color:#F3C448;flex:none;display:flex">' + icStar + '</span><span>' + (tip ? '<b>Focus this week:</b> ' + es(tip) : '<b>Start free:</b> your first 3 deep scans are on us. Takes about a minute.') + '</span></div>';
      var BT = 'border-radius:16px;padding:13px 8px;font:inherit;font-weight:800;font-size:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;';
      var html = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font:800 11px Montserrat,system-ui;letter-spacing:.08em;text-transform:uppercase;color:#F3C448">✦ Inspired by Sandy</span><span id="rsskbal" style="font-size:11px;font-weight:800;background:rgba(243,196,72,.15);color:#F3C448;border-radius:20px;padding:4px 10px;display:none"></span></div>' +
        '<div class="h2" style="margin-top:6px">' + (r ? 'Your skin today' : 'Know your skin') + '</div><p class="sub" style="margin-top:0">' + (r ? ago || 'From your last deep scan' : 'AI face mapping in 5 angles. Your routine in a minute.') + '</p>' +
        '<div style="display:flex;gap:16px;align-items:center;margin-top:12px;font-size:12px;font-weight:700">' + ring + '<div style="flex:1;min-width:0">' + bars + '</div></div>' + focus +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button id="rsskd" style="' + BT + 'border:0;background:linear-gradient(180deg,#F6D77A,#C9962B);color:#1b1404">' + icScan + 'Deep scan<small style="font-size:10.5px;opacity:.75">5 angles · AI</small></button><button id="rsskq" style="' + BT + 'border:1.5px solid rgba(255,255,255,.25);background:transparent;color:#fff">' + icCam + 'Quick check<small style="font-size:10.5px;opacity:.75">free · on phone</small></button></div>' +
        '<button id="rsskin" style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:12px;padding:16px 12px;border-radius:16px;border:1.5px solid #F3C448;background:rgba(243,196,72,.12);color:#F3C448;font:inherit;font-weight:800;font-size:17px;cursor:pointer">' + IC('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>') + '<span>Open full Skin Studio' + (r ? '<small style="display:block;font-size:12px;font-weight:700;opacity:.85;margin-top:2px">history · routine · profile</small>' : '') + '</span><span style="font-size:20px">›</span></button>' +
        '<div style="font-size:13.5px;line-height:1.45;margin-top:10px;text-align:center;color:#C9D6E8">🔒 Photos never stored · Cosmetic guide, not a medical assessment</div>';
      var c = C('skin', html);
      try { fetch('/api/pl/skincred', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: (JSON.parse(localStorage.getItem('pl_s') || '{}').t || '') }) }).then(function (x) { return x.json() }).then(function (j) { if (!j || !j.ok) return; var e = c.querySelector('#rsskbal'); if (!e) return; var n = (j.free || 0) + (j.cr || 0); e.textContent = (j.admin || j.vip) ? (j.until ? '✨ Unlimited pass' : '👑 Unlimited') : n > 0 ? n + ' scan' + (n === 1 ? '' : 's') + ' left' : 'Top up to scan'; e.style.display = '' }).catch(function () {}) } catch (e) {}
      return c })();
    try { var sstGo = function (fn) { if (window.SST && SST.quick) return SST[fn](); var s2 = document.createElement('script'); s2.src = '/planner/skinstudio.js?v=17'; s2.onload = function () { SST[fn]() }; s2.onerror = function () { alert('Could not load Skin Studio. Check your internet and try again.') }; document.head.appendChild(s2) };
      skc.querySelector('#rsskin').onclick = function () { sstGo('open') }; skc.querySelector('#rsskq').onclick = function () { sstGo('quick') }; skc.querySelector('#rsskd').onclick = function () { sstGo('deep') } } catch (e) {}
    // Planner tutorial series: one tap opens the teleprompter on that script (admin)
    var adm = false; try { adm = !!(window.PLAPI && PLAPI.me().admin) } catch (e) {}
    // a tutorial reel is done once its finished video is in the Tutorial tab (tutorials.json), not when a take is recorded
    if (adm && !TUT) fetch('/planner/tutorials.json?' + Date.now()).then(function (r2) { return r2.json() }).then(function (j) {
      TUT = {}; (j.items || []).forEach(function (it) { if (it.mp4 || it.yt) TUT[it.id] = 1 });
      [].forEach.call(document.querySelectorAll('[data-ser]'), function (b) { var id = b.getAttribute('data-ser').replace(/^(pl_r\d+).*/, '$1'), d = !!TUT[id];
        b.classList.toggle('ghost', d); b.innerHTML = (d ? '✅ ' : '🎬 ') + b.innerHTML.replace(/^(✅|🎬) /, '') });
    }).catch(function () {});
    if (adm) C('reel', '<div class="h2">🎓 Planner tutorial reels</div><p class="sub">Tap one: the teleprompter opens with only your lines. Hooks are under “Script ▾”. Then press ⏺ Record.</p>' +
      '<div style="display:grid;gap:8px;margin-top:10px">' + SERIES.map(function (x) { var cur = r.list.filter(function (y) { return y.id === x.id })[0], tv = TUT && TUT[x.id.replace(/^(pl_r\d+).*/, '$1')], done = TUT ? !!tv : cur && (cur.st === 'rec' || cur.st === 'post');
        return '<button class="btn ' + (done ? 'ghost ' : '') + 'full" data-ser="' + x.id + '" style="text-align:left;justify-content:flex-start">' + (done ? '✅ ' : '🎬 ') + esc(x.title.replace('Planner reel ', 'Reel ')) + '</button>' }).join('') + '</div>');
    // DealPro Academy lessons: record them here (also inside DealPro › Studio); ✅ once the lesson video is linked in the Academy
    if (adm) { C('reel', '<div class="h2">🎓 Leads to Deals lessons</div><p class="sub">The DealPro Academy lessons, ready on the teleprompter. Tap one, then press ⏺ Record. ✅ = video already in the Academy.</p><div id="lesl" style="margin-top:10px"><p class="sub">Loading…</p></div>');
      lesLoad(function () { var el = document.getElementById('lesl'); if (!el) return; var last = '';
        el.innerHTML = LES.length ? LES.map(function (x) { var cur = r.list.filter(function (y) { return y.id === x.id })[0], done = LESDONE[x.id] || (cur && cur.st === 'post'), h = x.mod !== last ? '<div class="lbl" style="margin:12px 0 6px">' + esc(x.mod) + '</div>' : ''; last = x.mod;
          return h + '<button class="btn ' + (done ? 'ghost ' : '') + 'full" data-les="' + x.id + '" style="text-align:left;justify-content:flex-start;margin-bottom:8px">' + (done ? '✅ ' : cur && cur.st === 'rec' ? '🎞️ ' : '🎬 ') + esc(x.title) + '</button>' }).join('') : '<p class="sub">Could not load the lessons. Check your connection.</p>';
        [].forEach.call(el.querySelectorAll('[data-les]'), function (b) { b.onclick = function () { serOpen(r, b.getAttribute('data-les'), save, k) } });
      }) }
    // 3 · work in progress
    C('reel', '<div class="h2">🛠️ Work in progress <span class="sub" style="font-size:14px">' + todo.length + '</span></div><p class="sub">Scripts waiting to be recorded.</p>' +
      (todo.length ? rows(todo) : '<p class="sub">Nothing waiting. Use ✍️ Create script to write your next one.</p>'));
    // 4 · past reels
    C('reel', '<div class="h2">🎥 Past reels <span class="sub" style="font-size:14px">' + past.length + '</span></div><p class="sub">Recorded or posted. Open one again for new hooks or a new take.</p>' +
      (past.length ? rows(past) : '<p class="sub">Your recorded reels will show here.</p>'));
    var save = function () { k.save(); k.go(k.tab || 'plan') };
    var all = function (a, f) { [].forEach.call(document.querySelectorAll('[' + a + ']'), function (b) { b.onclick = function () { f(+b.getAttribute(a)) } }) };
    [].forEach.call(document.querySelectorAll('[data-ser]'), function (b) { b.onclick = function () { serOpen(r, b.getAttribute('data-ser'), save, k) } });
    var want = ''; try { want = sessionStorage.getItem('rec_open') || new URLSearchParams(location.search).get('rec') || ''; sessionStorage.removeItem('rec_open') } catch (e) {}
    if (want && !render.did) { render.did = 1; setTimeout(function () { serOpen(r, want, save, k) }, 300) }
    all('data-rr', function (i) { gate(function () { prompter(r, r.list[i], true, save) }) });
    all('data-re', function (i) { editor(r.list[i], function (s) { r.list[i] = s; save() }, function () { r.list.splice(i, 1); save() }) });
    all('data-rx', function (i) { if (confirmBox('Delete “' + (r.list[i].title || 'Untitled') + '”?')) { r.list.splice(i, 1); save() } });
    document.getElementById('rsi').onclick = function () { gate(function () { ideaBox(function (sc) { r.list.unshift(sc); save() }) }) };
    document.getElementById('rsn').onclick = function () { editor({ id: uid(), title: '', text: '', st: 'draft' }, function (s) { r.list.unshift(s); save() }) };
    var rf = document.getElementById('rsf'); if (rf) rf.onclick = function () { var sc = { id: uid(), title: 'Free take ' + new Date().toISOString().slice(5, 10), text: 'Talk freely. No script for this one.', st: 'draft' }; r.list.unshift(sc); k.save(); gate(function () { prompter(r, sc, true, save) }) };
    document.getElementById('rsa').onclick = function () { editor({ id: uid(), title: '', text: '', st: 'draft' }, function (sc) { r.list.unshift(sc); k.save(); gate(function () { prompter(r, sc, true, save) }) }) };
    document.getElementById('rsg').onclick = function () { window.ASK('Weekly reel goal', [{ l: 'Reels to record each week', v: r.goal, t: 'number' }], function (v) { r.goal = Math.max(1, Math.round(+v[0] || 7)); save() }) };
  }
  function confirmBox(m) { return window.confirm(m) }

  // ---------- Studio access: members register once; free access works on one device; Sam can remove or switch to paid ----------
  function devId() { var k = 'st_dev', d = null; try { d = localStorage.getItem(k); if (!d) { d = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem(k, d) } } catch (e) { d = 'nostore' } return d }
  function devName() {
    var u = navigator.userAgent, dev = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android phone' : /Macintosh/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows PC' : 'Computer';
    var br = /CriOS|Chrome/.test(u) && !/Edg/.test(u) ? 'Chrome' : /Edg/.test(u) ? 'Edge' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : 'browser';
    return dev + ' · ' + br + ' · linked ' + dkey();
  }
  function modal(html) { var d = document.createElement('div'); d.className = 'rso'; d.innerHTML = '<section class="card" style="max-width:440px;width:100%;margin:0">' + html + '</section>'; document.body.appendChild(d); return d }
  function gate(open) {
    var A = window.PLAPI, me = A ? A.me() : {};
    if (!A) return open();
    if (me.admin) return open();
    if (!me.st) { var m0 = modal('<div class="h2">🎬 Reels Studio</div><p class="sub">The Studio is opening for members very soon. Please check back shortly.</p><button class="btn full" data-ok style="margin-top:10px">OK</button>'); m0.querySelector('[data-ok]').onclick = function () { m0.remove() }; return }
    var wait = modal('<div class="h2">🎬 Reels Studio</div><p class="sub">Checking your access…</p>'), cacheK = 'st_ok';
    var call = function (a, extra) { var q = { a: a, dev: devId(), dn: devName() }; for (var k in extra || {}) q[k] = extra[k]; return A.post(q) };
    var handle = function (j) {
      wait.remove();
      if (j && j.ok) { if (j.st) me.st = j.st; try { localStorage.setItem(cacheK, String(Date.now())) } catch (e) {} return open() }
      var err = j && j.err, wa = A.wa;
      if (err === 'reg') {
        var m = modal('<div class="h2">🎬 Register for the Reels Studio</div><p class="sub">Free for members (Sam approves each request): teleprompter that follows your voice, camera with beauty filter, backgrounds and hook takes. Your free access works on <b>one device</b>: this one.</p>' +
          '<label class="lbl">Your WhatsApp number (needed)</label><input class="in" id="stph" inputmode="tel" value="' + esc(me.ph || '') + '" placeholder="+971…">' +
          '<label class="lbl">Company / team</label><input class="in" id="stco" placeholder="e.g. SamSurya Realty">' +
          '<p class="sub" style="margin-top:8px">📱 Linked device: <b>' + esc(devName().split(' · linked')[0]) + '</b></p>' +
          '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-c>Not now</button><button class="btn" data-o>Register free</button></div><div class="sub" id="stmsg"></div>');
        m.querySelector('[data-c]').onclick = function () { m.remove() };
        m.querySelector('[data-o]').onclick = function () {
          var co = m.querySelector('#stco').value.trim(), ph = m.querySelector('#stph').value.trim(); if (String(ph).replace(/\D/g, '').length < 8) { m.querySelector('#stmsg').textContent = 'Please add your WhatsApp number: Sam uses it to approve you and help you set up.'; return } if (!co) { m.querySelector('#stmsg').textContent = 'Please add your company or team.'; return }
          m.querySelector('#stmsg').textContent = 'Registering…';
          call('st_reg', { co: co, ph: ph }).then(function (j2) { m.remove(); if (j2 && j2.st) me.st = j2.st; if (j2 && j2.ok) return open(); handle(j2) }).catch(function () { m.querySelector('#stmsg').textContent = 'No connection. Try again.' });
        };
        return;
      }
      if (err === 'device') {
        var m2 = modal('<div class="h2">📱 Studio is linked to another device</div><p class="sub">Your free Studio works on one device: <b>' + esc((j.st && j.st.dn) || 'another device') + '</b>.</p><p class="sub">New phone? Move the Studio to this device. The old one will stop working. You can do this once every 30 days.</p>' +
          '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-c>Cancel</button><button class="btn" data-o>Use this device</button></div><div class="sub" id="stmsg"></div>');
        m2.querySelector('[data-c]').onclick = function () { m2.remove() };
        m2.querySelector('[data-o]').onclick = function () { m2.querySelector('#stmsg').textContent = 'Moving…'; call('st_switch').then(function (j3) { m2.remove(); if (j3 && j3.ok) return open(); handle(j3) }).catch(function () { m2.querySelector('#stmsg').textContent = 'No connection. Try again.' }) };
        return;
      }
      if (err === 'pending') {   // registered: waiting for Sam's approval (8 Dec 2026)
        var mp = modal('<div class="h2">⏳ Waiting for approval</div><p class="sub">Your Reels Studio request has been sent to Sam. You get access as soon as he approves it, usually within 24 hours. Everything else in the Planner is open for you now.</p><a class="btn wa full" target="_blank" rel="noopener" style="margin-top:12px" href="' + wa + encodeURIComponent('Hi Sam, I asked for the Reels Studio in the Planner. Could you approve it?') + '">💬 Remind Sam on WhatsApp</a><button class="btn ghost full" data-c style="margin-top:8px">OK</button>');
        mp.querySelector('[data-c]').onclick = function () { mp.remove() };
        return;
      }
      var txt = err === 'wait' ? 'You moved the Studio to a new device recently. You can move it again on <b>' + esc(j.next || '') + '</b>, or ask Sam to reset it.' :
        err === 'off' ? 'Your free Studio access has ended. To keep using the Studio, ask Sam about the paid plan.' :
        err === 'expired' ? 'Your Studio plan has expired. Ask Sam to renew it.' : 'Could not open the Studio right now.';
      var m3 = modal('<div class="h2">🎬 Reels Studio</div><p class="sub">' + txt + '</p><a class="btn wa full" target="_blank" rel="noopener" style="margin-top:12px" href="' + wa + encodeURIComponent('Hi Sam, about the Reels Studio' + (err === 'off' || err === 'expired' ? ': I would like the paid plan.' : ': please reset my device.')) + '">💬 WhatsApp Sam</a><button class="btn ghost full" data-c style="margin-top:8px">Close</button>');
      m3.querySelector('[data-c]').onclick = function () { m3.remove() };
    };
    call('st_open').then(handle).catch(function () {
      wait.remove(); var last = 0; try { last = +localStorage.getItem(cacheK) || 0 } catch (e) {}
      if (Date.now() - last < 3 * 864e5) return open();
      var m4 = modal('<div class="h2">🎬 Reels Studio</div><p class="sub">No connection. Connect to the internet once to check your access.</p><button class="btn full" data-c style="margin-top:10px">OK</button>'); m4.querySelector('[data-c]').onclick = function () { m4.remove() };
    });
  }



  // ---------- idea -> reel script ----------
  // Admin (Sam): opens his own Claude app with the request ready (his subscription), or the planner's server key if one is set.
  // Members: only when Sam switches "AI writer" on for them, after they accept the external-service terms.
  // They use their OWN Claude app / account, or their OWN API key, which stays on their device and is never sent to the planner.
  var SYS = ['You write short-form vertical video scripts (Instagram Reels, TikTok, YouTube Shorts) that a person reads to camera on a teleprompter.',
    'Most users are Dubai real estate agents and investors; frame property topics through what they mean for buyers and investors in Dubai and the UAE, unless the idea is clearly about something else.',
    'Rules:',
    '- Length: stay within the requested length at about 2.6 spoken words per second. Never longer than 3 minutes (about 450 words).',
    '- Write the way people talk, not read: short sentences, one short line per breath, an empty line between parts. A natural "I mean", "you know" or a pause (…) now and then is fine.',
    '- Open with a strong hook in the first 3 seconds, give real value in the middle, and end with a call to action that creates curiosity, asks the viewer\'s opinion, and asks them to save and share. The spoken CTA never asks people to comment a keyword.',
    '- Be accurate. Do not invent statistics, prices, dates, laws or project facts. If a number is needed and was not given, write [CHECK: what to confirm] so the user fills it in.',
    '- No guarantees of returns, no fake urgency, no misleading claims. Mention costs only briefly.',
    '- Also write 5 different hook lines (3 to 8 seconds each) the user can record as alternative openings.',
    'Reply with JSON only, no other text: {"title": "short title", "hooks": ["...", "...", "...", "...", "..."], "script": "the full spoken script with \\n line breaks", "notes": "one or two lines: what to show on screen or what to check"}'].join('\n');
  var TERMS = '<div class="tip" style="font-size:13px;line-height:1.45;max-height:38vh;overflow:auto"><b>External AI service: please read</b><br>' +
    '• The AI script writer is <b>not part of the Planner</b> and is <b>not provided or paid for by Sam Surya</b>. It connects to an outside AI service (Anthropic Claude or OpenAI) using <b>your own account or your own API key</b>.<br>' +
    '• <b>You are solely responsible</b> for that account, its terms, and <b>all charges</b> for every script, reel or other AI use you make with it. Sam Surya has no access to your account or your payments.<br>' +
    '• Your API key is saved <b>only on this device</b>. It is never sent to the Planner or to Sam. Remove it any time.<br>' +
    '• AI can be wrong. Check every fact, price and date before you record or post. You are responsible for what you publish.<br>' +
    '• Sam only sees <b>that</b> you used the writer (date, idea title), so he knows who uses the paid service.</div>';
  var KK = 'st_aikey';
  function getKey() { try { return JSON.parse(localStorage.getItem(KK) || 'null') } catch (e) { return null } }
  function userMsg(o) { return 'Idea: ' + o.idea + '\nVideo type: ' + o.type + '\nLength: about ' + o.secs + ' seconds (' + Math.round(o.secs * 2.6) + ' words at most)\nLanguage: ' + o.lang + (o.who ? '\nSpeaker: ' + o.who : '') }
  function parseOut(txt) {
    var m = String(txt || '').match(/\{[\s\S]*\}/), o = null; try { o = m ? JSON.parse(m[0]) : null } catch (e) { o = null }
    if (o && o.script) return { ok: true, title: String(o.title || 'New reel').slice(0, 80), hooks: (o.hooks || []).slice(0, 5).map(String), script: String(o.script).slice(0, 4000), notes: String(o.notes || '').slice(0, 500) };
    var t = String(txt || '').trim(); if (t.length < 40) return null;
    return { ok: true, title: 'New reel', hooks: [], script: t.slice(0, 4000), notes: '' };
  }
  function ownKeyCall(k, o) {
    var u = userMsg(o);
    if (k.p === 'openai') return fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + k.k },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'system', content: SYS }, { role: 'user', content: u }], max_tokens: 2000, temperature: 0.6 }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || r.status); return j.choices[0].message.content }) });
    return fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': k.k, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 2000, system: SYS, messages: [{ role: 'user', content: u }] }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || r.status); return j.content.map(function (c) { return c.text || '' }).join('') }) });
  }
  function ideaBox(add) {
    var A = window.PLAPI; if (!A) return;
    var me = A.me(), adm = !!me.admin, st = me.st || {};
    if (!adm && st.ai !== 'on') {
      var m0 = modal('<div class="h2">💡 AI script writer</div><p class="sub">The AI script writer is a <b>paid external service</b> (Claude / OpenAI) that you pay for yourself. It is switched on per member.</p><p class="sub">To use it, contact Sam to enable it for you.</p>' +
        '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-c>Close</button><a class="btn wa" target="_blank" rel="noopener" href="' + A.wa + encodeURIComponent('Hi Sam, please enable the AI script writer in my Reels Studio. I understand it is an external paid service on my own account.') + '">💬 Contact Sam</a></div>');
      m0.querySelector('[data-c]').onclick = function () { m0.remove() }; return;
    }
    if (!adm && !st.aiok) {
      var m1 = modal('<div class="h2">💡 Before you start</div>' + TERMS + '<label class="row" style="gap:8px;margin-top:10px;align-items:flex-start;font-size:14px"><input type="checkbox" id="tag" style="margin-top:3px"> I understand and agree. I am solely responsible for my AI account and all its payments.</label>' +
        '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-c>Cancel</button><button class="btn" data-o disabled>Agree & continue</button></div><div class="sub" id="tam"></div>');
      var cb = m1.querySelector('#tag'), go1 = m1.querySelector('[data-o]'); cb.onchange = function () { go1.disabled = !cb.checked };
      m1.querySelector('[data-c]').onclick = function () { m1.remove() };
      go1.onclick = function () { go1.disabled = true; A.post({ a: 'st_ai_ok' }).then(function (j) { if (j && j.ok) { st.aiok = j.st && j.st.aiok || 'yes'; m1.remove(); ideaBox(add) } else { go1.disabled = false; m1.querySelector('#tam').textContent = 'Could not save. Try again.' } }).catch(function () { go1.disabled = false; m1.querySelector('#tam').textContent = 'No connection. Try again.' }) };
      return;
    }
    var secs = 60, type = 'Property / project', key = adm ? null : getKey();
    var m = modal('<div class="h2">💡 Idea → Reel script</div><p class="sub">Type your idea in a few words. You get a script ready for the teleprompter (up to 3 minutes) plus 5 hooks to test.</p>' +
      '<textarea class="in" id="idq" rows="4" style="min-height:110px;font:500 16px/1.45 Montserrat,system-ui,sans-serif" placeholder="e.g. Why Dubai South is the next growth corridor for families"></textarea>' +
      '<label class="lbl">Length</label><div class="row idc" style="gap:6px;flex-wrap:wrap">' + [[30, '30 s'], [60, '1 min'], [90, '1.5 min'], [120, '2 min'], [180, '3 min']].map(function (x) { return '<button class="btn sm' + (x[0] === secs ? '' : ' ghost') + '" data-sec="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div>' +
      '<label class="lbl">Type</label><div class="row idt" style="gap:6px;flex-wrap:wrap">' + ['Property / project', 'Market update', 'Tips & education', 'Investment', 'My story', 'Other'].map(function (x) { return '<button class="btn sm' + (x === type ? '' : ' ghost') + '" data-ty="' + x + '">' + x + '</button>' }).join('') + '</div>' +
      '<label class="lbl">Language</label><select class="sel" id="idl"><option>English</option><option>Arabic</option><option>Hindi</option><option>Urdu</option><option>Russian</option><option>Chinese</option><option>Nepali</option></select>' +
      '<div style="margin-top:14px;display:grid;gap:8px"><button class="btn" data-app>🟠 Write it in ' + (adm ? 'my' : 'my own') + ' Claude app</button>' +
      (adm ? '<button class="btn ghost" data-srv>✨ Write here (Planner AI key)</button>' : '<button class="btn ghost" data-key>' + (key ? '✨ Write here with my ' + (key.p === 'openai' ? 'OpenAI' : 'Claude') + ' API key' : '🔑 Add my own API key (optional)') + '</button>') +
      '<button class="btn ghost" data-c>Cancel</button></div>' + (!adm && key ? '<div class="sub" style="margin-top:6px"><a href="#" data-kx style="color:#E8CF8E">Change or remove my API key</a></div>' : '') +
      '<div class="sub" id="idm" style="margin-top:8px"></div>' + (adm ? '' : '<p class="sub" style="font-size:11px;margin-top:8px;opacity:.8">External service on your own account. You are solely responsible for its use and payments.</p>'));
    var q = m.querySelector('#idq'); setTimeout(function () { q.focus() }, 50);
    m.querySelector('.idc').onclick = function (e) { var b = e.target.closest('[data-sec]'); if (!b) return; secs = +b.getAttribute('data-sec'); [].forEach.call(m.querySelectorAll('[data-sec]'), function (x) { x.classList.toggle('ghost', x !== b) }) };
    m.querySelector('.idt').onclick = function (e) { var b = e.target.closest('[data-ty]'); if (!b) return; type = b.getAttribute('data-ty'); [].forEach.call(m.querySelectorAll('[data-ty]'), function (x) { x.classList.toggle('ghost', x !== b) }) };
    m.querySelector('[data-c]').onclick = function () { m.remove() };
    var msg = m.querySelector('#idm');
    function opts() { var idea = q.value.trim(); if (idea.length < 5) { msg.textContent = 'Type your idea first.'; return null } return { idea: idea, secs: secs, type: type, lang: m.querySelector('#idl').value, who: me.name || '' } }
    function show(j, o, via) {
      if (!adm) A.post({ a: 'st_ilog', idea: o.idea, secs: o.secs, type: o.type, title: j.title, via: via }).catch(function () {});
      var words = j.script.split(/\s+/).filter(Boolean).length, sec = Math.round(words / 2.6);
      m.querySelector('section').innerHTML = '<div class="h2">🎬 ' + esc(j.title) + '</div><p class="sub">~' + (sec >= 60 ? Math.floor(sec / 60) + ' min ' : '') + (sec % 60) + ' s · ' + words + ' words' + (j.left != null && j.left < 99 ? ' · ' + j.left + ' ideas left today' : '') + '</p>' +
        '<div class="tip" style="max-height:34vh;overflow:auto;white-space:pre-line;font-size:15px;line-height:1.45">' + esc(j.script) + '</div>' +
        (j.hooks.length ? '<label class="lbl">🎣 Hooks to test</label>' + j.hooks.map(function (h, i) { return '<div class="sub" style="margin:4px 0">' + (i + 1) + '. ' + esc(h) + '</div>' }).join('') : '') +
        (j.notes ? '<p class="sub" style="margin-top:8px">📝 ' + esc(j.notes) + '</p>' : '') + (/\[CHECK/.test(j.script) ? '<p class="sub" style="color:#ff9f43">⚠️ Fill in the [CHECK …] parts before you record.</p>' : '') +
        '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-again>↺ Try again</button><button class="btn" data-keep>Save script ✓</button></div>' +
        '<p class="sub" style="font-size:11px;margin-top:8px;opacity:.85">AI-written: check facts and numbers before you use it. <a href="#" data-airep style="color:#ff8a80">🚩 Report this AI answer</a></p>';
      m.querySelector('[data-airep]').onclick = function (e) { e.preventDefault(); if (window.PLREPORT) PLREPORT('ai', o.idea || '', j.title + '\n' + j.script) };
      m.querySelector('[data-again]').onclick = function () { m.remove(); ideaBox(add) };
      m.querySelector('[data-keep]').onclick = function () { m.remove(); add({ id: uid(), title: j.title, text: j.script, hooks: j.hooks, st: 'draft', idea: o.idea }) };
    }
    // 1) own Claude app: request opens ready in Claude (and is copied), the reply is pasted back here
    m.querySelector('[data-app]').onclick = function () {
      var o = opts(); if (!o) return;
      var full = SYS + '\n\n' + userMsg(o);
      try { navigator.clipboard && navigator.clipboard.writeText(full) } catch (e) {}
      window.open('https://claude.ai/new?q=' + encodeURIComponent(full), '_blank');
      m.querySelector('section').innerHTML = '<div class="h2">🟠 Paste Claude\'s reply</div><p class="sub">Claude opened with your request (it is also copied: if the box in Claude is empty, just paste and send). When Claude answers, copy the whole reply and paste it here.</p>' +
        '<textarea class="in" id="idp" rows="7" style="min-height:160px;font:500 14px/1.4 Montserrat,system-ui,sans-serif" placeholder="Paste Claude\'s reply here"></textarea>' +
        '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-back>‹ Back</button><button class="btn" data-use>Use this script</button></div><div class="sub" id="idm2" style="margin-top:8px"></div>';
      m.querySelector('[data-back]').onclick = function () { m.remove(); ideaBox(add) };
      m.querySelector('[data-use]').onclick = function () { var j = parseOut(m.querySelector('#idp').value); if (!j) { m.querySelector('#idm2').textContent = 'Paste the full reply from Claude first.'; return } show(j, o, 'own Claude app') };
    };
    // 2) admin: the planner server's key (optional)
    var srv = m.querySelector('[data-srv]'); if (srv) srv.onclick = function () {
      var o = opts(); if (!o) return; srv.disabled = true; msg.textContent = '✍️ Writing your reel… (about 15–30 seconds)';
      A.post({ a: 'st_idea', idea: o.idea, secs: o.secs, type: o.type, lang: o.lang }).then(function (j) {
        srv.disabled = false;
        if (!j || !j.ok) { msg.textContent = j && j.err === 'nokey' ? 'No Planner AI key is set. Use "Write it in my Claude app" (it uses your Claude subscription).' : 'Could not write it right now. Try the Claude app button.'; return }
        show(j, o, 'planner key');
      }).catch(function () { srv.disabled = false; msg.textContent = 'No connection. Try again.' });
    };
    // 3) member's own API key, called straight from this device
    var kb = m.querySelector('[data-key]'); if (kb) kb.onclick = function () {
      if (!key) return keyBox(function () { m.remove(); ideaBox(add) });
      var o = opts(); if (!o) return; kb.disabled = true; msg.textContent = '✍️ Writing your reel with your own key… (about 15–30 seconds)';
      ownKeyCall(key, o).then(function (txt) { kb.disabled = false; var j = parseOut(txt); if (!j) { msg.textContent = 'The AI reply was empty. Try again.'; return } show(j, o, 'own ' + key.p + ' key') })
        .catch(function (e) { kb.disabled = false; msg.textContent = 'Your AI account said: ' + String(e && e.message || e).slice(0, 160) + '. Check your key and billing with your provider.' });
    };
    var kx = m.querySelector('[data-kx]'); if (kx) kx.onclick = function (e) { e.preventDefault(); keyBox(function () { m.remove(); ideaBox(add) }) };
  }
  function keyBox(done) {
    var k = getKey() || { p: 'anthropic', k: '' };
    var m = modal('<div class="h2">🔑 My own AI key</div><p class="sub">Optional. With your own key the script is written right here. The key is saved <b>only on this device</b> and goes straight to your provider. You pay your provider directly.</p>' +
      '<label class="lbl">Provider</label><select class="sel" id="kp"><option value="anthropic"' + (k.p === 'anthropic' ? ' selected' : '') + '>Anthropic (Claude): console.anthropic.com</option><option value="openai"' + (k.p === 'openai' ? ' selected' : '') + '>OpenAI: platform.openai.com</option></select>' +
      '<label class="lbl">API key</label><input class="in" id="kk" type="password" autocomplete="off" placeholder="sk-…" value="' + esc(k.k) + '">' +
      '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-rm>' + (k.k ? 'Remove key' : 'Cancel') + '</button><button class="btn" data-sv>Save on this device</button></div><div class="sub" id="km"></div>');
    m.querySelector('[data-rm]').onclick = function () { try { localStorage.removeItem(KK) } catch (e) {} m.remove(); done() };
    m.querySelector('[data-sv]').onclick = function () { var v = m.querySelector('#kk').value.trim(); if (!/^sk-/.test(v)) { m.querySelector('#km').textContent = 'That does not look like an API key (it starts with sk-).'; return } try { localStorage.setItem(KK, JSON.stringify({ p: m.querySelector('#kp').value, k: v })) } catch (e) {} m.remove(); done() };
  }

  // ---------- editor ----------
  function editor(s, ok, del) {
    var o = document.createElement('div'); o.className = 'rso';
    o.innerHTML = '<section class="card" style="max-width:640px;width:100%;margin:0;max-height:92vh;overflow:auto"><div class="h2">' + (s.title ? '✏️ Edit script' : '✍️ New script') + '</div>' +
      '<label class="lbl">Title</label><input class="in" id="rse_t" value="' + esc(s.title) + '" placeholder="e.g. Palm Springs Phase 2">' +
      '<label class="lbl">Status</label><select class="sel" id="rse_s">' + Object.keys(ST).map(function (x) { return '<option value="' + x + '"' + (x === (s.st || 'draft') ? ' selected' : '') + '>' + ST[x][0] + ' ' + ST[x][1] + '</option>' }).join('') + '</select>' +
      '<label class="lbl">Hooks to test (one per line; each is recorded as its own take)</label><textarea class="in" id="rse_h" rows="4" style="font:500 15px/1.4 Montserrat,system-ui,sans-serif">' + esc((s.hooks || []).map(function (h) { return h.replace(/\n/g, ' ') }).join('\n')) + '</textarea>' +
      '<label class="lbl">Script (one short line per breath, an empty line between parts)</label><textarea class="in" id="rse_x" rows="14" style="min-height:300px;font:500 16px/1.5 Montserrat,system-ui,sans-serif">' + esc(s.text) + '</textarea>' +
      '<div class="grid2" style="margin-top:14px"><button class="btn ghost" data-c>Cancel</button><button class="btn" data-o>Save</button></div>' + (del ? '<button class="btn ghost sm full" data-d style="margin-top:8px;color:#ff8a8a">Delete this script</button>' : '') + '</section>';
    document.body.appendChild(o);
    var close = function () { o.remove() };
    o.querySelector('[data-c]').onclick = close;
    o.querySelector('[data-o]').onclick = function () { s.title = document.getElementById('rse_t').value.trim() || 'Untitled'; s.text = document.getElementById('rse_x').value; s.st = document.getElementById('rse_s').value; s.hooks = document.getElementById('rse_h').value.split('\n').map(function (x) { return x.trim() }).filter(Boolean); close(); ok(s) };
    if (del) o.querySelector('[data-d]').onclick = function () { if (confirmBox('Delete this script?')) { close(); del() } };
    setTimeout(function () { (s.title ? document.getElementById('rse_x') : document.getElementById('rse_t')).focus() }, 50);
  }

  // ---------- teleprompter studio: camera, voice-following script, beauty, make-up, backgrounds, hooks, grid, trim ----------
  var norm = function (w) { return String(w).toLowerCase().replace(/[^a-z0-9]/g, '') };
  var BG = [['none', 'None', ''], ['blur', 'Blur', ''], ['white', 'White', ''], ['burj', 'Burj Khalifa', 'burj'], ['skyline', 'Dubai skyline', 'skyline'], ['burjarab', 'Burj Al Arab', 'burjarab'], ['marina', 'Marina', 'marina'], ['palm', 'Palm trees', 'palm'], ['villa', 'Villa & pool', 'villa']];
  var FXP = { off: [0, 0, 0, 0], natural: [0.5, 0.02, 0.25, 0.06], glow: [0.75, 0.04, 0.55, 0.22], studio: [0.6, 0.03, 0, 0.1], bright: [0.55, 0.07, 0.3, 0.15] };
  var MK = { off: [0, 0, 0], woman: [0.55, 0.45, 0.7], man: [0, 0, 0.6] };
  // own background photos stay on this phone (IndexedDB)
  var idb = function (mode, fn) { try { var q = indexedDB.open('reels-bg', 1); q.onupgradeneeded = function () { q.result.createObjectStore('bg') }; q.onsuccess = function () { var tx = q.result.transaction('bg', mode); fn(tx.objectStore('bg'), tx) }; q.onerror = function () { fn(null) } } catch (e) { fn(null) } };
  var bgPut = function (id, blob, cb) { idb('readwrite', function (s, tx) { if (!s) return cb && cb(); s.put(blob, id); tx.oncomplete = function () { cb && cb() } }) };
  var bgGet = function (id, cb) { idb('readonly', function (s) { if (!s) return cb(null); var g = s.get(id); g.onsuccess = function () { cb(g.result || null) }; g.onerror = function () { cb(null) } }) };
  var bgDel = function (id) { idb('readwrite', function (s) { if (s) s.delete(id) }) };
  // MediaPipe (person cut-out and face points), loaded only when a background or make-up is switched on
  var MP = { p: null, seg: null, face: null };
  var mpLoad = function (what) {
    if (!MP.p) MP.p = import('/planner/mp/vision_bundle.mjs').then(function (V) { MP.V = V; return V.FilesetResolver.forVisionTasks('/planner/mp/wasm') }).then(function (fs) { MP.fs = fs; return fs });
    return MP.p.then(function (fs) {
      if (what === 'seg' && !MP.segP) MP.segP = mk(MP.V.ImageSegmenter, { modelAssetPath: '/planner/mp/selfie_segmenter.tflite' }, { runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false }).then(function (x) { MP.seg = x; return x });
      if (what === 'face' && !MP.faceP) MP.faceP = mk(MP.V.FaceLandmarker, { modelAssetPath: '/planner/mp/face_landmarker.task' }, { runningMode: 'VIDEO', numFaces: 1 }).then(function (x) { MP.face = x; return x });
      return what === 'seg' ? MP.segP : MP.faceP;
      function mk(C, base, opt) { var go = function (d) { var b = Object.assign({ delegate: d }, base); return C.createFromOptions(MP.fs, Object.assign({ baseOptions: b }, opt)) }; return go('GPU').catch(function () { return go('CPU') }) }
    });
  };
  var LIPO = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185], LIPI = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];

  function prompter(r, s, cam, save) {
    window.__tpGot = 0; window.__tpFb = 0; window.__tpTalk = 0; window.__tpN = 0; window.__tpLast = '';
    var set = r.set; if (!set.wps) set.wps = 2.6; if (!set.v2) { set.v2 = 1; if (set.size < 44) set.size = 44 } if (!set.v3) { set.v3 = 1; set.wps = Math.min(5, Math.max(3.2, set.wps + 0.6)); set.speed = Math.min(160, Math.max(55, (set.speed || 40) + 15)) } if (!set.v4) { set.v4 = 1; set.wps = Math.min(5, Math.max(3.8, set.wps)); set.speed = Math.min(160, Math.max(75, set.speed || 55)) } if (!set.v5) { set.v5 = 1; set.wps = 2.3; if (set.mode === 'auto') set.mode = '' }   /* (Sam, 23 Dec 2026) too fast: follow the voice, 3 words ahead, then wait */ if (!set.mode) set.mode = (window.SpeechRecognition || window.webkitSpeechRecognition) ? 'words' : 'voice';
    if (!set.v4 || set.autoV) { set.v4 = 1; delete set.autoV; if (set.mode === 'voice' && (window.SpeechRecognition || window.webkitSpeechRecognition)) set.mode = 'words' }   // back to Follows words: a one-off tracking error had switched it to Moves when I talk for good (Sam, 29 Dec 2026)
    if (!set.cd) set.cd = 3; if (set.beep == null) set.beep = 1; if (set.trim == null) set.trim = 1; if (!set.fx) set.fx = 'off'; if (set.fxs == null) set.fxs = 70; if (!set.who) set.who = 'off';
    var hooks = (s.hooks || []).filter(function (x) { return String(x).trim() }), part = 0; // 0 = full script, 1.. = hook n
    var partText = function () { return part ? hooks[part - 1] : s.text || '' };
    var partName = function () { return part ? 'Hook ' + part : 'Script' };
    var MODES = { words: '🗣 Follows words', voice: '🎙 Moves when I talk', auto: '⏱ Fixed speed' };
    var o = document.createElement('div'); o.className = 'tp tpc';
    o.innerHTML = '<video class="tpv" playsinline muted autoplay></video><canvas class="tpv tpg" hidden></canvas><div class="tpgrid" hidden></div><div class="tpring" hidden></div><div class="tpcam">📷 Opening camera…</div>' +
      '<div class="tpw"><div class="tpt" style="font-size:' + set.size + 'px"></div><div class="tpm"></div></div>' +
      '<button class="tppart"></button><div class="tpload" hidden></div>' +
      '<div class="tppan" data-p="fx" hidden><b>✨ Beauty</b><span>' + Object.keys(FXP).map(function (k) { return '<button data-fx="' + k + '">' + k.charAt(0).toUpperCase() + k.slice(1) + '</button>' }).join('') + '</span><label>Strength <input class="tpfxs" type="range" min="10" max="100" value="' + set.fxs + '"></label>' +
        '<b>💄 Make-up touch-up</b><span><button data-who="off">Off</button><button data-who="woman">Woman</button><button data-who="man">Man</button></span><small>Woman: soft lip colour, light blush, brighter under-eyes. Man: brighter under-eyes, even skin.</small>' +
        '<b>🔍 Skin check</b><span><button data-skin>✨ Check my skin</button></span><small>Reads your skin from the camera and suggests products and the best filter. General beauty tips, not medical advice. Nothing is saved or uploaded.</small></div>' +
      '<div class="tppan" data-p="bg" hidden><b>🖼️ Background</b><span class="tpbgl"></span><small>The background is saved with this script. Your own photos stay on this phone.</small><input type="file" accept="image/*" class="tpup" hidden></div>' +
      '<div class="tppan" data-p="more" hidden><b>⏱ Countdown</b><span><button data-cd="3">3 s</button><button data-cd="5">5 s</button><button data-cd="10">10 s</button><button data-beep>🔔 Beep</button></span>' +
        '<b>📐 Guides</b><span><button data-grid>Instagram safe zones + grid</button></span><b>✂️ Auto-trim</b><span><button data-trim>Cut the silence at the start and end</button></span></div>' +
      '<div class="tptip" hidden></div><div class="tpn" hidden></div><div class="tprec" hidden>● REC <span>0:00</span></div><div class="tpvu"><i></i></div><div class="tphd"></div>' +
      '<div class="tpb"><div class="tpz"><button data-z="0.5">.5×</button><button data-z="1">1×</button><button data-z="2">2×</button><span class="tpzv">1×</span><button data-z="frame" class="tpfr" hidden aria-label="Frame">▯ 9:16</button><button data-z="flip" aria-label="Switch camera">🔄</button><button data-pp="fx" aria-label="Beauty and make-up">✨</button><button data-pp="bg" aria-label="Background">🖼️</button><button data-a="ring" aria-label="Ring light">💡</button><button data-pp="more" aria-label="More settings">⚙️</button></div>' +
      '<button data-a="x" aria-label="Close">✕</button><button data-a="r" aria-label="Back to start">⏮</button><button data-a="go">▶ Practice</button><button data-a="rec" class="big">● Record</button>' +
      '<button data-a="mode" class="wide">' + MODES[set.mode] + '</button><button data-a="s-" aria-label="Slower">🐢</button><span class="tps"></span><button data-a="s+" aria-label="Faster">🐇</button>' +
      '<button data-a="f-" aria-label="Smaller text">A−</button><button data-a="f+" aria-label="Bigger text">A+</button></div>';
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    var $ = function (q) { return o.querySelector(q) }, $$ = function (q) { return o.querySelectorAll(q) };
    var w = $('.tpw'), t = $('.tpt'), v = $('video.tpv'), gcv = $('.tpg'), sp = [], toks = [];
    var y = 0, cur = 0, curF = 0, run = 0, last = 0, raf = 0, stream = null, rec = null, chunks = [], t0 = 0, talk0 = -1, talk1 = 0;
    var actx = null, an = null, buf = null, floor = 0.01, talking = 0, lastVoice = 0, sr = null, srOn = 0, shown = -1, ears = 0, sid = 0, manual = 0, lastSR = 0, srT0 = 0;
    var tip = function (m) { var e = $('.tptip'); e.textContent = m; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(function () { e.hidden = true }, 6000) };
    var spd = function () { $('.tps').textContent = set.mode === 'auto' ? set.speed : set.wps.toFixed(1) };
    // ---- script text (full script or one hook)
    var build = function () {
      var n = 0; toks = [];
      t.innerHTML = partText().replace(/【entity-([^¦】]+)¦[^】]*】/g, '$1').replace(/【[^】]*】/g, '').replace(/\*\*|__|^#+\s*/gm, '').split('\n').map(function (l) {   // tags pasted from AI chats (【entity-Nakheel¦…】, **bold**) show as plain words (Sam, 29 Dec 2026)
        if (!l.trim()) return '<p class="gap"></p>';
        return '<p>' + l.trim().split(/\s+/).map(function (wd) { toks.push(norm(wd)); return '<span data-i="' + (n++) + '">' + esc(wd) + '</span>' }).join(' ') + '</p>';
      }).join('') + '<p class="gap"></p><p class="end">— END —</p>';
      sp = t.querySelectorAll('span[data-i]'); y = 0; cur = 0; curF = 0; shown = -1; t.style.transform = ''; mark();
      var pb = $('.tppart'); pb.textContent = '📄 ' + partName() + (hooks.length ? ' ▾' : ''); pb.hidden = !hooks.length;
    };
    var mark = function () { if (cur === shown) return; shown = cur; for (var i = 0; i < sp.length; i++) sp[i].className = set.mode === 'words' ? (i < cur - 2 ? 'rd' : (i < cur ? 'now' : (i < cur + 3 ? 'nx' : ''))) : '' };   // (Sam, 23 Dec 2026) words are marked only after he says them; without word tracking nothing is marked, the text just scrolls   // the next 3 words to say
    $('.tppart').onclick = function () {
      if (rec) return tip('Stop recording first.'); if (!hooks.length) return;
      var m = document.createElement('div'); m.className = 'tpmenu';
      m.innerHTML = ['📄 Full script'].concat(hooks.map(function (h, i) { return '🎣 Hook ' + (i + 1) + ': ' + esc(h.split('\n')[0].slice(0, 40)) })).map(function (x, i) { return '<button data-pt="' + i + '"' + (i === part ? ' class="on"' : '') + '>' + x + '</button>' }).join('');
      o.appendChild(m); m.onclick = function (e) { var b = e.target.closest('[data-pt]'); if (b) { part = +b.getAttribute('data-pt'); build() } m.remove() };
    };
    // ---- microphone level: is he talking right now?
    var level = function () {
      if (!an) return 0; an.getFloatTimeDomainData(buf); var s2 = 0; for (var i = 0; i < buf.length; i++) s2 += buf[i] * buf[i];
      var rms = Math.sqrt(s2 / buf.length); floor = rms < floor ? floor * 0.9 + rms * 0.1 : floor * 0.999 + rms * 0.001;
      var on = rms > Math.max(floor * 3, 0.008), now = performance.now(); if (rms > 0.002) window.__tpLvl = 1; if (on) lastVoice = now; talking = now - lastVoice < 380;
      if (rec && on) { var at = (Date.now() - t0) / 1000; if (talk0 < 0) talk0 = at; talk1 = at }
      $('.tpvu i').style.width = Math.min(100, rms * 900) + '%'; $('.tpvu').className = 'tpvu' + (talking ? ' on' : '');
      return talking;
    };
    // ---- speech recognition: follow the words he says, from where he left off
    // Each phrase is matched word by word from the point where it started (rechecked every time the phone corrects what it heard).
    // It only steps a few words ahead at a time; it jumps further (max ~2 lines) only when 3 words in a row match exactly there.
    var STOP = { the: 1, a: 1, an: 1, and: 1, to: 1, of: 1, in: 1, is: 1, it: 1, i: 1, you: 1, on: 1, at: 1, for: 1, so: 1, this: 1, that: 1, my: 1, we: 1, are: 1, be: 1, or: 1, with: 1 };
    var NUMW = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', first: '1st', second: '2nd', third: '3rd' };
    var same = function (a, b) {
      if (!a || !b) return false; if (a === b || NUMW[a] === b || NUMW[b] === a) return true;
      if (a.length >= 5 && b.length >= 5 && a.slice(0, 4) === b.slice(0, 4) && Math.abs(a.length - b.length) <= 2) return true;   // plural / -ing / -ed
      if ((a.length >= 3 && b.length >= 3) && ((a + 's') === b || (b + 's') === a)) return true;
      if (a.length >= 4 && b.length >= 4 && Math.abs(a.length - b.length) <= 1) { var i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++ } else { if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++ } } } return e + (a.length - i) + (b.length - j) <= 1 }   // one letter off ("realtor"/"realter")
      return false;
    };
    // A word only counts when the words he said just before it also match the script just before it (the last 3 words agree).
    // Anything that doesn't match the script (other people talking, noise, ad-libs) is ignored and the text waits.
    var near = function (w, j0, j1) { for (var j = Math.max(0, j0); j <= j1; j++) if (same(toks[j], w)) return true; return false };
    // 3 words at a time (Sam, 29 Dec 2026: "make sure 3 of my words are tracked, then hold and wait for the next 3"):
    // the text moves only when the last 3 words he said match 3 words in a row in the script just ahead; otherwise it holds.
    // (Sam, 29 Dec 2026) locks on with 3 words in a row; then each next word moves it one word. If the phone mis-hears a word it
    // doesn't get stuck: when the next 2 words he says match 2 words a little further on (up to 4 ahead), it jumps there.
    var locked = 0;
    var tri = function (c, a, b, d) { var k;
      for (k = Math.max(0, c - 3); k <= Math.min(toks.length - 3, c + 25); k++) if (same(toks[k], a) && same(toks[k + 1], b) && same(toks[k + 2], d)) return k;
      for (k = Math.max(0, c - 2); k <= Math.min(toks.length - 3, c + 12); k++) { var m = 0, real = 0; [[toks[k], a], [toks[k + 1], b], [toks[k + 2], d]].forEach(function (z) { if (same(z[0], z[1])) { m++; if (!STOP[z[1]]) real++ } }); if (m >= 2 && real >= 2) return k }
      return -1 };
    var align = function (from, ws) {
      var c = from;
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i];
        if (locked) {
          if (c < toks.length && same(toks[c], w)) { c++; continue }
          var jumped = 0;
          for (var jj = 1; jj <= 4 && c + jj + 1 < toks.length + 1; jj++) { if (same(toks[c + jj], w) && i + 1 < ws.length && same(toks[c + jj + 1], ws[i + 1]) && !(STOP[w] && STOP[ws[i + 1]])) { c = c + jj + 2; i++; jumped = 1; break } }
          if (jumped) continue;
        }
        if (i >= 2 && !(STOP[ws[i - 2]] && STOP[ws[i - 1]] && STOP[w])) { var h = tri(c, ws[i - 2], ws[i - 1], w); if (h >= 0 && h + 3 > c) { c = h + 3; locked = 1 } }
      }
      return c;
    };
    var base = 0, uIdx = -1, q = [];   // q: positions he reached, shown half a second after he says them
    var heard = function (ws, idx) {
      if (!run || manual) return;
      window.__tpGot = 1; window.__tpLast = ws.slice(-6).join(' '); window.__tpN = (window.__tpN || 0) + 1;
      // everything heard since he started (or since the text was moved by hand) is matched as one stream, so the phone's short pieces still line up
      if (!(idx in hist)) hord.push(idx); hist[idx] = ws; var all = []; hord.forEach(function (k0) { all = all.concat(hist[k0] || []) }); if (all.length > 300) { from0 = Math.max(cur, tgt); hist = {}; hord = [idx]; hist[idx] = ws; all = ws.slice() }
      locked = from0 > 0 ? 1 : 0; var c = align(from0, all), top = q.length ? q[q.length - 1][0] : Math.max(cur, tgt);
      if (c > top) q.push([c, performance.now()]);
    };
    var tgt = 0, stepT = 0, hist = {}, hord = [], from0 = 0;
    var flushQ = function (dt) { while (q.length) tgt = Math.max(tgt, q.shift()[0]); if (tgt > cur + 10) cur = tgt - 4; stepT += dt || 0; while (cur < tgt && stepT >= 0.1) { cur++; stepT -= 0.1 } if (cur >= tgt) stepT = 0; curF = cur };   // the words light up one after another, never 3-4 in a blink (Sam, 29 Dec 2026)
    var setAt = function (i, keepY) { q = []; cur = Math.max(0, Math.min(sp.length, i)); tgt = cur; locked = cur > 0 ? 1 : 0; hist = {}; hord = []; from0 = cur; curF = cur; base = cur; uIdx = -2; shown = -1; mark();
      var el = sp[Math.max(0, cur - 1)]; if (el && !keepY) { y = Math.max(0, el.offsetTop - w.clientHeight * 0.30 + el.offsetHeight / 2); t.style.transform = 'translateY(' + (-y) + 'px)' } };
    var startSR = function () {
      var R = window.SpeechRecognition || window.webkitSpeechRecognition; if (set.mode !== 'words') return; if (!R) { tip('Word tracking is not available in this browser. Using “Moves when I talk”.'); return }
      try { sr = new R() } catch (e) { sr = null; return }
      sr.lang = /^en/i.test(navigator.language || '') ? navigator.language : 'en-US'; sr.continuous = true; sr.interimResults = true; sr.maxAlternatives = 1;
      sr.onresult = function (e) { lastSR = performance.now(); for (var i = e.resultIndex; i < e.results.length; i++) heard(String(e.results[i][0].transcript).split(/\s+/).map(norm).filter(Boolean), sid + ':' + i) };
      sr.onend = function () { if (srOn) { sid++; setTimeout(function () { if (!srOn || !sr) return; try { sr.start() } catch (e) { try { stopSR(); srOn = 0; setTimeout(startSR, 300) } catch (x) {} } }, 150) } };
      sr.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { srOn = 0; set.mode = 'voice'; set.autoV = 1; $('[data-a="mode"]').textContent = MODES.voice; spd(); tip('Word tracking is not allowed on this phone (turn on Dictation in Settings › General › Keyboard). Using “Moves when I talk” instead.') } };
      sid++; uIdx = -1; srOn = 1; srT0 = performance.now(); try { sr.start() } catch (e) { srOn = 0 }
    };
    var stopSR = function () { srOn = 0; if (sr) try { sr.stop() } catch (e) {} sr = null };
    var listen = function () {
      if (!stream) return;
      try { if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; actx = new AC(); var src = actx.createMediaStreamSource(stream); an = actx.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(an.fftSize); src.connect(an) } if (actx.resume) actx.resume() } catch (e) { an = null }
      if (!ears) { ears = 1; window.__srFirst = performance.now(); startSR() }
    };
    var beep = function (hi) { if (!set.beep || !actx) return; try { var g = actx.createGain(), os = actx.createOscillator(); os.frequency.value = hi ? 1320 : 880; g.gain.setValueAtTime(0.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + (hi ? 0.35 : 0.15)); os.connect(g); g.connect(actx.destination); os.start(); os.stop(actx.currentTime + 0.4) } catch (e) {} };
    var loop = function (ts) {
      if (!run) return; var dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      if (ts - (window.__tpSt || 0) > 400) { window.__tpSt = ts; try { var hd = $('.tphd'); if (hd) hd.textContent = (set.mode === 'words' ? (srOn ? '🎤 listening' : '🎤 not listening') : '⚠️ mode: ' + set.mode) + ' · heard ' + (window.__tpN || 0) + ' · at word ' + cur + (window.__tpLast ? ' · “' + window.__tpLast + '”' : '') } catch (e) {} }   // status line, so a screenshot shows what the teleprompter is doing (Sam, 29 Dec 2026)
      var tk = level();
      if (set.mode === 'auto') y += set.speed * dt;
      else {
        flushQ(dt);
        if (set.mode === 'words' && srOn && !window.__tpGot && tk) { window.__tpTalk = (window.__tpTalk || 0) + dt; if (window.__tpTalk > 5 && !window.__tpFb) { window.__tpFb = 1; tip('This phone isn\'t sending your words to the app, so the text now moves while you talk. Tip: open the Planner in Safari (not from the Home Screen icon) for word tracking.') } }   // never stuck (Sam, 29 Dec 2026)
        if (set.mode === 'voice' || (set.mode === 'words' && (!srOn || window.__tpFb))) { if (tk) { curF += set.wps * dt; cur = Math.max(cur, Math.floor(curF)) } }
        var deaf = set.mode === 'words' && srOn && performance.now() - Math.max(lastSR, window.__srFirst || 0) > 1200;   // recognition silent while he talks (Sam, 10 Dec 2026)
        if (deaf && tk) { if (performance.now() - (window.__srKick || 0) > 6000) { window.__srKick = performance.now(); stopSR(); startSR() } }   /* the words wait for him: no moving ahead on its own (Sam, 23 Dec 2026) */
        else if (false) { var hc = Math.max(cur, q.length ? q[q.length - 1][0] : 0); curF = Math.min(curF + set.wps * dt, hc + 6); cur = Math.max(cur, Math.floor(curF)) }   // keep gliding while he talks between recognition results
        if (curF < cur) curF = cur; cur = Math.min(cur, sp.length);
        var el = sp[Math.max(0, Math.min(cur - 1, sp.length - 1))], ty = el ? el.offsetTop - w.clientHeight * 0.40 + el.offsetHeight / 2 : y;   // the line he is reading sits a line lower, with the next lines in view (Sam, 29 Dec 2026)
        if (!dg) y += (ty - y) * Math.min(1, dt * 16);
      }
      if (y < 0) y = 0; if (!dg) t.style.transform = 'translateY(' + (-y) + 'px)'; mark();
      if (rec) $('.tprec span').textContent = Math.floor((Date.now() - t0) / 60000) + ':' + pad(Math.floor((Date.now() - t0) / 1000) % 60);
      raf = requestAnimationFrame(loop);
    };
    var countdown = function (cb) { var k = set.cd, el = $('.tpn'); el.hidden = false; el.textContent = k; beep(0); var iv = setInterval(function () { k--; if (k <= 0) { clearInterval(iv); el.hidden = true; beep(1); cb() } else { el.textContent = k; beep(0) } }, 1000) };
    var play = function () { run = 1; last = 0; raf = requestAnimationFrame(loop); $('[data-a="go"]').textContent = '⏸ Pause' };
    var pause = function () { run = 0; cancelAnimationFrame(raf); stopSR(); ears = 0; $('[data-a="go"]').textContent = '▶ Practice' };

    // ---- camera picture: zoom, beauty, make-up and background are drawn by the phone's graphics chip and recorded as seen
    var zoom = 1, hw = null, facing = 'user', draf = 0, dstream = null, piped = 0, frameN = 0;
    var gl = null, U = {}, T = {}, segC = document.createElement('canvas'), segX = segC.getContext('2d'), mkC = document.createElement('canvas'), mkX = mkC.getContext('2d');
    var bgImg = null, bgOn = 0, segOk = 0, faceOk = 0, maskBuf = null;
    var glInit = function () {
      if (gl) return true;
      try { gl = gcv.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: true }) || gcv.getContext('experimental-webgl') } catch (e) { gl = null }
      if (!gl) return false;
      var vs = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
      var fs = 'precision mediump float;uniform sampler2D t,bt,st,mt;uniform vec2 px,bs;uniform float cx,zm,sm,br,wm,gw,bm,mk,lp,bl,ey;varying vec2 uv;' +
        'float skin(vec3 c){float y=dot(c,vec3(.299,.587,.114));float cb=-.169*c.r-.331*c.g+.5*c.b;float cr=.5*c.r-.419*c.g-.081*c.b;' +
        'return smoothstep(.015,.05,cr)*(1.-smoothstep(.17,.24,cr))*smoothstep(-.22,-.13,cb)*(1.-smoothstep(.03,.09,cb))*smoothstep(.12,.22,y);}' +
        'void main(){vec2 u=(uv-.5)/zm+.5;u.x=(u.x-.5)*cx+.5;vec3 c=texture2D(t,u).rgb;vec3 r=c;' +
        'if(sm>0.){vec3 a=c;float w=1.;for(int i=-3;i<=3;i++){for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j))*px*2.;vec3 s=texture2D(t,u+o).rgb;float d=distance(s,c);float k=exp(-d*d*45.)*exp(-float(i*i+j*j)/9.);a+=s*k;w+=k;}}' +
        'float m=skin(c)*sm;r=mix(c,a/w,m);}' +
        'r+=br*(.6+.4*skin(c));r=mix(r,r*vec3(1.045,1.0,.95),wm);r=mix(r,1.-(1.-r)*(1.-r*.35),gw);' +
        'if(mk>0.){vec3 q=(texture2D(mt,u).rgb+texture2D(mt,u+px*3.).rgb+texture2D(mt,u-px*3.).rgb)/3.;float l=dot(r,vec3(.299,.587,.114));' +
        'r=mix(r,mix(r,vec3(.78,.26,.33),.5)*(.75+.5*l),q.r*lp);r=mix(r,r*vec3(1.07,.95,.96)+vec3(.025,0.,.005),q.g*bl);r+=q.b*ey*.09;}' +
        // background: the cut-out edge follows the real outline of hair/shoulders (colour-guided), with soft light wrap and a slightly defocused backdrop
        'if(bm>0.){float a0=texture2D(st,u).r,ws=0.,as=0.,ab=0.;for(int i=-2;i<=2;i++){for(int j=-2;j<=2;j++){vec2 o=vec2(float(i),float(j))*px*4.;float m=texture2D(st,u+o).r;vec3 q=texture2D(t,u+o).rgb;float d=distance(q,c);float k=exp(-d*d*12.)*exp(-float(i*i+j*j)/6.);as+=m*k;ws+=k;ab+=m;}}' +
        'float a=smoothstep(.3,.82,mix(as/ws,a0,.35));ab/=25.;vec3 b;' +
        'if(bm<1.5){b=vec3(0.);for(int i=0;i<12;i++){float an=float(i)*.5236;b+=texture2D(t,u+vec2(cos(an),sin(an))*px*22.).rgb;b+=texture2D(t,u+vec2(cos(an),sin(an))*px*11.).rgb;}b/=24.;}' +
        'else{vec2 q=(uv-.5)*bs+.5;b=texture2D(bt,q).rgb*.4;for(int i=0;i<6;i++){float an=float(i)*1.0472;b+=texture2D(bt,q+vec2(cos(an),sin(an))*.0035).rgb*.1;}r*=mix(vec3(1.),.9+.2*b,.3);}' +
        'float wr=clamp((1.-ab)*1.8,0.,1.)*a;r=mix(r,r*.62+b*.38,wr*.55);r=mix(b,r,a);}' +
        // zoomed out below 1x on a vertical frame: fill around the picture with the backdrop (or a soft blur of the camera)
        'float ins=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);if(ins<.5){vec3 f;if(bm>1.5){f=texture2D(bt,(uv-.5)*bs+.5).rgb;}else{vec2 g=(uv-.5)*vec2(cx,cx*1.6)+.5;f=vec3(0.);for(int i=0;i<12;i++){float an=float(i)*.5236;f+=texture2D(t,g+vec2(cos(an),sin(an))*.03).rgb;}f*=.045;}r=f;}' +
        'gl_FragColor=vec4(clamp(r,0.,1.),1.);}';
      var sh = function (ty, src) { var x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); return x };
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return false }
      gl.useProgram(pr);
      var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      ['t', 'bt', 'st', 'mt'].forEach(function (k, i) {
        gl.activeTexture(gl.TEXTURE0 + i); var tx = T[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE) });
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        gl.uniform1i(gl.getUniformLocation(pr, k), i);
      });
      ['px', 'bs', 'cx', 'zm', 'sm', 'br', 'wm', 'gw', 'bm', 'mk', 'lp', 'bl', 'ey'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k) });
      return true;
    };
    var upTex = function (k, i, src) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[k]); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src) } catch (e) {} };
    var bgMode = function () { var b = s.bg || 'none'; return b === 'none' ? 0 : b === 'blur' ? 1 : (bgImg ? 2 : 0) };
    var land = function () { return v.videoWidth > v.videoHeight };   // computer webcam
    var vert = function () { return land() && set.frame === 'v' };   // 9:16 reel cut from the webcam; 'h' = full webcam view, not zoomed
    var needPipe = function () { return vert() || set.fx !== 'off' || set.who !== 'off' || (s.bg && s.bg !== 'none') || (!hw && Math.abs(zoom - 1) > 0.01) };
    var segRun = function (ts) {
      if (!MP.seg) return; var vw = v.videoWidth, vh = v.videoHeight; segC.width = 256; segC.height = Math.round(256 * vh / vw); segX.drawImage(v, 0, 0, segC.width, segC.height);
      try { MP.seg.segmentForVideo(segC, ts, function (res) { var m = res.confidenceMasks && res.confidenceMasks[0]; if (!m) return; var f = m.getAsFloat32Array(), W = m.width, H = m.height;
        if (!maskBuf || maskBuf.length !== W * H * 4) maskBuf = new Uint8Array(W * H * 4);
        var fresh = !segOk || maskBuf.wN !== W; maskBuf.wN = W; for (var i = 0, j = 0; i < f.length; i++, j += 4) { var q = fresh ? f[i] * 255 : maskBuf[j] * 0.35 + f[i] * 255 * 0.65; maskBuf[j] = q; maskBuf[j + 1] = q; maskBuf[j + 2] = q; maskBuf[j + 3] = 255 }
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.st); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, maskBuf); segOk = 1;
        if (m.close) m.close() }) } catch (e) {}
    };
    var faceRun = function (ts) {
      if (!MP.face) return; var vw = v.videoWidth, vh = v.videoHeight, res;
      try { res = MP.face.detectForVideo(v, ts) } catch (e) { return }
      var W = mkC.width = Math.round(vw / 2), H = mkC.height = Math.round(vh / 2); mkX.clearRect(0, 0, W, H); mkX.fillStyle = '#000'; mkX.fillRect(0, 0, W, H);
      var L = res && res.faceLandmarks && res.faceLandmarks[0]; if (!L) { upTex('mt', 3, mkC); return }
      var P = function (i) { return [L[i].x * W, L[i].y * H] }, fw = Math.abs(P(454)[0] - P(234)[0]);
      mkX.globalCompositeOperation = 'lighter';
      mkX.beginPath(); LIPO.forEach(function (i, k) { var p = P(i); k ? mkX.lineTo(p[0], p[1]) : mkX.moveTo(p[0], p[1]) }); mkX.closePath();
      LIPI.forEach(function (i, k) { var p = P(i); k ? mkX.lineTo(p[0], p[1]) : mkX.moveTo(p[0], p[1]) }); mkX.closePath(); mkX.fillStyle = '#f00'; mkX.fill('evenodd');
      [205, 425].forEach(function (i) { var p = P(i), g = mkX.createRadialGradient(p[0], p[1], 0, p[0], p[1], fw * 0.16); g.addColorStop(0, 'rgba(0,255,0,1)'); g.addColorStop(1, 'rgba(0,255,0,0)'); mkX.fillStyle = g; mkX.fillRect(p[0] - fw, p[1] - fw, fw * 2, fw * 2) });
      [[145, 1], [374, 1]].forEach(function (a) { var p = P(a[0]), cy = p[1] + fw * 0.06, g = mkX.createRadialGradient(p[0], cy, 0, p[0], cy, fw * 0.11); g.addColorStop(0, 'rgba(0,0,255,1)'); g.addColorStop(1, 'rgba(0,0,255,0)'); mkX.save(); mkX.translate(p[0], cy); mkX.scale(1.4, 0.6); mkX.translate(-p[0], -cy); mkX.fillStyle = g; mkX.fillRect(p[0] - fw, cy - fw, fw * 2, fw * 2); mkX.restore() });
      mkX.globalCompositeOperation = 'source-over';
      upTex('mt', 3, mkC); faceOk = 1;
    };
    var draw = function () {
      if (!piped) return;
      var vw = v.videoWidth, vh = v.videoHeight;
      if (vw && vh && v.readyState >= 2) {
        var cw = vert() ? Math.round(vh * 9 / 16 / 2) * 2 : vw;
        if (gcv.width !== cw || gcv.height !== vh) { gcv.width = cw; gcv.height = vh; gl.viewport(0, 0, cw, vh) }
        upTex('t', 0, v); var ts = performance.now(); frameN++;
        var bm = bgMode(); if (bm && MP.seg && frameN % 2 === 0) segRun(ts);
        var mw = MK[set.who] || MK.off; if (set.who !== 'off' && MP.face && frameN % 2 === 1) faceRun(ts);
        var f = FXP[set.fx] || FXP.off, k = set.fxs / 100;
        gl.uniform2f(U.px, 1 / vw, 1 / vh); gl.uniform1f(U.cx, cw / vw); gl.uniform1f(U.zm, hw ? 1 : zoom); gl.uniform1f(U.sm, f[0] * k + (set.who === 'man' ? 0.25 : 0)); gl.uniform1f(U.br, f[1] * k); gl.uniform1f(U.wm, f[2] * k); gl.uniform1f(U.gw, f[3] * k);
        gl.uniform1f(U.bm, bm && segOk ? bm : 0); gl.uniform1f(U.mk, set.who !== 'off' && faceOk ? 1 : 0); gl.uniform1f(U.lp, mw[0]); gl.uniform1f(U.bl, mw[1]); gl.uniform1f(U.ey, mw[2]);
        if (bgImg) { var va = cw / vh, ia = bgImg.width / bgImg.height; gl.uniform2f(U.bs, ia > va ? va / ia : 1, ia > va ? 1 : ia / va) }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      draf = requestAnimationFrame(draw);
    };
    var pipe = function () {
      var want = needPipe() && glInit();
      if (want && !piped) { piped = 1; gcv.hidden = false; v.style.opacity = 0; draw() }
      else if (!want && piped) { piped = 0; cancelAnimationFrame(draf); gcv.hidden = true; v.style.opacity = 1 }
      if (needPipe() && !gl) tip('Beauty, make-up and backgrounds are not supported on this browser.');
      var m = facing === 'user' ? 'scaleX(-1)' : ''; gcv.style.transform = m; v.style.transform = m + (!piped && !hw && zoom > 1.01 ? ' scale(' + zoom + ')' : '');
      var ld = [];
      if (piped && bgMode() && !MP.seg) { ld.push('background'); mpLoad('seg').then(function () { pipe() }).catch(function () { tip('Could not load the background tool. Check your internet and try again.') }) }
      if (piped && set.who !== 'off' && !MP.face) { ld.push('make-up'); mpLoad('face').then(function () { pipe() }).catch(function () { tip('Could not load the make-up tool. Check your internet and try again.') }) }
      var lo = $('.tpload'); lo.hidden = !ld.length; lo.textContent = '⏳ Loading ' + ld.join(' and ') + '…';
    };
    var loadBg = function () {
      var b = s.bg || 'none'; bgImg = null; segOk = segOk && b !== 'none';
      var use = function (src) { var im = new Image(); im.onload = function () { bgImg = im; if (gl) { upTex('bt', 1, im) } pipe() }; im.src = src };
      if (b === 'white') { var wc = document.createElement('canvas'); wc.width = 720; wc.height = 1280; var wx = wc.getContext('2d'); wx.fillStyle = '#ffffff'; wx.fillRect(0, 0, 720, 1280); use(wc.toDataURL('image/png')) }
      else if (b.indexOf('u:') === 0) bgGet(b, function (blob) { if (blob) use(URL.createObjectURL(blob)); else { s.bg = 'none'; pipe() } });
      else { var e = BG.filter(function (x) { return x[0] === b })[0]; if (e && e[2]) use('/planner/bg/' + e[2] + '.jpg'); else pipe() }
      bgList();
    };
    var frameBtn = function () { var b = $('[data-z="frame"]'); if (!b) return; b.hidden = !land(); b.textContent = set.frame === 'v' ? '▭ Full view' : '▯ 9:16' };
    var applyZoom = function (z) {
      var tr = stream && stream.getVideoTracks()[0];
      if (hw) { zoom = Math.max(hw.min, Math.min(hw.max, z)); try { tr.applyConstraints({ advanced: [{ zoom: zoom }] }) } catch (e) {} }
      else { var mn = vert() ? 0.5 : 1; if (z < mn && zoom <= mn) tip(land() ? (vert() ? 'Widest is .5× on the 9:16 frame.' : 'This is the full camera view. Tap ▯ 9:16 for a vertical reel.') : 'This camera can\'t go wider than 1× here. Try 🔄 to switch to the back camera.'); zoom = Math.max(mn, Math.min(5, z)) }
      set.zoom = zoom; $('.tpzv').textContent = (Math.round(zoom * 10) / 10) + '×';
      [].forEach.call($$('[data-z]'), function (b) { if (isNaN(+b.getAttribute('data-z'))) return; var z2 = +b.getAttribute('data-z'); b.className = z2 && Math.abs(z2 - zoom) < 0.05 ? 'on' : '' }); pipe();
    };
    var recStream = function () { if (!piped) return stream; dstream = gcv.captureStream ? gcv.captureStream(30) : null; if (!dstream) return stream; return new MediaStream(dstream.getVideoTracks().concat(stream.getAudioTracks())) };
    var dstop = function () { if (dstream) dstream.getTracks().forEach(function (x) { x.stop() }); dstream = null };
    // ---- panels
    var labels = function () {
      [].forEach.call($$('[data-fx]'), function (b) { b.className = b.getAttribute('data-fx') === set.fx ? 'on' : '' });
      [].forEach.call($$('[data-who]'), function (b) { b.className = b.getAttribute('data-who') === set.who ? 'on' : '' });
      [].forEach.call($$('[data-cd]'), function (b) { b.className = +b.getAttribute('data-cd') === set.cd ? 'on' : '' });
      $('[data-beep]').className = set.beep ? 'on' : ''; $('[data-grid]').className = set.grid ? 'on' : ''; $('[data-trim]').className = set.trim ? 'on' : '';
      $('[data-pp="fx"]').className = set.fx !== 'off' || set.who !== 'off' ? 'on' : ''; $('[data-pp="bg"]').className = s.bg && s.bg !== 'none' ? 'on' : '';
      $('[data-a="ring"]').className = set.ring ? 'on' : ''; $('.tpring').hidden = !set.ring; $('.tpgrid').hidden = !set.grid; if (set.grid) gridPos();
    };
    var bgList = function () {
      var cust = r.bgs || [];
      $('.tpbgl').innerHTML = BG.map(function (b) { return '<button data-bg="' + b[0] + '" class="' + ((s.bg || 'none') === b[0] ? 'on' : '') + '">' + (b[2] ? '<img src="/planner/bg/' + b[2] + '_t.jpg" alt="">' : b[0] === 'white' ? '<img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2290%22 height=%22160%22%3E%3Crect width=%2290%22 height=%22160%22 fill=%22white%22/%3E%3C/svg%3E" alt="" style="background:#fff">' : '') + b[1] + '</button>' }).join('') +
        cust.map(function (c) { return '<button data-bg="' + c.id + '" class="' + (s.bg === c.id ? 'on' : '') + '">📷 ' + esc(c.name) + ' <i data-bgx="' + c.id + '">✕</i></button>' }).join('') + '<button data-bgup>＋ Upload my photo</button>';
      labels();
    };
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button,i'); if (!b) return;
      if (b.hasAttribute('data-pp')) { var nm = b.getAttribute('data-pp'); [].forEach.call($$('.tppan'), function (p) { p.hidden = p.getAttribute('data-p') !== nm || !p.hidden }); return }
      if (b.hasAttribute('data-skin')) { if (rec) return tip('Stop recording first.');   // ✨ skin check (Sam, 19 Dec 2026)
        var vEl = $('.tpv'), go2 = function () { SKIN.run({ video: vEl, face: function () { return MP.face || mpLoad('face') }, tip: tip, apply: function (B) { set.fx = B.fx; set.fxs = B.fxs; var sl = $('.tpfxs'); if (sl) sl.value = B.fxs; labels(); pipe(); tip('✨ Filter set: ' + B.fx + ' at ' + B.fxs + '%') } }) };
        var go1 = function () { if (window.SKIN) go2(); else { var sk = document.createElement('script'); sk.src = '/planner/skin.js?v=1'; sk.onload = go2; sk.onerror = function () { tip('Could not load the skin check. Check your internet.') }; document.head.appendChild(sk) } };
        var gate = function () { SST.hasConsent() ? go1() : SST.consent(go1) };   // 🔒 no selfie is read before photo consent (Skin Studio blueprint)
        if (window.SST) gate(); else { var ss = document.createElement('script'); ss.src = '/planner/skinstudio.js?v=17'; ss.onload = gate; ss.onerror = function () { tip('Could not load the skin check. Check your internet.') }; document.head.appendChild(ss) } return }
      if (b.hasAttribute('data-fx')) { if (rec) return tip('Stop recording first.'); set.fx = b.getAttribute('data-fx'); labels(); pipe() }
      else if (b.hasAttribute('data-who')) { if (rec) return tip('Stop recording first.'); set.who = b.getAttribute('data-who'); faceOk = 0; labels(); pipe() }
      else if (b.hasAttribute('data-cd')) { set.cd = +b.getAttribute('data-cd'); labels() }
      else if (b.hasAttribute('data-beep')) { set.beep = set.beep ? 0 : 1; labels() }
      else if (b.hasAttribute('data-grid')) { set.grid = set.grid ? 0 : 1; labels() }
      else if (b.hasAttribute('data-trim')) { set.trim = set.trim ? 0 : 1; labels(); tip(set.trim ? 'Auto-trim on: the silence before you start and after you finish is cut.' : 'Auto-trim off.') }
      else if (b.hasAttribute('data-bgx')) { e.stopPropagation(); var id = b.getAttribute('data-bgx'); r.bgs = (r.bgs || []).filter(function (c) { return c.id !== id }); bgDel(id); if (s.bg === id) s.bg = 'none'; loadBg() }
      else if (b.hasAttribute('data-bgup')) { $('.tpup').click() }
      else if (b.hasAttribute('data-bg')) { if (rec) return tip('Stop recording first.'); s.bg = b.getAttribute('data-bg'); segOk = 0; loadBg() }
    });
    $('.tpup').onchange = function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return; var im = new Image();
      im.onload = function () { var c = document.createElement('canvas'), sc = Math.min(1, 1920 / Math.max(im.width, im.height)); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        c.toBlob(function (bl) { var id = 'u:' + uid(); bgPut(id, bl, function () { (r.bgs = r.bgs || []).push({ id: id, name: (f.name || 'My photo').replace(/\.[^.]+$/, '').slice(0, 18) }); s.bg = id; segOk = 0; loadBg(); save && save(true) }) }, 'image/jpeg', 0.85) };
      im.src = URL.createObjectURL(f); e.target.value = '';
    };
    $('.tpfxs').oninput = function (e) { set.fxs = +e.target.value };
    // Instagram safe zones over the picture as it will be recorded
    var gridPos = function () {
      var g = $('.tpgrid'), W = o.clientWidth, H = o.clientHeight, vh = v.videoHeight || 16, vw = vert() ? vh * 9 / 16 : (v.videoWidth || 9), s2 = Math.min(W / vw, H / vh), gw = vw * s2, gh = vh * s2;
      g.style.cssText = 'left:' + (W - gw) / 2 + 'px;top:' + (H - gh) / 2 + 'px;width:' + gw + 'px;height:' + gh + 'px';
      g.innerHTML = '<i class="l1"></i><i class="l2"></i><i class="h1"></i><i class="h2"></i><em class="ztop">profile & audio</em><em class="zright">❤️ 💬 ✈️</em><em class="zbot">name & caption</em>';
    };
    // ---- take finished: trim, then save / send
    var startRec = function (again) {
      if (!stream) { alert('The camera is not on yet. Allow camera and microphone, then try again.'); return }
      // iPhone can drop the microphone after a take is played back (Sam, 9 Dec 2026: two hook takes came out silent): get it back before recording
      var at0 = stream.getAudioTracks()[0];
      if (!again && (!at0 || at0.readyState === 'ended' || at0.muted)) {
        navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (ms) {
          stream.getAudioTracks().forEach(function (x) { stream.removeTrack(x); try { x.stop() } catch (e) {} });
          ms.getAudioTracks().forEach(function (x) { stream.addTrack(x) }); startRec(1);
        }).catch(function () { alert('The microphone is off, so this take would have no sound. Allow the microphone, then press Record again.') });
        return;
      }
      chunks = []; talk0 = -1; talk1 = 0; var types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'], mt = '';
      if (window.MediaRecorder) for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mt = types[i]; break }
      var rs = recStream();
      try { rec = new MediaRecorder(rs, mt ? { mimeType: mt, videoBitsPerSecond: 8000000 } : undefined) } catch (e) { rec = null; alert('Recording is not supported in this browser. The teleprompter still works.'); return }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data) };
      rec.onstop = function () { dstop(); var type = (rec && rec.mimeType) || mt || 'video/mp4', dur = (Date.now() - t0) / 1000; done(new Blob(chunks, { type: type }), type, dur); rec = null };
      rec.start(1000); t0 = Date.now(); $('.tprec').hidden = false; $('[data-a="rec"]').textContent = '■ Stop'; if (!run) play();
    };
    var stopRec = function () { pause(); $('.tprec').hidden = true; $('[data-a="rec"]').textContent = '● Record'; if (rec && rec.state !== 'inactive') rec.stop() };
    var trimTake = function (blob, type, a, b, prog) {
      return new Promise(function (ok, no) {
        var url = URL.createObjectURL(blob), pv = document.createElement('video'); pv.muted = true; pv.playsInline = true; pv.src = url; pv.preload = 'auto';
        var AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
        blob.arrayBuffer().then(function (ab) { return new Promise(function (r1, r2) { ac.decodeAudioData(ab, r1, r2) }) }).then(function (aud) {
          pv.onloadedmetadata = function () {
            var c = document.createElement('canvas'); c.width = pv.videoWidth; c.height = pv.videoHeight; var cx = c.getContext('2d');
            if (!c.captureStream) return no('nocap');
            var dst = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = aud; src.connect(dst);
            if (!dst.stream.getAudioTracks().length) return no('noaudio'); try { ac.resume() } catch (e) {}
            var ms = new MediaStream(c.captureStream(30).getVideoTracks().concat(dst.stream.getAudioTracks())), out = [], mr;
            try { mr = new MediaRecorder(ms, { mimeType: type.split(';')[0].indexOf('mp4') >= 0 && MediaRecorder.isTypeSupported(type) ? type : undefined, videoBitsPerSecond: 8000000 }) } catch (e) { return no(e) }
            mr.ondataavailable = function (e) { if (e.data && e.data.size) out.push(e.data) };
            mr.onstop = function () { URL.revokeObjectURL(url); try { ac.close() } catch (e) {} ok(new Blob(out, { type: mr.mimeType || type })) };
            pv.onseeked = function () {
              pv.onseeked = null; var st0 = performance.now(), L = b - a, fin = 0;
              var step = function () { if (fin) return; try { cx.drawImage(pv, 0, 0, c.width, c.height) } catch (e) {} var el = (performance.now() - st0) / 1000; prog(Math.min(1, el / L)); if (el >= L || pv.ended) { fin = 1; pv.pause(); mr.stop(); return } requestAnimationFrame(step) };
              cx.drawImage(pv, 0, 0, c.width, c.height); mr.start(500); src.start(0, a, L); pv.play().catch(function () {}); requestAnimationFrame(step);
            };
            pv.currentTime = a;
          };
          pv.load();
        }).catch(no);
      });
    };
    var done = function (blob, type, dur) {
      var ext = /mp4/.test(type) ? 'mp4' : 'webm', tag = part ? '_Hook' + part : '';
      var name = (s.title || 'reel').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + tag + '_' + dkey() + '_' + pad(new Date().getHours()) + pad(new Date().getMinutes()) + '.' + ext;
      var d = document.createElement('div'); d.className = 'rso';
      var dk = dkey(); r.log[dk] = (r.log[dk] || 0) + 1; if (s.st === 'idea' || s.st === 'draft') s.st = 'rec'; s.at = dk;
      var show = function (bl, trimmed, orig) {
        var url = URL.createObjectURL(bl);
        d.innerHTML = '<section class="card" style="max-width:420px;width:100%;margin:0;text-align:center"><div class="h2">🎬 ' + esc(partName()) + ' saved</div><video src="' + url + '" controls playsinline style="width:100%;max-height:46vh;border-radius:14px;background:#000"></video>' +
          '<p class="sub" style="margin:6px 0">' + Math.round(bl.size / 1048576 * 10) / 10 + ' MB · ' + ext.toUpperCase() + (trimmed ? ' · ✂️ silence trimmed' : '') + (orig ? ' · <a href="#" data-un style="color:#3ce6d2">use untrimmed</a>' : '') + '</p>' +
          '<div class="grid2"><button class="btn" data-sv>📲 Save to Photos</button><button class="btn" data-cl>📤 Send to Claude</button></div>' +
          '<p class="sub tpsave" style="margin-top:8px">Save to Photos: choose <b>Save Video</b>. Send to Claude: choose <b>AirDrop › your MacBook</b>, it lands in Downloads and I pick it up from there.</p>' +
          '<div class="grid2" style="margin-top:6px"><button class="btn ghost" data-c>↺ Retake</button>' + (part < hooks.length ? '<button class="btn ghost" data-nx>Next: Hook ' + (part + 1) + ' ▶</button>' : '<button class="btn ghost" data-k>Done</button>') + '</div></section>';
        var msg = d.querySelector('.tpsave');
        var share = function (how) {
          var ft = type.split(';')[0] || 'video/mp4', f = null; try { f = new File([bl], name, { type: ft }) } catch (e) {}
          var dl = function () { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); msg.innerHTML = '📁 Saved to <b>Files › Downloads</b>. Open it there and tap <b>Share</b> › ' + (how === 'claude' ? '<b>AirDrop</b> › your MacBook' : '<b>Save Video</b>') + '.' };
          if (f && navigator.share && (!navigator.canShare || navigator.canShare({ files: [f] }))) {
            msg.innerHTML = how === 'claude' ? '👉 Tap <b>AirDrop</b>, then your <b>MacBook</b>. Then tell me in the chat that it is sent.' : '👉 Tap <b>Save Video</b> to put it in your Photos.';
            navigator.share({ files: [f] }).then(function () { msg.innerHTML = how === 'claude' ? '✅ Sent. Tell me in the chat and I will pick it up from your Downloads.' : '✅ Done. If you tapped <b>Save Video</b>, it is in your Photos.' })
              .catch(function (e) { if (e && e.name === 'AbortError') msg.innerHTML = 'Closed. Tap the button again.'; else dl() });
          } else dl();
        };
        d.querySelector('[data-sv]').onclick = function () { share('photos') };
        d.querySelector('[data-cl]').onclick = function () { share('claude') };
        if (orig) d.querySelector('[data-un]').onclick = function (e) { e.preventDefault(); URL.revokeObjectURL(url); show(orig, false, null) };
        d.querySelector('[data-c]').onclick = function () { d.remove(); URL.revokeObjectURL(url); build() };
        var nx = d.querySelector('[data-nx]'); if (nx) nx.onclick = function () { d.remove(); URL.revokeObjectURL(url); part++; build() };
        var kk = d.querySelector('[data-k]'); if (kk) kk.onclick = function () { d.remove(); close() };
      };
      document.body.appendChild(d);
      var a = Math.max(0, talk0 - 0.35), b = Math.min(dur, talk1 + 0.7);
      var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) || (/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent));
      if (!IOS && set.trim && talk0 >= 0 && b - a > 1 && (a > 0.4 || dur - b > 0.8) && window.MediaRecorder) {
        d.innerHTML = '<section class="card" style="max-width:420px;width:100%;margin:0;text-align:center"><div class="h2">✂️ Trimming the silence…</div><div class="gmb gmbig"><i style="width:0%"></i></div><p class="sub" style="margin-top:8px">Cutting ' + a.toFixed(1) + ' s at the start and ' + (dur - b).toFixed(1) + ' s at the end. This takes about ' + Math.round(b - a) + ' s.</p><button class="btn ghost sm" data-skip style="margin-top:8px">Skip, keep it as is</button></section>';
        var skip = 0; d.querySelector('[data-skip]').onclick = function () { skip = 1; show(blob, false, null) };
        trimTake(blob, type, a, b, function (p) { var i = d.querySelector('.gmb i'); if (i) i.style.width = Math.round(p * 100) + '%' })
          .then(function (tb) { if (!skip) show(tb, true, blob) }).catch(function () { if (!skip) show(blob, false, null) });
      } else show(blob, false, null);
    };
    var close = function () { pause(); dstop(); piped = 0; cancelAnimationFrame(draf); if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop() } if (stream) stream.getTracks().forEach(function (x) { x.stop() }); if (actx) try { actx.close() } catch (e) {} o.remove(); document.body.style.overflow = ''; save() };
    $('.tpb').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), z = b.getAttribute('data-z');
      if (z) { if (z === 'frame') { if (rec) return tip('Stop recording before changing the frame.'); set.frame = set.frame === 'v' ? 'h' : 'v'; frameBtn(); applyZoom(set.frame === 'v' ? 0.7 : 1); if (set.grid) setTimeout(gridPos, 100); return } if (z === 'flip') { if (rec) return tip('Stop recording before switching camera.'); facing = facing === 'user' ? 'environment' : 'user'; openCam() } else applyZoom(+z); return }
      if (!a) return;
      if (a === 'go' || a === 'rec') listen();
      if (a === 'ring') { set.ring = set.ring ? 0 : 1; labels() }
      else if (a === 'x') close();
      else if (a === 'r') build();
      else if (a === 'go') { if (run) pause(); else countdown(play) }
      else if (a === 'rec') { if (rec) stopRec(); else countdown(startRec) }
      else if (a === 'mode') { var ks = Object.keys(MODES), nx = ks[(ks.indexOf(set.mode) + 1) % ks.length]; if (nx === 'words' && !(window.SpeechRecognition || window.webkitSpeechRecognition)) nx = 'auto'; set.mode = nx; b.textContent = MODES[nx]; spd(); if (run) { stopSR(); ears = 0; listen() } }
      else if (a === 's-' || a === 's+') { var up = a === 's+'; if (set.mode === 'auto') set.speed = Math.max(10, Math.min(160, set.speed + (up ? 5 : -5))); else set.wps = Math.max(1, Math.min(5, Math.round((set.wps + (up ? 0.2 : -0.2)) * 10) / 10)); spd() }
      else if (a === 'f-' || a === 'f+') { set.size = Math.max(20, Math.min(64, set.size + (a === 'f+' ? 3 : -3))); t.style.fontSize = set.size + 'px' }
    });
    // drag the text up/down to bring it back to where you left off, or tap a word to start from it
    var dg = null, moved = 0;
    var atLine = function () { var ly = y + w.clientHeight * 0.30, bi = 0, bd = 1e9; for (var i = 0; i < sp.length; i++) { var d = Math.abs(sp[i].offsetTop + sp[i].offsetHeight / 2 - ly); if (d < bd) { bd = d; bi = i } } return bi };
    w.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button) return; dg = { y0: e.clientY, s: y }; moved = 0 });
    w.addEventListener('pointermove', function (e) { if (!dg) return; var dy = e.clientY - dg.y0; if (Math.abs(dy) > 8) { moved = 1; manual = 1; y = Math.max(0, dg.s - dy); t.style.transform = 'translateY(' + (-y) + 'px)' } });
    var up = function () { if (!dg) return; dg = null; if (moved) { setAt(atLine() + 1, 1); manual = 0; tip('Continuing from here ✓') } };
    w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
    w.onclick = function (e) {
      if (moved) { moved = 0; return }
      var sw = e.target.closest && e.target.closest('span[data-i]');
      if (sw) { setAt(+sw.getAttribute('data-i')); manual = 0; tip('Starting from “' + sw.textContent + '” ✓'); return }
      if (run) pause(); else { listen(); countdown(play) }
    };
    // pinch with two fingers to zoom
    var pd = 0, pz = 1, dist = function (e) { var a = e.touches[0], b = e.touches[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
    o.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { pd = dist(e); pz = zoom } }, { passive: true });
    o.addEventListener('touchmove', function (e) { if (e.touches.length === 2 && pd) { applyZoom(pz * dist(e) / pd); e.preventDefault() } }, { passive: false });
    o.addEventListener('touchend', function (e) { if (e.touches.length < 2) pd = 0 });
    window.addEventListener('resize', function () { if (set.grid) gridPos() });
    build(); spd(); bgList();
    // ---- camera and microphone
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('.tpcam').textContent = '📷 This browser cannot open the camera. Open the planner in Safari or Chrome.'; return }
    v.muted = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    var DESK = !('ontouchstart' in window) && !(navigator.maxTouchPoints > 0);
    var AU = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    var got = function (st) {
      if (stream) stream.getTracks().forEach(function (x) { x.stop() });
      stream = st; v.srcObject = st; var c = $('.tpcam'); if (c) c.remove();
      if (actx) { try { actx.close() } catch (e) {} actx = null; an = null; if (run) listen() }
      var tr = st.getVideoTracks()[0], cp = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      hw = cp && cp.zoom && cp.zoom.max > cp.zoom.min ? { min: cp.zoom.min, max: Math.min(cp.zoom.max, 10) } : null;
      var zw = set.zoom || 1; zoom = 1; applyZoom(zw); loadBg();
      v.onloadedmetadata = function () { frameBtn(); applyZoom(zw); if (set.grid) gridPos(); pipe() };
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      setTimeout(function () { if (v.paused && !$('.tpstart')) { var b = document.createElement('button'); b.className = 'tpstart'; b.textContent = '📷 Tap to start the camera'; b.onclick = function () { v.play(); b.remove() }; o.appendChild(b) } }, 1200);
    };
    var openCam = function () {
      var G = function (c) { return navigator.mediaDevices.getUserMedia(c) }, why = '';
      G({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: AU }).then(got)
        .catch(function (e) { why = e && e.name; return G({ video: facing === 'user' ? true : { facingMode: facing }, audio: true }).then(got) })
        .catch(function (e) { why = (e && e.name) || why; return G({ video: true }).then(function (st) { got(st); tip('Microphone is blocked, so the video has no sound and words won\'t follow your voice. Allow the microphone for this site.') }) })
        .catch(function (e) {
          why = (e && e.name) || why; var c = $('.tpcam'); if (!c) { c = document.createElement('div'); c.className = 'tpcam'; o.appendChild(c) }
          var mac = /Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1);
          c.innerHTML = why === 'NotReadableError' || why === 'TrackStartError' ? '📷 The camera is busy in another app.<br><small>Close FaceTime, Zoom, Teams, Photo Booth or another browser tab using the camera, then tap below.</small><br><button class="btn sm" data-rc style="margin-top:10px">Try again</button>' :
            why === 'NotFoundError' ? '📷 No camera found on this device.<br><button class="btn sm" data-rc style="margin-top:10px">Try again</button>' :
            '📷 Camera or microphone is blocked.<br><small>' + (mac ? 'Click the 🔒 / camera icon in the address bar › Allow camera and microphone. Also check Mac System Settings › Privacy & Security › Camera › turn on your browser.' : 'iPhone: Settings › Safari › Camera and Microphone › Allow, then reopen the planner.') + '</small><br><button class="btn sm" data-rc style="margin-top:10px">Try again</button>';
          var rb = c.querySelector('[data-rc]'); if (rb) rb.onclick = function () { c.textContent = '📷 Opening camera…'; openCam() };
        });
    };
    openCam();
  }

  // ---------- styles ----------
  var css = '.rs .tx{min-width:0}.rsb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.rsb .btn{padding:7px 10px;font-size:13px}' +
    '.rso{position:fixed;inset:0;z-index:420;background:rgba(3,8,20,.8);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.tp{position:fixed;inset:0;z-index:410;background:#000;color:#fff;overflow:hidden;touch-action:none}' +
    '.tpv{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;transform:scaleX(-1)}' +
    '.tpw{touch-action:none;cursor:grab;position:absolute;left:0;right:0;top:0;height:100%;overflow:hidden;padding:0 7vw}' +
    '.tp:not(.tpc) .tpw{-webkit-mask-image:linear-gradient(transparent,#000 10%,#000 76%,transparent 88%);mask-image:linear-gradient(transparent,#000 10%,#000 76%,transparent 88%)}' +
    '.tpc .tpw{height:44%;background:linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.55) 80%,rgba(0,0,0,0));-webkit-mask-image:linear-gradient(#000 82%,transparent)}' +
    '.tpt{padding-top:30vh;font:800 44px/1.3 Montserrat,system-ui,sans-serif;text-align:center;will-change:transform}.tpc .tpt{padding-top:12vh}' +
    '.tpt p{margin:0 0 .25em}.tpt p.gap{height:.8em}.tpt p.end{color:#F3DC97;font-size:.6em;margin-top:1em}' +
    '.tpm{position:absolute;left:0;right:0;top:30vh;height:3px;background:rgba(243,220,151,.35);pointer-events:none}.tpc .tpm{top:12vh}@media (min-width:820px) and (min-aspect-ratio:5/4){.tpc .tpw{left:50%;right:auto;width:min(440px,34vw);transform:translateX(-50%);padding:0 18px;height:38%;border-radius:0 0 22px 22px;background:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.45) 80%,rgba(0,0,0,0))}.tpc .tpt{padding-top:9vh;line-height:1.25}.tpc .tpm{top:11.4vh}}' +
    '.tpn{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 30vw Montserrat,system-ui,sans-serif;color:#F3DC97;text-shadow:0 4px 30px #000;pointer-events:none}' +
    '.tptip{position:absolute;left:14px;right:14px;top:calc(44% + 20px);background:rgba(0,0,0,.75);color:#fff;font:700 14px Montserrat,system-ui,sans-serif;padding:10px 12px;border-radius:12px;text-align:center}.tpstart{position:absolute;left:50%;top:62%;transform:translateX(-50%);background:#F3DC97;color:#0B1F3A;border:0;border-radius:24px;padding:12px 20px;font:800 16px Montserrat,system-ui,sans-serif}' +
    '.tpz{flex-basis:100%;display:flex;justify-content:center;gap:4px;align-items:center;flex-wrap:wrap}@media(max-width:420px){.tpzv{display:none}}.tpb .tpz button{min-width:32px;height:34px;border-radius:17px;border:0;padding:0 7px;background:rgba(255,255,255,.14);color:#fff;font:800 13px Montserrat,system-ui,sans-serif}.tpb .tpz button.on{background:#F3DC97;color:#0B1F3A}.tpzv{color:#fff;font:700 12px Montserrat,system-ui,sans-serif;min-width:34px;text-align:center}' +
    '.tpring{position:absolute;inset:0;pointer-events:none;border:26px solid #fff6ea;box-shadow:inset 0 0 60px 30px rgba(255,246,234,.9);border-radius:28px}' +
    '.tpfx{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 190px);background:rgba(8,20,42,.92);border:1px solid rgba(243,220,151,.4);border-radius:18px;padding:10px 12px;color:#fff;font:700 13px Montserrat,system-ui,sans-serif;display:flex;flex-direction:column;gap:8px}.tpfx span{display:flex;flex-wrap:wrap;gap:6px}.tpfx button{height:34px;border-radius:17px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:#fff;font:800 13px Montserrat,system-ui,sans-serif;padding:0 12px}.tpfx button.on{background:#F3DC97;color:#0B1F3A}.tpfx label{display:flex;gap:10px;align-items:center}.tpfx input{flex:1}.tpb .tpz button.on{background:#F3DC97;color:#0B1F3A}' +
    '.tppart{position:absolute;top:calc(env(safe-area-inset-top) + 8px);left:10px;z-index:3;background:rgba(8,20,42,.85);border:1px solid rgba(243,220,151,.5);color:#F3DC97;border-radius:18px;padding:7px 12px;font:800 13px Montserrat,system-ui,sans-serif}' +
    '.tpmenu{position:absolute;top:calc(env(safe-area-inset-top) + 48px);left:10px;right:10px;z-index:5;background:rgba(8,20,42,.97);border:1px solid rgba(243,220,151,.4);border-radius:16px;padding:6px;display:flex;flex-direction:column;gap:4px}.tpmenu button{text-align:left;background:transparent;border:0;color:#fff;font:700 14px Montserrat,system-ui,sans-serif;padding:10px;border-radius:10px}.tpmenu button.on{background:#F3DC97;color:#0B1F3A}' +
    '.tppan{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 190px);z-index:4;max-height:46vh;overflow:auto;background:rgba(8,20,42,.94);border:1px solid rgba(243,220,151,.4);border-radius:18px;padding:10px 12px;color:#fff;font:700 13px Montserrat,system-ui,sans-serif;display:flex;flex-direction:column;gap:8px}.tppan[hidden]{display:none}.tppan span{display:flex;flex-wrap:wrap;gap:6px}.tppan small{color:#AFC0D8;font-weight:600}.tppan button{min-height:34px;border-radius:17px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:#fff;font:800 13px Montserrat,system-ui,sans-serif;padding:4px 12px;display:inline-flex;align-items:center;gap:6px}.tppan button.on{background:#F3DC97;color:#0B1F3A}.tppan button img{width:22px;height:38px;object-fit:cover;border-radius:5px}.tppan button i{font-style:normal;opacity:.7;padding-left:4px}.tppan label{display:flex;gap:10px;align-items:center}.tppan input[type=range]{flex:1}' +
    '.tpgrid{position:absolute;pointer-events:none;z-index:1}.tpgrid i{position:absolute;background:rgba(255,255,255,.28)}.tpgrid .l1,.tpgrid .l2{top:0;bottom:0;width:1px}.tpgrid .l1{left:33.3%}.tpgrid .l2{left:66.6%}.tpgrid .h1,.tpgrid .h2{left:0;right:0;height:1px}.tpgrid .h1{top:33.3%}.tpgrid .h2{top:66.6%}' +
    '.tpgrid em{position:absolute;font:700 11px Montserrat,system-ui,sans-serif;color:#fff;font-style:normal;display:flex;align-items:center;justify-content:center;text-align:center;background:rgba(255,60,90,.22);border:1px dashed rgba(255,120,140,.8)}.tpgrid .ztop{left:0;right:0;top:0;height:8%}.tpgrid .zright{right:0;top:52%;width:15%;height:36%;writing-mode:vertical-rl}.tpgrid .zbot{left:0;right:15%;bottom:0;height:17%}' +
    '.tpload{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 10px);transform:translateX(-50%);background:rgba(8,20,42,.9);color:#F3DC97;font:700 13px Montserrat,system-ui,sans-serif;padding:6px 12px;border-radius:16px;z-index:3}' +
    '.tprec{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:14px;background:#e11;color:#fff;font:800 14px Montserrat,system-ui,sans-serif;padding:6px 10px;border-radius:20px}' +
    '.tpb{position:absolute;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;padding:12px 10px calc(env(safe-area-inset-bottom) + 12px);background:linear-gradient(transparent,rgba(0,0,0,.85) 30%)}' +
    '.tpb button{min-width:44px;height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;font:800 15px Montserrat,system-ui,sans-serif;padding:0 12px;cursor:pointer}' +
    '.tpt span{transition:color .2s}.tpt span.rd{color:rgba(255,255,255,.4)}.tpt span.now{color:#F3DC97;text-shadow:0 0 18px rgba(243,220,151,.6)}.tpt span.nx{color:#fff;text-decoration:underline;text-decoration-color:rgba(243,220,151,.7);text-underline-offset:6px}' +
    '.tpcam{position:absolute;left:0;right:0;top:55%;text-align:center;font:700 16px Montserrat,system-ui,sans-serif;color:#fff;padding:0 20px}' +
    '.tphd{position:absolute;left:14px;right:14px;top:calc(44% + 14px);font:600 12px system-ui;color:rgba(255,255,255,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}' + '.tpvu{position:absolute;left:14px;right:14px;top:calc(44% + 6px);height:5px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden}.tpvu i{display:block;height:100%;width:0;background:#888;transition:width .08s}.tpvu.on i{background:#3ce6d2}' +
    '.tpb button.wide{font-size:13px}' +
    '.tpb button.big{background:#F3DC97;color:#0B1F3A;min-width:110px}.tpc .tpb button.big{background:#e11;color:#fff}.tps{min-width:30px;text-align:center;font-weight:800}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.REELS = { render: render, init: init };
})();
