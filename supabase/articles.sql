-- Full text of the five News articles. Safe to run again.
update public.articles set read_mins = 4, body = 'When JoSAA offers you a seat, accepting it is not enough. You also pick one of three options, and that choice decides whether you stay in the later rounds.

## What each option means
- Freeze: you accept this seat and leave the later rounds. You cannot undo it.
- Float: you accept this seat, but you want any choice that is higher on your list, in any institute.
- Slide: you accept this seat, but you want only a higher choice in the same institute.

If you were given the first choice on your list, Freeze is the only option you see.

## The part students miss
With Float or Slide, a better seat replaces the old one automatically. You cannot compare the two and go back. If you reject the new seat, you lose both seats and leave JoSAA for the year.

So before every round, read your choice list again. Every choice above your present seat should be one you would really join.

## Which one suits you
- Choose Freeze if this is the branch and college you want, even if something higher on your list opens up.
- Choose Slide if you like the college and want a better branch there.
- Choose Float if you would move to another college for a higher choice.

## Changing your mind
Before the last round you can move from Float to Slide or Freeze, and from Slide to Freeze. You cannot move the other way. The last round has no Float or Slide.

If you pick nothing by the deadline, JoSAA treats it as rejecting the seat. You also have to upload your documents, answer any query and pay the seat acceptance fee in time. You pay that fee only once, even if your seat changes later.

Source: JoSAA 2026 Business Rules, clauses 48 to 58. Rules can change each year, so read the new ones on josaa.nic.in before Round 1.' where slug = 'freeze-float-slide';
update public.articles set read_mins = 4, body = 'The opening rank is the best rank that got a seat in a branch. The closing rank is the last one that did. If your rank is a smaller number than the closing rank, you would have got that seat last year.

## Match the row to yourself
A college has many closing ranks for the same branch. Before you compare, check four things.
- Seat type: OPEN rows use the common rank list. EWS, OBC-NCL, SC and ST rows in JoSAA use your category rank.
- Quota: HS is for students from the state where the NIT is. OS is for everyone else. AI is open to all.
- Gender: girls can take gender-neutral seats and female-only seats, so check both rows.
- Round: use the last round, because that is where the seats finally closed.

## An example
In the final round of JoSAA 2026, Computer Science at MNNIT Allahabad closed at 6,770 for home state students and at 5,375 for students from other states. A student from Lucknow with rank 6,000 was inside the closing rank. A student from Jaipur with the same rank was not.

## Why the number moves
Within one year, closing ranks usually rise from round to round, because some students move to other seats or leave. Between years they move with new seats, new branches and the number of students. The same MNNIT other-state seat closed at 4,594 in 2025 and at 5,375 in 2026.

That is why our predictor uses bands. Safe means your rank is well inside last year''s closing rank. Likely means you are inside it. Reach means you are up to 20% past it.

## UPTAC is different
UPTAC reports JEE Main common ranks for every category. Do not compare your OBC or SC category rank with a UPTAC closing rank.

Source: official JoSAA 2025 and 2026 opening and closing rank reports, and the UPTAC 2026-27 report.' where slug = 'read-closing-ranks';
update public.articles set read_mins = 4, body = 'After the last JoSAA round, some seats in NITs, IIITs and other centrally funded institutes are still empty. CSAB fills them in its Special Rounds. IIT seats are not part of it.

## Who can take part
In 2026, anyone who was eligible for an NIT, IIIT or GFTI seat in JoSAA could register. That included students who
- never registered for JoSAA
- registered but got no seat
- withdrew from their seat in the proper way
- lost their seat because a fee was not paid
- already held an NIT, IIIT or GFTI seat and wanted a better one

You need a new registration and a new choice list. Your JoSAA list does not carry over.

## If you already have a seat
This is the main risk. You keep your JoSAA seat while you take part, but if CSAB allots you a new one, the old seat is cancelled automatically. You cannot return to it.

So list only the choices that you prefer to your present seat. If you are happy with the seat you have, there is no need to register.

## When it makes sense
- You have no seat, or only a seat you do not plan to join.
- You would accept a newer NIT or IIIT, or a less popular branch.
- Your rank is a little past last year''s final closing rank for a branch you want.

## What it costs
In 2026 the enrolment fee was ₹40,000 for General, EWS and OBC-NCL students and ₹19,000 for SC, ST and PwD students. ₹5,000 of it was a processing fee that is not returned. A fee already paid in JoSAA was adjusted for some students.

Source: CSAB Special Rounds 2026 information brochure, clauses 26, 27 and 36. Dates and fees for the next year will be on csab.nic.in.' where slug = 'csab-who-should-register';
update public.articles set read_mins = 4, body = 'Two counselling processes run side by side after NEET UG. The Medical Counselling Committee (MCC) runs the all-India one, and each state runs its own. You register separately for each.

## Who handles which seats
MCC handles
- 15% all-India quota seats in state government medical and dental colleges
- AIIMS, JIPMER, central universities and deemed universities

Your state authority handles the other 85% of government seats, and private colleges in the state. State quota seats usually need domicile or schooling in that state, and each state sets its own rule.

## Where to register first
Register for both as soon as each one opens. You do not have to choose at this stage, and MCC registration does not cover your state.

For most students the state quota gives the better chance of a government seat, because fewer students compete for more seats. The all-India quota helps if your rank is strong or you want a college outside your state.

## If you get a seat in both
You can join only one. To take the state seat after joining an MCC seat, you first resign the MCC seat, and the reverse is true as well. In 2026 the MCC rules were
- Round 1: you may leave the seat without losing money.
- Round 2: you may leave, but you lose the security deposit.
- Round 3: you must join. You cannot resign, and if you do not join you lose the deposit and are out of later rounds.

So decide between MCC and your state before Round 3 results, not after.

## Before each round
Keep both sets of dates in one calendar. The gap between an MCC result and a state deadline can be only a few days.

Source: MCC NEET UG 2026 information bulletin. Check mcc.nic.in and your state''s website for the next year.' where slug = 'mcc-vs-state';
update public.articles set read_mins = 3, body = 'Most UPTAC problems come from a certificate that is missing, old or in the wrong format. Collect these before registration opens, and keep the originals and clear scans together.

## Everyone needs
- JEE Main admit card and scorecard, or the scorecard of the exam your course uses
- Class 10 marksheet and certificate, which also proves your date of birth
- Class 12 marksheet and certificate
- Aadhaar card or another photo ID
- Recent passport-size photos and a scan of your signature
- Transfer or migration certificate and character certificate, for joining the college

## If you passed class 12 outside UP
You can take part in the regular rounds if your father or mother is domiciled in Uttar Pradesh. Upload that parent''s UP domicile certificate when you register.

If neither parent has UP domicile, you are considered in the special round.

## If you claim a reserved seat or a benefit
- OBC, SC or ST: a category certificate from Uttar Pradesh. Category seats are only for students who belong to UP.
- EWS: the EWS certificate issued by the UP government
- Income certificate, if you want a tuition fee waiver seat
- Certificate for a sub-category such as disability, armed forces or freedom fighter, uploaded at registration

UPTAC gives the format for each certificate in its brochure. Use that format, because an ordinary letter may not be accepted.

## Check these today
- Your name is spelled the same way on every document.
- Scans are readable on a phone screen.
- Certificates that expire are from the right year.

Source: UPTAC information brochure and published 2026 document lists. The list for your course and year is on uptac.samarth.edu.in.' where slug = 'uptac-documents';
