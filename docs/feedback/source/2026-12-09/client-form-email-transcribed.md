# Client's form email, transcribed from the screenshots (9 Dec 2026)

The client's email to Omar (forwarded in Omar's Loom "Guild FNB Embeds, Forms, Email Routing Updates"). Stephen doesn't have the email itself yet, so this is the text reference. It is copied word for word from the screenshots in `docs/feedback/images/2026-12-09/`: `f5-email-how-every-form-works.png`, `f5-email-rules-and-contact-fields.webp`, `f7-f8-email-press-photoshoot-fields.webp`, `f8-email-photoshoot-and-granger-subjects.webp`, `f9-email-guild-subject-lines.webp` and `f12-email-guild-subject-lines-crop.png`. Any part not visible in a screenshot is marked [not visible]. Replace this file with the full email when it arrives.

---

Hi Omar,

Here are the fields for the website forms, one form at a time. Each hotel (Granger, Guild and Hotel Republic) gets the same six forms. Only the hotel name in the subject line changes.

HOW EVERY FORM WORKS
- Sends to outreach@oramhotels.com
- Subject line exactly as listed at the bottom, in plain text (no %20)
- Reply-To set to the person's email
- One field per line in the email, as "Label: value"
- Hidden fields: page URL, utm_source, utm_medium, utm_campaign
- On every form: First name, Last name, Email (all required), Phone (optional)
- Optional checkbox, unchecked: "OK to send me occasional news and offers"
- Short privacy line linking to the privacy policy
- Confirmation message: "Thanks, [First name]. We'll reply within one business day."
- No wording about rates or availability

-----

1. CONTACT
Required: Topic (Stay, Dining / bar, Partnership, Feedback, Other), Message
Optional: Company

-----

2. INFLUENCER
Required:
- Main handle
- Platform (Instagram, TikTok, YouTube, Other) [partly visible]
[rest of section 2 not visible]

3. [not visible; by the subject list below, the Events "Inquire Directly" form]

4. [mostly not visible; by the subject list below, the Legal Team Packages form. Its last lines read:]
... meals, Coordinator name and email, Message
Note under the form: "Please don't include confidential case details."

-----

5. PRESS (new)
Required:
- Outlet / publication
- Your role (Editor, Writer, Producer, Freelancer, Other)
- Request type (Interview, Images, Visit / review stay, Fact check, Other)
- Story topic
- Deadline
- Message
Optional: Expected publish date, Link to recent work, Audience or circulation

-----

6. PHOTOSHOOT (new)
Required:
- Company or production name
- Shoot type (Commercial, Editorial, Fashion, Film / video, Social content, Personal / portrait)
- Preferred date, plus a "Dates are flexible" checkbox
- Crew and talent count
- Areas you'd like to use (free text)
- Message
Optional: Backup date, Start / end time, Where the images will run, Equipment (lighting, gear, drone), Need guest rooms (Yes / No), Insurance certificate available (Yes / No), Portfolio link

-----

SUBJECT LINES AND EMAIL LINKS
Use the subject for the form notification, and the mailto for any email link on that page.

GRANGER
Contact form: subject "Granger Contact Email"
mailto:outreach@oramhotels.com?subject=Granger%20Contact%20Email
Influencer form: subject "Granger Influencer Inquiry"
mailto:outreach@oramhotels.com?subject=Granger%20Influencer%20Inquiry
Events "Inquire Directly": subject "Granger Event Inquiry"
mailto:outreach@oramhotels.com?subject=Granger%20Event%20Inquiry
Legal Team Packages form: subject "Granger Trial Team Inquiry"
mailto:outreach@oramhotels.com?subject=Granger%20Trial%20Team%20Inquiry
[Granger press and photoshoot lines not visible]

GUILD
Contact form: subject "Guild Contact Email"
mailto:outreach@oramhotels.com?subject=Guild%20Contact%20Email
Influencer form: subject "Guild Influencer Inquiry"
mailto:outreach@oramhotels.com?subject=Guild%20Influencer%20Inquiry
Events "Inquire Directly": subject "Guild Event Inquiry"
mailto:outreach@oramhotels.com?subject=Guild%20Event%20Inquiry
Legal Team Packages form: subject "Guild Trial Team Inquiry"
mailto:outreach@oramhotels.com?subject=Guild%20Trial%20Team%20Inquiry
Press form (new): subject "Guild Press Inquiry"
mailto:outreach@oramhotels.com?subject=Guild%20Press%20Inquiry
Photoshoot form (new): subject "Guild Photoshoot Inquiry"
mailto:outreach@oramhotels.com?subject=Guild%20Photoshoot%20Inquiry

