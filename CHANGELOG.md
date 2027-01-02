# Changelog: TRIAL

One plain-English line per change. `/release` moves "Unreleased" under a build number and date.

## Unreleased

- Pop-ups no longer jump when the keyboard comes up on iPhone (BACKLOG 509). Safari already moves the page to show the box you tap, and Campa was lifting the pop-up on top of that, so it rose a whole keyboard too high with the page showing through underneath, then dropped back. Now, on iPhone, Campa waits for Safari to finish and measures once: the game chat and Change your email stay put, and sign-in's Back and Continue still sit on the keyboard. Also: a swipe down that misses a pop-up no longer reloads all of Campa (pull-to-refresh is off), and the game's small photo in Pay & play is there as soon as the sheet opens instead of a grey square for half a second.
- Players post their own games (BACKLOG 470, on the sandbox only, waiting on the database change and Joseph's go-live). The + on Home is back and opens New game for a tennis game of your own, with no group: where it is comes from Campa's places or Google's place search, and paid games take card (held by Campa until the game is played, paid out the Monday after) and/or bank transfer to your PayID. A host's first game, and any new place, waits for the Campa admin, with a Waiting for Campa strip on its page; the admin has Show it and Hide it on the page and in the menu. Get paid's card set-up is open to every host. Non-hosts have Report game in the game's menu. The walkthrough's Home and hosting steps mention it.

## trial-b379 · 3 Jan 2027

- Pay & play: after + Add a new card in Choose a card, Back on the card step goes back to Choose a card, not to the start of Pay & play (BACKLOG 510).

## trial-b378 · 3 Jan 2027

- Pop-ups no longer jump when the keyboard comes up on iPhone: Safari already moves the page to show the box you tap, and Campa was lifting the pop-up on top of that, so it rose a whole keyboard too high with the page showing through, then dropped back. Now Campa waits for Safari to finish and measures once (BACKLOG 509).
- A swipe down that misses a pop-up no longer reloads all of Campa (pull-to-refresh is off), and Pay & play's small game photo is there as soon as the sheet opens (BACKLOG 509).

## trial-b377 · 2 Jan 2027

- Campa updates itself: when it comes back to the front after a minute or more away and a new version is live, it reloads quietly on the same screen, unless something is half-done (a pop-up open, something typed, a card payment, signing up), in which case it waits for next time. The pay sheet also asks again for saved cards until the server answers (BACKLOG 506).

## trial-b376 · 2 Jan 2027

- Dragging along the bottom tab bar no longer logs an error on iPhone ("evaluating 'g.h'", seen in Admin hub › Problems): the retired sliding pill's animation no longer runs. Nothing looks different (BACKLOG 505).

## trial-b375 · 2 Jan 2027

- Hosts have the + at the top of Home again: it opens New game for their group, with the group's hosts, Paid to and ways to pay, and saves to Campa like Duplicate game. Where is it? lists Campa's venues and searches any place or address with Google (BACKLOG 504).
- New game, Duplicate game and Edit game have one Price per player box, empty on a host's new game: posting with it empty asks for a price, 0 makes a free game (Campa asks once first), and a price shows the card service fee. The Free or Paid cards are gone. Live games get Add photo again, next to Add free stock, and a photo from the phone becomes the game's cover (BACKLOG 504).
- The code for players' own games (BACKLOG 470) comes along switched off: it stays off until its database change runs and Joseph says go live.

## trial-b374 · 2 Jan 2027

- A host's page has three dots at the top right: Message, Follow or Unfollow, Report and Block, the same menu as People. Its Follow button is now the real follow, the same as People (BACKLOG 503).
- In Hosted by, each host's photo opens their page, as their name does, and a host's page says Host, never Organiser (BACKLOG 503).

## trial-b373 · 2 Jan 2027

- Pay & play as agreed on 1 Jan 2027 (BACKLOG 496): Card and Bank transfer (PayID) each have one short line and their total, Card shows the Visa, Mastercard and Amex logos, the way you paid last is picked next time, the PayID details sit in the card cost box one line each, with no copy icons: holding the amount, PayID or reference copies it, a warning sits above a declined card or Apple Pay / Google Pay, and a bank-transfer-only game says so. Saved cards (Save this card for next time, Choose a card, Settings › Your cards) are built in and switch on by themselves once the campa-cards server change is deployed; until then card payments work as before. (Server deployed 2 Jan 2027: saved cards work live.)

## trial-b372 · 2 Jan 2027

- Forecast sky card: while the sky photo loads, the card is the grey loading outline with bars where the temperature and words go, not a dark green block (BACKLOG 502).

## trial-b371 · 2 Jan 2027

- Forecast sky card: when it rains and the wind is 30 km/h or more, the rain slants hard in gusts and a few leaves blow through (BACKLOG 501).

## trial-b370 · 2 Jan 2027

- Message opens the chat with that person straight away (People, Manage game › Players, Send note to host), and the chat box in every chat grows as you type, up to five lines; Return sends (BACKLOG 500).
- Filter › Skill level: the bars are a lighter grey with a thicker, lighter outline.

## trial-b369 · 2 Jan 2027

- Forecast sky card: a fine lightning bolt comes with each storm flash, from the cloud to the bottom of the card, drawn fresh each time (BACKLOG 499).

## trial-b368 · 2 Jan 2027

- People shows hosts as the game pages do ("Cameron", with his photo), shows everyone's own photo, and tapping a host opens their host page; Message is in the three dots. The walkthrough says so. (BACKLOG 498)
- The Message pop-up goes straight above the keyboard on iPhone instead of jumping about while the keyboard comes up. (BACKLOG 498)
- Manage game › Hosts names the host when you're not one (the Campa admin on Cameron's game saw "Just you"). (BACKLOG 498)

## trial-b367 · 2 Jan 2027

- Look and spacing fixes from the audit of 2 Jan 2027 (BACKLOG 497): every sign-up title has its icon, Turn on notifications has Back, Your profile's sports line and the courts note before sharing are the small grey hint, Get paid's preview box has a solid outline, numbers in boxes are 20px and Collected 30px, Community group rows' third line is plain grey, one line height for each text size everywhere, and the bottom bar button has 24px sides.

## trial-b366 · 2 Jan 2027

- Forecast sky card: when it says Windy, a few leaves and fine dust blow across the photo in gusts (BACKLOG 492).
- Forecast sky card: rain after dark has three photos, lightest to heaviest, in place of one; fog after dark is greyer and less blue; the clear night has six stars in place of seven; the clearest day shows the sun on the right; at golden hour Mostly cloudy and Cloudy have new photos (BACKLOG 491).
- Forecast sky card at golden hour: the rain photo follows the millimetres for the hour (under 1, 1 to 4, over 4), lightest to heaviest, with a new darker photo for heavy rain (BACKLOG 490).
- A host's card no longer says "undefined games hosted" when the count isn't known (BACKLOG 488).
- Forecast sky card: a new Mostly cloudy step, for a partly cloudy sky with 60% cloud or more, by day and at golden hour. Golden hour now has six cloud steps, each with its own photo: Clear, two Mostly clear, Partly cloudy, Mostly cloudy and Cloudy (BACKLOG 489).
- Forecast pop-up: a Humidity row under Wind (BACKLOG 487).

## trial-b365 · 2 Jan 2027

- The group's photo gallery gets two new photos: the day group photo on the grass courts and four players on the blue court at night, both shrunk for quick loading (BACKLOG 494).
- The privacy policy and terms no longer say "Draft for legal review", in Settings and on the public /privacy/ page (BACKLOG 495).

## trial-b364 · 1 Jan 2027

- The group's photo gallery no longer shows the night group photo with the pink toy, and hidden games add no photos to it (BACKLOG 484).
- The group's About tab loses the three 'Notifications for this group' switches, which saved nothing (BACKLOG 485). Its late drop-out rule now says it depends on the game, as the host has set, instead of promising money back when the waitlist fills the spot (BACKLOG 486).

## trial-b363 · 1 Jan 2027

- Forecast sky card: storms are one real storm cloud that gets darker as the storm gets heavier and later in the day, with a soft flash only when thunder is forecast (about every 12, 7 or 4 seconds). The lightning photos are gone. Rain on every rain card follows the millimetres for the hour (under 1, 1 to 4, over 4). Cloudy after dark has its darkest parts lifted, rain after dark is navy, and a brighter Cloudy shows under 97% cloud (BACKLOG 482).

## trial-b362 · 1 Jan 2027

- Full audit fixes (BACKLOG 481). The group's Members lists only real people, counted, with Cameron and James D. as hosts (no more 622 or made-up names). No sample "Doubles · 5 to 10 years" on Your profile. Community's + is hidden like Home's. Old links to hidden games go to Home with "That game isn't open yet" (hosts and booked players still open them). Replay sign-up only on the sandbox. No made-up "Gold Coast" under your name. Level hint no longer says hosts can change it; juniors line gone from the Terms summary. Filter says "Games on Campa are $15" and hides 1 on 1. Names fit in Edit courts. Test game Hosts opens a practice Hosts sheet. An empty Calendar week keeps its day headings. Get paid shows the real reference (the player's name) and no Remind switch. Sandbox matches live: Sundays no money back for late drop-outs, the money line on Can't make it, no sample blocked person or invite, the Test game not counted as upcoming. Walkthrough Messages card sits lower. Share card and Playing bar lines fit on small phones.
- Payment for this game (ⓘ): now says what really happens. The cost line adds the $1.30 card service fee (none by bank transfer), dropping out follows the host's own choice (Sundays: refund up to 24 hours before, no money back after), and a cancelled game gives Campa credit, the service fee included for card players (BACKLOG 477).
- Alerts › Trash starts empty: the two sample alerts every player saw are gone. Deleted alerts still stay 30 days, and Empty trash shows once one lands (BACKLOG 478).
- The group's About no longer names dates, so it never points to a hidden game: "Social tennis around the Gold Coast, on Sundays at Burleigh." (BACKLOG 479).

## trial-b361 · 1 Jan 2027

- Forecast sky card: fog has its own photo for each time of day (a pale sun through fog by day, grey fog in the late afternoon, a dark peak in fog after dark), and soft fog drifts slowly across each one.

## trial-b360 · 1 Jan 2027

- Forecast: the icons and the words follow the real sunrise and sunset at the venue, so a 5pm summer game says Sunny with a sun, not Clear with a moon. A sun-on-the-horizon icon shows around sunrise and sunset.
- Forecast sky card: the sky photo is now a still picture, cropped so the words sit on open sky and the cloud sits on the right. It no longer drifts.
- Forecast sky card: rain still falls, and its drops now vary in size, weight, shape and brightness. The night stars still twinkle.
- Forecast sky card: storms at golden hour and after dark use real photos with lightning in them.
- Forecast sky card: clear skies are a brighter blue and step by cloud cover: clear, a few thin wisps, a few small clouds, then more cloud.
- Forecast sky card: fog is a photo of swirling mist.

## trial-b359 · 1 Jan 2027

- Community: a person's menu only lists games you can see. Hidden games (Sun 17, the Wednesdays) no longer add extra View game rows, and their chats stay out of Messages and its count, unless you booked them (BACKLOG 475).

## trial-b358 · 1 Jan 2027

- The Forecast pop-up opens with a sky card: a real sky photo that matches the forecast for the game's start (day, golden hour, blue hour or night; clear through to storms and fog), with drifting clouds and drawn rain, a storm flash and stars. The forecast now uses Gold Coast time whatever the phone's clock is set to.
- A game's forecast is looked for from 14 days before it, and shows as soon as the forecast reaches the game's start time. Further out, nothing shows.

## trial-b357 · 1 Jan 2027

- Settings: your name box is Campa green, so it stands apart from the settings under it. The Campa admin's Admin hub is grey until the authenticator code is in, then light green.

## trial-b356 · 31 Dec 2026

- The welcome card says "Pick a game below and pay to play. You'll also find it in Calendar and Community."

## trial-b355 · 31 Dec 2026

- Cameron's profile banner is a player on a blue court, and Sunday 10 Jan's photo sits a little higher so the boy on the shoulders is only half in view.

## trial-b354 · 31 Dec 2026

- The welcome card says "Welcome, [first name]" so it fits on one line, and its globe's lines are a touch thicker.

## trial-b353 · 31 Dec 2026

- Getting there matches the game page map: the teardrop pin, the same corners, one zoom step further out, and the venue name and address in the same size, colour and wording.

## trial-b352 · 31 Dec 2026

- Your profile has one Your name row: your full name, "Other players see Joseph S." and Edit, which opens a small sheet with first and last name, a preview of what others see, and Save (option B, BACKLOG 465).
- Your profile keeps only what Campa saves: your name and gender, saved to your account. Bio, travel distance, play style, Looking for, playing up or down a level and when you play are gone until they can be saved.
- Your round photo without a picture shows your initials, JS, not the first two letters of your name, JO.

## trial-b351 · 31 Dec 2026

- The + on Home is hidden for the trial: a blank New game only saved on that phone. Hosts still make games with Duplicate game and Repeat every week (BACKLOG 465).
- Settings has a Campa credit row with your balance, always there (even $0). It opens the credit page, now oldest first with the Balance at the bottom (BACKLOG 469).
- Privacy and blocking: the two switches that saved nothing are gone until they work (BACKLOG 465, back later as 468).

## trial-b350 · 31 Dec 2026

- Running your night says to message one player from their three-dot menu in Players, not Payments (BACKLOG 465).
- The walkthrough's Settings step says "Your name, photo and sports" (Location is hidden), and Finish your profile counts only what saves: your sports, a photo and gender (BACKLOG 465).

## trial-b349 · 31 Dec 2026

- The Welcome to Campa card on Home shows the Campa globe in white on dark Campa green, like the app icon, instead of a small copy of the game photo underneath (BACKLOG 466).
- The Test game (hosts only) has 44 spots, like the real Sundays, instead of 92 (BACKLOG 467).

## trial-b348 · 31 Dec 2026

- Edit courts: holding a player near the bottom scrolls the courts as soon as the player is just above the Cancel and Save courts buttons, instead of only once the finger is over or under them (BACKLOG 463).

## trial-b347 · 31 Dec 2026

