# Abhay Pratap Singh — Portfolio

[View live portfolio](https://abhay-pratap-singh-pi.vercel.app/)

[Amazon Clone](https://abhaypsingh21062007.github.io/) was my first web project. I recreated the Amazon India homepage using HTML, CSS and Font Awesome.

Open this directory in VS Code. Website files are under `public/`. Open public/index.html to preview the static page.

## Editing the site

- data/profile.js contains the name, introduction, social links and project entries.
- assets/images contains the enhanced portrait, project homepage screenshots and site icon.
- css/styles.css controls the responsive layout, colors, typography and hover effects.
- js/app.js renders personal details and handles project dialogs and the project index.
- js/interactive.js and css/interactive.css control the floating menu, 3D skills cube, motion and contact form.
- Continue to WhatsApp opens a chat with the international phone number in data/profile.js. Visitors review their name, email and message and tap Send in WhatsApp. This path does not save the draft in the site database.
- Send via website posts to the Vercel Function at `api/contact.js`. Visitors can switch to an email draft if saving fails.
- index.html contains the page structure and fallback text.
- assets/fonts contains the locally hosted fonts and their licenses.

To add a project, copy an existing entry in data/profile.js, update its title, category, summary, URL and image path, and put the new screenshot in assets/images.

## Deployment

Import this repository into Vercel with the Other preset, repository root, no build command, and public as the output directory. Use Node 24. Connect a **private** Vercel Blob store to this project under Storage and redeploy with BLOB_READ_WRITE_TOKEN available in production. Keep secrets out of Git. View enquiries in the store under messages/. There are no automatic notifications. The previous hosting database is separate.

Run `npm ci` and `npm test` for validation with mock storage. For local end-to-end testing use `npx vercel dev --listen 3000` with a linked development store.
