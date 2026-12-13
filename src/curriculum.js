// Maple Math Quest - Canadian Curriculum (Ontario 2020 Grade 3 & Grade 4)
// Shared curriculum data, interactive practice items, and gated knowledge checks.
// Every level requires 80% (4/5) on its Knowledge Check to unlock the next level.

export const PASS_THRESHOLD = 0.8;

export const GRADES = [
  {
    id: 'grade3',
    title: 'Grade 3',
    subtitle: 'Ontario Curriculum (2020)',
    badge: 'Ages 8–9',
    mascot: '🦫',
    themeColor: '#D62828',
    accentColor: '#F77F00',
    levels: [
      {
        id: 'g3-l1',
        number: 1,
        title: 'Place Value Pinewoods',
        strand: 'Number (B1)',
        outcome: 'Read, represent, compose, and round whole numbers up to 1,000.',
        icon: '🌲',
        lessonCards: [
          {
            title: 'Hundreds, Tens, and Ones',
            body: 'Every digit in a 3-digit number has a place value. In 462, the 4 means 400 (4 hundreds), the 6 means 60 (6 tens), and the 2 means 2 ones.',
            visual: { type: 'placeValue', hundreds: 4, tens: 6, ones: 2 },
            tip: 'Say the number out loud: four hundred sixty-two!'
          },
          {
            title: 'Rounding to the Nearest 10 or 100',
            body: 'Look at the digit to the right. If it is 0, 1, 2, 3, or 4, round down. If it is 5, 6, 7, 8, or 9, round up! For example, 378 rounds to 380 (nearest ten) and 400 (nearest hundred).',
            visual: { type: 'numberLine', min: 300, max: 400, value: 378, target: 400 },
            tip: 'Five or more, raise the score. Four or less, let it rest!'
          }
        ],
        practice: [
          {
            id: 'g3-l1-p1',
            prompt: 'What is the value of the digit 7 in 745?',
            options: ['7', '70', '700', '7,000'],
            answerIndex: 2,
            hint: 'Count the places from the right: ones (5), tens (4), hundreds (7).',
            explanation: 'The 7 is in the hundreds place, so its value is 700.',
            visual: { type: 'placeValue', hundreds: 7, tens: 4, ones: 5 }
          },
          {
            id: 'g3-l1-p2',
            prompt: 'Which number is composed of 5 hundreds, 0 tens, and 8 ones?',
            options: ['58', '508', '580', '805'],
            answerIndex: 1,
            hint: 'Keep a 0 in the tens place so the 5 stays in the hundreds place.',
            explanation: '500 + 0 + 8 = 508.'
          },
          {
            id: 'g3-l1-p3',
            prompt: 'Round 264 to the nearest ten.',
            options: ['200', '260', '270', '300'],
            answerIndex: 1,
            hint: 'Look at the ones digit (4). Is 4 less than 5?',
            explanation: 'Because the ones digit is 4, we round down to 260.',
            visual: { type: 'numberLine', min: 250, max: 280, value: 264, target: 260 }
          }
        ],
        quiz: [
          {
            id: 'g3-l1-q1',
            prompt: 'What is the value of the digit 6 in 369?',
            options: ['6', '60', '600', '69'],
            answerIndex: 1,
            explanation: 'The 6 is in the tens place, so its value is 60.'
          },
          {
            id: 'g3-l1-q2',
            prompt: 'Which number is greater than 689 and less than 705?',
            options: ['680', '694', '710', '689'],
            answerIndex: 1,
            explanation: '694 sits between 689 and 705.'
          },
          {
            id: 'g3-l1-q3',
            prompt: 'Round 485 to the nearest hundred.',
            options: ['400', '480', '490', '500'],
            answerIndex: 3,
            explanation: 'The tens digit is 8, which is 5 or more, so 485 rounds up to 500.'
          },
          {
            id: 'g3-l1-q4',
            prompt: 'What is 800 + 30 + 7 in standard form?',
            options: ['837', '873', '387', '8,037'],
            answerIndex: 0,
            explanation: '8 hundreds, 3 tens, and 7 ones make 837.'
          },
          {
            id: 'g3-l1-q5',
            prompt: 'A Maple Leafs fan counted 990 hockey cards and got 10 more. How many cards do they have now?',
            options: ['991', '1,000', '1,010', '980'],
            answerIndex: 1,
            explanation: '990 + 10 = 1,000.'
          }
        ]
      },
      {
        id: 'g3-l2',
        number: 2,
        title: 'Addition & Subtraction Trail',
        strand: 'Number (B2)',
        outcome: 'Add and subtract whole numbers up to 1,000 using mental math and regrouping.',
        icon: '🥾',
        lessonCards: [
          {
            title: 'Friendly Numbers Strategy',
            body: 'Break numbers apart into hundreds, tens, and ones. To solve 245 + 132, add 200+100 = 300, 40+30 = 70, and 5+2 = 7. Put them together: 377!',
            visual: { type: 'equationBox', left: '245 + 132', right: '300 + 70 + 7 = 377' },
            tip: 'Adding hundreds, tens, and ones separately makes big numbers easy.'
          },
          {
            title: 'Checking Subtraction with Addition',
            body: 'Subtraction and addition are opposites. If 520 - 180 = 340, you can check your answer by adding 340 + 180 to make sure it equals 520.',
            visual: { type: 'equationBox', left: '520 - 180 = 340', right: 'Check: 340 + 180 = 520' },
            tip: 'Always check if your answer makes sense!'
          }
        ],
        practice: [
          {
            id: 'g3-l2-p1',
            prompt: 'Solve: 324 + 155',
            options: ['479', '469', '489', '579'],
            answerIndex: 0,
            hint: 'Add 300+100, then 20+50, then 4+5.',
            explanation: '300+100=400, 20+50=70, 4+5=9. Total = 479.'
          },
          {
            id: 'g3-l2-p2',
            prompt: 'Solve: 460 - 125',
            options: ['345', '335', '325', '355'],
            answerIndex: 1,
            hint: 'Subtract 100 to get 360, subtract 20 to get 340, then subtract 5.',
            explanation: '460 - 100 = 360, 360 - 20 = 340, 340 - 5 = 335.'
          },
          {
            id: 'g3-l2-p3',
            prompt: 'An Ottawa school collected 278 cans on Monday and 146 cans on Tuesday. How many cans in total?',
            options: ['414', '424', '324', '434'],
            answerIndex: 1,
            hint: '8 + 6 = 14, so remember to regroup 1 ten!',
            explanation: '278 + 146 = 424 cans.'
          }
        ],
        quiz: [
          {
            id: 'g3-l2-q1',
            prompt: 'What is 438 + 251?',
            options: ['679', '689', '699', '589'],
            answerIndex: 1,
            explanation: '438 + 251 = 689.'
          },
          {
            id: 'g3-l2-q2',
            prompt: 'What is 600 - 245?',
            options: ['345', '355', '365', '455'],
            answerIndex: 1,
            explanation: '600 - 200 = 400; 400 - 45 = 355.'
          },
          {
            id: 'g3-l2-q3',
            prompt: 'A trail in Banff is 512 metres long. Maya walked 287 metres. How many metres are left?',
            options: ['225', '235', '325', '215'],
            answerIndex: 0,
            explanation: '512 - 287 = 225 metres.'
          },
          {
            id: 'g3-l2-q4',
            prompt: 'Solve: 367 + 278',
            options: ['635', '645', '545', '655'],
            answerIndex: 1,
            explanation: '367 + 278 = 645.'
          },
          {
            id: 'g3-l2-q5',
            prompt: 'Which addition fact checks 740 - 315 = 425?',
            options: ['740 + 315 = 425', '425 + 315 = 740', '425 + 740 = 315', '315 + 315 = 630'],
            answerIndex: 1,
            explanation: 'Adding the difference (425) and the subtracted number (315) gives 740.'
          }
        ]
      },
      {
        id: 'g3-l3',
        number: 3,
        title: 'Multiplication & Division Camp',
        strand: 'Number (B2)',
        outcome: 'Recall multiplication facts of 2, 5, and 10, and multiply/divide up to 7 × 7 using arrays and equal groups.',
        icon: '⛺',
        lessonCards: [
          {
            title: 'Arrays Show Equal Groups',
            body: 'An array arranges objects in equal rows and columns. 4 rows of 6 maple leaves equals 4 × 6 = 24 leaves.',
            visual: { type: 'array', rows: 4, cols: 6, icon: '🍁' },
            tip: 'Multiplication is fast repeated addition: 6 + 6 + 6 + 6 = 24!'
          },
          {
            title: 'Fair Sharing is Division',
            body: 'Division splits a total into equal groups. If 24 berries are shared equally among 4 bears, each bear gets 24 ÷ 4 = 6 berries.',
            visual: { type: 'equationBox', left: '4 × 6 = 24', right: '24 ÷ 4 = 6' },
            tip: 'Use your multiplication facts to solve division!'
          }
        ],
        practice: [
          {
            id: 'g3-l3-p1',
            prompt: 'How many maple leaves are in an array with 3 rows of 7?',
            options: ['10', '18', '21', '24'],
            answerIndex: 2,
            hint: 'Count by 7 three times: 7, 14, ...',
            explanation: '3 × 7 = 21 maple leaves.',
            visual: { type: 'array', rows: 3, cols: 7, icon: '🍁' }
          },
          {
            id: 'g3-l3-p2',
            prompt: '25 hockey pucks are put into 5 equal bags. How many pucks are in each bag?',
            options: ['4', '5', '6', '20'],
            answerIndex: 1,
            hint: 'Think: 5 × ? = 25',
            explanation: '25 ÷ 5 = 5 pucks in each bag.'
          },
          {
            id: 'g3-l3-p3',
            prompt: 'What is 6 × 4?',
            options: ['10', '20', '24', '28'],
            answerIndex: 2,
            hint: 'Double 6 is 12. Double 12 to multiply by 4!',
            explanation: '6 × 4 = 24.'
          }
        ],
        quiz: [
          {
            id: 'g3-l3-q1',
            prompt: 'What is 5 × 7?',
            options: ['30', '35', '40', '12'],
            answerIndex: 1,
            explanation: '5 groups of 7 equals 35.'
          },
          {
            id: 'g3-l3-q2',
            prompt: 'What is 36 ÷ 6?',
            options: ['5', '6', '7', '30'],
            answerIndex: 1,
            explanation: '6 × 6 = 36, so 36 ÷ 6 = 6.'
          },
          {
            id: 'g3-l3-q3',
            prompt: 'There are 7 canoes on a lake. Each canoe holds 4 campers. How many campers are there in total?',
            options: ['11', '24', '28', '32'],
            answerIndex: 2,
            explanation: '7 × 4 = 28 campers.'
          },
          {
            id: 'g3-l3-q4',
            prompt: 'Which division equation matches 3 × 8 = 24?',
            options: ['24 ÷ 3 = 8', '8 ÷ 3 = 24', '24 ÷ 6 = 4', '3 ÷ 24 = 8'],
            answerIndex: 0,
            explanation: '24 ÷ 3 = 8 is in the same fact family as 3 × 8 = 24.'
          },
          {
            id: 'g3-l3-q5',
            prompt: 'What is 7 × 7?',
            options: ['42', '48', '49', '56'],
            answerIndex: 2,
            explanation: '7 × 7 = 49.'
          }
        ]
      },
      {
        id: 'g3-l4',
        number: 4,
        title: 'Pattern & Equation Rangers',
        strand: 'Algebra (C1–C2)',
        outcome: 'Identify and extend growing/shrinking patterns and find missing numbers in equations.',
        icon: '🧭',
        lessonCards: [
          {
            title: 'Find the Pattern Rule',
            body: 'Look at how each number changes from one step to the next. In 12, 17, 22, 27, ..., we add 5 each time. The next number is 32!',
            visual: { type: 'pattern', items: ['12', '17', '22', '27', '?'], rule: '+5 each step' },
            tip: 'Check the jump between at least two pairs to be sure of the rule.'
          },
          {
            title: 'Balanced Equations',
            body: 'The equals sign (=) means both sides have the same value, like a balanced seesaw! In 14 + ? = 22, the missing number is 8.',
            visual: { type: 'equationBox', left: '14 + ?', right: '22  (so ? = 8)' },
            tip: 'Both sides of = must always match.'
          }
        ],
        practice: [
          {
            id: 'g3-l4-p1',
            prompt: 'What comes next in the pattern: 8, 14, 20, 26, ___?',
            options: ['30', '32', '34', '36'],
            answerIndex: 1,
            hint: 'How much do we add to get from 8 to 14?',
            explanation: 'The rule is add 6 each time: 26 + 6 = 32.',
            visual: { type: 'pattern', items: ['8', '14', '20', '26', '?'], rule: 'Find the jump!' }
          },
          {
            id: 'g3-l4-p2',
            prompt: 'Find the missing number: 15 + ___ = 24',
            options: ['7', '8', '9', '11'],
            answerIndex: 2,
            hint: 'Count up from 15 to 24.',
            explanation: '15 + 9 = 24.'
          },
          {
            id: 'g3-l4-p3',
            prompt: 'What is the pattern rule for 50, 45, 40, 35, 30?',
            options: ['Start at 50 and add 5', 'Start at 50 and subtract 5', 'Start at 30 and subtract 5', 'Subtract 10 each time'],
            answerIndex: 1,
            hint: 'Are the numbers getting smaller or bigger?',
            explanation: 'The pattern starts at 50 and subtracts 5 each time.'
          }
        ],
        quiz: [
          {
            id: 'g3-l4-q1',
            prompt: 'What is the next number in the pattern: 9, 18, 27, 36, ___?',
            options: ['42', '44', '45', '48'],
            answerIndex: 2,
            explanation: 'The pattern adds 9 each time: 36 + 9 = 45.'
          },
          {
            id: 'g3-l4-q2',
            prompt: 'Find the missing number to balance the equation: 18 + 7 = 20 + ___',
            options: ['3', '5', '7', '15'],
            answerIndex: 1,
            explanation: '18 + 7 = 25, and 20 + 5 = 25.'
          },
          {
            id: 'g3-l4-q3',
            prompt: 'What comes next: 100, 92, 84, 76, ___?',
            options: ['66', '68', '70', '72'],
            answerIndex: 1,
            explanation: 'The rule is subtract 8 each time: 76 - 8 = 68.'
          },
          {
            id: 'g3-l4-q4',
            prompt: 'Solve for the missing number: ___ × 4 = 28',
            options: ['6', '7', '8', '9'],
            answerIndex: 1,
            explanation: '7 × 4 = 28.'
          },
          {
            id: 'g3-l4-q5',
            prompt: 'Which equation is TRUE?',
            options: ['12 + 6 = 20 - 3', '15 + 5 = 30 - 10', '9 + 8 = 10 + 6', '14 - 5 = 4 + 4'],
            answerIndex: 1,
            explanation: '15 + 5 = 20 and 30 - 10 = 20, so both sides are equal.'
          }
        ]
      },
      {
        id: 'g3-l5',
        number: 5,
        title: 'Metric & Shape Builders',
        strand: 'Spatial Sense (E1–E2)',
        outcome: 'Identify 3D prisms/pyramids, measure perimeter and area, and use Canadian metric units (cm, m, km, g, kg, mL, L).',
        icon: '📐',
        lessonCards: [
          {
            title: 'Perimeter vs. Area',
            body: 'Perimeter is the distance AROUND a shape (add all sides). Area is the space INSIDE a shape (count the square units).',
            visual: { type: 'rectangle', width: 5, height: 3, unit: 'cm' },
            tip: 'Perimeter = 5 + 3 + 5 + 3 = 16 cm. Area = 5 × 3 = 15 square cm!'
          },
          {
            title: 'Canadian Metric Units',
            body: 'In Canada we use the metric system: centimetres (cm) for a pencil, metres (m) for a classroom, kilometres (km) for a highway, grams (g) and kilograms (kg) for mass, and litres (L) for liquids.',
            visual: { type: 'metricTable' },
            tip: '1 metre = 100 centimetres. 1 kilometre = 1,000 metres!'
          }
        ],
        practice: [
          {
            id: 'g3-l5-p1',
            prompt: 'What is the perimeter of a rectangle with sides 6 cm, 4 cm, 6 cm, and 4 cm?',
            options: ['10 cm', '20 cm', '24 cm', '16 cm'],
            answerIndex: 1,
            hint: 'Add all four sides together.',
            explanation: '6 + 4 + 6 + 4 = 20 cm.',
            visual: { type: 'rectangle', width: 6, height: 4, unit: 'cm' }
          },
          {
            id: 'g3-l5-p2',
            prompt: 'Which metric unit is best to measure the distance from Toronto to Montreal?',
            options: ['Millimetres (mm)', 'Centimetres (cm)', 'Metres (m)', 'Kilometres (km)'],
            answerIndex: 3,
            hint: 'Think of highway road signs in Canada!',
            explanation: 'Long distances between cities are measured in kilometres (km).'
          },
          {
            id: 'g3-l5-p3',
            prompt: 'How many faces does a cube have?',
            options: ['4', '6', '8', '12'],
            answerIndex: 1,
            hint: 'Think of a number die (top, bottom, and 4 sides).',
            explanation: 'A cube has 6 flat square faces.'
          }
        ],
        quiz: [
          {
            id: 'g3-l5-q1',
            prompt: 'A square garden has sides that are each 5 m long. What is its perimeter?',
            options: ['10 m', '15 m', '20 m', '25 m'],
            answerIndex: 2,
            explanation: 'A square has 4 equal sides: 5 + 5 + 5 + 5 = 20 m.'
          },
          {
            id: 'g3-l5-q2',
            prompt: 'How many centimetres are in 3 metres?',
            options: ['30 cm', '100 cm', '300 cm', '3,000 cm'],
            answerIndex: 2,
            explanation: '1 m = 100 cm, so 3 m = 300 cm.'
          },
          {
            id: 'g3-l5-q3',
            prompt: 'Which unit is best to measure the mass of a big golden retriever dog?',
            options: ['Grams (g)', 'Kilograms (kg)', 'Litres (L)', 'Centimetres (cm)'],
            answerIndex: 1,
            explanation: 'Heavy objects like pets or people are measured in kilograms (kg).'
          },
          {
            id: 'g3-l5-q4',
            prompt: 'A rectangular skating rink is 4 units wide and 5 units long. What is its area?',
            options: ['9 square units', '18 square units', '20 square units', '25 square units'],
            answerIndex: 2,
            explanation: 'Area = 4 × 5 = 20 square units.'
          },
          {
            id: 'g3-l5-q5',
            prompt: 'Which 3D shape has 2 circular flat faces and 1 curved surface, like a soup can?',
            options: ['Cone', 'Sphere', 'Cylinder', 'Rectangular prism'],
            answerIndex: 2,
            explanation: 'A cylinder has 2 circular faces and 1 curved surface.'
          }
        ]
      },
      {
        id: 'g3-l6',
        number: 6,
        title: 'Loonie & Toonie Market',
        strand: 'Financial Literacy & Data (F1, D1–D2)',
        outcome: 'Estimate and make change with Canadian coins and bills, read bar graphs, and describe probability.',
        icon: '🪙',
        lessonCards: [
          {
            title: 'Canadian Coins & Bills',
            body: 'Canada uses nickels (5¢), dimes (10¢), quarters (25¢), loonies ($1), and toonies ($2). Remember: Canada no longer uses 1¢ pennies!',
            visual: { type: 'coins', coins: ['toonie', 'loonie', 'quarter', 'dime', 'nickel'] },
            tip: '4 quarters = 1 loonie ($1). 2 loonies = 1 toonie ($2).'
          },
          {
            title: 'Reading Bar Graphs & Probability',
            body: 'Bar graphs help compare survey results quickly. Probability describes how likely an event is: impossible, unlikely, equally likely, likely, or certain.',
            visual: { type: 'barChart', labels: ['Hockey', 'Soccer', 'Skating'], values: [8, 5, 6] },
            tip: 'Always check the scale on the side of a bar graph!'
          }
        ],
        practice: [
          {
            id: 'g3-l6-p1',
            prompt: 'You have 1 toonie, 2 loonies, and 2 quarters. How much money do you have?',
            options: ['$3.50', '$4.25', '$4.50', '$5.50'],
            answerIndex: 2,
            hint: 'Toonie ($2) + 2 Loonies ($2) + 2 Quarters (50¢).',
            explanation: '$2 + $2 + $0.50 = $4.50.',
            visual: { type: 'coins', coins: ['toonie', 'loonie', 'loonie', 'quarter', 'quarter'] }
          },
          {
            id: 'g3-l6-p2',
            prompt: 'A maple muffin costs $3.25. You pay with a $5 bill. How much change should you get?',
            options: ['$1.25', '$1.75', '$2.25', '$2.75'],
            answerIndex: 1,
            hint: 'Count up from $3.25: add 75¢ to reach $4.00, then add $1.00 to reach $5.00.',
            explanation: '$5.00 - $3.25 = $1.75.'
          },
          {
            id: 'g3-l6-p3',
            prompt: 'A bag has 9 red marbles and 1 blue marble. Pulling a red marble without looking is:',
            options: ['Impossible', 'Unlikely', 'Likely', 'Certain'],
            answerIndex: 2,
            hint: 'Almost all the marbles are red, but not every single one.',
            explanation: 'Because 9 out of 10 marbles are red, pulling red is likely (not certain, since 1 is blue).'
          }
        ],
        quiz: [
          {
            id: 'g3-l6-q1',
            prompt: 'How much money is 2 toonies, 1 loonie, and 3 dimes?',
            options: ['$4.30', '$5.30', '$5.15', '$3.30'],
            answerIndex: 1,
            explanation: '2 toonies ($4) + 1 loonie ($1) + 3 dimes ($0.30) = $5.30.'
          },
          {
            id: 'g3-l6-q2',
            prompt: 'Noah buys a storybook for $6.50 and pays with a $10 bill. What is his change?',
            options: ['$3.50', '$4.50', '$3.25', '$2.50'],
            answerIndex: 0,
            explanation: '$10.00 - $6.50 = $3.50.'
          },
          {
            id: 'g3-l6-q3',
            prompt: 'In a class survey, 10 students chose pizza, 6 chose tacos, and 4 chose pasta. How many MORE students chose pizza than pasta?',
            options: ['4', '6', '10', '14'],
            answerIndex: 1,
            explanation: '10 - 4 = 6 more students.'
          },
          {
            id: 'g3-l6-q4',
            prompt: 'If a spinner is split into 4 equal sections all coloured green, landing on green is:',
            options: ['Impossible', 'Unlikely', 'Likely', 'Certain'],
            answerIndex: 3,
            explanation: 'Every section is green, so landing on green is certain.'
          },
          {
            id: 'g3-l6-q5',
            prompt: 'How many quarters make $2.00 (one toonie)?',
            options: ['4 quarters', '6 quarters', '8 quarters', '10 quarters'],
            answerIndex: 2,
            explanation: '4 quarters make $1.00, so 8 quarters make $2.00.'
          }
        ]
      }
    ]
  },
  {
    id: 'grade4',
    title: 'Grade 4',
    subtitle: 'Ontario Curriculum (2020)',
    badge: 'Ages 9–10',
    mascot: '🫎',
    themeColor: '#1D3557',
    accentColor: '#2A9D8F',
    levels: [
      {
        id: 'g4-l1',
        number: 1,
        title: 'Big Numbers & Decimals Peak',
        strand: 'Number (B1)',
        outcome: 'Read, represent, compare, and round whole numbers up to 10,000 and decimal numbers to tenths.',
        icon: '🏔️',
        lessonCards: [
          {
            title: 'Place Value to 10,000',
            body: 'In 7,482, the 7 is in the thousands place (7,000), 4 is in the hundreds (400), 8 is in the tens (80), and 2 is in the ones (2).',
            visual: { type: 'equationBox', left: '7,482', right: '7,000 + 400 + 80 + 2' },
            tip: 'Use a comma or space after the thousands digit to read big numbers cleanly.'
          },
          {
            title: 'Meet Decimal Tenths',
            body: 'When 1 whole is cut into 10 equal parts, each part is 1 tenth (0.1). So 2.4 means 2 wholes and 4 tenths!',
            visual: { type: 'fractionBar', numerator: 4, denominator: 10, label: '0.4 = 4/10' },
            tip: 'Think of dimes: 1 dime is 0.1 of a dollar!'
          }
        ],
        practice: [
          {
            id: 'g4-l1-p1',
            prompt: 'What is the value of the digit 8 in 8,359?',
            options: ['80', '800', '8,000', '80,000'],
            answerIndex: 2,
            hint: 'Count four places from the right: ones, tens, hundreds, thousands.',
            explanation: 'The 8 is in the thousands place, so its value is 8,000.'
          },
          {
            id: 'g4-l1-p2',
            prompt: 'Round 4,630 to the nearest thousand.',
            options: ['4,000', '4,600', '4,700', '5,000'],
            answerIndex: 3,
            hint: 'Look at the hundreds digit (6). Is it 5 or more?',
            explanation: 'The hundreds digit is 6, so 4,630 rounds up to 5,000.'
          },
          {
            id: 'g4-l1-p3',
            prompt: 'Which decimal represents 7 tenths?',
            options: ['0.07', '0.7', '7.0', '7.1'],
            answerIndex: 1,
            hint: 'Tenths is the first place right after the decimal point.',
            explanation: '7 tenths is written as 0.7.',
            visual: { type: 'fractionBar', numerator: 7, denominator: 10, label: '0.7 = 7/10' }
          }
        ],
        quiz: [
          {
            id: 'g4-l1-q1',
            prompt: 'Which number is 6 thousands, 2 hundreds, 0 tens, and 9 ones?',
            options: ['6,290', '6,209', '6,029', '629'],
            answerIndex: 1,
            explanation: '6,000 + 200 + 0 + 9 = 6,209.'
          },
          {
            id: 'g4-l1-q2',
            prompt: 'Round 7,385 to the nearest thousand.',
            options: ['7,000', '7,300', '7,400', '8,000'],
            answerIndex: 0,
            explanation: 'The hundreds digit is 3 (less than 5), so 7,385 rounds down to 7,000.'
          },
          {
            id: 'g4-l1-q3',
            prompt: 'Which decimal is the GREATEST?',
            options: ['3.2', '3.8', '2.9', '3.5'],
            answerIndex: 1,
            explanation: 'Comparing ones first (3 > 2) and then tenths (8 > 5 > 2), 3.8 is greatest.'
          },
          {
            id: 'g4-l1-q4',
            prompt: 'What is 1.4 + 2.3?',
            options: ['3.6', '3.7', '4.7', '3.1'],
            answerIndex: 1,
            explanation: 'Add ones (1+2=3) and tenths (0.4+0.3=0.7) to get 3.7.'
          },
          {
            id: 'g4-l1-q5',
            prompt: 'Round 5.7 to the nearest whole number.',
            options: ['5', '5.5', '6', '7'],
            answerIndex: 2,
            explanation: '7 tenths is 5 tenths or more, so 5.7 rounds up to 6.'
          }
        ]
      },
      {
        id: 'g4-l2',
        number: 2,
        title: 'Multiplication & Division Summit',
        strand: 'Number (B2)',
        outcome: 'Recall facts up to 10 × 10, multiply 2-digit by 1-digit numbers, and divide 2-digit by 1-digit numbers.',
        icon: '⚡',
        lessonCards: [
          {
            title: 'Area Model for 2-Digit Multiplication',
            body: 'Split a 2-digit number into tens and ones! To solve 24 × 3, split 24 into 20 + 4. Then (20 × 3) + (4 × 3) = 60 + 12 = 72.',
            visual: { type: 'equationBox', left: '24 × 3', right: '(20 × 3) + (4 × 3) = 60 + 12 = 72' },
            tip: 'Splitting into tens and ones works for ANY 2-digit number!'
          },
          {
            title: 'Division with Remainders',
            body: 'Sometimes a number does not split evenly. 26 ÷ 4 = 6 with a remainder of 2 (6 R2), because 4 × 6 = 24 and 2 is left over.',
            visual: { type: 'equationBox', left: '26 ÷ 4', right: '6 R2  (4 × 6 = 24, +2 = 26)' },
            tip: 'The remainder must always be smaller than the divisor!'
          }
        ],
        practice: [
          {
            id: 'g4-l2-p1',
            prompt: 'What is 8 × 9?',
            options: ['63', '64', '72', '81'],
            answerIndex: 2,
            hint: 'Try (8 × 10) - 8 = 80 - 8.',
            explanation: '8 × 9 = 72.'
          },
          {
            id: 'g4-l2-p2',
            prompt: 'Solve: 32 × 4',
            options: ['118', '124', '128', '132'],
            answerIndex: 2,
            hint: 'Compute (30 × 4) + (2 × 4).',
            explanation: '30 × 4 = 120 and 2 × 4 = 8. 120 + 8 = 128.'
          },
          {
            id: 'g4-l2-p3',
            prompt: 'What is 29 ÷ 5?',
            options: ['5 R4', '5 R3', '6 R1', '4 R9'],
            answerIndex: 0,
            hint: '5 × 5 = 25. How many are left to reach 29?',
            explanation: '5 × 5 = 25, with 4 left over, so 29 ÷ 5 = 5 R4.'
          }
        ],
        quiz: [
          {
            id: 'g4-l2-q1',
            prompt: 'What is 7 × 8?',
            options: ['54', '56', '63', '48'],
            answerIndex: 1,
            explanation: '7 × 8 = 56.'
          },
          {
            id: 'g4-l2-q2',
            prompt: 'Solve: 43 × 3',
            options: ['119', '126', '129', '139'],
            answerIndex: 2,
            explanation: '(40 × 3) + (3 × 3) = 120 + 9 = 129.'
          },
          {
            id: 'g4-l2-q3',
            prompt: 'What is 84 ÷ 4?',
            options: ['19', '20', '21', '22'],
            answerIndex: 2,
            explanation: '80 ÷ 4 = 20 and 4 ÷ 4 = 1, so 84 ÷ 4 = 21.'
          },
          {
            id: 'g4-l2-q4',
            prompt: 'A Montreal bakery packs 38 croissants into boxes of 6. How many FULL boxes can they make and how many croissants are left over?',
            options: ['6 full boxes, 2 left over', '5 full boxes, 8 left over', '6 full boxes, 4 left over', '7 full boxes, 0 left over'],
            answerIndex: 0,
            explanation: '6 × 6 = 36, and 38 - 36 = 2 left over.'
          },
          {
            id: 'g4-l2-q5',
            prompt: 'Solve: 26 × 5',
            options: ['120', '125', '130', '135'],
            answerIndex: 2,
            explanation: '(20 × 5) + (6 × 5) = 100 + 30 = 130.'
          }
        ]
      },
      {
        id: 'g4-l3',
        number: 3,
        title: 'Fraction & Decimal Bridges',
        strand: 'Number (B1)',
        outcome: 'Compare, order, and identify equivalent fractions and connect fractions to decimal tenths.',
        icon: '🌉',
        lessonCards: [
          {
            title: 'Equivalent Fractions',
            body: 'Equivalent fractions name the exact same amount using different-sized pieces! 1/2 = 2/4 = 4/8 = 5/10.',
            visual: { type: 'fractionBar', numerator: 2, denominator: 4, label: '2/4 is equal to 1/2' },
            tip: 'Multiply or divide both top and bottom by the same number to find equivalent fractions!'
          },
          {
            title: 'Fractions and Tenths',
            body: 'Any fraction with 10 on the bottom can be written as a decimal right away: 3/10 = 0.3, and 1/2 = 5/10 = 0.5.',
            visual: { type: 'fractionBar', numerator: 5, denominator: 10, label: '5/10 = 1/2 = 0.5' },
            tip: 'Half of 10 is 5, so 1/2 is always 0.5!'
          }
        ],
        practice: [
          {
            id: 'g4-l3-p1',
            prompt: 'Which fraction is equivalent to 1/2?',
            options: ['2/6', '3/6', '2/5', '4/6'],
            answerIndex: 1,
            hint: 'Which numerator is exactly half of its denominator?',
            explanation: '3 is half of 6, so 3/6 = 1/2.',
            visual: { type: 'fractionBar', numerator: 3, denominator: 6, label: '3/6' }
          },
          {
            id: 'g4-l3-p2',
            prompt: 'Which fraction is LARGER: 3/4 or 2/4?',
            options: ['3/4', '2/4', 'They are equal', 'Cannot tell'],
            answerIndex: 0,
            hint: 'When denominators match, compare the numerators.',
            explanation: '3 fourths is more than 2 fourths, so 3/4 > 2/4.'
          },
          {
            id: 'g4-l3-p3',
            prompt: 'Write 6/10 as a decimal.',
            options: ['0.06', '0.6', '6.0', '6.1'],
            answerIndex: 1,
            hint: '6 tenths goes in the tenths place right after the decimal point.',
            explanation: '6/10 = 0.6.'
          }
        ],
        quiz: [
          {
            id: 'g4-l3-q1',
            prompt: 'Which fraction is equivalent to 2/3?',
            options: ['3/6', '4/6', '2/6', '4/5'],
            answerIndex: 1,
            explanation: 'Multiply top and bottom by 2: (2×2)/(3×2) = 4/6.'
          },
          {
            id: 'g4-l3-q2',
            prompt: 'Which fraction is equal to 0.5?',
            options: ['1/5', '5/10', '2/5', '1/10'],
            answerIndex: 1,
            explanation: '0.5 means 5 tenths, which is 5/10 (or 1/2).'
          },
          {
            id: 'g4-l3-q3',
            prompt: 'Compare 1/3 and 1/6. Which is GREATER?',
            options: ['1/3', '1/6', 'They are equal', '1/6 is twice as big'],
            answerIndex: 0,
            explanation: 'Cutting a pizza into 3 pieces makes bigger slices than cutting it into 6 pieces, so 1/3 > 1/6.'
          },
          {
            id: 'g4-l3-q4',
            prompt: 'A chocolate bar has 8 equal pieces. Liam eats 6 pieces. What fraction is LEFT?',
            options: ['6/8', '2/8', '3/8', '2/6'],
            answerIndex: 1,
            explanation: '8 - 6 = 2 pieces left out of 8, which is 2/8 (or 1/4).'
          },
          {
            id: 'g4-l3-q5',
            prompt: 'Which list is ordered from LEAST to GREATEST?',
            options: ['0.9, 0.5, 0.2', '0.2, 0.5, 0.9', '0.5, 0.2, 0.9', '0.2, 0.9, 0.5'],
            answerIndex: 1,
            explanation: '2 tenths < 5 tenths < 9 tenths, so 0.2, 0.5, 0.9.'
          }
        ]
      },
      {
        id: 'g4-l4',
        number: 4,
        title: 'Algebra & Pattern Observatory',
        strand: 'Algebra (C1–C2)',
        outcome: 'Use input-output tables, growing patterns, and solve equations with a variable.',
        icon: '🔭',
        lessonCards: [
          {
            title: 'Input-Output Machines',
            body: 'A pattern machine follows a rule! If the rule is "multiply by 3, then add 1", an input of 4 gives 4 × 3 + 1 = 13.',
            visual: { type: 'pattern', items: ['In: 2 → 7', 'In: 3 → 10', 'In: 4 → 13'], rule: '× 3 + 1' },
            tip: 'Test your rule on every row of the table!'
          },
          {
            title: 'Solving with Variables',
            body: 'A letter like n stands for an unknown number. In 4 × n = 36, ask: 4 times what equals 36? So n = 9!',
            visual: { type: 'equationBox', left: '4 × n = 36', right: 'n = 9' },
            tip: 'Plug your answer back in for n to double-check.'
          }
        ],
        practice: [
          {
            id: 'g4-l4-p1',
            prompt: 'Solve for n: n + 17 = 42',
            options: ['23', '25', '27', '59'],
            answerIndex: 1,
            hint: 'Subtract 17 from 42 to find n.',
            explanation: '42 - 17 = 25, so n = 25.'
          },
          {
            id: 'g4-l4-p2',
            prompt: 'A machine rule is "multiply by 4". If the input is 7, what is the output?',
            options: ['11', '24', '28', '32'],
            answerIndex: 2,
            hint: 'Compute 7 × 4.',
            explanation: '7 × 4 = 28.'
          },
          {
            id: 'g4-l4-p3',
            prompt: 'Find the next term in the growing pattern: 3, 6, 12, 24, ___',
            options: ['30', '36', '48', '42'],
            answerIndex: 2,
            hint: 'Look at how each number doubles!',
            explanation: 'Each term is multiplied by 2: 24 × 2 = 48.'
          }
        ],
        quiz: [
          {
            id: 'g4-l4-q1',
            prompt: 'Solve for n: 6 × n = 54',
            options: ['7', '8', '9', '10'],
            answerIndex: 2,
            explanation: '6 × 9 = 54, so n = 9.'
          },
          {
            id: 'g4-l4-q2',
            prompt: 'An input-output rule is "multiply by 2, then add 3". What is the output when the input is 5?',
            options: ['10', '13', '16', '11'],
            answerIndex: 1,
            explanation: '5 × 2 = 10, then 10 + 3 = 13.'
          },
          {
            id: 'g4-l4-q3',
            prompt: 'Solve for y: 60 - y = 24',
            options: ['34', '36', '44', '84'],
            answerIndex: 1,
            explanation: '60 - 36 = 24, so y = 36.'
          },
          {
            id: 'g4-l4-q4',
            prompt: 'Which number makes this inequality TRUE? 25 + ___ > 40',
            options: ['10', '12', '15', '18'],
            answerIndex: 3,
            explanation: '25 + 18 = 43, which is greater than 40. (25 + 15 = 40 is equal, not greater.)'
          },
          {
            id: 'g4-l4-q5',
            prompt: 'In the pattern 5, 11, 17, 23, ..., what is the 6th term?',
            options: ['29', '33', '35', '37'],
            answerIndex: 2,
            explanation: 'Rule is +6: 4th=23, 5th=29, 6th=35.'
          }
        ]
      },
      {
        id: 'g4-l5',
        number: 5,
        title: 'Angles, Area & Metric Lab',
        strand: 'Spatial Sense (E1–E2)',
        outcome: 'Classify angles (acute, right, obtuse), calculate area of rectangles, convert metric units, and solve elapsed time.',
        icon: '📏',
        lessonCards: [
          {
            title: 'Types of Angles',
            body: 'A right angle is an exact square corner (90°). An acute angle is smaller than a right angle (< 90°). An obtuse angle is wider than a right angle (> 90° and < 180°).',
            visual: { type: 'angles' },
            tip: 'Test any angle with the square corner of an index card!'
          },
          {
            title: 'Area Formula & Elapsed Time',
            body: 'Area of a rectangle = length × width. For time, 1 hour = 60 minutes. From 2:15 p.m. to 3:00 p.m. is 45 minutes.',
            visual: { type: 'rectangle', width: 8, height: 4, unit: 'm' },
            tip: '8 m × 4 m = 32 square metres (m²).'
          }
        ],
        practice: [
          {
            id: 'g4-l5-p1',
            prompt: 'An angle that is SMALLER than a right angle (90°) is called:',
            options: ['Acute angle', 'Right angle', 'Obtuse angle', 'Straight angle'],
            answerIndex: 0,
            hint: 'Think "a-cute little angle"!',
            explanation: 'An acute angle measures less than 90°.',
            visual: { type: 'angles' }
          },
          {
            id: 'g4-l5-p2',
            prompt: 'A rectangular patio is 9 m long and 6 m wide. What is its area?',
            options: ['15 m²', '30 m²', '54 m²', '64 m²'],
            answerIndex: 2,
            hint: 'Multiply length × width.',
            explanation: '9 m × 6 m = 54 m².'
          },
          {
            id: 'g4-l5-p3',
            prompt: 'Hockey practice starts at 4:20 p.m. and lasts 50 minutes. What time does it end?',
            options: ['5:00 p.m.', '5:10 p.m.', '5:20 p.m.', '4:70 p.m.'],
            answerIndex: 1,
            hint: 'Add 40 minutes to reach 5:00 p.m., then add the remaining 10 minutes.',
            explanation: '4:20 + 40 min = 5:00; 5:00 + 10 min = 5:10 p.m.'
          }
        ],
        quiz: [
          {
            id: 'g4-l5-q1',
            prompt: 'An angle measures 120°. What type of angle is it?',
            options: ['Acute', 'Right', 'Obtuse', 'Zero'],
            answerIndex: 2,
            explanation: '120° is greater than 90° and less than 180°, so it is obtuse.'
          },
          {
            id: 'g4-l5-q2',
            prompt: 'What is the area of a rectangular poster that is 12 cm long and 5 cm wide?',
            options: ['17 cm²', '34 cm²', '60 cm²', '50 cm²'],
            answerIndex: 2,
            explanation: '12 × 5 = 60 cm².'
          },
          {
            id: 'g4-l5-q3',
            prompt: 'How many millilitres (mL) are in 2 litres (L)?',
            options: ['20 mL', '200 mL', '2,000 mL', '20,000 mL'],
            answerIndex: 2,
            explanation: '1 L = 1,000 mL, so 2 L = 2,000 mL.'
          },
          {
            id: 'g4-l5-q4',
            prompt: 'A movie starts at 1:35 p.m. and ends at 3:05 p.m. How long is the movie?',
            options: ['1 hour 20 minutes', '1 hour 30 minutes', '1 hour 40 minutes', '2 hours 30 minutes'],
            answerIndex: 1,
            explanation: '1:35 to 2:35 is 1 hour; 2:35 to 3:05 is 30 minutes. Total: 1 hour 30 minutes.'
          },
          {
            id: 'g4-l5-q5',
            prompt: 'How many grams are in 4 kilograms?',
            options: ['40 g', '400 g', '4,000 g', '40,000 g'],
            answerIndex: 2,
            explanation: '1 kg = 1,000 g, so 4 kg = 4,000 g.'
          }
        ]
      },
      {
        id: 'g4-l6',
        number: 6,
        title: 'Canadian Budget & Data Lodge',
        strand: 'Financial Literacy & Data (F1, D1–D2)',
        outcome: 'Calculate multi-item totals and change in Canadian dollars, and find mean and median of data sets.',
        icon: '🍁',
        lessonCards: [
          {
            title: 'Multi-Item Canadian Purchases',
            body: 'Estimate first, then add exact amounts! If a toque costs $12.50 and mittens cost $9.25, total = $21.75. Paying with $25 leaves $3.25 in change.',
            visual: { type: 'coins', coins: ['toonie', 'loonie', 'quarter'] },
            tip: 'Line up the decimal points when adding or subtracting dollars and cents.'
          },
          {
            title: 'Mean and Median',
            body: 'The MEAN is the fair-share average (add all numbers, divide by how many). The MEDIAN is the middle number after sorting from least to greatest!',
            visual: { type: 'barChart', labels: ['Mon', 'Tue', 'Wed'], values: [4, 6, 8] },
            tip: 'For 4, 6, 8: Mean = (4+6+8)÷3 = 6, and Median = 6!'
          }
        ],
        practice: [
          {
            id: 'g4-l6-p1',
            prompt: 'You buy a maple syrup bottle for $8.50 and pancakes for $6.25. What is the total cost?',
            options: ['$14.25', '$14.75', '$15.25', '$13.75'],
            answerIndex: 1,
            hint: 'Add dollars ($8 + $6) and cents (50¢ + 25¢).',
            explanation: '$8.50 + $6.25 = $14.75.'
          },
          {
            id: 'g4-l6-p2',
            prompt: 'Find the MEDIAN of these snowfall measurements (in cm): 12, 4, 9, 15, 7',
            options: ['7', '9', '12', '15'],
            answerIndex: 1,
            hint: 'Sort them from smallest to largest first: 4, 7, 9, 12, 15.',
            explanation: 'In sorted order (4, 7, 9, 12, 15), the middle number is 9.'
          },
          {
            id: 'g4-l6-p3',
            prompt: 'Find the MEAN of: 6, 8, 10, 12',
            options: ['8', '9', '10', '11'],
            answerIndex: 1,
            hint: 'Add all 4 numbers together, then divide by 4.',
            explanation: '(6 + 8 + 10 + 12) = 36, and 36 ÷ 4 = 9.'
          }
        ],
        quiz: [
          {
            id: 'g4-l6-q1',
            prompt: 'Zoe buys 2 books for $7.50 each. She pays with a $20 bill. How much change does she get?',
            options: ['$4.00', '$5.00', '$5.50', '$6.00'],
            answerIndex: 1,
            explanation: '2 × $7.50 = $15.00. $20.00 - $15.00 = $5.00 change.'
          },
          {
            id: 'g4-l6-q2',
            prompt: 'What is the MEAN of 5, 7, 9, 11, 13?',
            options: ['8', '9', '10', '11'],
            answerIndex: 1,
            explanation: '(5 + 7 + 9 + 11 + 13) = 45; 45 ÷ 5 = 9.'
          },
          {
            id: 'g4-l6-q3',
            prompt: 'What is the MEDIAN of 22, 14, 18, 10, 30?',
            options: ['14', '18', '22', '19'],
            answerIndex: 1,
            explanation: 'Sorted: 10, 14, 18, 22, 30. The middle value is 18.'
          },
          {
            id: 'g4-l6-q4',
            prompt: 'A soccer ball costs $16.40. Paying with a $20 bill, how much change is owed?',
            options: ['$3.40', '$3.60', '$4.40', '$4.60'],
            answerIndex: 1,
            explanation: '$20.00 - $16.40 = $3.60.'
          },
          {
            id: 'g4-l6-q5',
            prompt: 'A standard 6-sided number cube (1 to 6) is rolled. What is the probability of rolling an even number (2, 4, or 6)?',
            options: ['Impossible', 'Unlikely', 'Equally likely (1/2)', 'Certain'],
            answerIndex: 2,
            explanation: '3 out of 6 numbers are even, so it is equally likely (1/2).'
          }
        ]
      }
    ]
  }
];

export function getGradeById(gradeId) {
  return GRADES.find((g) => g.id === gradeId) || GRADES[0];
}

export function getLevelById(gradeId, levelId) {
  const grade = getGradeById(gradeId);
  return grade.levels.find((l) => l.id === levelId) || grade.levels[0];
}

export function isLevelUnlocked(gradeId, levelIndex, progress) {
  if (levelIndex === 0) return true;
  const grade = getGradeById(gradeId);
  const previousLevel = grade.levels[levelIndex - 1];
  if (!previousLevel) return false;
  return Boolean(progress?.[previousLevel.id]?.passed);
}

export function calculateStars(score, total) {
  if (total <= 0) return 0;
  const ratio = score / total;
  if (ratio >= 1) return 3;
  if (ratio >= 0.8) return 2;
  if (ratio >= 0.6) return 1;
  return 0;
}

export function evaluateKnowledgeCheck(score, total) {
  const ratio = total > 0 ? score / total : 0;
  const passed = ratio >= PASS_THRESHOLD;
  const stars = passed ? calculateStars(score, total) : 0;
  const xpEarned = score * 20 + (passed ? 50 : 0);
  return { score, total, ratio, percent: Math.round(ratio * 100), passed, stars, xpEarned };
}