- Hosts can delete a game. Delete game (with an exclamation mark) is the last row of the three-dot Manage game menu, under Cancel game, for the game's hosts and the Campa admin, only while nobody has a spot. The game page keeps Cancel this game alone. It asks first in red: "Are you sure? This can't be undone and completely removes" the game. The game then disappears for everyone, from Home, Calendar, Previous games and its link, and an old link or alert opens "This game was removed". Its record stays with Campa. A game someone has booked can't be deleted: cancel it instead, as before. Games copied from a deleted game keep their photos and details. The Running your night help page explains it. Uses the database change `2026-12-30-delete-a-game.sql`, run 31 Dec 2026 (BACKLOG 450).
- Sunday 10 Jan's card and page show the group's night photo on the blue courts, and the hidden Sunday 17 Jan takes Sunday 10's old photo (BACKLOG 462).

## trial-b346 · 31 Dec 2026

- Edit courts on a phone: a dragged player follows the finger smoothly instead of trailing and jumping, court names and other text can't be selected while dragging, and a swipe that starts on a player scrolls the page (a player lifts after a short hold). Holding a player near the top or bottom edge scrolls the courts, so a player can go to any court (BACKLOG 461).

## trial-b345 · 31 Dec 2026

- Manage game on a live game's page: the Repeat every week switch works like the one in the ⋮ menu. It flips straight away, the screen doesn't dim, and the message offers Undo for 5 seconds (BACKLOG 459).
- The two live Sundays start at 44 spots, as in the database, so 92 no longer shows for a moment while Campa loads (BACKLOG 460).

## trial-b344 · 31 Dec 2026

- The ⋮ Manage game menu is taller, so more of it shows, and has Repeat every week as a switch under Duplicate game, with Undo (BACKLOG 456).

## trial-b343 · 31 Dec 2026

- Pay & play, Bank transfer: the line under the PayID box is two even lines, left-aligned like the rest of the sheet: "Pay in your bank app, then tap I've sent $15 below. Cameron confirms your spot once the money arrives." It names the button's own words and amount (BACKLOG 458).

## trial-b342 · 31 Dec 2026

- Pay & play: Apple Pay and Google Pay stay at the top after you tap Card or Bank transfer, instead of disappearing (BACKLOG 457).

## trial-b341 · 30 Dec 2026

- Sign in: "Forgot it, or never set one? Email me a code" and "Need help?" are 14px instead of 16px (BACKLOG 454).
- Sunday 17 Jan no longer shows for a moment while Campa is loading: it stays hidden until the database says it's listed (BACKLOG 455).

## trial-b340 · 30 Dec 2026

- Pay & play: the line under Apple Pay or Google Pay is one line, "$16.30 in total ($15 plus $1.30 service fee)", without "You're in straight away" (BACKLOG 452).
- Signed in as the Campa admin, player wording now names the main host (Cameron), the same as players see, instead of the admin ("Joseph refunds"). The card form's small print names Campa, which the card money is paid to (BACKLOG 453).

## trial-b339 · 30 Dec 2026

- Pay & play shows the PayID details more clearly. Card comes first, then Bank transfer (PayID), with nothing picked when the sheet opens: the pay button stays pale and says "Choose a way to pay" until a way is picked. Picking Bank transfer scrolls the sheet down so it shows ticked, with the PayID box under it. The drop-out line under the pay button is gone (the game's Things to know still says it), the sheet reaches nearly to the top, and while there's more below, a small "PayID details" or "More" button sits above the pay button with a fade, as in the Manage game menu. Apple Pay and Google Pay stay at the very top. The walkthrough shows the sheet the same way (BACKLOG 451).

## trial-b338 · 30 Dec 2026

- Hosts play free in their own games. A host of a game, main host or co-host, sees I'm playing in place of Pay & play: one tap takes the spot with no pay sheet, no payment and no fee, and Can't play lets it go with nothing about money. The host uses one of the game's spots, shows in Players, Payments and the courts as "Host, free", and stays out of the money collected and To check. The Campa admin still pays like a player unless he is a real host of the game. The test game does the same. Needs the database change `Campa TRIAL hosts play free and late drop-outs 30 Dec 2026.sql`, run 30 Dec 2026 (BACKLOG 448).
- Late drop-outs are the host's choice for each game. Manage game › Drop-outs has a second switch, "With less than 24 hours to go": Money back if filled (the rule until now, where every game starts) or No money back. Things to know, the pay sheet's small print, the Can't make it pop-up and the help page say which applies before a player pays. A game can't change to No money back once a paying player has a spot. Duplicate game and Repeat every week carry the choice forward (BACKLOG 449).

## trial-b337 · 29 Dec 2026

- A password that is too common or has been in a data leak gets its own message: "That password is too common or has been in a data leak. Try another." Short passwords still say to use at least 8 characters. Ready for Supabase's leaked-password blocking.

## trial-b336 · 29 Dec 2026

- A full game tells the player who has a spot "Full. You have a spot." instead of asking them to join the waitlist.

## trial-b335 · 29 Dec 2026

- Manage game: co-hosts see Campa, never the Campa admin's name, as Paid to for card money. Payments says "Card to Campa · PayID to Cameron", the Hosts list shows only the real hosts, and a co-host can't move Paid to off Campa. Needs the database change `2026-12-29-cohosts-see-campa-not-admin.sql`; until it runs, nothing changes.

## trial-b334 · 29 Dec 2026

- Manage game › To do says who sends each refund: "Tap Refund and Campa sends it back to their card" for card payments, "Send each one, then mark it" only for bank transfers. Refund rows name the player with the dot after the initial ("Refund Test A. $15"), as everywhere else.

## trial-b333 · 29 Dec 2026

- Settings › Email shows the email you sign in with. It could show an older one after an email change (the admin account showed the old campasport.com.au address) (BACKLOG 437, Joseph, 29 Dec 2026).

## trial-b332 · 29 Dec 2026

- Campa's questions opened from a sheet (Refund this player?, Record the refund?, Remove a player, Payment not received, Remove a co-host, the PayID form) now show on top of the sheet instead of hidden behind it, and Escape closes only the question. Found in the live payment run-through, 29 Dec 2026.

## trial-b331 · 29 Dec 2026

- Need help? on the sign-in screen opens the new Help page at www.playcampa.com/help, and Campa can't connect has See Help next to the email. Settings › Help and feedback is ready for Ask a question, a Help chat with Campa's help bot that can pass a problem to Campa by email with your game and phone attached. The button only shows once the bot is switched on, so nothing changes there yet (Joseph, 29 Dec 2026, option C, BACKLOG 441).

## trial-b330 · 29 Dec 2026

- The "are you a person" check on sign-in now comes up in Campa's own sheet from the bottom ("One quick check") instead of floating over the heading. If the check fails, the sheet says why it can happen, with Try again and Email hello@playcampa.com (BACKLOG 434).

## trial-b329 · 29 Dec 2026

- The "Turn on notifications" question after signing in now shows on phones only, as agreed. Computers go straight to Home; alerts can still be turned on in Settings › Alerts (Joseph, 29 Dec 2026).

## trial-b328 · 29 Dec 2026

- Dropping out names the host players see ("Cameron lets you choose"), never the Campa admin (BACKLOG 435).
- A spot paid fully with Campa credit comes back as credit: no "Refund my money" choice, and a cancelled game's alert no longer offers a refund that can't happen (BACKLOG 436).

## trial-b327 · 29 Dec 2026

- Bar B (iOS 26, three dots on the right) is redrawn as a loaded page: a light pill with the reload arrow, instead of the loading X on a dark pill.
- The home screen steps fit more on one screen: a taller pop-up, shorter pictures with less blank space, a one-line intro, and Back beside Done.
- The home screen steps are shorter again: one-row pictures (the bar, Share, Add to Home Screen, Add) are cropped thinner, the small line under each step is gone except "Scroll down a little if you can't see it" and the Tap Allow line, step 5 says "Tap Add in the top right corner", and what's in those pictures is centred.
- While some home screen steps are still below, a small "2 more steps" pill sits above Back and Done with a fade behind it. Tapping it scrolls down, and it goes once the last step shows.
- The four Safari bars (in the bar list and step 1) are redrawn in one style on a solid grey box: the same size circles and pills, so the white bar stands out.
- The bar list reads as a choice: each card has a radio circle that fills when you tap it, and the picked card goes light green with a green border like the pay sheet, and Change shows your current bar ticked. Bars A and B have a wider middle and less grey around the circles.
- A fresh version number for campa-live.js, after the Alerts page's saving in trial-b326.

## trial-b326 · 29 Dec 2026

- Settings › Alerts: the Game alerts and Email me game alerts switches are now one Alerts row with Edit. It opens an Alerts page: Phone alerts and Emails at the top, then a switch for each kind of alert (a spot opening, time or place changes, the 2-hour reminder, courts, @mentions, private messages, and for hosts bank transfers to check and drop-outs). Your game is cancelled is always on (Joseph, 29 Dec 2026, option A).
- On an iPhone in Safari, sign-up's last step is called "Add to home screen for important notifications", the home screen steps end with opening Campa from the home screen and signing in, and the Terms of Use (version 1.1) have an Emails about your games section (BACKLOG 432). The step's pictures are tidied and the bar letter is centred.

## trial-b325 · 29 Dec 2026

- Bot check on sign-in: sending a code and signing in with a password now carry Cloudflare Turnstile's check (pen test 412). Most people see nothing; Cloudflare only shows a small box when it's unsure.

## trial-b324 · 29 Dec 2026

- Sign-up's Turn on notifications button runs the full width, like Continue on the other steps (Joseph, 29 Dec 2026).

## trial-b323 · 29 Dec 2026

- Settings › Location and the Location field in Your profile are hidden until TRIAL really saves a location: there was nowhere to keep it, so it was forgotten when Campa closed (Joseph, 29 Dec 2026). Location comes back with BACKLOG 429.

## trial-b322 · 29 Dec 2026

- Sign-up ends with Turn on notifications, for everyone, before You're all set, with Not now (Joseph, 29 Dec 2026, replaces "never at sign-up"). In iPhone Safari the button is Show me how and opens the add to home screen steps, because Apple only sends alerts from the home screen. The profile is now saved just before this step.
- Signing in on a phone that can get alerts and hasn't been asked brings the question up once, so opening Campa from the home screen after sign-up finishes the job.
- Hosts get the Get game alerts bar on the games they host, not only on games they've joined.

## trial-b321 · 29 Dec 2026

- Dropping out of a held bank transfer spot says "Already sent your $15? Message Cameron from this game's chat to get it back."
- The card form's "Loading the secure card form" wheel stays until the card boxes are really drawn, so the space is never blank, and Pay stays pale until then.
- Back on the card form fades and Pay turns pale with "Letting go of your spot" while the held spot is let go.
- Get paid in Settings shows only to hosts and the Campa admin.
- More space between the game box and Card number on the card form.

## trial-b320 · 29 Dec 2026

- You're all set says "Pick a live game on Home and tap Pay & play. Your games show in Calendar." instead of "We found tennis games near you", because sign-up doesn't ask where you are.

## trial-b319 · 29 Dec 2026

- Walkthrough: the map step shows only the flat picture of Google's map, never the live map, so it opens straight away. Google's map pictures come as JPG, a little smaller, and Google's map code waits until the walkthrough ends to download, and the game pins sit well above the tour card (Joseph, 29 Dec 2026).

## trial-b318 · 29 Dec 2026

- You're all set, at the end of sign-up, shows a new photo: a player at a social night under the lights (Joseph's pick).

## trial-b317 · 29 Dec 2026

- Create a password and Set a new password have a second box, Confirm password, so a one-letter slip is caught before it's saved: it says "These don't match yet" or "Passwords match" as you type, and Continue stays pale until both are the same. Every password box has an eye button inside it to show or hide what's typed, in place of the Show password tick, on Welcome back too (Joseph, 29 Dec 2026).

## trial-b316 · 29 Dec 2026

- Campa's emails are on (designs of 27 Dec 2026): a receipt by email after a card, Apple Pay or Google Pay payment, Email me a copy on the receipt, and the Settings switch Email me game alerts. Website players without phone alerts get an email when a spot opens, their game is cancelled, or 2 hours before. They come from Campa <noreply@playcampa.com>, and only Campa's own database can ask for them (pen test 415).

## trial-b315 · 29 Dec 2026

- Sign-up, date of birth (Joseph, 29 Dec 2026, his idea): the year wheel stops at the year someone turns 18, so nobody can pick an age under 18 and the warning never shows. It opens on the youngest birthday allowed, with Continue ready for someone who has just turned 18, and moves on by itself each day.
- Buttons stay pale until the form is ready, as most of Campa already did (Joseph, 29 Dec 2026): sign-up's email and Create a password (8 characters), Welcome back's Sign in, Get paid's Save PayID, Post poll (a question and 2 options), Edit group's Save (a name), and the Campa admin's two-step Turn on (6 digits). A password manager filling the boxes still turns them on.

## trial-b314 · 29 Dec 2026

- Campa admin only (Joseph, 29 Dec 2026, Board 3 option C and Board 4 option B): Alerts gets Yours and Admin tabs, and the Admin tab holds app problems and your copies of host alerts. Settings gets an Admin hub card under your name, which opens Numbers (paid spots against the 2,800 goal, sign-ups, each game, and where people stop before paying), Problems, Admin alerts and Games. The app now notes when something goes wrong and counts three steps on the way to paying, with no names. Players and hosts see nothing new. The privacy policy has one new sentence. Works the same before the database step: the hub says it isn't set up yet.

## trial-b313 · 29 Dec 2026

- Sign-up and sign-in: Back and Continue (and Get started on the first screen) sit above the iPhone's home bar, as the bottom menu does, instead of on it in the home screen app (Joseph, 29 Dec 2026).

## trial-b312 · 29 Dec 2026

- Pen test fixes, app side (Joseph, 29 Dec 2026, "Fix all of this!!"): other people's last names load as one letter once the database step has run; hidden games follow the database's own hidden list; the Campa admin gets a two-step sign-in box in Settings (code from an authenticator app) and has no admin or host tools until it's done; sending a code and password sign-in can carry Cloudflare's bot check once a key is added; Campa won't run inside another site's frame. Works the same before and after the database step.

## trial-b311 · 29 Dec 2026

- Venue page: the address and Directions sit in a grey box like Settings' rows, with a right chevron, so it's clear you can tap it to get directions (Joseph, 29 Dec 2026).

## trial-b310 · 29 Dec 2026