REPUBLIC (HOTEL REPUBLIC)
Contact form: subject "Republic Contact Email"
mailto:outreach@oramhotels.com?subject=Republic%20Contact%20Email
Influencer form: subject "Republic Influencer Inquiry"
mailto:outreach@oramhotels.com?subject=Republic%20Influencer%20Inquiry
Events "Inquire Directly": subject "Republic Event Inquiry"
mailto:outreach@oramhotels.com?subject=Republic%20Event%20Inquiry
Legal Team Packages form: subject "Republic Trial Team Inquiry"
mailto:outreach@oramhotels.com?subject=Republic%20Trial%20Team%20Inquiry
Press form (new): subject "Republic Press Inquiry"
mailto:outreach@oramhotels.com?subject=Republic%20Press%20Inquiry
Photoshoot form (new): subject "Republic Photoshoot Inquiry"
mailto:outreach@oramhotels.com?subject=Republic%20Photoshoot%20Inquiry

---

## Other screenshots in this round (what they show)

- `f0-trello-checklist.png`: Omar's Trello checklist (0%):
  1. "on F&B collection fullscreen: two CTAs, one is book now (right, filled), the other is discover more (left. outlined). zuma book now will open a tab. lobby bar and garden terrace will open their respective pages and scroll down (anchor link) to the opentable embed. for pool lounge will open a new tab (resortpass link)"
  2. "happenings: subnav to become 'featured' and 'daily' (will rename later) - need sort order functionality"
  3. "meetings: similar to F&B, double CTA on collection: enquire now (right, filled), discover more (left, outline). enquire now will be anchor linked to new section with perfectvenue form. this also applies to the forms on Legal and Corporate pages"
  4. "Email/Form Routing: last few mins of video. theres only a few points i Need to confirm with the client about 'visible' emails"
- `f2-designer-happenings-two-selected-lists.webp`, `f2-happenings-selected-items.png`: Webflow Designer, Happenings page. Both Collection Lists use the Happenings collection with Items set to "Selected" (one list shows "Historical tours" and "Autumn at Spa Adolphus").
- `f1-footer-menu-dining-order.webp`: the open main menu on /meetings, with columns The Hotel (rooms, history, corporate, legal, gallery, press, blog, contact), Experience (wellness, dining, neighborhood, meetings & events, happenings, services, resortpass, packages, art), Dining (solana coffee, pool lounge, lobby bar, garden terrace, zuma san diego), Social (instagram, facebook, tiktok) and Links (privacy policy, accessibility, photoshoot guidelines). It shows the order before F5.
- `f3-legal-book-your-space.webp`: /legal-corporate/legal hero, "Designed for focused, confidential work", with a "Book your space" button.
- `f3-legal-request-for-proposal-form.webp`: /legal-corporate/legal "Request for Proposal". Left: Trial Team Concierge legalteams@theguildhotel.com; 24/7 Emergency Booking +1 (619) 975-6000; Address 500 W. Broadway, San Diego, CA 92101. Form: First name, Last name, Email address, Phone number, Law firm / company, Team size, Check-in date, Check-out date, Special requirements.
- `f6-contact-page-form.webp`, `f4-contact-page-emails.webp`: /contact. Left: Address 500 W. Broadway San Diego, CA 92101; General enquiries Phone (619) 795-6000, Email info@theguildhotel.com; Groups, meetings & events: sales@theguildhotel.com; Reservation billing questions: billing@theguildhotel.com; Instagram, Facebook. Form "Your request": First name, Last name, Email address, Phone number, Organization, How can we assist you?, Special requirements, the checkbox "I have read and accept the privacy policy", and "Send your message".
- `f7-press-enquiries-form.webp`: /press "Press Enquiries". Left: Email press@theguildhotel.com. Form: First name, Last name, Email address, Phone number, Organization, Expected publish date, Details, and "Submit your request".
- Loom comments shown beside the video, by Stephen: "I sent a video on WhatsApp to explain how we could do this." / "You can add a subject line to the email link, but it means the client (the person) can change it manually, even once you set it up to open with that subject line when they click the link. You can control it, but you can't prevent people from updating it." / "Can you please send me this email?"
