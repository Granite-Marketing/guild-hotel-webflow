# Stephen's walkthrough: forms, email routing, menu, meetings (9 Dec 2026), verbatim

Source: Stephen's voice transcript, recorded over Omar's Loom "Guild FNB Embeds, Forms, Email Routing Updates" and Omar's forwarded email from the client. Saved unedited. "aroundhotels" in the transcript is the speech-to-text spelling of oramhotels (the email screenshot shows outreach@oramhotels.com). Screenshots: `docs/feedback/images/2026-12-09/`. The cleaned-up item list is `docs/feedback/forms-routing-2026-12-09.md`.

---

We have a whole set of form links. This is where any physical form is. What I mean by that is that the form we just saw on meetings and events is being removed, but we do have other forms, for example, the contact page and photo shoot guidelines. Where else do we have it? Also, remember we need to remove services from this. I think, as a separate thing, remove dining from experience and just put it here above Solano Coffee. These need to be reversed:

1. Zuma
2. Lobby Bar
3. Garden Terrace
4. Pool Lounge
5. Solano

Above Zuma, just put Overview, which should lead to the dining page. We have contact, press, meetings, and meeting rooms. Let me mention this as well: meetings and events. This also applies to the legal and corporate pages. On those pages here as well, we have Book Your Space, which should anchor link down to the New Perfect Venue link. Here as well, we need the double CTA. Again, if you Discover More, Submit Your Request, and anchor link down. This form down here will be removed. You can keep this stuff here. This one down here will be removed, and we'll have the Perfect Venue link there. On the corporate and legal pages, which are exactly the same, those things need to be removed. For the real forms, the ones that we are keeping:

* Photo Shoot Guidelines
* Let's Contact the Press
* History Rooms

That's everything. For the press page, we have a press inquiry here. Here we have our photo shoot guidelines with this form down here, and a contact form here. Meetings and Events is going to disappear to the new one. We have three Webflow forms, but we actually have more because we have the footer form here, so that's a different one. Three main Webflow forms, three, not that. That's going to three, so very important here. I'm going to send you the document that he sent me, or the whole email that he sent me, because it's much easier. I don't want to crop stuff and move stuff around. Every single email on this website should be outreach@aroundhotels.com. Here, group sales: reservation outreach@aroundhotels.com, with specific mailto links that have a specific subject. This guy is routing all the emails, even from the other website that we help them migrate. It's a different hotel, a different name. It's all outreach@aroundhotels, and he has a filter on the name of the email that comes in, the subject line. He's routing it to different people, which is pretty crazy, but fair enough. Every single email on the website needs to read outreach@aroundhotels, every single one. Even the one, if you open it up here, this whole thing is a different topic. I think we covered this: this needs to be viewport height, and we need to be able to see email. If you go down here, we don't have the email, and that isn't good. We do need an email down here. I'll come back to that in a sec. This is a press page, and it should be outreach@aroundhotels.com. I might follow up with them about this because I would rather them fill out the form, since we can then control the subject line. If they just copy this email or go, they just see, "Oh, press@ or outreach@aroundhotels.com." They might just open their email client and not type the correct subject line that we want them to. I'll follow up with them about this because this might be a problem, having loose emails everywhere.

* Subject line: exactly at the bottom.
* Reply: reply to, set as the person's email.
* One field per line in the email as label-value, similar to what Webflow already does.

I don't know if we can control that.

* Hidden fields: page URL, UTM storage.

Let me know if we can do this, because if we can't, I'll talk to them and tell them about this. On every form:

* First name, last name, and email: all required.
* Phone: optional.
* Optional checkbox: "Okay to send me occasional news and offers." That's the privacy policy thing.

We need that on every form down here, so you can change the text for those. We need that here as well: a short privacy line linked to the privacy policy. We need both of them: "Okay to send me whatever marketing" and a second checkbox for the privacy policy. We already have this one, and we need a second one here: "Okay to send me marketing emails or whatever he said here. Occasional news and offers." Confirmation message: we need the success state for these forms with this on it. No wording about rates, or that's fine. Contact form:

* We have the specific required ones here.
* We also have a required dropdown, which is this one:
   * Topic
   * Stay
   * Dining (don't put bar, just put dining)
   * Partnership
   * Feedback
   * Other
   * Message
* Optional company

These are required, and this is optional for the contact page. For something called influencer, we don't have an influencer form. This is the photo shoot guidelines. We might need to duplicate a page like this for influencers with a form, but disregard this for now. I'll confirm with the clients. Event: on the inquiry directly for news, I'm going to tell him we're going to remove this because he sent this before the video that I just showed you. We're not going to do this. We're going to keep the Perfect Venue embed link that I showed you. Trial team and legals will also be Perfect Venue, so corporate and legal can be disregarded. Press: this form here, press inquiries, with these fields:

* Required outlet or publication
* Your role with a dropdown
* Request type with a dropdown like this
* Story topic
* Deadline
* Message
* Optional expected publish date linked to recent work for circulation

These are fields to fill in that are optional. Photoshoot:

* Company or production name
* Shoot type (this is a dropdown with these options)
* Preferred date plus the dates are flexible checkbox
* Crew and talent count
* Areas you'd like to use
* Free text message

These are all optional.

* Backup date (basically a secondary option for the date)
* Start and end time
* Where images will run
* Need guest rooms
* Insurance certificate available (yes or no)
* Portfolio link

Those are the forms across the press inquiries, the photo shoot, and the contact. What we have is: use the subject line, use the subject for the form notification, and the mailto for any email link on that page. Here, we have Guild contact email as this. The subject is what we need to set up in Webflow. On the contact page, the form should be called Guild contact email, and the email subject should be Guild contact email. The mailto link is not needed because we're going to have it as a form, unless he means these emails here. I worry about this because I need to follow up with them on this. You need to have an email present first of all so AI can read it. We can't assume that people are going to click the mailto link and it's going to open with the correct subject. They might just be like, "Oh, info@theguildhotel.com," and they go and type it manually, and then their whole routing system doesn't pick it up. That's a problem. I'm going to confirm with them on that, but it still means that we can fix the contact form subject. Guild contact email for the email for the Guild email, event and trial team, and corporate, we're going to remove. We're not doing that yet because we can have the perfect menu link.

* Press inquiry: this is the subject, Guild press inquiry.
* The photo shoot form is Guild photo shoot inquiry.

Okay, pretty straightforward. We're just renaming the subject lines of these forms and routing them to outreach@aroundhotels.com, which is this here. I will follow up with the client on those little points about the emails, but the rest is, we need to do that: the rest of the stuff that I just mentioned. Please let me know if you have questions. I want to stop here. It's already been 26 minutes. This is a key point because they're reorganising their whole marketing department, essentially, and they're making these demands, so we have to switch a few things.

---

Stephen's note with the transcript: "please make sure you save the transcript verbatim, and then also you save your sanitised version of it. Some of it we might not be able to act upon, but let's see what you can realistically do based on what's being shared here."