- Money holes closed (BACKLOG 376, Joseph approved all 29 Dec 2026). The server now refuses: dropping out of a cancelled game for a second credit, a card payment putting someone in after their spot had gone (Campa records it and refunds it instead, and the player and admin are told), spending the same credit twice at once, a refund for someone no longer in the game, a co-host removing the Paid to person, a host marking or refunding their own spot, a refund on top of credit already given, removing or cancelling after the game has started (only Campa can), and card payout set-up for anyone but the Campa admin. Hosts are only offered Refund and Mark as paid where the server allows it, and the new refusals have clear wording. Database step and the pay-for-game, stripe-webhook and host-onboarding functions went live the same day.

## trial-b309 · 29 Dec 2026

- Android home screen icon: Campa's icon is marked as safe to fill the phone's round icon shape, so Android shows the green circle with the white globe edge to edge instead of shrinking it inside a ring, which some phones drew without the logo (Joseph, 29 Dec 2026).

## trial-b308 · 29 Dec 2026

- Android opening screen (Campa opened from the home screen): one even green behind the white logo, with no lighter square around it. The background now uses the logo's own green (Joseph, 29 Dec 2026).

## trial-b307 · 29 Dec 2026

- Walkthrough: Google's map starts loading as soon as the walkthrough opens, so Every pin is a game goes straight to Google's map with no picture map and switch first. The picture still shows if Google isn't ready yet (Joseph, 29 Dec 2026).

## trial-b306 · 29 Dec 2026

- Walkthrough: the example Sunday Social Tennis game shows the real Sunday photo, not the test game's photo of one player (Joseph, 29 Dec 2026).

## trial-b305 · 29 Dec 2026

- Sign-in and sign-up: the box you're typing in now stays in view above Back and Continue when the keyboard is open. On short Android phones it was hidden behind them. While typing, the small link line (New to Campa? Sign up and the like) steps aside to make room (Joseph's Samsung, 29 Dec 2026).

## trial-b304 · 29 Dec 2026

- Walkthrough: no See what you pay step. The pay sheet is shown once, on Choose how to pay (Joseph, 29 Dec 2026).
- Walkthrough, Groups: says the group gives your games context, who hosts them, the members and the chat, and its games open the same way as on Home (Joseph, 29 Dec 2026).
- The test game is hosted by Cameron and James D., and Cameron's name and photo come first, in front, wherever a game lists its hosts, while James is away (Joseph, 29 Dec 2026).

## trial-b303 · 29 Dec 2026

- Walkthrough: the bottom menu keeps its labels the whole way through. It shrank to icons once a step scrolled a screen and stayed that way (Joseph, 29 Dec 2026).
- Walkthrough, Your games turn green: Home moves up so the green card sits at the top and the info box sits below it, never over the card's photo (Joseph, 29 Dec 2026).

## trial-b302 · 29 Dec 2026

- Walkthrough, Every pin is a game: the map is the same Google map as Games near you, not the plain picture, with the game pins in the open space above the tour card (Joseph, 29 Dec 2026).
- Games near you: a slow first load of Google's map no longer adds its script a second time, which could stop the map working (found while testing, 29 Dec 2026).

## trial-b301 · 29 Dec 2026

- Bottom menu: 20px either side, so Home and Settings sit a touch in from the corners, and 11px labels on every phone, so Community and Calendar have room between them. Nothing else in the app moves (Joseph, 29 Dec 2026, B2).

## trial-b300 · 29 Dec 2026

- Bottom menu on iPhone: opened from the home screen, the menu now keeps clear of the home bar, with its labels as before. The Pay & play bar, sheets and other bars at the bottom get the same room. (Joseph, 29 Dec 2026: "just needs a bit of room at the bottom", keeping the text under the buttons.)
- Bottom menu: 16px either side, the same edge room as the filter and other sheets. On small phones the labels are 11px so Community still fits.

## trial-b299 · 29 Dec 2026

- Walkthrough, Every pin is a game: the map moves so the game pins sit in the open space above the tour card, never behind it (Joseph, 29 Dec 2026).
- Walkthrough, Community: People always shows example players while the step is on, two or three in each section with realistic names, levels and suburbs, each marked Example, and your real list comes back after (Joseph, 29 Dec 2026).

## trial-b298 · 29 Dec 2026

- Phone alerts on iPhone: Campa opened from the home screen now has the Game alerts switch in Settings, and Turn on asks for alerts there instead of showing the add-to-home-screen steps again (it took every iPhone for Safari). Found by Joseph on his iPhone, 29 Dec 2026.
- Settings no longer shows Email me game alerts while game emails aren't sending yet (the row was meant to be hidden but its style kept it showing).

## trial-b297 · 29 Dec 2026

- Sunday 17 Jan's photo shows in Calendar, the pay sheet and other small pictures too: its small copy was missing (found in the release check, 29 Dec 2026).
- Browser tabs show the Campa icon, instead of a blank one and a console error on computers (found in the release check, 29 Dec 2026).

## trial-b296 · 29 Dec 2026

- The Add to calendar sheet that can show after you join a game no longer says your phone calendar updates by itself: it says it's a copy, to add again if a game changes, and its buttons now really add the copy (all your games, or just this one), the same as Calendar's Add my games to my phone calendar (Joseph, 29 Dec 2026).
- Phone alerts (Joseph, 29 Dec 2026, all four recommended options): a Get game alerts bar on games you're in or waiting on (× hides it for that game; never in the walkthrough or on the test game), Campa's own explanation (now listing only what's really sent, with more space above the button), then the phone's own question. iPhone Safari is shown how to add Campa to the home screen with the same bar choices and pictures as playcampa.com/instructions. A Game alerts switch in Settings where the phone can get alerts. Signing out stops alerts for that phone. Hosts get two new alerts: a bank transfer to check, and someone dropped out. The sending keys, the campa-push sender and its database step went in on 29 Dec 2026.
- Alerts wording matches what really reaches each person (Joseph, 29 Dec 2026: instructions, walkthrough and app cohesive). The walkthrough's Alerts step offers phone alerts from a game and email when they're off, and says neither while neither is on (it said "Campa also emails you" before emails were sending). Its Settings step and the note under Alerts point to Settings only when it has an alerts switch. Join the waitlist says "an alert, on their phone or by email" instead of "an alert and an email". The privacy policy (in the app and at /privacy) says phone alerts stay off until you turn them on, and that the phone's alert address is removed when you turn them off or sign out (it said you choose per group, which TRIAL doesn't have).

## trial-b295 · 29 Dec 2026

- Bank transfer wording on live games names the main host (Cameron), never the hidden Campa admin: "Paid to Cameron · bank transfer" and "Pay Campa by card, or Cameron by bank transfer". Released on its own, without the phone alerts work waiting on dev (Joseph, 29 Dec 2026).
- Hosted by shows James as James D., first name and last initial like everyone else (Joseph, 29 Dec 2026).

## trial-b294 · 29 Dec 2026

- Payment for this game: the labels over each answer (Cost, Dropping out, Your spot, Waitlist, Cancelled game) are bold dark headings instead of small grey capitals (Joseph, 29 Dec 2026).

## trial-b293 · 29 Dec 2026

- Pay & play lists Bank transfer first and picks it to start with, with Card underneath. Apple Pay or Google Pay stays at the top on phones (Joseph, 29 Dec 2026).
- Walkthrough brought up to date with today's screens and made to teach with examples, each marked Example and gone when its step ends: Calendar shows example games and your game in green, and a new step shows Add my games to my phone calendar (a copy, not a sync); People shows three example players; Can't make it shows the game page with the button lit; Alerts no longer mentions offers or choosing alerts in Settings; the welcome says about three minutes; the group picture shows the two live Sundays. Hosts: the credit step lights Hosts, Give someone credit and Add a poll, the courts step shows the courts, and a new Check in step. Nothing called TEST or TRIAL shows in the walkthrough: the host steps run on an example game, Sunday Social Tennis marked Example, and the Practise on your test game step is gone (Joseph, 29 Dec 2026, recommended options on the walkthrough check boards).

## trial-b292 · 29 Dec 2026

- Sunday 17 Jan's photo is the group's night photo on the blue courts that Joseph sent, in place of photo A (Joseph, 29 Dec 2026).

## trial-b291 · 29 Dec 2026

- Sunday 17 Jan has a new photo, taken on the blue courts like the real venue (Joseph, 29 Dec 2026, photo A).

## trial-b290 · 29 Dec 2026

- The message bar (for example "Tour skipped...") now always shows 8px from the top of the screen, in the same place on every screen, over the top bar, pop-ups and the keyboard, instead of jumping to sit under whichever top bar was showing (Joseph, 29 Dec 2026).

## trial-b289 · 29 Dec 2026

- Sunday 17 Jan's photo is now the group of ten at the net (Joseph, 29 Dec 2026, option B).

## trial-b288 · 29 Dec 2026

- The Live games and Test games headings are back on Home, with Previous games at the bottom as before. The walkthrough and questionnaire say "under Test games" again (Joseph, 29 Dec 2026).

## trial-b287 · 29 Dec 2026

- Sunday 17 Jan has its own photo (four players with racquets) and the test game shows a player practising, so the cards on Home look different. Sunday 10 keeps the group photo (Joseph, 29 Dec 2026, option C).

## trial-b286 · 29 Dec 2026

- The test game's tag says Test instead of Hosting, on Home and in Calendar, and the questionnaire's picture matches (Joseph, 29 Dec 2026).

## trial-b285 · 29 Dec 2026

- Home has no Live games or Test games headings: the live games in date order, then the test game. The test game card is yellow, the same colours as its Test only strip, instead of the green of your booked games, on Home and in Calendar. The questionnaire's picture and wording match (Joseph, 29 Dec 2026).

## trial-b284 · 29 Dec 2026

- Two Sundays and one test game: Sunday 10 and Sunday 17 Jan both show to everyone, with Cameron hosting both. The preview nights and the 1 on 1 singles example are gone, so everything on Home can be joined. One test game, called "Test game: get to know Campa", shows only to the main host (Cameron) and the Campa admin, never to co-hosts or players; the Wednesday test game is gone. The host walkthrough, the questionnaire and the group's About text match (Joseph, 29 Dec 2026).

## trial-b283 · 28 Dec 2026

- The trial is Sundays only: the Wednesday 13 Jan live game is hidden from everyone (not deleted), because James said Wednesdays are trying another app. Sunday 10 Jan is the one live game showing, with Cameron hosting both Sundays.

## trial-b282 · 28 Dec 2026

- The forecast on outdoor game pages is real now: MET Norway's forecast for the venue and the game's start time, in place of sample weather by day of the week. It shows from about 9 days before a game, with rain in millimetres, an hour-by-hour strip in the last 2 or 3 days, and the credit in the sheet. Free for commercial use; Open-Meteo's paid plan once Campa makes money (Joseph, 28 Dec 2026, option C).

## trial-b281 · 28 Dec 2026

- Campa moves to app.playcampa.com, to match the social handles. Old app.campasport.com.au links forward to the same page on the new address, with everything after the ? kept, so shared game links still work. The app's contact email is hello@playcampa.com (Joseph, 27 Dec 2026, plan approved).

## trial-b280 · 28 Dec 2026

- The website no longer asks to turn on notifications, because it can't send any while Campa is closed: sign-up is one step shorter, game pages have no Get game alerts bar and Settings has no Game alerts switch. Email me game alerts stays, on to start with (Joseph, 28 Dec 2026, Board 1 option A).

## trial-b279 · 27 Dec 2026

- Contact sharing is switched off until it's real: the Settings row is gone, and tapping a player shows their name and level, "To reach them, use the game or group chat", Block and Report, with no Request contact details and no sample phone number. The code is kept for the real build (Joseph, 27 Dec 2026).

## trial-b278 · 27 Dec 2026

- Settings: the three switches that did nothing are gone (Only tell me about my games, Sync my games to my phone calendar, Game reminders). One grey line in their place says you only hear about games you've joined or are waiting on, and that Calendar adds games to your phone's calendar (Joseph, 27 Dec 2026, option A).
- Calendar: the bottom row says "Add my games to my phone calendar. A copy. Add again if a game changes." instead of saying it updates automatically (Joseph, 27 Dec 2026, option A).

## trial-b277 · 27 Dec 2026

- Alerts: swiping an alert no longer shows the Unread and Delete buttons through its text, the buttons sit flush with the panel's rounded edge, and a swipe straight after opening Alerts works instead of landing on the loading outline. A deleted alert keeps its game photo in Trash.

## trial-b276 · 27 Dec 2026

- When a host cancels, card, Apple Pay and Google Pay players see the real credit: $16.30 on a $15 game (the game and the service fee), and Ask for a $16.30 refund instead. Bank transfer players still see $15. Hosts' refund rows and the Cancel this game question show the same amounts, and Campa credit's history says "Game and service fee back" only when the fee came back.

## trial-b275 · 27 Dec 2026

- Tidy-up: removed the last style and two checks left from the old in-page drop-out confirm, which Campa's own pop-up replaced in trial-b271. Nothing changes on screen.

## trial-b274 · 27 Dec 2026

