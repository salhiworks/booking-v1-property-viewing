# Maison Estate

A property viewing booking website built with React, TypeScript, Vite and Supabase.

## Troubleshooting

### Database setup is out of date

The booking section says "Online booking needs a database update." when this Supabase project was created with an earlier version of the setup SQL, before the booking rules (the busy-times function `get_booked_slots` and the business time zone).

- The Full Setup SQL is for a new, empty project. On an existing project it stops at the first table that already exists.
- **Site not live yet:** create a new Supabase project, run the latest Full Setup SQL from the guide, then update `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Live site with real bookings:** don't delete anything. Contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
