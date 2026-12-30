# Slotdesk
Open index.html for the salon cancellation desk. A colour studio has a 90-minute cancellation at 14:00. Match waiting clients by service specialty, duration, availability and advance notice, oldest eligible request first.

## One-minute walkthrough
Create a hold for Meera. Advance the simulated clock 15 minutes. Her hold expires, and Tara becomes eligible for the next offer. Create that hold and simulate acceptance. The chair now has a 60-minute booking worth ₹2,400 at the sample menu price, with 30 minutes unfilled. Refresh to check the audit trail. Restart shift to try a decline or a different outcome.

The original reminder and missed-appointment demo is in register.html. The two scenarios are independent and use fictional records in local browser storage.

## Vercel deployment
Deploy this directory as a static site. Use framework preset Other, no build command and the project root as the output directory. From this directory, an authenticated Vercel CLI can also deploy with vercel --prod. Confirm the correct account and project before creating a deployment. Open the resulting URL in a fresh browser and repeat the walkthrough.

## Client-facing description
I built Slotdesk to show how a service business can track unconfirmed appointments and recover missed bookings. The demo lets you preview a reminder, record a confirmation and move a missed appointment to a new time. For a paid pilot, I can scope the calendar and messaging integrations around the tools your front desk already uses.

## Pilot scope to discuss
Identify the booking system, reminder channel, permission to contact customers, cancellation rules and who handles replies. A production implementation needs shared storage, authentication, a booking integration and a delivery provider. This demo uses browser storage and does not send messages.

