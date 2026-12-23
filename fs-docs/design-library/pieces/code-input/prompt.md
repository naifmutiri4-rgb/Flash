# خانات رمز التحقق / OTP input

بطاقة تحقق من الرمز من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) في نص خلفية ملوّنة ناعمة. فوق أيقونة جوال عليه فقاعة رسالة، على دائرة ملوّنة خفيفة. عنوان «شيّك على جوالك» وتحته «أرسلنا رمز من 6 أرقام على +966 55 *** 4821» والرقم يبقى من اليسار لليمين.
ست خانات للرمز في صف، دايم من اليسار لليمين حتى بالعربي: خانات زجاج شبه مربعة (حوالي 52 في 60px) بأرقام كبيرة بعرض ثابت. الأربع الأولى فيها 4، 8، 2، 1. الخامسة هي النشطة: حدّها بلون الهوية، وحولها توهّج ناعم من لون الهوية واللون الثاني، ومرفوعة 2px، وفيها مؤشر رفيع يومض. السادسة فاضية. كل خانة حقل حقيقي بحرف واحد، inputmode رقمي، والأولى عليها autocomplete one-time-code.
تحت الخانات سطر هادي «ما وصلك؟ تقدر تعيد الإرسال بعد 0:24»، وبعدها زر معبّى بعرض البطاقة «تحقق» فوقه خط ضو وينضغط، ورابط هادي «غيّر الرقم».
اربطها بسكربت صغير: كتابة رقم تنقلك للخانة اللي بعدها، والمسح يرجعك، ولصق رمز من 6 أرقام يعبّي كل الخانات، والعدّاد ينقص. على الجوال تصغر الخانات على قد العرض. وميض المؤشر يوقف لما تكون الحركة مطفية.

---

A code check card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow), centred on a soft coloured backdrop. At the top a round icon of a phone with a message bubble, sitting on a soft tinted circle. Heading "Check your phone", and under it "We sent a 6-digit code to +966 55 *** 4821" with the number kept left-to-right.
Six code boxes in a row, always left-to-right even in Arabic: square-ish glass boxes (about 52 by 60px) with large tabular digits. The first four hold 4, 8, 2, 1. The fifth is the active one: brand-coloured border, a soft glow of the brand and accent colours around it, lifted 2px, with a thin caret that blinks. The sixth is empty. Each box is a real one-character input with inputmode numeric and autocomplete one-time-code on the first.
Under the boxes a quiet line "Didn't get it? Resend in 0:24", then a full-width filled "Verify" button with a light line on its top edge and a press effect, and a quiet "Change number" link.
Wire with a small script: typing a digit moves to the next box, backspace goes back, pasting a 6-digit code fills all boxes, and the timer counts down. On a phone the boxes shrink to fit the width. The caret blink stops when reduced motion is on.
