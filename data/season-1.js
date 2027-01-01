// HOW TO ADD AN EPISODE: copy one { ... } block, give it a new id, edit the text.
// scenes: [picture, words]   Words: **double stars** make a key word glow.
// quiz:   [question, CORRECT answer, wrong, wrong, wrong, why, 1 if must-know]
// Never change an id or reorder quiz lines after release: your progress is saved against them.
export default {
  id: 's1', title: 'The Girl with the Bisikleta', about: 'The license journey, from zero',
  items: [
    { id: 'letter', title: "Lolo's Last Letter", hook: 'A key. A letter. Thirty days.', level: 'Good to know', link: 'guide', video: 'how to get LTO motorcycle license step by step Philippines',
      scenes: [
        ['parked:Lolo’s motor', 'Tara only knows how to ride a bisikleta. Then her Lolo leaves her a motor, and a note: “Ride it to the sea. But do it **legally**.”'],
        ['path:0', 'There are **five gates**: a theory course, a student permit, a practical course, the LTO exams, then the license. No skipping.'],
        ['path:1', 'Gate one is the **TDC**, the Theoretical Driving Course: **15 hours** on rules and road safety. It ends with a test, and you need 80%. This app is practice. The certificate comes only from an **LTO-accredited school** or LTO.'],
        ['path:2', 'The TDC unlocks the **student permit**. You must hold that permit for **at least one month** before you can apply for a license.'],
        ['say:migs:One month is the waiting time. Use it.', 'This is Kuya Migs, the strictest instructor in town. So finish the TDC **early**, because the one-month clock starts only when you have the permit.'],
      ],
      remember: ['TDC, permit, PDC, exams, license. In that order.', 'TDC is 15 hours.', 'Hold the student permit at least one month.'],
      quiz: [
        ['Which comes first for a brand-new rider?', 'Theoretical Driving Course', 'Practical driving test', 'Non-professional license', 'Practical Driving Course', 'The TDC certificate is needed before you can get a student permit.', 1],
        ['How long is the Theoretical Driving Course?', '15 hours', '8 hours', '4 hours', '30 hours', 'TDC is 15 hours. The practical course is at least 8.', 1],
        ['How long must you hold a student permit before applying for a non-pro license?', 'At least one month', 'At least one week', 'At least six months', 'No waiting time', 'Six months is for going professional. Non-pro needs at least one month.', 1],
      ] },
    { id: 'permit', title: 'Permit First, Puso Later', hook: 'The motor is right there. She is not allowed to touch the road.', level: 'Must know', link: 'ltms', video: 'LTO student permit requirements 2026 Philippines',
      scenes: [
        ['card:student', 'A **student permit** lets you practice. It is not a license. You can get one from age **16**, and it is valid for **one year**.'],
        ['list:TDC certificate,Medical certificate,PSA birth certificate,Valid ID,LTMS account', 'Bring these. The medical must come from an **LTO-accredited clinic**. Make your free LTMS account online before you go.'],
        ['big:₱250|permit fee, plus a small computer fee', 'The permit is about **₱250**, or roughly ₱318 with the computer fee. Anyone asking for thousands “para mabilis” is a **fixer**. Walk away.'],
        ['duo:Just to the sari-sari store?|No.', 'With a student permit you must be **accompanied by a licensed rider**. Alone is illegal, even on a quiet street.'],
        ['ride:boy', 'Boy Singit rides with no license at all. The fine is **₱3,000**, and he is barred from getting a license for **one year**. Not cool. Expensive.'],
      ],
      remember: ['Student permit: age 16 and up, valid one year.', 'Never ride alone on a student permit.', 'No valid license: ₱3,000 and a one-year ban from getting one.'],
      quiz: [
        ['You have a student permit. Can you ride alone to the corner store?', 'No, a licensed rider must accompany you', 'Yes, if you wear a helmet', 'Yes, if it is under 1 km', 'Yes, but only in daytime', 'A student driver must always be accompanied by a licensed one.', 1],
        ['How long is a student permit valid?', 'One year', 'One month', 'Six months', 'Five years', 'It is valid for one year from the date it was issued.'],
        ['What is the penalty for driving without a valid license?', '₱3,000 and a one-year ban from getting a license', '₱500 and a warning', '₱1,000 only', '₱2,000 and a seminar', 'The one-year disqualification hurts more than the fine.', 1],
      ] },
    { id: 'eight', title: 'The Eight Hours', hook: 'He said eight hours. He did not say they would be easy.', level: 'Good to know', link: 'caps', video: 'practical driving course motorcycle Philippines PDC what to expect',
      scenes: [
        ['path:3', 'Next is the **PDC**, the Practical Driving Course. At least **8 hours** on an actual motor with an instructor.'],
        ['big:₱2,500|the most a motorcycle PDC should cost', 'LTO set a maximum: **₱1,000** for TDC and **₱2,500** for motorcycle PDC. LTO’s own Driver’s Education Centers may offer it **free**. Ask first.'],
        ['path:4', 'Then the LTO exams. First a **theory exam** on a computer. Then a **practical exam** on a motor.'],
        ['path:5', 'Pass both and you get the **non-professional license**, for private riding. Minimum age **17**. It is valid **five years**, or ten on renewal with a clean record.'],
        ['duo:So the license is the finish line?|It is the starting line.', 'Delivery or habal-habal for pay? That needs a **professional** license. Non-pro is for personal trips only.'],
      ],
      remember: ['PDC is at least 8 hours.', 'Non-pro is for personal use. Riding for pay needs pro.', 'Clean record: your renewal can be valid for 10 years.'],
      quiz: [
        ['How many hours is the Practical Driving Course, at minimum?', '8 hours', '4 hours', '15 hours', '24 hours', 'PDC is at least 8 hours. Do not mix it up with the 15-hour TDC.', 1],
        ['You want to earn money delivering parcels on your motor. Which license?', 'Professional', 'Non-professional', 'Student permit', 'Conductor', 'Driving for hire or pay needs a professional license.', 1],
        ['What lets you get a 10-year license on renewal?', 'No traffic violations', 'Paying double', 'Being over 30', 'Owning two vehicles', 'RA 10930 rewards drivers with a clean record.'],
      ] },
    { test: 't1', title: 'The First Trial', hook: 'Kuya Migs slides a paper across the table.' },
    { id: 'codes', title: 'One Letter Changes Everything', hook: 'The license is real. The letter on it is wrong.', level: 'Must know', link: 'manual', video: 'LTO DL codes explained A A1 B B1 B2',
      scenes: [
        ['card:codes', 'A license has **DL codes**. They say which vehicles you may drive. Riding outside your code is a violation, even with a real license.'],
        ['big:A|motorcycles', 'Your goal is code **A**: two-wheeled motorcycles, gas or electric.'],
        ['vs:A1;tricycle;sidecar|B;cars;SUVs', '**A1** is for tricycles and sidecars. **B** is for passenger cars. You will add B later, when you move to an electric car.'],
        ['vs:AT;scooter;no clutch|MT;clutch lever;gears', 'The card also shows clutch type. **AT** means automatic only. Test on **manual** and you can ride both. Test on a scooter and you may be limited to automatic.'],
      ],
      remember: ['Code A is for motorcycles.', 'Code B is for cars, and it covers electric cars too.', 'AT means automatic only. MT covers both.'],
      quiz: [
        ['Which DL code do you need for a two-wheeled motorcycle?', 'A', 'B', 'A1', 'C', 'A is for motorcycles. A1 adds the tricycle or sidecar type.', 1],
        ['Your license says A with automatic only. Can you ride a clutch motorcycle?', 'No, that needs manual', 'Yes, same code', 'Yes, on local roads', 'Only with a backrider', 'The clutch condition matters as much as the letter.'],
        ['Later you want to drive a car. Which code will you add?', 'B', 'A1', 'D', 'CE', 'B covers ordinary passenger cars.'],
      ] },
    { id: 'papers', title: 'Papers, Please', hook: 'Red and blue lights. Her hands start to shake.', level: 'Must know', link: 'fines', video: 'LTO checkpoint what documents to show motorcycle OR CR',
      scenes: [
        ['docs', 'A checkpoint. Breathe. Carry three things on every ride: your **license**, the **OR** and the **CR** of the motor.'],
        ['vs:CR;proof of;registration|OR;proof you;paid this year', '**CR** is the Certificate of Registration. **OR** is the Official Receipt that shows registration is **paid and current**.'],
        ['big:₱1,000|for leaving any of them at home', 'You have them but left them at home? Still a violation: **₱1,000**.'],
        ['big:₱10,000|for an unregistered motor', 'Riding an **unregistered** motor costs **₱10,000** and it can be impounded. To register you also need **CTPL**, the insurance that covers people you might hurt.'],
        ['list:Slow down early,Signal and pull over,Engine off,Hands visible,Stay polite', 'If you are flagged down, do this in order. Ask calmly what the violation is. **Never run** from a checkpoint.'],
      ],
      remember: ['Always carry license, OR and CR.', 'Unregistered motor: ₱10,000.', 'CTPL insurance covers injuries to other people.'],
      quiz: [
        ['Which documents must you carry on every ride?', 'License, OR and CR', 'License only', 'OR only', 'License and birth certificate', 'License for you, OR and CR for the motor.', 1],
        ['What does CTPL insurance cover?', 'Injury or death of other people', 'Theft of your motor', 'Scratches on your motor', 'Your phone', 'It is third-party liability. It protects the people you might hit.'],
        ['How much is the fine for an unregistered motorcycle?', '₱10,000', '₱1,000', '₱500', '₱3,000', 'It is one of the largest common fines. Check your expiry date.'],
      ] },
    { id: 'bike', title: 'What the Bisikleta Taught You', hook: '“You already know more than you think,” he says. First smile.', level: 'Good to know', link: 'safety', video: 'first time riding motorcycle if you know how to ride a bicycle',
      scenes: [
        ['ride:bike', 'Good news. You already have **balance**. You already know that you go where you **look**. That is half of riding.'],
        ['vs:Bisikleta;15 kg;you push it|Motor;100+ kg;engine pulls', 'What changes is **weight**. A motor is over 100 kilos. If it tips too far, do not try to save it with your leg.'],
        ['hands:scooter:throttle', 'You no longer pedal. Your **right hand** makes it go. Twist toward you for power, roll away to stop power. **Gently**, always.'],
        ['say:migs:Panic makes hands squeeze.', 'The classic beginner crash: you get scared, grip hard, and twist the throttle by accident. Keep your **wrist low** and cover the brake.'],
        ['list:Look far ahead,Elbows loose,Knees in,Wrist low,Two feet up', 'Bike habits to drop: one-hand riding, sneaking up sidewalks, going against traffic. On a motor these are **violations**.'],
      ],
      remember: ['You go where you look.', 'Throttle is the right hand. Be gentle.', 'Keep your wrist low so you never twist by accident.'],
      quiz: [
        ['Where should you look when turning a motor?', 'Where you want to go', 'At the front wheel', 'At the ground', 'At your mirrors', 'The bike follows your eyes, same as a bicycle.', 1],
        ['Which hand controls the throttle?', 'Right hand', 'Left hand', 'Either hand', 'Neither, it is a pedal', 'Right hand: throttle and front brake.', 1],
        ['A beginner suddenly speeds up when scared. Most likely cause?', 'Gripping and twisting the throttle', 'Low fuel', 'Soft tires', 'Wrong gear', 'Keep the wrist low and relaxed so panic does not add power.'],
      ] },
    { test: 't2', title: 'Checkpoint: Papers and Promises', hook: 'The officer has questions. So does Kuya Migs.' },
  ],
};