- New public pages for the App Store and Google Play: app.campasport.com.au/privacy/ (the draft privacy policy and terms, marked Draft) and app.campasport.com.au/delete-account/ (how to delete an account, and what's deleted and kept).

## trial-b273 · 27 Dec 2026

- The walkthrough's Map step shows Google's map picture instead of the street map, wherever Google's map works.
- The Chat button stays in place while you scroll, instead of fading away on the way down.

## trial-b272 · 27 Dec 2026

- Phones load the new sign-in, live and photo code from trial-b271 straight away, instead of an older saved copy.

## trial-b271 · 27 Dec 2026

- UX writing fixes, all 29 from the 27 Dec audit (Joseph approved each one). Bank transfer says "Spot held" and "Waiting for Cameron" until the host confirms, instead of "You're in". Get paid says hosts get the full $15. Can't make it opens Campa's own pop-up that says what happens to your money first. Sign-up says "Pay and you're in" and no longer promises a 2-hour spot offer. The group says Sunday and Wednesday are both open. The game form says Campa doesn't cancel games by itself yet, and its drop-out field matches Manage game (24 hours or more before: their choice, credit or a refund). The pay sheet is called Pay & play, game pages show the finish time ("5:00 to 6:30pm"), alert titles are clearer, gender and date of birth say what they're really for, and about 30 lines use plain contractions.
- Alerts: deleted alerts really stay in Trash for 30 days on that phone, kept across reloads, with a bold countdown that turns apricot at 5 days or fewer.
- Courts: fair courts no longer show "Levels 6 v 6". Only an uneven court gets a note, "Sides uneven: 7 v 5", in apricot.
- Things to know: up to 150 words for the main text and items together. Typing stops at the limit, and a small line counts down. Live games need `Campa TRIAL Things to know 150 words 27 Dec 2026.sql` run first.
- Settings › Help and feedback: four short help pages and Send feedback by email. Daily summary, Hosting stats and Linked ratings (UTR) are gone from Settings until they really work.
- The sign-in error, when sign-in emails aren't working, gives the support email on its own line, and it can be tapped.
- Walkthrough: the host card on the three dots is now "The Manage game menu". Welcome slide 2's photo shows "Hosted by Sam" and the finish time.

## trial-b270 · 27 Dec 2026

- On the live app, ?demo, the ?screen= shortcuts and ?noonb no longer open the demo or skip sign-in: everyone signs in first. They still work on the sandbox, so the walkthrough links (?demo&screen=tour and ?demo&screen=tour-host) now live there.

## trial-b269 · 27 Dec 2026

- If sign-in can't load, the live app no longer turns into the demo. The opening screen keeps trying for up to 10 seconds ("Still connecting"), then says Campa can't connect, with Try again and the support email, and nothing behind it opens. The sandbox and ?demo are unchanged.

## trial-b268 · 27 Dec 2026

- The Supabase sign-in library (supabase-js 2.120.0) now comes with the app in `vendor/` instead of loading from jsDelivr, so a blocked or changed outside copy can't stop sign-in or drop players into the demo. Taken from Supabase's own npm package and checked by its fingerprint.

## trial-b267 · 27 Dec 2026

- Settings › Community guidelines: five short points on how we play together, in the reading style.
- Campa credit: a history under the total, newest first. Credit from a bank transfer game says which host's games it works on. Shows once the credit history SQL has been run.
- Receipt: games paid by card, Apple Pay or Google Pay have a Receipt button that opens the receipt in the app. Email me a copy and the emailed receipt come once the campa-emails function is set up.
- Settings › Email me game alerts: built, and hidden on the live site until the emails are set up.

## trial-b266 · 27 Dec 2026

- No app changes: a code note about polls is corrected.

## trial-b265 · 27 Dec 2026

- Privacy policy and terms: the smaller headings are dark Inter bold with more space above each, so long text is easier to scan. Terms of Use gets more space above it too.

## trial-b264 · 27 Dec 2026

- Swipe down to close: drag any sheet down (from anywhere once it's scrolled to the top, or from its grey bar or title), or flick it, and it closes the same way × does. A short drag springs back. The pay sheet doesn't move while a card payment is under way.

## trial-b263 · 26 Dec 2026

- Privacy policy and terms: the smaller headings (What we collect, Why and the rest) are the grey uppercase labels used elsewhere in Campa. Privacy Policy and Terms of Use stay as big headings.
- Tapping the × icon itself on Privacy policy and terms now closes it. Before, only the edge of the round button worked.

## trial-b262 · 26 Dec 2026

- The pay sheet says the date as well as the day and time ("Sun 10 Jan · 5:00pm"), and so does the Apple Pay and Google Pay sheet.
- Cancel game, refunds, removing a player and sharing courts ask in Campa's own pop-up, with a red button for the hard-to-undo ones, instead of the browser's grey box.
- A shared Campa link shows one Campa card in Messages and WhatsApp: the Sunday group photo, "Campa" and "Sport is better shared".
- Game cards say "Only 3 spots left" in apricot once 5 or fewer spots are left.

## trial-b261 · 26 Dec 2026

- A card payment that didn't finish now says so on the game page, with how long the spot is held and a Finish paying button, instead of "Waiting for the host to confirm your transfer".
- The pay sheet's card step has Back at the top left and Close at the top right. Close asks "Leave without paying?" first, and tapping outside or Escape no longer loses a held spot.
- Co-host money limits: credit is $1 to $50 a time, never to yourself, and Campa credit in Payments shows who gave it. Only the main host (or the Campa admin) can change Paid to. The database side needs "Campa TRIAL co-host money limits 26 Dec 2026.sql".
- New players see a welcome card at the top of Home, with their first name and the live game's photo, until they join a game or tap ×.

## trial-b260 · 26 Dec 2026

- The background reload of every game waits while Join and pay is open, and keeps the game you're paying for even if its reload fails on a patchy connection, so a payment can't get stuck half way.

## trial-b259 · 26 Dec 2026

- Getting there and the maps put the Sunday games on GCA Tennis's courts and the Wednesday games on Miami Tennis Courts, instead of the middle of Broadbeach or Miami. Apple Maps and Waze get the street address and the courts' exact spot.

## trial-b258 · 26 Dec 2026

- Game pages read their player list through a new safer path: everyone still sees who's in, but how someone paid, their credit, refunds and check-ins only show for your own spot, or for everyone if you host the game (access rules check). Works before and after the matching database step.

## trial-b257 · 26 Dec 2026

- Settings › Email › Edit opens Change your email: type the new email, then a 6-digit code goes to the new email and one to the current email, and the email changes once both are typed.

## trial-b256 · 25 Dec 2026

- Settings › Privacy policy and terms opens the privacy policy and terms (still marked Draft), with the out-of-date parts fixed: card payments go to Campa, photos are stored, gender only helps hosts sort courts.
- Privacy and blocking › Download my data opens a short sheet, and Email my data opens your email app to ask Campa for a copy.
- Venue pages no longer show "Book on the venue's site" or the venue bookings row, which went nowhere.

## trial-b255 · 25 Dec 2026

- Manage game › Payments: a new row, "You get $15 from each player · Whichever way they pay", that folds open to the same two boxes as Get paid (card through Campa, and bank transfer to your PayID). On live games and the TEST games (option C).

## trial-b254 · 25 Dec 2026

- Delete account: shows your Campa credit and that deleting loses it. "What stays" now says a record of each payment and refund is kept for 5 years without your profile (shown once the database step "Campa TRIAL delete account keeps records 25 Dec 2026.sql" has run). Wording fixed: no "linked ratings" or "saved cards", and the host message says Ask Campa.

## trial-b253 · 25 Dec 2026

- TRIAL: photo buttons. Your profile photo's sheet has Take a photo (the camera, straight away) and Choose a photo, and sign-up's Add photo has the same two. The banner keeps Choose a photo and Free stock photo. In the App Store and Google Play apps Choose a photo opens the phone's photos straight away.
- TRIAL: buttons that went nowhere now work. A venue's Directions opens Getting there instead of a "Would open Maps" message, Privacy and blocking's Delete account opens the real Delete account page, preview games' open spots are no longer a join button, and Settings shows your own email instead of a made-up one.

## trial-b252 · 25 Dec 2026

- Venue page: the venue's logo sits inside the cover photo, bottom left, as in MAIN, instead of half over it.

## trial-b251 · 25 Dec 2026

- Check in keeps one shape while hosts tick: the hint and the Rebuild button are there from the start (Rebuild greyed until enough are ticked), and a tick only changes its own row, so rows never jump and quick taps land on the right player.
- The floating Chat button steps out of the way while you scroll down a game, and comes back when you scroll up or reach the end.
- Safari no longer turns phone numbers into blue links.
- TEST games: Manage game's Hosts and Payments now match the page ("Cameron and you", "PayID · paid to Cameron", Players pay Cameron, card payments through Campa).
- Live games: hosts other than the Campa admin see Card payments as "Through Campa · paid out Mondays", with no Set up button.
- Walkthrough: the highlight no longer draws over the top bar on small phones, Share courts highlights its buttons, "See what you pay" highlights the fee and total, example chat times are in order, and Next always responds while a step is animating.

## trial-b250 · 25 Dec 2026

- Venue page as in MAIN: "Venue · Burleigh Waters · Tennis", three real numbers (games on Campa, players booked, hosts), the address with Directions and how bookings work as fact rows. Directions replaces the Open in Maps button, and the top bar waits for the name (BOTH, audit F26).

## trial-b249 · 25 Dec 2026

- TRIAL: phones load the new People code (trial-b248 kept the old campa-live.js version number, so browsers used their saved copy).

## trial-b248 · 25 Dec 2026 (the trial-b247 tag marks this change before b245 and b246 were merged in; it never went live)

- TRIAL: Community, People shows Following, then Your groups, then Recommended (people at your level you haven't played with). Each row has a Follow button that becomes a light green Following with a tick, with Undo; Unfollow is also in the three-dot menu. Following tells nobody (Supabase follows table).

## trial-b246 · 25 Dec 2026

- TRIAL: photo buttons open your phone's own photos, never Campa's pretend camera roll. The round photo's camera opens a Profile photo sheet (Choose a photo, Remove photo), then a round move and zoom, and it's saved to your account with Undo; the banner and sign-up's Add photo save too, and a live game's cover from the host's phone is saved (option B). Your photo shows wherever your name shows, to people signed in (option A). Needs "Campa TRIAL photos 25 Dec 2026.sql" (Supabase).

## trial-b245 · 25 Dec 2026

- Preview games' small square pictures (Calendar and lists) no longer have PREVIEW ONLY written across them; the Preview only tag beside them says it.

## trial-b244 · 25 Dec 2026

- TRIAL: a new host's PayID can be added with their invite (Supabase). Players see it straight away, and it moves onto the host's own account when they sign up; Get paid then says "Added by Campa from your host invite" until they save it. Cameron's PayID moved from the admin account onto his invites. The Hosts pop-up counts an invite's PayID. Organisers' questionnaire matches.

## trial-b243 · 25 Dec 2026

- TRIAL: bank transfer names the game's main host ("Cameron ticks you off") and pays their own PayID, falling back to the Paid to's (Supabase). Hosts' Get paid shows only Your PayID; card set-up stays with Campa. The Hosts pop-up warns only when no PayID is set. Sandbox, walkthrough and the organisers' questionnaire match.

## trial-b242 · 25 Dec 2026

- No app changes: this release put trial-b241 live.

## trial-b241 · 25 Dec 2026

- TRIAL: Get paid and Payments show what you get from each player, with one box for card, Apple Pay and Google Pay and one for PayID (option A).
- The walkthrough's map is a picture that comes with the app, so it shows straight away, and hosts and players see the same map and pins.
- The walkthrough's Calendar opens on a real game, never a Preview only night.
- Pop-up messages at the top only move up when you swipe them, never sideways.

## trial-b240 · 24 Dec 2026

- TRIAL: bank transfer is back on the January games, straight to the host's PayID with no fee, while card, Apple Pay and Google Pay go through Campa. The sandbox and walkthrough match again (undoes trial-b238, Joseph).

## trial-b239 · 24 Dec 2026

- BOTH: Add a sport has "Not sure? Answer three questions" under the levels, the same three questions as sign-up. Use picks the level and fills "How long have you played?" from the first answer (option B).
## trial-b238 · 24 Dec 2026

- TRIAL: every payment goes through Campa. Bank transfer straight to the host is off on the January games (in Supabase, live straight away), and the sandbox and walkthrough now show Apple Pay or Google Pay and Card, with the service fee.

## trial-b237 · 24 Dec 2026

- Campa admin: Joseph can manage every TRIAL game without being shown as a host. His Manage game says "Campa admin · Hosts and players don't see you", and Settings has a Campa admin box to turn his alerts on or off for each game.
- Admin alerts: copies of host alerts show which game and date they're about, and who they went to.
- Hosted by: game pages show the real hosts, main host first. Until they sign up, Sundays read "Hosted by Cameron and James Deacon".

## trial-b236 · 24 Dec 2026

- Walkthrough: when a pop-up opens (Manage game, Payments and the rest), the highlight waits until it has slid up and then moves once, instead of chasing it, and its close button no longer shows a green focus ring.
- Walkthrough: the Calendar step opens on the fullest week ahead (11 to 17 Jan) with its first game at the top, instead of an empty week.
- Walkthrough: a lit Settings row has the same space above its top line as below its bottom line.
- TEST games: a host who is signed in reads "Hosted by you" with their own photo, so Cameron no longer sees "Hosted by Cameron and you".
## trial-b235 · 24 Dec 2026

- Host walkthrough: in "Everything in the three dots", the finger taps the ⋮ button first, then the Manage game list opens, so it's clear where the list comes from.
- Host walkthrough: the drag step is called "Or hold and drag a player" and says to press a player until they turn green, then drag.

## trial-b234 · 24 Dec 2026

- TRIAL: polls on the live games. Hosts get the dashed Add a poll card and Add a poll (or Edit poll) in the ⋮ menu, players with a spot vote, and it all saves in Supabase. The polls SQL was run on 24 Dec 2026.

## trial-b233 · 24 Dec 2026

- TRIAL: the sandbox's pay sheet matches the live one: express checkout, Card and Bank transfer, with the service fee.
- TRIAL: Finish your profile in Settings shows a thin bar under the words instead of a ring.

## trial-b232 · 24 Dec 2026

- TRIAL: Settings, Location is now the same as MAIN: type the place with suggestions, a fixed map that fits the circle, a 5 to 100 km slider, the count, then Save location.

## trial-b231 · 24 Dec 2026

- TRIAL: a long Manage game menu stops halfway through a row, fades at the bottom and shows an "N more" chip that scrolls down.

## trial-b230 · 24 Dec 2026

- BOTH: accessibility (WCAG 2.2): the bottom bar reads out Alerts and Community; Calendar days and the chat button are read out with the words they show; unread dots, counts and the "needs you" dot are read out; the two urgent Alerts rows read out their title. Nothing looks different.

## trial-b229 · 24 Dec 2026

- BOTH: Ask Campa understands any mix you type, in the order you say it: level, women and men, mixed doubles, similar or mixed ages, regulars or newcomers with regulars, who lives near each other, friends and new faces.

## trial-b228 · 24 Dec 2026

- BOTH: stacked logo on the opening screen has the globe over the middle of the M, not the middle of the whole word.

## trial-b227 · 24 Dec 2026

- BOTH: the message bar (toast) is always 8px under the top bar, on every screen and over pop-ups, never under the Test only, Cancelled or Get game alerts strip.

## trial-b226 · 24 Dec 2026

- BOTH: Get game alerts is smaller: the label is 14px like the message bar, and Turn on is a 30px button like the small Follow buttons.
- Calendar: preview nights say PREVIEW ONLY across their photo, as on Home, 1 on 1 round photos included. Hosts now see the TEST games in Calendar too, marked TEST ONLY; players never see them.
- BOTH: 1 on 1 games show the person's round photo with a thin grey outline wherever a game has a small picture (Calendar, Previous games, Messages, Alerts), since they have no cover photo.
- BOTH: in Edit courts, Ask Campa understands "women together, men together" (girls, boys, ladies, guys too) and "mixed doubles", using the gender people gave at sign-up, for that game's hosts only. The gender wording in Your profile and sign-up now says it also helps hosts arrange courts. Live games need "Campa TRIAL host court genders 24 Dec 2026.sql"; the TEST games work without it.
- TRIAL: Settings, Your profile shows Add a sport, as in MAIN: every sport is a box, your sports first, light green with a tick. Signed in, each sport and level saves to your account, and saving Tennis also updates the level hosts sort courts by. Tennis can't be removed. Needs "Campa TRIAL your sports 24 Dec 2026.sql" run first.

## trial-b225 · 24 Dec 2026

- TRIAL: the old Note to the host card under Courts on live games is gone. Send note to host, in Let the host know, replaces it. Notes already saved still show to hosts.

## trial-b224 · 24 Dec 2026

- Cameron hosts both nights while James has a break: in the organiser questions, Cameron now also gets the Sunday test game and Sunday co-host questions.

## trial-b223 · 24 Dec 2026

- TRIAL: Manage game on the TEST games has a dashed Add a poll card until a poll is posted, and Add a poll (or Edit poll) in the ⋮ menu.

## trial-b222 · 24 Dec 2026

- A new host's first alerts fit them: the sign-up alert says "made you a host of" (titled You're a host), and the New game alert shows a host their own night, so Cameron sees Wednesday 13 Jan instead of Sunday. Players still see Sunday.

## trial-b221 · 24 Dec 2026

- Cameron's first live Wednesday is now Wed 13 Jan, after Sunday 10 Jan. Wed 6 is hidden (not deleted, and its weekly repeat is off), the preview nights move to the week of 11 to 15 Jan, and the Wednesday test game and its questionnaire picture say Wed 13 Jan.

## trial-b220 · 24 Dec 2026

- The host walkthrough now ends on Home at the top, like the player one: "You're all set" points at your real games, with the test games below for practice and the preview nights after them.

## trial-b219 · 24 Dec 2026

- TRIAL: the TEST games' Payments pop-up has Your PayID with Add or Edit, as live games do. Saving it changes your real PayID. Every game's Payments now says your PayID is the same for all your games.

## trial-b218 · 24 Dec 2026

- BOTH: in Edit courts, Sitting out ends with an empty dotted Drag here card the size of a player, so it's clear you can drop someone there.

## trial-b217 · 24 Dec 2026

- TRIAL: the walkthrough has its own Groups screen after Messages, with Social Tennis Gold Coast lit: open it for members, every night it runs and the group chat.

## trial-b216 · 24 Dec 2026

- BOTH: the court net line is dark green again, so it's clear which side of the court each player is on.

## trial-b215 · 24 Dec 2026

- BOTH: the court net line is white and a little thicker, matching the court lines, instead of mid green.

## trial-b214 · 24 Dec 2026

- BOTH: the net line down the middle of each court card is mid green instead of dark green, so the players stand out.

## trial-b213 · 24 Dec 2026

- TRIAL: in Your game, Let the host know starts with Send note to host, which opens a private message to the host, just the two of you.
- BOTH: the Get game alerts bar's words are semibold instead of bold, so the Turn on button leads.

## trial-b212 · 24 Dec 2026

- TRIAL: Manage game, Give someone credit opens a list of everyone in the game, A to Z, with search at 10 or more. Tapping a name opens Give [name] credit. Live and TEST games, from the dashed card and the three-dot menu.
- BOTH: on the opening screen, Sport is better shared is as wide as the CAMPA wordmark at every screen size.
- TRIAL: the host walkthrough starts on Home with the Wednesday TEST card lit, then opens inside the game for "Your first game is set up for you". Edit courts is now two steps that act it out on the real editor with a finger dot: tap a player, tap another and they swap, then press, drag onto someone and everyone moves along one. Each repeats while the step is open, and nothing is kept. The three-dots step opens the menu, so hosts see every action for the game in one list.
- TRIAL: in the host walkthrough, Get paid first shows its row in Settings, where hosts tap, then the Get paid screen. Walkthrough progress is a bar that fills, for players and hosts, instead of dots. A green button lit by the walkthrough (Map, Pay & play) shows a slightly darker green, so it looks tappable.
- TRIAL: Manage game, Hosts comes up from the bottom like the other Manage rows, not as its own page. Edit on Paid to and each three-dot menu slide in with Back to Hosts.

## trial-b211 · 24 Dec 2026

- BOTH: Manage game, Hosts is cleaner: Paid to on top with Edit and a warning when that host has no PayID, then the hosts with Remove in each row's three-dot menu, then Add a co-host: a search field with up to three of the game's players underneath in dotted rows, each with + Add, and typing searches everyone on Campa. In MAIN it's now its own page, as in TRIAL.
- BOTH: messages that pop up after an action (such as "Saved") stay at the top of the screen under the top bar, even with a pop-up open, instead of sitting inside the pop-up.
- TRIAL: in Manage game, Players, the first tile says Going instead of In. It counts everyone with a spot (Paid plus To check), matching "24 of 24 going" on the game page.
- TRIAL: on live games, hosts' See more box under Courts is now a Players by court row, in the same style as Manage game, with more room around the line above it. It opens a pop-up with each court's players: level, payment, any note, a Check in button that presses in (with Undo) and the three-dot menu, which has Remove from game.
- TRIAL: the host walkthrough is longer. After the player steps, hosts get 13 steps on the host-only Wednesday TEST game, each showing the real screen: practice game, first game, Get paid, Manage game, checking transfers, payments and drop-outs, credit and co-host, courts by level, Edit courts, Court map, Share courts, the three dots and the game chat (with marked example messages). Hosts finish there instead of on Home; players are unchanged.

## trial-b210 · 24 Dec 2026

- BOTH: in the courts row, Check in replaces Post to chat. Hosts tick who has arrived, and Rebuild courts with who's here balances the courts by level from them; anyone not here sits out until they're ticked and the courts are rebuilt.
- TRIAL: in Manage game, Players, Paid on a confirmed transfer is now a light green button with a tick, the same size as Confirm, so it's clear it can be tapped to undo. Confirm, Paid and the ⋮ menu's Mark as paid or not paid each offer Undo in the message for 5 seconds.

## trial-b209 · 24 Dec 2026

- BOTH: in Edit courts, a player turns light green as soon as you press it, stays green while you drag it, and fades back to white 0.2 seconds after it lands. Tapping one player then another to swap them works as before.

## trial-b208 · 24 Dec 2026

- TRIAL: Shan has a new, sharper profile photo and a banner of a player on a clay court.

## trial-b207 · 24 Dec 2026

- BOTH: small photo boxes (Calendar, lists, map cards, the pay sheet) load a 240px copy of the photo, about 25KB instead of 300KB, so they show straight away on a phone.
- TRIAL: the walkthrough's drop-out step says what you paid comes back as Campa credit or a refund, whichever the host has set for that game.
- TRIAL: a highlighted row in the walkthrough has the same space above its top line as below its bottom one.
- TRIAL: the Friday Night Social Tennis preview at Miami is $15, not $12.

## trial-b206 · 24 Dec 2026

- TRIAL: in Manage game, Players, tap Paid on a PayID payment to mark it as not paid straight away. Rows stay in place, and in their tab, while the pop-up is open, so Confirm or Paid can be undone at once. They sort again when you close it.

## trial-b205 · 24 Dec 2026

- BOTH: the three circles under Collected in Manage game are the very light grey of the filled boxes, not a mid grey.

## trial-b204 · 24 Dec 2026

- TRIAL: the demo's pay screen shows Google Pay beside Apple Pay. The live app still shows only the phone's own wallet.
- TRIAL: in the walkthrough, the Choose how to pay step is shorter and starts at the top of the pay screen, so all four ways to pay show under the card, even on a small phone.

## trial-b203 · 24 Dec 2026

- BOTH: in Manage game, the three circles under Collected (Spots left, To check, Waitlist) are light grey, so the green card leads.

## trial-b202 · 24 Dec 2026

- TRIAL: the walkthrough's pay screen picks Bank transfer, which has no service fee, so it shows the game price as the total. The Choose how to pay step says bank transfer has no fee.
- TRIAL: the walkthrough's map step says the Map button shows the games as pins, instead of asking you to tap it.
- TRIAL: the two trial-b201 changelog headings are now one.

## trial-b201 · 24 Dec 2026

- TRIAL: walkthrough wording. Community says People fills up once you join a game. Settings says Location, not area. The host step about posting a game now says Campa sets up the first game and hosts use Duplicate game after that. The three dots step points to Manage game for who has paid, instead of ticking off payments.
- BOTH: Playtomic is gone everywhere: Linked ratings is UTR only.

## trial-b200 · 24 Dec 2026

- TRIAL: in the walkthrough, the Home tab and Pay & play highlights start at the bottom bar's top line instead of sitting above it.
- TRIAL: the walkthrough's Open to join example has no price tag, because the price is on the card's bottom right now.
- TRIAL: during the walkthrough only the card's buttons work. Tapping the highlighted item, such as Map, does nothing.
- TRIAL: two links open the walkthrough straight away in the demo: ?demo&screen=tour (player) and ?demo&screen=tour-host (host).

## trial-b199 · 24 Dec 2026

- TRIAL: Your profile starts with your banner and round photo, each with a camera, as in MAIN, then your sports, then the rest. The separate Cover photo section is gone; the banner camera opens the same choices.

## trial-b198 · 24 Dec 2026

- TRIAL: on the map, preview games' cards say PREVIEW ONLY across the photo, the same way TEST ONLY games do and as they do on Home.

- BOTH: on the 3D court map, "Clubhouse" now reads upright when the map zooms in to the entry, instead of looking squashed. It stays hidden on the zoomed-out venue view.

## trial-b197 · 24 Dec 2026

- BOTH: fields with an icon or a clear button inside only show the focus line and glow on the outer box, never on the text inside.

## trial-b196 · 24 Dec 2026

- Organiser questions: the bank account box no longer asks for an email. Joseph asks for it in the WhatsApp message instead.

## trial-b195 · 24 Dec 2026

- Organiser questions: the setup question now asks whose bank account the night's money goes into and the email they'll sign up with, in its own box. Get paid asks for PayID and card payments. Every question that sends hosts into the app has an apricot "Real, not a test" note to stay in their test game, because payments are live.

## trial-b194 · 24 Dec 2026

- BOTH: in Players, the Paid tag sits on the right where Confirm is, lined up with it. Not received stays as a tag after how they paid, because Confirm still shows.

## trial-b193 · 24 Dec 2026

- BOTH: in Players, Paid is a small green rectangle tag after how they paid, like Recommended in People. Not received is the same tag in apricot. MAIN's big Paid pill is gone (undo a transfer from the ⋮ menu).

## trial-b192 · 24 Dec 2026

- BOTH: Players pop-up: a little more room under the search bar. A player's ⋮ menu slides in from the right, and Back slides the list in from the left.
- TRIAL: in Players, Waiting can be tapped and shows the waitlist in order (1st, 2nd, 3rd on the waitlist). In shows only people who are in.

## trial-b191 · 24 Dec 2026

- Card, Apple Pay and Google Pay now take real payments (Stripe live).

## trial-b190 · 24 Dec 2026

- BOTH: the game summary line keeps one swipeable line but goes back to space, dot, space between the parts instead of grey lines.
- BOTH: Edit courts help text says what tap and drag do now: tap two to swap, drag onto someone to move everyone in between along one.

## trial-b189 · 24 Dec 2026

- BOTH: the line under a game's title (sport, vibe, level, spots) stays on one line you swipe across, like Hinge, with thin grey lines between the parts. It fades at the right only while there's more to see (audit F05, option B).

## trial-b188 · 24 Dec 2026

- TRIAL: hosts get the same 3D court map as players and MAIN, with the round's courts in green, instead of the flat map (audit F31). The host's courts hint now says players see "Courts coming soon".
- BOTH: once the courts are shared, Share courts stays in the row as a pressed "Shared" button with a tick, instead of disappearing. Tapping it says to use Edit courts to share again. TRIAL: players read "Courts by level, shared by the host", as in MAIN.

## trial-b187 · 24 Dec 2026

- BOTH: courts have no outline when you're only looking; the green outline shows in Edit courts. Hosts see every court; players still see their own, then See more.
- BOTH: in Edit courts, moved players' light green fades twice as fast.

## trial-b186 · 24 Dec 2026

- BOTH: "Edit photo" instead of "Change photo" (audit F32); a long PayID or email drops under its label on narrow screens (F33); the place you play from is called Location everywhere, as in the filter: Settings row, screen title, Edit location, Save location, Your profile and the sign-up step.
- TRIAL: in the demo, Pay & play on the live Sunday and Wednesday games shows every way to pay (Apple Pay, Google Pay, card and PayID), as live does (audit F36).

## trial-b185 · 24 Dec 2026

- BOTH: Edit courts: players just swapped or moved flash light green, then fade back to white.
- BOTH: map pins use the app's font (Inter) instead of Google's Roboto (audit F34).

## trial-b184 · 23 Dec 2026

- BOTH: Edit courts: tap a player and they turn light green, tap another and the two swap and both stay light green. Dragging a player onto someone now puts them in that spot and moves everyone in between along one, across each row and then down, instead of swapping the two.
- TRIAL: in live games' Edit courts, the picked player and the two just swapped are light green.

## trial-b183 · 23 Dec 2026

- BOTH: design audit fixes Joseph answered on 23 Dec. Host instead of Organiser everywhere players read it; even space either side of the dot in "4 going · 8 spots left"; played games drop Full and the waitlist note; a host not playing a full game sees the Hosting bar, never Join waitlist; "Message all players" in every host menu; "Courts coming soon"; Hosting stats says your stats start after your first game; fee breakdowns show cents ($15.00); test games paid to Cameron and James; Get paid wording; long choices end in …; number boxes typed with no arrows; Social / Mixed / Competitive as a segmented control; distance 5 to 100 km; Your profile without Edit and Preview tabs; "Version 0.2"; sign-up code wording; terms point 2 reworded.

## trial-b182 · 23 Dec 2026

- BOTH: one focus style for every field you type in (form fields, code boxes, message boxes, search bars, the handle field and the New game title): a 2px green line with a soft green glow. Errors show the same in red.

## trial-b181 · 23 Dec 2026

- BOTH: Calendar days with no games show just the date, without "No games".
- BOTH: game page maps use the same teardrop pin as the area maps.
- BOTH: on sign-in and sign-up steps, Back and Continue ride on top of the iPhone keyboard.
- BOTH: a search field at the top of a pop-up (Where is it?) no longer has its focus ring cut off.
- TRIAL: live games' courts buttons are one row of round buttons (Edit courts, Court map, Share courts), like the TEST games; Rebuild by level shows below only after a host moves players.

## trial-b180 · 23 Dec 2026

- BOTH: a little more space between Collected and the amount in Manage game.

## trial-b179 · 23 Dec 2026

- BOTH: Manage game's three stats are centred, each with an icon on top, the number, then one line (Spots left, To check, Waitlist). To check's apricot dot sits on its icon.

## trial-b178 · 23 Dec 2026

- BOTH: with a pop-up open, messages like "Swapped You and Priya" show just under the pop-up's header, not partway down it.

## trial-b177 · 23 Dec 2026

- BOTH: Your game on a game page has a line and a "Your game" heading above the card, like Poll. The small title inside the card is gone.

## trial-b176 · 23 Dec 2026
- Manage game is simpler: the ring and the money, then three stats (Spots left, To check with an alert dot, Waitlist). The rows only say what these don't, with an apricot count when something needs you. Share game is a big button above Cancel this game. Message, Give credit and Confirm round buttons are gone: tapping Players opens the payments to check.
- On a live game, hosts see the Courts box under Manage game, the same order as the TEST games.

## trial-b175 · 23 Dec 2026
- The Manage heading in Manage game uses the usual capital section label.
- The Repeat every week switch shows on when it is on.
- A player's pop-up opened from Players has a back button at the top left that returns to the list.

## trial-b174 · 23 Dec 2026

- BOTH: How the night runs drop-downs say "Golden point" and "15 minutes", so they fit on small phones in Safari. Things to know keeps the full wording.

## trial-b173 · 23 Dec 2026
- Manage game is a short, Wise-style summary: a card with players paid and money collected, round buttons for Message, Give credit and Confirm, a Manage list, and dashed cards for things not set up yet. Confirm opens every payment to check. The game menu lists the same parts.

## trial-b172 · 23 Dec 2026
- The court drawings in the courts box are a lighter green with a softer edge.

## trial-b171 · 23 Dec 2026
- The courts box on a game page is quiet grey instead of light green.

## trial-b170 · 23 Dec 2026
- The host's courts actions are one row of round buttons: Court map, Post to chat, and Share courts on the right.

## trial-b169 · 23 Dec 2026
- The venue logo square now sits exactly half over the cover photo, like the group header.

## trial-b168 · 23 Dec 2026

- TRIAL: Set a new password no longer gets stuck on "Use at least 8 characters" when the password is the one you already have. It now carries on.

## trial-b167 · 23 Dec 2026
- Edit game on a live game opens the same page as New game, with Finishes, Level, Vibe and Cover. The group and venue stay fixed.

## trial-b166 · 23 Dec 2026
- Join and pay: inside the last 24 hours, the drop-out line says you get your money back only if someone from the waitlist takes your spot, instead of "drop out at least 24 hours before".

## trial-b165 · 23 Dec 2026
- Pop-ups at the top now sit 8px below the top bar instead of over it, so the back button and title stay clear.

## trial-b164 · 23 Dec 2026
- Cancelled games: a soft red strip under the top bar says it's cancelled, why, and what happens to your money, and stays while you scroll. It replaces the box in the page.

## trial-b163 · 23 Dec 2026
- Join and pay: the drop-out line now matches the game's own setting (credit, refund, or the player's choice), and says the service fee isn't refunded where that applies.
- Errors: "Can't reach Campa" is gone. With no internet it says "No internet connection"; when Campa's server fails it says "Something went wrong on Campa's side".

## trial-b162 · 23 Dec 2026
- Get game alerts: the strip under the top bar is now grey, with the green Turn on.

## trial-b161 · 23 Dec 2026
- Typing a message: the pop-up and chat sheets now sit above the phone's keyboard instead of behind it.

## trial-b160 · 23 Dec 2026

- Payments: no line under the last player in the list.

## trial-b159 · 23 Dec 2026

- Join and pay: one-tap Apple Pay and Google Pay. The phone's own button sits at the top and opens its sheet straight away; the spot is held after Face ID. Card and PayID sit under "or pay another way". If the last spot goes while paying, nobody is charged.

## trial-b158 · 23 Dec 2026

- Join and pay: choosing Apple Pay shows only the Apple Pay button (and Google Pay only Google Pay), with Pay by card instead under it.

## trial-b157 · 23 Dec 2026

- Pop-ups show at the top of the screen, floating over the header, so Chat and Map no longer move. Swipe up, or tap, to close.

## trial-b156 · 23 Dec 2026

- Messages: game and group chat names are in Mona Sans, like the game cards.
- Invites: more room between the name and "invited you".

## trial-b155 · 23 Dec 2026

- New game: Repeat has Every month, on the same weekday of the month (such as the 2nd Wednesday).

## trial-b154 · 23 Dec 2026

- Pop-ups at the bottom have a close X at the right end, and Undo is underlined words beside it.
- Edit courts is a full-width button under "Only you can see these until you share them."

- BOTH: New game, Edit game and Duplicate game have How the night runs: rounds, matches in each round, Partners (Same partner or Swap partners), games per match and scoring. The courts, match times and Things to know follow from it. Every court now changes between rounds, and last round's partners don't share a court again. Wednesday games keep their set-up, and Round 2 now shows its 3 matches on the court.

## trial-b153 · 23 Dec 2026

- BOTH: New game and Edit game: Things to know is one main text box, then a tick list (Item 1, + Add item). Nothing is moved into the list by itself, and anything left empty doesn't show on the game page.

## trial-b152 · 23 Dec 2026

- BOTH: Community tabs are now People, Messages, Groups, Invites, and Community opens on People.

## trial-b151 · 22 Dec 2026

- TRIAL: removed two unused Tuesday photo files. Nothing on screen changes.

## trial-b150 · 22 Dec 2026

- TRIAL: Tuesday Night Match Play's preview photo is Joseph's pick, a player hitting a forehand at dusk, instead of the Christmas party high five.

## trial-b149 · 22 Dec 2026

- TRIAL: preview games show a Preview only strip under the top bar, like the test games' Test only strip, so it stays in sight all the way down.

## trial-b148 · 22 Dec 2026

- TRIAL: the Friday Social Night, Helensvale and Tuesday Night Match Play preview games show photos from the group's Christmas party (Lo.Captures, 18 Dec 2026) instead of stock photos. The Helensvale one was of courts overseas.

## trial-b147 · 22 Dec 2026

- TRIAL: on a computer, the photo gallery opens inside the phone frame instead of filling the whole window.

## trial-b146 · 22 Dec 2026

- TRIAL: Wednesday games only, Round 1 works like Cameron's sheet: you keep your partner for 3 matches and move to a new court and a new pair each match. Your game lists each match, the courts have a Match 1, 2, 3 switch, and the court map shows each match. Round 2 is unchanged.

## trial-b145 · 22 Dec 2026

- TRIAL: on the map, the host-only test games show TEST ONLY across their photo, like on Home.

## trial-b144 · 22 Dec 2026

- TRIAL: Cameron's profile banner is Joseph's wall court photo, and host profiles no longer show the hidden second-week live game (Wed 13 Jan), the same as Home.

## trial-b143 · 22 Dec 2026

- TRIAL: Edit game on a live game: on iPhone the Day and Start time boxes fit side by side again, so the page no longer slides sideways.

## trial-b142 · 22 Dec 2026

- TRIAL: the first onboarding screens show the globe beside CAMPA, with lines as heavy as the stacked logo, and the questionnaire header's globe lines match it.

## trial-b141 · 22 Dec 2026

- TRIAL: in the questionnaire's test game question, Open your test game and the sign-in note sit right under the title, above the card picture, the same order as the app question.

## trial-b140 · 22 Dec 2026

- TRIAL: the questionnaires' start page always says answers are saved on this phone and to open this same link on this phone to finish later. On a return visit it starts with Welcome back.

## trial-b139 · 22 Dec 2026

- TRIAL: the questionnaire's Answers summary is plain green text beside Skip, not an outlined button, to keep the row simple.

## trial-b138 · 22 Dec 2026

- TRIAL: in the questionnaire, Open your test game is an underlined link with the open icon, the same as Open the app in a new tab, instead of an outlined button.

## trial-b137 · 22 Dec 2026

- TRIAL: the questionnaires no longer show "press Enter" or "press Cmd/Ctrl + Enter" next to the buttons, because it looked complicated. The keys still work.

## trial-b136 · 22 Dec 2026

- TRIAL: the questionnaire's summary button moved from the top of each question into the OK row: "Answers summary" after press Enter on computers, "Summary" at the right-hand end on phones.

## trial-b135 · 22 Dec 2026

- TRIAL: the questionnaire's last page is headed "Answers summarised" instead of "Nearly done".
- TRIAL: once someone has reached the summary, every question shows a Back to answers summary button at the top, so after fixing one answer they go straight back without clicking through the rest.

## trial-b134 · 22 Dec 2026

- TRIAL: the organiser questionnaire's unpaid spot question now says what it means: a player says they've paid by PayID but the money hasn't arrived, so how long do they keep their spot. It also says card, Apple Pay and Google Pay players pay when they book.

## trial-b133 · 22 Dec 2026

- TRIAL: in the organiser questionnaire, "Open the app in a new tab" sits right under the question's title, a little bigger, with an open icon. The Open your test game button has the same icon.
- TRIAL: the test game card picture in the questionnaire is half the width of the page, so it no longer fills a wide screen.

## trial-b132 · 22 Dec 2026

- TRIAL: in the organiser questionnaire's ways to pay, "Campa credit" is now "Past refund/credit".

## trial-b131 · 22 Dec 2026

- TRIAL: the organiser questionnaire is 26 questions, not 32. Five pairs became one question each (set-up and money, last week's steps, one thing and what's missing, other apps and apps you love, players and rain), and the drop-out question is gone because the group chats already show it.
- TRIAL: the test game question shows the real test game card, says where to find it on Home, and has a big Open your test game button, with numbered steps and the question last.
- TRIAL: the features question now says "Campa already does all of these. Which would help your nights most?"

## trial-b130 · 22 Dec 2026

- TRIAL: the organiser questionnaire says it takes about 20 minutes, not 15.

## trial-b129 · 22 Dec 2026

- TRIAL: the questionnaire's fee question now starts from today (PayID, no fee) and asks how a card fee should work, with the same answers as before. The question is shorter, so it fits one phone screen.

## trial-b128 · 22 Dec 2026

- TRIAL: preview nights show for one week only (Mon 4 to Fri 8 Jan), not repeated in the second week.

## trial-b127 · 22 Dec 2026

- TRIAL: Calendar's title is the month and a short year, such as "December ’26", in both week and month views, instead of "This week" (a week across two months shows the month with most of its days). You can go 12 months back and 12 forward, and the arrows grey out at each end.

## trial-b126 · 22 Dec 2026

- TRIAL: New game and Edit game: Finishes shows just the time, without the length in brackets.

## trial-b125 · 22 Dec 2026

- TRIAL: the Campa globe is refreshed everywhere: lines about a sixth thicker and the curved inner lines a little shorter, on the opening screen (globe a quarter smaller there), the questionnaire and the app icons.

## trial-b124 · 22 Dec 2026

- TRIAL: pop-ups no longer have a line on top. They fade in rising a little, and swipe or tap still closes them. Undo in a pop-up is now a white button with a green outline.

## trial-b123 · 22 Dec 2026

- TRIAL: James Deacon's profile banner is now the group's night-out photo.

## trial-b122 · 22 Dec 2026

- TRIAL: free games say "Free" on cards and in the game page's bottom bar, not "FREE", matching the title case on buttons.

## trial-b121 · 22 Dec 2026

- TRIAL: on the opening screen the tagline and Loading wait for their font, so they no longer appear in the phone's own font and then switch to a slightly bigger one.

## trial-b120 · 22 Dec 2026

- TRIAL: Get game alerts is now a full-width bar pinned under the top of the game page, with a soft shadow and an ×, instead of a row whose place moved from game to game. Pop-up messages now come up from the bottom, just above the menu or Playing bar, and swipe down to close. Chat and Map move up out of their way.

## trial-b119 · 22 Dec 2026

- TRIAL: no ™ on the opening screen logo, because CAMPA is still a pending trade mark.

## trial-b118 · 22 Dec 2026

- TRIAL: the green Pay and join button no longer shows under the Apple Pay or Google Pay button. It belongs to the card form and comes back when you choose Pay by card instead.

## trial-b117 · 22 Dec 2026

- TRIAL: game cards a little tighter: 16 from the photo to the title, 10 to the date, 8 to the place, 10 to the going line and 16 to the bottom.

## trial-b116 · 22 Dec 2026

- TRIAL: paying with Google Pay or Apple Pay no longer times out (CALLBACK_TIMED_OUT). The wallet shared a Stripe group with the empty card form, so confirming checked that form, failed, and never answered Google. The wallet now has its own group, and every outcome answers the wallet.

## trial-b115 · 22 Dec 2026

- TRIAL: if Stripe says Apple Pay or Google Pay is ready but its button never appears, the pay step goes to the card form after 5 seconds instead of leaving an empty space.

## trial-b114 · 22 Dec 2026

- TRIAL: on a phone without the wallet, the pay step no longer shows an empty space. Stripe also reports its Link button, which Campa turns off, and the app took that as Apple Pay or Google Pay. It now checks for the wallet by name and goes to the card form.

## trial-b113 · 22 Dec 2026

- TRIAL: Apple Pay and Google Pay load again. One button layout setting stopped Stripe ever answering, so both always fell back to the card form. If a wallet is slow, the wheel now says it's still loading at 10 seconds and waits up to 30 before offering the card form. Pay by card instead works the whole time.

## trial-b112 · 22 Dec 2026

- TRIAL: the organiser questionnaire asks who should pay the service fee: added on top when players pay, included in the price players see, or taken from the host's share.

## trial-b111 · 22 Dec 2026

- TRIAL: game cards sit a little tighter: 12 above the going line instead of 16, so the spacing is 16, 12, 8, 12, 16.

## trial-b110 · 22 Dec 2026

- TRIAL: the line under the place line on game cards is gone. Spacing is now 16 from the photo to the title, 12 to the date, 8 to the place and 16 to the going line and the bottom of the card.

## trial-b109 · 22 Dec 2026

- TRIAL: in Join and pay, a spinning wheel with words now shows while the card form, Apple Pay, Google Pay or the PayID load ("Loading the secure card form"), instead of only a grey outline.

## trial-b108 · 22 Dec 2026

- TRIAL: game cards have a thin line under the place line, separating the game details from who is going and the price. Spacing is now 16 from the photo to the title, 10 to the date, 8 to the place, 10 either side of the line and 16 to the bottom, measured to the full letters so the date and place lines no longer feel cramped.

## trial-b107 · 22 Dec 2026

- TRIAL: Report now really sends. It's saved, Joseph gets an alert, and it only says thanks once it has gone through.
- TRIAL: Block now works and is saved with your account. You can't message each other, their messages are hidden, and Settings, Privacy and blocking lists who you've blocked.
- TRIAL: Report and Block are in the three-dot menu in Community, People, and when you hold down a message.

## trial-b106 · 22 Dec 2026

- TRIAL: game card spacing is evened out: 16 from the photo to the title, 8 between the title, date and place, 16 to the going line and 16 to the bottom of the card. The price and "0 going" now sit on the same line. Cards are a little shorter.

## trial-b105 · 22 Dec 2026

- TRIAL: the price on game cards and in the bar at the bottom of a game page is back in Inter (bold 16 on the card, bold 20 in the bar), so every price in the app uses the same font. It stays at the bottom right of the card.

## trial-b104 · 22 Dec 2026

- TRIAL: the price on game cards moves to the bottom right, in the narrow heading font, and shows once (no longer on the photo or in the date line). Free games say FREE. The price in the bar at the bottom of a game page uses the same font, a size bigger.

## trial-b103 · 22 Dec 2026

- TRIAL: in Join and pay, Campa credit is a switch, on to start with, and every way to pay always shows. When your credit covers the game you can still pick Apple Pay, card or PayID instead, which turns the switch off and keeps your credit. The price breakdown shows "Paid with Campa credit" with the amount, no minus sign.

## trial-b102 · 22 Dec 2026

- TRIAL: initials in photo circles are smaller in the small circles (about a third of the circle), so two-letter initials like SA and PR no longer look squashed. Big circles barely change.

## trial-b101 · 22 Dec 2026

- TRIAL: hosts no longer get "players haven't paid" alerts from the built-in Test games. Test games still show on Home for hosts.

## trial-b100 · 22 Dec 2026

- TRIAL: dropping out of a full game with less than 24 hours to go now gives the game price back if someone from the waitlist takes the spot and pays. The drop-out screen says so before you confirm, and an alert tells you when it happens.
- TRIAL: someone owed a refund who joins and pays again before it's sent now gets that first payment as Campa credit.

## trial-b99 · 22 Dec 2026

- TRIAL: Getting there is taller, so Apple Maps, Google Maps, Waze and Copy address all show without scrolling. On short phones the map gets slightly shorter to make room.

## trial-b98 · 22 Dec 2026

- TRIAL: adding or editing your PayID now uses Campa's own pop-up, and says so if it doesn't look like a mobile number, email or ABN. The browser's question box it used before doesn't show in some browsers.

## trial-b97 · 22 Dec 2026

- TRIAL: games you really host now say Hosting on Home and in Calendar. Only the sample games did before.
- TRIAL: the walkthrough's courts step now moves down to Courts on slower connections too.
- TRIAL: Join and pay has a little more space under the last line of the PayID details.

## trial-b96 · 22 Dec 2026

- TRIAL: when a host gives a player credit, the player gets an alert with the amount and the host's message. Tapping it opens their Campa credit.
- TRIAL: giving credit now opens Campa's own pop-up with the amount and an optional message, instead of the browser's boxes.

## trial-b95 · 22 Dec 2026

- TRIAL: hosts can duplicate their game. Duplicate game, in the game's three dots, opens the New game form filled in for one week later. Check it, post it, and the new game shows for everyone with the same hosts, Paid to and ways to pay, and nobody in it yet.
- TRIAL: hosts of a real game now get Manage game from its three dots: Share, Edit, Message players, Payments, Player list, Hosts and Paid to, Duplicate and Cancel. Players still see the menu they had.
- TRIAL: a duplicated game keeps its own venue and starts one week later. It used to change to another venue in the same suburb, with the wrong date.
- TRIAL: a host reading Payments on a game is no longer jumped back up the page when it refreshes in the background.
- TRIAL: a game opened while the app is refreshing now finishes loading. It could stay on "One moment, loading this game".

## trial-b94 · 22 Dec 2026

- TRIAL: a sharper version of the Sunday Social Tennis group photo, on the game and in the group's gallery.

## trial-b93 · 22 Dec 2026

- TRIAL: Social Tennis Gold Coast has a new, sharper photo of the trio, and a new night photo in its gallery. The gallery holds six photos now, not five.

## trial-b92 · 22 Dec 2026

- TRIAL: the phone's or browser's Back button now closes the photo gallery, Add photos and Position photo screens. Before, it changed the page behind them.

## trial-b91 · 22 Dec 2026

- TRIAL: someone set up as a host by their email sees the host steps in their first walkthrough, opened on their own game.
- TRIAL: the walkthrough now scrolls to the courts when it explains them, and never points at a test game that players can't see.
- TRIAL: the organisers questionnaire says to sign up with the email Joseph was given, asks them to add their PayID, and asks for co-hosts' emails. It's 31 questions now.

## trial-b90 · 22 Dec 2026

- TRIAL: the opening screen is shorter when you come back, about 3 seconds instead of 6. The first visit stays at 6, and it still waits longer if things are loading.

## trial-b89 · 22 Dec 2026

- TRIAL: sharing works. Copy link, WhatsApp, Messages and Email now send a real link that opens that game. Before, they only showed a message, and the link was a made-up address.
- TRIAL: the share screen no longer says people can reply without an account, because they sign up first.
- TRIAL: Add to Home Screen now has Campa's name and icon to use on Android.
- TRIAL: price lines no longer say "Includes all fees", because the service fee is added when you pay.

## trial-b88 · 22 Dec 2026

- TRIAL: paying by card now says it's paid to Campa, not the host. Credit says "Paid with Campa credit". A bank transfer keeps the host's name, because it goes to their own PayID.

## trial-b87 · 22 Dec 2026

- TRIAL: the price line on a game page now says how you paid (card, bank transfer or Campa credit). Before you join, it says what the game takes. It always said bank transfer before.

## trial-b86 · 22 Dec 2026

- TRIAL: text sizes are used more strictly, so the same thing looks the same everywhere. "This week" on Calendar matches the venue page's. Your own name on your profile matches a player's name in a 1 on 1. Numbers in boxes and the words under them are one size. The small lines in filters are one size, and the time of day choices fit on one line on small phones.
- TRIAL: game, group and venue names in lists are in the narrow heading letters everywhere.

## trial-b85 · 21 Dec 2026

- TRIAL: the card form no longer asks for a country or postcode, only the card number, expiry and code. It shows sooner, and fits small phones without scrolling.

## trial-b84 · 21 Dec 2026

- TRIAL: the top of the group, organiser and venue pages now matches the game page: the same narrow name, the same plain line under it.

## trial-b83 · 21 Dec 2026

- TRIAL: the card form is never a blank space. A grey outline of the boxes shows until the real form is ready. Apple Pay and Google Pay do the same, and go to the card form if they don't load.
- TRIAL: every wait on the server now shows something: three dots in a button, a grey outline where a form or list is coming, or the wheel when the whole screen waits. Never two together. After 8 seconds it says the connection looks slow.
- TRIAL: the loading dots sit a little further from the words.
- TRIAL: the card form asks to start on Australia, where no postcode is needed.
- TRIAL: after leaving a payment, Pay & play no longer sometimes asks "Drop out?".

## trial-b82 · 21 Dec 2026

- TRIAL: game chats and the group chat are real. Messages reach everyone, on every phone, with replies, reactions, pinning (hosts) and deleting. (Database step "Campa TRIAL game and group chat 21 Dec 2026.sql" was run first.)
- TRIAL: only people mentioned with @ get an alert, and tapping it opens the chat. Hosts can use @everyone. Everyone else sees the number on Community.
- TRIAL: "Running late" and the other quick notes on a game page now really go to the game chat, and Undo really takes them back.
- TRIAL: preview games have no Chat button, since nobody is in them.

## trial-b81 · 21 Dec 2026

- TRIAL: card payments work again. Every card was refused with "Can't reach Campa" because a step Stripe needs was missing. Declined cards now say so.

## trial-b80 · 21 Dec 2026

- TRIAL: Groups, People, Messages and Invites in Community each get a search bar once they hold 10 or more, and none below that.
- TRIAL: the search in a game's player list works again. It was reading Community's search box by mistake.
- TRIAL: the keyboard ring around a tab no longer touches its letters.

## trial-b79 · 21 Dec 2026

- TRIAL: rows that show something you've saved now carry an Edit button (Add or Set up when nothing is saved): Players pay, Card payments, PayID and Get paid, 1 on 1 invites, Contact sharing and a group's Community.
- TRIAL: Venue and Hosts on New game have the same down arrow as the rows around them.

## trial-b78 · 21 Dec 2026

- Opening screen: the logo, tagline, then Loading rise softly into place, always in that order, even on a slow connection. No drawing animation.

## trial-b77 · 21 Dec 2026

- TRIAL: Messages and Alerts show the time at the top right in short form (6m, 2h, 2d, 1w), with the unread dot centred under it. Screen readers still hear it in full.
- TRIAL: the small headings in the host's Payments (Players, Hosts and payments, Campa credit) use the grey capitals style, like the rest of the app.
- TRIAL: the walkthrough's example alerts match, and no longer include a message, because messages are in Community. They now show for new players with no alerts yet, who used to see an empty screen there.

## trial-b76 · 21 Dec 2026

- TRIAL: no right arrows on any row or link, Settings included. A down arrow now always means the row folds open in place, and it turns up when open (Date and Price per player on New game). Next buttons for photos, weeks and months keep theirs, as does Next in sign-up, beside Back.

## trial-b75 · 21 Dec 2026

- TRIAL: no arrow on rows with a photo in Messages, Alerts and lists of groups, so there is more room for the words. It stays in Settings, and points down on rows that fold open.
- TRIAL: the unread dot sits in the same spot in Alerts and Messages, and titles stop short of it.

## trial-b74 · 21 Dec 2026

- TRIAL: Community has four tabs: Groups, People, Messages and Invites. People lists the real people in the games you host or play in, with search and a three-dot menu on everyone (Message, View game).
- TRIAL: Message opens a small pop-up that sends and closes. Past messages are in Community, Messages, newest first, laid out like Alerts. A new message counts on Community and isn't repeated in Alerts. If a message can't send, what you wrote stays put.
- TRIAL: the made-up invite that counted on everyone's Community badge is gone. It stays on the demo address only.
- TRIAL: closed the gap between "Tennis · Joined" and "upcoming games" on the group card.
- TRIAL: the walkthrough shows the new tabs, with a Messages step and example chats.
- TRIAL: the line under a tab follows its width when a number appears or clears.

## trial-b68 · 21 Dec 2026

- A player's three-dot menu now starts with a clearer payment line: a big amount, how they pay, and the status in a coloured badge (Paid, To check, Paying or Not received).

## trial-b73 · 21 Dec 2026 (released as trial-b50, commit 344f773: that number was also used by another session)

- Calendar month view: the sideways month name in the gap is gone, and the gap is back to the same small space as the week strip.

## trial-b67 · 21 Dec 2026

- Fixed: players were getting "Payments to confirm" alerts from the two host-only test games. Only hosts see them now.

## trial-b72 · 21 Dec 2026 (released as trial-b49, commit df971ff: that number was also used by another session)

- Calendar month view: twice the space either side of the sideways month name while you swipe.

## trial-b71 · 21 Dec 2026 (released as trial-b48, commit 67531f3: that number was also used by another session)

- Calendar month view: while you swipe, the gap between the two months is wider and shows the new month's name, turned on its side to read bottom to top. It goes once the new month settles and the title shows it. The week strip is unchanged.

## trial-b66 · 21 Dec 2026

- Hosts can message one player from the three-dot menu in Payments. The player gets an alert, opens the chat from it and can reply.
- These chats are private: only the two people in them can read them. They also show under Messages, with an unread count.
- Only a game's hosts and its players can start a chat. Test games have Message too, but nothing is sent.

## trial-b65 · 21 Dec 2026

- Organiser questionnaire: the last question now asks for feedback after using the app, and anything that would help shape it.

## trial-b64 · 21 Dec 2026

- Organiser questionnaire: new question on what happens when not enough players sign up, and the last two questions reworded. 30 questions in all.

## trial-b63 · 21 Dec 2026

- Organiser questionnaire: the steps you enjoy or dread, and your best and worst nights, are now one question.

## trial-b62 · 21 Dec 2026

- Organiser questionnaire: what players ask most, and anything we didn't ask, are now one question.

## trial-b61 · 21 Dec 2026

- Organiser questionnaire: the credit answer on late drop-outs now says the player receives Campa credit for the game.

## trial-b60 · 21 Dec 2026

- Courts open for the host by themselves once enough players are in, sorted by level. Only the host sees them until they tap Share courts, and there is no Build button any more.
- The host's moves stay when someone joins or drops out. Someone sitting out takes a free spot, and Rebuild by level starts again.
- Courts look the same on the game page and in Edit courts: a green court with squarer player cards showing photo, name and level.
- A New tag marks a player who joined since the host last looked. It shows once, then goes for good.
- A host's own courts are kept when they move between live games. They were lost before.
- Test games: Payments has the three-dot menu beside each player, the same as the real games.
- Test games: the Test only warning is a full-width strip with an icon that stays under the top bar, and Things to know no longer repeats it.
- Several hosts read along one line: "Hosted by James Deacon and you".
- One example singles game shows in Preview games, not two.

## trial-b59 · 21 Dec 2026

- Cameron's profile photo is the full photo, not zoomed in.

## trial-b58 · 21 Dec 2026

- Organisers questionnaire: "Which would you use?" has a box for any extras that would help. The dates and price question is gone for Sunday and Wednesday, so 31 questions each.

## trial-b57 · 21 Dec 2026

- Organisers questionnaire: ways to pay are now put in order, most important first, by dragging or tapping an arrow. Campa credit is added.
- Organisers questionnaire: the group messages question now asks which alerts should go to players' phones, with tick boxes, and still asks about group messages.

## trial-b56 · 21 Dec 2026

- Profile photos: Nicole's and James's are the full photos now, not zoomed in on their faces.

## trial-b55 · 21 Dec 2026

- Organisers questionnaire: the waitlist question says a game is full, not a night.

## trial-b54 · 21 Dec 2026

- Organisers questionnaire: the waitlist question sets the scene first (a full night, people on the waiting list, then a spot opens up).

## trial-b53 · 21 Dec 2026

- Organisers questionnaire: tells people new to Campa that they sign up first, then their test game opens.

## trial-b52 · 21 Dec 2026

- Organisers questionnaire: explains Live, Test and Preview games, and that the Test games are where hosts can practise and get comfortable with Campa, with a short list of things to try. It also says to sign in first, and that only the next Sunday and Wednesday show for now.

## trial-b51 · 21 Dec 2026

- New photos for the Wednesday night (the group at Miami under the lights), Friday night (the group outside Miami Tennis Club) and Monday night games.

## trial-b50 · 21 Dec 2026

- Back on sign in always goes to the start carousel, wherever you came from.

## trial-b49 · 21 Dec 2026

- Opening screen: no drawing animation. The whole logo fades in softly, then the tagline, then Loading.
- Home: Live games first, then Test games, then Preview games. The second Sunday and Wednesday are hidden from hosts too, so only the next one of each shows (anyone booked still sees theirs).

## trial-b48 · 21 Dec 2026

- Test games show TEST ONLY in big white letters across the photo, like PREVIEW ONLY, and the game page banner says TEST ONLY.

## trial-b46 · 21 Dec 2026

- Test games for hosts: a full Sunday and Wednesday game marked TEST GAME, with sample players, a waitlist and payments to confirm. They show first on Home for hosts only, never for players, and stay out of the calendar. Nothing done in them is saved.
- Organisers questionnaire: the host question now opens James's Sunday or Cameron's Wednesday test game.

## trial-b45 · 21 Dec 2026

- Organisers questionnaire: try the app is now open (what did you like and not like), and a new question asks what's missing.

## trial-b47 · 21 Dec 2026

- Calendar: swiping now works like a carousel. As you drag, the next or previous week or month slides in beside the current one with a small gap, and on letting go it settles into place. A short swipe springs both back. Quick swipes one after another each count.

## trial-b70 · 21 Dec 2026 (released as trial-b46, commit a7a53d0: that number was also used by another session)

- 1 on 1 games: the weather tag sits top right, level with the player's photo, the same corner as on group games' photos. It used to sit on the date line. Tapping it still opens the forecast.

## trial-b69 · 21 Dec 2026 (released as trial-b45, commit c939d67: that number was also used by another session)

- Calendar: the week strip and the month grid follow your finger when you swipe. Let go past about a quarter of the way, or flick, and it moves to the next or previous week or month. A short swipe springs back.

## trial-b44 · 21 Dec 2026

- Organisers questionnaire: the try-the-app question no longer mentions skipping the walkthrough.

## trial-b43 · 21 Dec 2026

- Organisers questionnaire: the "I'd stop running these nights if…" question is gone, so 31 questions each (build 42's note said 30; it was 32).

## trial-b42 · 21 Dec 2026

- Organisers questionnaire: sharing and profile ideas, and ways to pay, are now pick-lists with All of the above and a box for anything else. The competition question asks what players have said. The messaging question is gone, so 30 questions each.

## trial-b41 · 21 Dec 2026

- Sign in has a Back button next to Sign in, the same as the sign up steps, so you can go back to the start.

## trial-b40 · 21 Dec 2026

- Questionnaires: questions that ask for a photo or screenshot now have Add a photo (up to 3, 10 MB each). Photos go to a private Supabase folder that can only be added to. Organisers: the spots-open and minimum-level questions are gone, so 31 questions each.

## trial-b39 · 21 Dec 2026

- Sunday Social Tennis has a new group photo.

## trial-b38 · 21 Dec 2026

- Questionnaires: the CAMPA wordmark beside the globe is 30% smaller.

## trial-b37 · 21 Dec 2026

- Questionnaires (/questions): the Campa globe with the wordmark to its right in the header, no ™. Organisers: Sunday and Wednesday now $15, Wednesday 24 spots, the payment question matches the same-fee rule, and a new question on how PayID players get their money back after a late drop-out. Sending shows the moving dots.

## trial-b36 · 21 Dec 2026

- Opening screen: the logo is 15% smaller, so there is more sky between it and the faces, and Loading is 14px.

## trial-b35 · 21 Dec 2026

- Opening screen: the huddle photo shows from the first moment, first as a quick low-quality copy, then sharp as soon as it arrives. No more plain green at the start on a slow connection. The 6 seconds now count from opening the app.

## trial-b34 · 21 Dec 2026

- Game titles, descriptions, names and messages always show as plain text. Web code typed into one, for example in a game title, is now shown as typed instead of being run by the page. Nothing else looks different.

## trial-b33 · 21 Dec 2026

- Both Wednesday games show 24 spots, matching the database.

## trial-b32 · 21 Dec 2026

- Sunday 10 Jan is $15 like the other games, and both Sundays show 92 spots, matching the database. The 40 fill accounts that were booked into Sunday 10 Jan were removed from the database (Joseph's OK, 21 Dec).

## trial-b31 · 21 Dec 2026

- Join and pay: a little taller and tighter, and choosing PayID brings its details into view, so the Reference shows without scrolling.

## trial-b30 · 21 Dec 2026

- Walkthrough: the map step shows the still picture map straight away instead of loading the live map.
- Only Next, Back and Skip work during the walkthrough. Tapping anything else does nothing until it's done.
- Six varied example alerts, like MAIN's (urgent, a message, a confirmed spot with its buttons, a change, a new game and credit). They never change the Alerts badge.
- A new step after Settings shows where to see the walkthrough again. "You're all set" stays the last step.

## trial-b29 · 21 Dec 2026

- Calendar: tapping Calendar in the bottom menu while you're on it goes back to this week.

## trial-b28 · 21 Dec 2026

- Walkthrough shows the screens instead of only describing them. Tapping Map, or Next, opens the map with its own step. Alerts, Community, Calendar and Settings stay bright, with the card above the bottom menu.
- Alerts shows three example alerts, marked Example, when you have none yet. They go when the step does.
- Calendar opens on the week of the next game. The pay step shows the whole pay screen with what you pay outlined first, then how to pay.
- A little more room either side of the highlighted tab name.

## trial-b27 · 21 Dec 2026

- Sign-up: tapping Terms of Use or Privacy Policy now opens the document, on top of the sign-up screen, without ticking the box. The Privacy Policy link on the 1 on 1 reply opens it too.

## trial-b26 · 21 Dec 2026

- Busy buttons (Saving, Posting, Paying, Joining and the rest) end in three moving dots, like the opening screen's Loading, instead of a still "…" or a spinner.

## trial-b25 · 21 Dec 2026

- Every preview night shows again for everyone, in both January weeks. Only the live games Wed 13 and Sun 17 Jan stay hidden.

## trial-b24 · 21 Dec 2026

- One week of games at a time: Home, Calendar and the group page show only Wed 6 and Sun 10 Jan. Wed 13 and Sun 17 Jan, and that week's preview nights, are hidden. Anyone who has booked or hosts one of those games still sees it. Nothing was deleted.

## trial-b23 · 21 Dec 2026

- Edit game now matches New game: title, day and time, spots and price, then the summary and key points instead of one box of text. The approved wording is already filled in for the Wednesday and Sunday games.
- Key points appear by themselves when the host leaves the Summary box, with a note saying what happened and Undo.
- New game has the same new order, and the separate Notes field is gone.

## trial-b22 · 21 Dec 2026

- Game and group pages: a new tick says what you get back if you drop out 24 hours or more before.

## trial-b21 · 21 Dec 2026

- Game page: Things to know is now short points with ticks. Anything that doesn't suit a tick sits above them as a short summary with no tick. If a host changes the text in Edit game, the points come from what they wrote.

## trial-b20 · 20 Dec 2026

- Game page: See more sits at the right end of the last line of words, as on Facebook, and See less stays on the right when the text is open. Tapping the text works too.

## trial-b19 · 20 Dec 2026

- Game page: a long description is cut to 4 lines with See more again. It had been showing in full.

## trial-b18 · 20 Dec 2026

- Who's playing always lists the organiser first, even when they run the game without playing.
- Sign in has a New to Campa? Sign up link above a full-width button, in place of Back.

## trial-b17 · 20 Dec 2026

- Opening screen: stays at least 6 seconds, up from 4.

## trial-b16 · 20 Dec 2026

- Walkthrough: Paying for a game highlights the real Pay & play button, then shows an example payment pop-up that can't be tapped.
- Walkthrough: new card showing that games you play or host turn green.
- Walkthrough: the Map highlight follows the button's shape, Settings wording is clearer, and the last card leaves you on Home.
- Cameron's profile has its own tennis cover photo.

## trial-b15 · 20 Dec 2026

- Walkthrough: clearer wording for joining a group or coming along for one game, and the highlight on a bottom tab no longer touches the next tab's name.

## trial-b14 · 20 Dec 2026

- Walkthrough: the How games are organised card shows a Sunday and a Wednesday game, not two Sundays.

## trial-b13 · 20 Dec 2026

- Opening screen: stays until the next screen has fully loaded, including its photos and, when you are signed in, the live games. At least 4 seconds, and never more than 10.

## trial-b12 · 20 Dec 2026

- Opening screen: a photo of friends in a huddle, seen from below, behind a light green layer. The logo is smaller, so it sits in the open sky.

## trial-b11 · 20 Dec 2026

- Walkthrough: the Community, calendar, paying, dropping out and Get paid cards match the app again.

## trial-b10 · 20 Dec 2026

- Opening screen: the new CAMPA logo with the TM, the tagline under it and Loading with three moving dots at the bottom. Plain green for now, ready for a photo. The onboarding screens use the new CAMPA lettering too.
- Wednesday Social Doubles has a new group photo.

## trial-b9 · 20 Dec 2026

- Home: Previous games replaces Your groups at the bottom. The two newest games that have been played show there, and See all opens the full list. Groups are still under Community.

## trial-b8 · 20 Dec 2026

- Promotions and the privacy page no longer say there is no advertising. No adverts were added.

## trial-b7 · 20 Dec 2026

- Home: the 1 on 1 preview card says Preview instead of Free, with even-looking space each side and the same gap above as other cards.

## trial-b6 · 20 Dec 2026

- Home: two headings, Live games and Preview games. Games you've joined or host stay in date order under Live games, marked Playing or Hosting. They could be missing from Home altogether.
- Home: less space between a heading and its first card (8px, was 24px).
- Sort and filter: Other games no longer lists games you're in or hosting.

## trial-b5 · 20 Dec 2026

- The current games' names have capitals, for example Sunday Social Tennis. Names hosts type stay as they typed them.
- Calendar: today is always filled light green, and the day you pick has a green outline. Today has both when you pick it.
- Game page: the + in the open spot circle is centred.

## trial-b4 · 20 Dec 2026

- Onboarding photos corrected: the tennis and basketball court lines on slide 1 and the court on slide 4 are drawn properly, the phone on slide 2 is squared up with the real game screen, and slide 3 is level.
- In a phone browser, the strip behind the clock takes the colour of the top of the onboarding photo. It stays white everywhere else.
- Sign-up email screen has an I already have an account link, which keeps the email you typed. Tapping Get started after leaving sign in now opens sign-up, not sign in.

## trial-b3 · 20 Dec 2026

- Chat on a group's page sits above the Join bar. It was hidden behind it for people who hadn't joined.
- The Alerts badge goes down as soon as an alert is read, opened or deleted, and shows the real number instead of 9+. Every alert now has Read and Delete.
- Filter sheets can be folded again, one section at a time or all at once with the button at the top left. They start open.
- Waitlist wording says everyone waiting is told when a spot opens, not that it goes to the next person.
- Deleted alerts stay deleted on that phone. They used to come back.
- Wallet starts empty instead of showing sample credit, a sample card and sample payouts. It shows your real credit.
- Host payment screens show one service fee on top of the price, and that the host keeps the full price.
- Profile no longer shows a made-up number of games played.
- Your area and sign-up have a distance slider, the same as MAIN.
- Players see the 3D court view: the venue, the way in, and their own court.
- Join group is pinned to the bottom of a group's page, and venue logos sit inside the photo, the same as MAIN.
- 1 on 1 game page leads with the person, with no sport photo, the same as MAIN.
- Section headings are small grey capitals, the same as MAIN.
- Group passes are switched off, as in MAIN.
- Prices say "per player" everywhere, and waitlist wording says the first to claim a spot gets it.
- The Helensvale nights show a tennis photo, not a badminton one.
- New game and Edit game: Starts and Finishes, both in 15 minute steps, instead of How long. Moving the start keeps the length. 1 on 1 start times use the same steps.
- Edit game now opens on the game's own start time. It always showed 6:00pm before.
- A game that has already started or finished no longer offers to turn on alerts.

## trial-b2 · 20 Dec 2026

- Onboarding slides stay on screen for 8 seconds each, counted from when the opening screen has gone, so the first one is no longer cut short.

## trial-b1 · 20 Dec 2026

- Filter tiles have the same space above and below their content.
- Calendar: today has a green outline, the week strip follows the scroll, and games are listed day by day with yours first.
- Photos replace illustrations in onboarding, the all-set screen, cards, covers and the stock picker (282 photos, 12 at a time with Load more).
- Cards: price chip 24px, the same as MAIN.
- Swiping an alert shows Unread and Delete only. Save is gone.
- Area map: the pin stays on the right place near the edge of the map picture. Areas past the edge say "No map preview for this area yet".
- Host Payments lists players still to be checked first, then card payments under way, then everyone who has paid.
- Onboarding has four new photos, one for each message: walking to the courts, tapping Pay & play, friends at the padel net, and coffee on the bench.
- Calendar opens with the first day highlighted, not Sunday.
- The note under Alerts no longer mentions saving.
