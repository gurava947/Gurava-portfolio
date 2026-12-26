# Plan: monorepo and new design

Written 2026-12-26 on `main` at `a0a7e16`. Approved the same day with "Ok to start": lists P, F, S, V and M. No new idea (N) is approved.

- Phase 2, the monorepo: done on the local branch `monorepo-redesign`. File paths in lists 1 to 4 are the old ones; list 6 says where each file is now.
- Phase 3, the design: the Status column of each row says how far it is.

| List | Rows |
|---|---|
| Pages (P) | 33 |
| Features (F) | 61 |
| Settings (S) | 194 |
| Video features (V) | 68 |
| New ideas (N) | 15 |
| Monorepo (M) | 32 |

**How to answer.** "ok" approves P, F, S, V and M. New ideas are built only if you name their IDs. To change or drop a row, name its ID.

**The rules this plan keeps**

- P-21, the certificate page, stays as it is. You asked for that on 2026-12-22. It changes only if you approve that row by name.
- Text, projects, scores and links stay yours and true. Nothing is copied from the videos except how things look and move.
- Nothing is pushed or deployed, and no hosting setting is changed.
- The two prompts disagree in one place: the first says keep the folders, the second says monorepo. This plan follows the second, which is the more detailed one. The `FEATURES.md` table asked for in the first is list 4 here.

## The design in short

1. **One idea.** Today every project is a point of light, 463 in all. In the new design each light is the tip of a glass strand. The strands start as one beam at the edge of the hero, fan out, write your name and carry the visitor down the page. It is one drawing that keeps changing, not a new effect in each section.
2. **Two materials.** Dark ink behind, and glass on top with one bright edge. Glass comes in two weights only: panel and control.
3. **One way to show "chosen".** A light pill that slides to the chosen item. The menu, tabs, filters and Settings all use it.
4. **Quiet everywhere else.** One large movement on screen at a time. At most two blurred layers on a phone.
5. **One set of values.** The style files now hold 178 different font sizes, 70 corner sizes, 163 shadows and 72 durations. They become 8 text sizes, 5 corners, 4 shadows and 4 durations, all in `packages/ui`.

## What was checked, and what was not

- The app was started on 2026-12-26 and every route answered. Each page and component was read in code.
- 45 pictures of the live version are in `_analysis/before/`, 390 px and 1440 px wide. They come from the GitHub check of this same code, because no browser can be opened from here.
- **Not tested:** pictures at exactly 375 px, the certificate list, the certificate page on a desktop, a Python project on a desktop, a responsive project on a phone, the two smaller "not found" pages, and each Settings section below the top.
- The videos were studied as still frames, 1 a second, and 8 a second around each movement. Sound was not heard.

## 1. Pages

| ID | Route | Purpose | Layout now | Problems | Modern change | Status |
|---|---|---|---|---|---|---|
| P-01 | `/` | Show who you are and what you can build | 13 sections in one column | About 13 screens long on phone and desktop. Skills are shown four times and the library twice | Same content in 9 steps, each with one main thing to look at. Details in P-02 to P-13 | To do |
| P-02 | `/` opening | First impression | Line of light, count to 100, two doors open | None found. It plays once per visit | Keep. The doors open onto the beam of P-03 | To do |
| P-03 | `/` hero | Name, role, first action | Name written by 463 lights, text and counters below | On a desktop the buttons touch the bottom edge of a 900 px screen, so the first action is easy to miss | Beam fans into strands that write the name. Role, text and two buttons move up beside it | To do |
| P-04 | `/` every layer of an app | Which tools you use where | Pinned cards that slide sideways | Cards that are not active look empty: a number and a title | Cards open like V-02: the active one grows, the others wait as slim glass cards with tools visible | To do |
| P-05 | `/` about me | Who you are | Words light up beside a glass card | Large empty area on the right on a desktop | Text and "working on now" share one wide glass panel | To do |
| P-06 | `/` projects | Your four main apps | Four tall glass cards pinned on top of each other | No pictures of the apps, text only | Full-width showcase with cards that open (V-01 to V-06). Pictures of the apps are needed from you | To do |
| P-07 | `/` skills | All skills by group | Moving rows, globe, four cards | The same 27 skills in three forms one after the other | Rows stay as the entrance. Globe and cards become one panel: pick a group, the globe turns to it | To do |
| P-08 | `/` experience and education | Dates and places | Thread of light with three entries | Right half of the desktop page is empty | Two columns: dates on the thread, a glass card for the entry in view | To do |
| P-09 | `/` course results | Eight exam scores | Two columns of bars | All bars look nearly full, so they say little | Scores on a dotted light panel (V-30), the number first. Same scores, same links | To do |
| P-10 | `/` three ways of building | The library in three shelves | Three discs of light, then three folder cards | Says the same thing twice | Discs over a water line (V-29). A disc opens into its folder card when chosen | To do |
| P-11 | `/` featured builds | Nine picked projects | Grid of nine cards | Third list of projects on one page | One row that slides, with "All projects" at the end. The grid stays available in Settings | To do |
| P-12 | `/` ball game | A short break | Game on a glass field | None found | Keep. New glass frame and buttons only | To do |
| P-13 | `/` contact | Get in touch | Doorway, email, clock, drawing | The large words fill a whole screen before the email shows | Doorway at half the height, with the email button inside it | To do |
| P-14 | Every page: header | Move around | Logo, four links, contact, theme | On a phone it takes two rows, about 130 px. The pink logo does not follow the palette. Your name is not in it | Phone: slim top row with name, glass bar at the bottom with four links. Desktop: glass bar with sliding pill | To do |
| P-15 | Every page: footer | Credits, contact, back to top | Three credit cards, contact rows, links | Repeats the contact section right after it on the home page | One glass panel: credits, links, back to top. Contact windows stay | To do |
| P-16 | `/projects` | Find any of 463 projects | Large shelf, search, three lists, cards | On a phone the results come after the shelf, the search and three lists. Texts talk about how the site is built ("only the visible cards are rendered"). Card titles are cut on phones | Search first, shelves as a segmented control, other filters in one sheet. Titles on two lines. Texts written for visitors | To do |
| P-17 | `/projects/:id` Python | Read and run a program | Code card, facts, playground, tests, text | Facts are numbered 01 to 04 although they have no order | Playground moves up beside the code on a desktop. Facts in one line | To do |
| P-18 | `/projects/:id` responsive and static | See a page I built | Picture, facts, live preview with screen sizes, text | Picture and live preview show the same thing twice | Live preview is the main thing. Screen sizes as a segmented control with a sliding pill | To do |
| P-19 | `/projects/:id/playground` and `/preview` | Direct links into P-17 and P-18 | Same page | None found | Keep the links working | To do |
| P-20 | `/certificates` | List of eight certificates | Large title, count, cards | Not seen in a picture. In code it uses an older style than the home page | New header and glass cards. The certificates themselves unchanged | To do |
| P-21 | `/certificates/:slug` (8 pages) | One certificate with scores and topics | Its own green and gold design | None. You asked not to touch it | **Keep as is.** Only the shared header around it changes | Kept as it is, as you asked |
| P-22 | `/resume` | Full resume, PDF, print | Header card, contact row, sections, project library | Contains a second full project search, which is P-16 again. "Download ATS PDF" is jargon | Resume first, on one clear page. The project library stays but closed until opened. Button says "Download PDF" | To do |
| P-23 | `/settings` whole site | Change the look of the site | Toolbar, panels, preview | Good base. Two ways of saving on one page, see list 3 | One Settings page: section list on the left, options in a joined white-edge panel, live preview on the right | To do |
| P-24 | `/settings` cards, shelves and pages | Change cards and page layouts | 12 sections in 3 tabs, each with Apply | Different controls and a different way of saving from the part above it | Becomes part of the same page as P-23, same controls, same saving | To do |
| P-25 | Every page: design panel | Change the design while looking at a page | Floating panel, opened from Settings | None found | Same controls as P-23. On a phone a sheet from the bottom that can be pulled | To do |
| P-26 | Any unknown address | Help someone who is lost | 404 written in lights, two buttons | None found | New buttons and glass only | To do |
| P-27 | Unknown project address | Same, for a project | Message and link | Not seen in a picture | Same design as P-26, with search | To do |
| P-28 | Unknown certificate address | Same, for a certificate | Message and link | Not seen in a picture | Same design as P-26 | To do |
| P-29 | Loading and error screen | While the catalogue loads, or when it fails | Spinner, message, retry | A spinner alone says little | Shapes of the page that is coming. Error keeps its retry button | To do |
| P-30 | `/preview.html` | Runs one React project inside P-18 | Empty page with the project | None found | No change. It must stay separate from the site's styles | To do |
| P-31 | `/playground/` | Python editor inside P-17 | Ready-built app with its own theme | Built elsewhere, so its look can only be set to light or dark | No change inside. New frame around it | To do |
| P-32 | `/api/health`, `/portfolio`, `/projects`, `/projects/:id`, `/categories`, `/settings` (read and write) | Local server with a database | JSON | Used only when run on your computer. The live site does not call it | Moves to `apps/api`, same addresses | To do |
| P-33 | Printed resume and PDF | Paper version | Print styles and a PDF file | None found | Keep. Check both after the resume changes | To do |

## 2. Features

"Works" means: the tests and the layout, keyboard and tap checks passed on this code on 2026-12-26, unless the row says otherwise.

| ID | What it does today | File | Working? | Improvement | Status |
|---|---|---|---|---|---|
| F-01 | Opens pages without a reload, with a transition, back button and page titles | `src/App.jsx`, `config/pages.js`, `utils/sharedTitle.js` | Works | Split `App.jsx` (1,108 lines) into router, header, footer and home page | To do |
| F-02 | Loads the project list once, keeps it for 10 minutes, retries on failure | `services/catalogApi.js`, `hooks/useCatalog.js`, `hooks/useProjectDetail.js`, `startPage.jsx`, `index.jsx` | Works | Keep | To do |
| F-03 | Sends ready-made HTML first, scripts later | `prerender.jsx`, `boot.js`, `scripts/prerender.mjs` | Works | Keep. The new hero must also have a first picture without scripts | To do |
| F-04 | Header with links, current page, contact and theme switch | `App.jsx` (SiteNav), `styles/site-nav.css` | Works | New header P-14 with sliding pill and keyboard shortcuts | To do |
| F-05 | Profile card from the logo, editable in your browser | `ProfilePopover.jsx`, `ProfileIcon.jsx`, `utils/profile.js` | Works | New card design V-55. Editing changes only the visitor's own view, so the card must say so | To do |
| F-06 | Light and dark theme | `hooks/useTheme.js`, `styles/theme.css` | Works | Light theme gets its own colours instead of a reversed dark theme | To do |
| F-07 | Footer with credits | `App.jsx` (SiteFooter), `ui/CollectionCredits.jsx` | Works | P-15 | To do |
| F-08 | Small windows for email, phone and links that can be dragged | `FooterContactWindows.jsx` | Works | Glass look. On a phone they become a sheet | To do |
| F-09 | Opening doors | `motion/SiteIntro.jsx`, `boot.js` | Works | Keep | To do |
| F-10 | 463 lights that write the name, shapes and result counts. A light opens its project | `motion/ProjectLights.jsx`, `lights/engine.js`, `lights/formations.js`, `lights/letters.js`, `lights/painter.js`, `lights/picked.js` | Works | Each light gets a strand. Drawn in the same single call, so the cost stays low | To do |
| F-11 | 3D scene behind the page, 13 styles | `motion/SiteStage.jsx`, `Three3DStage.jsx`, `three/stage3d.js`, `three/forms.js`, `three/ribbon.js`, `three/sculpture.js`, `utils/stageForms.js`, `utils/stageColor.js` | Works | Water line, ring and net shapes from V-29, V-41 and V-42 | To do |
| F-12 | Keeps 90, 120 and 144 Hz by lowering sharpness when frames are late | `utils/frameGovernor.js`, `utils/motion.js`, `hooks/useFirstUse.js` | Works. Not tested on a real 120 Hz phone | Also switches off the strands' glow first on slow phones | To do |
| F-13 | Shape drawn without WebGL | `motion/ParticleForm.jsx` | Works | Keep as the fallback | To do |
| F-14 | Progress bar, moving colour, grain, sparks on tap | `motion/Backdrop.jsx` | Works | Progress moves into the section handle V-34 | To do |
| F-15 | Light or ring that follows the mouse | `motion/PointerLight.jsx` | Works | Also lights the glass edges near it (V-23) | To do |
| F-16 | Short messages at the bottom | `motion/ToastHost.jsx`, `utils/toast.js` | Works | Success and error looks, with an icon | To do |
| F-17 | 30 animation types, each can be switched off | `hooks/useAnimation.js`, `config/animationCatalog.js` | Works | Keep all 30 switches. New movements belong to one of them | To do |
| F-18 | Name, typed line, counters, buttons and links in the hero | `home/HomeHero.jsx`, `HeroWords.jsx`, `home/Typewriter.jsx`, `home/CountUp.jsx`, `home/ExternalLink.jsx`, `home/usePointerVars.js` | Works | P-03. Typed line decodes letter by letter (V-37) | To do |
| F-19 | Hero choice: one app as a path of steps | `home/HeroFlow.jsx` | Works | Keep as a choice in Settings | To do |
| F-20 | Hero choices: stack, ring and deck of layers | `home/HeroStack.jsx` | Works | Keep as a choice | To do |
| F-21 | Hero choice: first design with three shelves | `home/HeroShelves.jsx` | Works | Keep as a choice | To do |
| F-22 | App layers that move while the page is pinned | `home/HomeLayers.jsx` | Works | P-04 | To do |
| F-23 | About text that lights up word by word | `home/HomeAbout.jsx` | Works | P-05 | To do |
| F-24 | Headings that arrive word by word | `home/HomeSection.jsx`, `home/SplitWords.jsx` | Works | One heading component for every page | To do |
| F-25 | Main projects with live demo and source links | `home/HomeProjects.jsx` | Works. Demo pages of Certificate System and Playground answer. InChat: not tested, my access cannot open it | P-06 | To do |
| F-26 | "How it works" shows the path through an app step by step | `home/ProjectDialog.jsx` | Works | Panel rises tilted and flattens (V-44). Previous and next project inside it | To do |
| F-27 | "More on GitHub" opens a list of four repositories | `home/HomeProjects.jsx` | Works | Same accordion as in Settings | To do |
| F-28 | Moving rows of technology names and skill cards | `home/HomeSkills.jsx` | Works | P-07 | To do |
| F-29 | Globe of skills that can be turned | `home/SkillGlobe.jsx` | Works | Turns to the chosen group | To do |
| F-30 | Timeline | `home/HomeTimeline.jsx` | Works | P-08 | To do |
| F-31 | Course scores that link to each certificate | `home/HomeAchievements.jsx` | Works | P-09 | To do |
| F-32 | Certificate cards on the home page (choice in Settings) | `home/HomeCertificates.jsx`, `CertificateCard.jsx` | Works | Keep as a choice, new card frame | To do |
| F-33 | Library as three discs of light | `home/LibraryMap.jsx` | Works | P-10 | To do |
| F-34 | Folder card for each shelf | `ui/GlassFolderCard.jsx` | Works | P-10 | To do |
| F-35 | Featured builds as grid, slider or posters | `FeatureRail.jsx`, `config/featureRail.js` | Works | P-11 | To do |
| F-36 | Ball game with real projects as bricks | `home/NameGame.jsx`, `lights/game.js` | Works | P-12 | To do |
| F-37 | Copy email, local time, message drawing | `home/HomeContact.jsx`, `home/LocalClock.jsx`, `home/MessageAnimation.jsx`, `data/message-animation.json` | Works | P-13 | To do |
| F-38 | Project card with tilt, colours, code picture and image fallback | `ProjectCard.jsx`, `ui/CodePlate.jsx`, `utils/cardStyle.js`, `utils/imageFallback.jsx`, `hooks/useCardPointerFx.js`, `config/cardEffects.js`, `config/cardPresets.js` | Works | Round arrow button and sunken facts row (V-56). Full title on phones | To do |
| F-39 | Larger preview when a card is hovered or held | `CardHoverPreview.jsx`, `hooks/useCardHoverPreview.js` | Works | Glass look | To do |
| F-40 | Shelf of three collections that can be dragged | `CollectionShelf.jsx`, `config/cardMotion.js`, `config/shelf3d.js`, `config/collections.js` | Works | Curved glass cards around the lights (V-28), half as tall on phones | To do |
| F-41 | Search and filters, kept in the address | `ProjectsCatalog.jsx`, `utils/catalogFilters.js` | Works | Suggestions while typing, filter sheet, chips for what is active | To do |
| F-42 | Pages of cards as slider or grid | `ProjectSlider.jsx` | Works | Keep, new arrows | To do |
| F-43 | Project page with facts, related projects, previous and next | `ProjectDetail.jsx` | Works | P-17 and P-18 | To do |
| F-44 | Python editor, test cases and theme link | `ProjectWorkspace.jsx`, `config/themeSync.js` | Works | P-17 | To do |
| F-45 | Live preview in phone, tablet and desktop size | `ProjectWorkspace.jsx`, `preview/main.jsx` | Works | P-18 | To do |
| F-46 | Certificate list | `CertificatesIndex.jsx` | Works | P-20 | To do |
| F-47 | Certificate page: download, share, post, copy | `CertificateShowcase.jsx` | Works | Keep as is | To do |
| F-48 | Resume page with several layouts | `ResumePage.jsx`, `data/resume.js`, `hooks/useResumeLayout.js` | Works | P-22 | To do |
| F-49 | Resume as a PDF file | `utils/resumePdf.js` | Works | Keep | To do |
| F-50 | Settings for the whole site with undo and redo | `design/ExperienceStudio.jsx`, `design/DesignPanels.jsx`, `design/DesignToolbar.jsx`, `design/controls.jsx`, `design/HeroSketch.jsx`, `design/useDesignHistory.js`, `config/experience.js` | Works | P-23. Undo also covers cards and layouts | To do |
| F-51 | Save, share, copy and paste designs | `design/SavedDesigns.jsx`, `utils/designCode.js`, `config/designWorlds.js`, `data/design.json` | Works | Small picture for each saved design | To do |
| F-52 | Design panel on every page | `design/DesignDock.jsx` | Works | P-25 | To do |
| F-53 | Settings for cards, shelves, background, layouts and loading | `CardStudio.jsx`, `CardEffectsStudio.jsx`, `CardMotionStudio.jsx`, `Shelf3DStudio.jsx`, `FeatureRailStudio.jsx`, `Three3DStudio.jsx`, `SiteLookStudio.jsx`, `LayoutStudio.jsx`, `ui/StudioSelect.jsx`, `config/siteLook.js`, `config/layoutPatterns.js` | Works, but changes are lost if Apply is not pressed. The layout page shows typed-in sample counts | P-24. Real counts from the catalogue | To do |
| F-54 | Preview window before applying card changes | `CardPreviewDialog.jsx` | Works | Not needed when changes show at once. Kept as "See on a page" | To do |
| F-55 | Loading signs in three styles | `LoadSpinner.jsx` | Works | P-29 | To do |
| F-56 | Icons | `MaterialSymbol.jsx`, `ProfileIcon.jsx` | Works | One icon component instead of two | To do |
| F-57 | Home page texts and links in one file | `data/portfolio.js` | Works | Keep. New texts go here too | To do |
| F-58 | Local server: seven addresses, database, write protection, request limits | `backend/` (25 files) | Works, 26 tests pass | Moves to `apps/api` | To do |
| F-59 | Builds the project list, pictures and records from the sources | `scripts/build-catalog.mjs`, `catalog/`, `python-projects/` | Works | Moves to `packages/catalog` | To do |
| F-60 | Checks on every pull request: tests, speed limits, security, layout, taps, pictures | `.github/workflows/`, `scripts/` | Works. There is no lint check | Add lint. Add a check that every setting survives a reload | To do |
| F-61 | Search engine and sharing data | `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `public/og-image.png` | Works | Keep | To do |

## 3. Settings

**Working?** says how it was checked:

- **Yes**: pressed in a real browser on phone and desktop by the layout check, and the choice was taken.
- **Yes, unit test**: covered by a unit test, not pressed in a browser.
- **On Apply**: its choices were pressed in a browser and previewed. They are kept only after Apply, which unit tests cover.
- **Not tested**: the code is there and in use, but no check presses it.
- **No control**: the value is stored, but nothing on the page can change it.

No check yet proves for every option that it does what it says and survives a reload. Phase 3 adds that check for each row.

**The new structure.** One page, ten sections in one list: Designs, Colour, Light and 3D, Motion, Type and surface, Cards, Shelves and slider, Page layouts, Resume, Loading. Everything shows at once, everything can be undone, and Apply is no longer needed. Rows marked "Merge" are the places where the same thing is set twice today. Merging keeps the option and removes the second copy.

| ID | Option | Stored as | Choices | What it controls | Working? | Improvement | Status |
|---|---|---|---|---|---|---|---|
| S-01 | Undo |  | Button | Takes back the last change | Yes | Also for cards, shelves and layouts | To do |
| S-02 | Redo |  | Button | Brings it back | Yes, unit test | Same | To do |
| S-03 | Surprise me |  | Button | Mixes a random design | Not tested | Keep | To do |
| S-04 | Light / Dark | `mode` | 2 | Theme of the whole site | Yes | Sliding pill | To do |
| S-05 | Reset |  | Button | Back to the site's own design | Yes, unit test | Can be undone, and says so | To do |
| S-06 | Show panel on pages | `dock` | On, off | Design panel on every page | Not tested | Keep | To do |
| S-07 | Save design |  | Name, up to 20 | Keeps a design in this browser | Yes, unit test | Small picture of each design | To do |
| S-08 | Use, Delete |  | Buttons on each saved design | Applies or removes it | Use: yes, unit test. Delete: not tested | Delete can be undone from the message | To do |
| S-09 | Copy link |  | Button | Link that opens the site in this design | Yes, unit test | Keep | To do |
| S-10 | Copy design, Paste a design |  | Button, text field | Design as text, for `design.json` | Yes, unit test | Says what is wrong when the text is not a design | To do |
| S-11 | Use this design / Keep mine |  | Buttons | Answer to a shared link | Yes, unit test | Keep | To do |
| S-12 | Ready-made designs |  | project-lights, red-door, orbit-studio, light-stream, signature, deep-space, neon-city, glass-lab, engineer, sunset, gallery, first, essential | Changes everything with one tap | Yes | Add three from the new videos: Strands, Daylight, Liquid glass | To do |
| S-13 | Palette | `experience.palette` | signature, indigo, ember, voltage, ultraviolet, emerald, coral, glacier, citrus, rose, classic, champagne, custom | Colours of the site | Yes | Gradient tiles (V-61) | To do |
| S-14 | Own colour: main | `experience.colors.primary`, stored as `primary` | Colour | Buttons, links, lights | Not tested | Warns when text on it is hard to read | To do |
| S-15 | Own colour: second | `experience.colors.secondary`, stored as `secondary` | Colour | Second light colour | Not tested | Same | To do |
| S-16 | Own colour: accent | `experience.colors.accent`, stored as `accent` | Colour | Small highlights | Not tested | Same | To do |
| S-17 | Own colour: background | `experience.colors.background`, stored as `background` | Colour | Page background | Not tested | Same | To do |
| S-18 | Light behind the page | `experience.light` | beam, pools, none | Large light behind everything | Yes | Add: strands | To do |
| S-19 | Background pattern | `look.background` | none, grid, dots, beams, mesh, blueprint, diagonal, rings, stardust, aurora, spotlight, prism | Pattern behind the page | Yes | Merge: also in Background and titles | To do |
| S-20 | Scene behind the page | `three3d.style` | off, sculpture, ribbon, swarm, shelf, constellation, vortex, rings, helix, curtain, ripple, lattice, prism | 3D scene | Yes | Merge: also in 3D background | To do |
| S-21 | Shape | `experience.form` | auto, halo, sphere, core, layers, wave, knot, helix, orbit, brackets, cube, bubble, database, infinity, chart | Shape of the sculpture | Yes | Add: net, loop, water ring | To do |
| S-22 | Brightness | `three3d.brightness` | 20 to 100 | 3D scene | Yes | Merge | To do |
| S-23 | Amount | `three3d.count` | 120 to 1800 | Number of points | Yes | Merge | To do |
| S-24 | Turning speed | `three3d.speed` | 0 to 250 | 3D scene | Yes | Merge | To do |
| S-25 | Point size | `three3d.size` | 2 to 16 | 3D scene | Yes | Merge | To do |
| S-26 | Top of the home page | `experience.hero` | lights, orb, flow, stack, ring, deck, shelves | Hero design | Yes | Add: strands | To do |
| S-27 | One light for each project | `experience.lights` | pages, home, off | Where the 463 lights show | Yes | Keep | To do |
| S-28 | Ball game on the home page | `experience.game` | on, off | Shows or hides the game | Yes | Keep | To do |
| S-29 | Certificates on the home page | `experience.results` | scores, cards | List of scores or picture cards | Yes | Keep | To do |
| S-30 | Card tilt | `experience.tilt` | 0 to 16 | How far cards lean | Yes | Merge: three tilt values become this one | To do |
| S-31 | How much motion | `experience.motion` | off, calm, full, max | All movement | Yes | The device's own "less motion" setting still wins | To do |
| S-32 | Speed | `experience.speed` | 50 to 200 | All movement | Yes | Keep | To do |
| S-33 | Cards arrive | `experience.reveal` | stand, swing, rise, unfold | How cards enter | Yes | Add: grow (V-02) | To do |
| S-34 | Name in the hero | `look.heroText` | static, rise, shimmer, wave, mask, cascade, focus, slide, pop, neon | Movement of the name | Yes | Merge. Add: decode (V-37) | To do |
| S-35 | Between pages | `experience.page` | depth, slide, wipe, fade | Page transition | Yes | Add: iris (V-43) | To do |
| S-36 | Mouse pointer | `experience.pointer` | glow, ring, none | Light on the mouse | Yes | Keep | To do |
| S-37 | Animation: Hover | `experience.off` (`hover`) | On, off | Cards tilt and light up under the pointer | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-38 | Animation: Fade in / out | `experience.off` (`fade`) | On, off | Text and notes fade in | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-39 | Animation: Slide | `experience.off` (`slide`) | On, off | Experience entries slide in from the side | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-40 | Animation: Scale / zoom | `experience.off` (`zoom`) | On, off | The contact card grows into place | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-41 | Animation: Rotate | `experience.off` (`rotate`) | On, off | The rings behind the layer stack | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-42 | Animation: Floating | `experience.off` (`float`) | On, off | The hero drifts slowly | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-43 | Animation: Scroll reveal | `experience.off` (`reveal`) | On, off | Skill cards and panels enter in 3D | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-44 | Animation: Parallax | `experience.off` (`parallax`) | On, off | The hero moves at different speeds as you scroll | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-45 | Animation: Sticky / pinned | `experience.off` (`sticky`) | On, off | The app layers and projects pin while you scroll | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-46 | Animation: Scroll progress | `experience.off` (`progress`) | On, off | A bar at the top of every page | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-47 | Animation: Typewriter | `experience.off` (`typewriter`) | On, off | The line under your name | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-48 | Animation: Kinetic typography | `experience.off` (`kinetic`) | On, off | Your large name and the moving skills band | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-49 | Animation: Text reveal / split text | `experience.off` (`split`) | On, off | Section headings, word by word | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-50 | Animation: Gradient text | `experience.off` (`gradient-text`) | On, off | Your last name in the hero | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-51 | Animation: Micro-interactions | `experience.off` (`micro`) | On, off | Buttons, chips and links respond | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-52 | Animation: Modal / popup | `experience.off` (`modal`) | On, off | "How it works" on each project | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-53 | Animation: Accordion | `experience.off` (`accordion`) | On, off | More on GitHub, and these settings | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-54 | Animation: Toast / notification | `experience.off` (`toast`) | On, off | Copying your email, saving a design | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-55 | Animation: Timeline | `experience.off` (`timeline`) | On, off | The opening, the hero entrance and the counters | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-56 | Animation: Morphing | `experience.off` (`morph`) | On, off | The 3D shape changes with each section | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-57 | Animation: 3D | `experience.off` (`three-d`) | On, off | Hero shapes and skills globe | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-58 | Animation: Particles | `experience.off` (`particle`) | On, off | The project lights, and sparks where you tap | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-59 | Animation: WebGL / Three.js | `experience.off` (`webgl`) | On, off | The live 3D scene behind the page | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-60 | Animation: Lottie | `experience.off` (`lottie`) | On, off | The message drawing in Contact | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-61 | Animation: Animated gradient | `experience.off` (`gradient-bg`) | On, off | Slow colour behind the page | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-62 | Animation: Glow / neon | `experience.off` (`glow`) | On, off | The orb, the active layer and the main button | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-63 | Animation: Noise / grain | `experience.off` (`grain`) | On, off | A fine film texture | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-64 | Animation: Mask / wipe | `experience.off` (`wipe`) | On, off | Course results wipe into view | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-65 | Animation: Page transition | `experience.off` (`page`) | On, off | Moving between pages | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-66 | Animation: Shared element | `experience.off` (`shared`) | On, off | A certificate or project title carries over | Yes | Keep the switch. Where it is used is updated with the new design | To do |
| S-67 | Turn all on, Turn all off | `experience.off` | Buttons | All 30 at once | Not tested | Keep | To do |
| S-68 | Headings | `experience.type` | signature, duo, accent, editorial, mono, clean | Heading style | Yes | Add: mixed sizes (V-11) | To do |
| S-69 | Space between sections | `experience.space` | compact, regular, roomy | Room between sections | Yes | Segmented control | To do |
| S-70 | Text size | `experience.textSize` | 90 to 125 | All text | Yes | Keep | To do |
| S-71 | Round corners | `experience.corners` | 0 to 40 | Panels and buttons | Yes | Merge with card corners. Step chips (V-62) | To do |
| S-72 | Glass | `experience.glass` | 0 to 100 | How clear the panels are | Yes | Step chips | To do |
| S-73 | Glow | `experience.glow` | 0 to 100 | Light around things | Yes | Step chips | To do |
| S-74 | Film grain | `experience.grain` | 0 to 100 | Fine texture | Yes | Keep | To do |
| S-75 | Card looks | `cardUI`, several | cinema, studio, bento, editorial, poster, depth | Whole card style | On Apply | Shows at once | To do |
| S-76 | Quick: corners, width, hover, image, shadow, spacing | `cardUI`, several | 6 groups of ready steps | Fast way to set the rows below | On Apply | Merge: become the steps of the rows below | To do |
| S-77 | Image fit | `cardUI.imageFit` | Choices | How a picture fills the card | On Apply, not tested | Keep | To do |
| S-78 | Card layout | `cardUI.cardLayout` | grid, mosaic, editorial, poster, rail, depth | Order of cards on a page | On Apply, not tested | Keep | To do |
| S-79 | Shadow | `cardUI.shadowDepth` | Slider | Depth under cards | On Apply, not tested | Step chips | To do |
| S-80 | Space between cards | `cardUI.cardGap` | Slider | Gap | On Apply, not tested | Keep | To do |
| S-81 | Card colour | `cardUI.backgroundColor` | Colour | Card background | On Apply, not tested | "From the palette" is the first choice | To do |
| S-82 | Card text colour | `cardUI.textColor` | Colour | Card text | On Apply, not tested | Same, with a reading warning | To do |
| S-83 | Card border colour | `cardUI.borderColor` | Colour | Card edge | On Apply, not tested | Same | To do |
| S-84 | Corners, all | `cardUI.radius` | 0 to 40 | Card corners | On Apply, not tested | Merge with Round corners, with "own value for cards" | To do |
| S-85 | Corner, top left | `cardUI.topLeftRadius` | 0 to 40 | One corner | On Apply, not tested | Closed under "each corner" | To do |
| S-86 | Corner, top right | `cardUI.topRightRadius` | 0 to 40 | One corner | On Apply, not tested | Same | To do |
| S-87 | Corner, bottom right | `cardUI.bottomRightRadius` | 0 to 40 | One corner | On Apply, not tested | Same | To do |
| S-88 | Corner, bottom left | `cardUI.bottomLeftRadius` | 0 to 40 | One corner | On Apply, not tested | Same | To do |
| S-89 | Largest width | `cardUI.maxWidth` | 240 to 520 | Card width | On Apply, not tested | Keep | To do |
| S-90 | Smallest height | `cardUI.minHeight` | 0 to 600 | Card height | On Apply, not tested | Keep | To do |
| S-91 | Edge width, top | `cardUI.borderTopWidth` | 0 to 8 | One edge | On Apply, not tested | Closed under "each edge" | To do |
| S-92 | Edge width, right | `cardUI.borderRightWidth` | 0 to 8 | One edge | On Apply, not tested | Same | To do |
| S-93 | Edge width, bottom | `cardUI.borderBottomWidth` | 0 to 8 | One edge | On Apply, not tested | Same | To do |
| S-94 | Edge width, left | `cardUI.borderLeftWidth` | 0 to 8 | One edge | On Apply, not tested | Same | To do |
| S-95 | Edge colour, top | `cardUI.borderTopColor` | Colour | One edge | On Apply, not tested | Same | To do |
| S-96 | Edge colour, right | `cardUI.borderRightColor` | Colour | One edge | On Apply, not tested | Same | To do |
| S-97 | Edge colour, bottom | `cardUI.borderBottomColor` | Colour | One edge | On Apply, not tested | Same | To do |
| S-98 | Edge colour, left | `cardUI.borderLeftColor` | Colour | One edge | On Apply, not tested | Same | To do |
| S-99 | Picture height, phone | `cardUI.mobileImageHeight` | 120 to 240 | Card picture | On Apply, not tested | Three heights in one row, with phone, tablet and desktop signs | To do |
| S-100 | Picture height, tablet | `cardUI.tabletImageHeight` | 140 to 280 | Card picture | On Apply, not tested | Same | To do |
| S-101 | Picture height, desktop | `cardUI.desktopImageHeight` | 160 to 320 | Card picture | On Apply, not tested | Same | To do |
| S-102 | Reset height |  | Button | Back to normal heights | Not tested | Keep | To do |
| S-103 | Card font | `cardUI.fontFamily` | Choices | Font on cards | On Apply, not tested | Keep | To do |
| S-104 | Card font size | `cardUI.fontSize` | 12 to 24 | Text on cards | On Apply, not tested | Keep | To do |
| S-105 | Card font weight | `cardUI.fontWeight` | 300 to 800 | Text on cards | On Apply, not tested | Keep | To do |
| S-106 | Hover highlight | `cardUI.hoverHighlight` | Choices | Edge or shadow on hover | On Apply, not tested | Keep | To do |
| S-107 | Movement style | `cardUI.transitionEasing` | Choices | How a card starts and stops | On Apply, not tested | Uses the shared movement values | To do |
| S-108 | Entrance | `cardUI.entranceIntensity` | Choices | How strongly cards enter | On Apply, not tested | Merge with Cards arrive | To do |
| S-109 | Hover size | `cardUI.hoverScale` | 1 to 1.04 | Growth on hover | On Apply, not tested | Keep | To do |
| S-110 | Tilt on cards | `cardUI.tiltIntensity` | Slider | Lean on hover | On Apply, not tested | Merge with Card tilt | To do |
| S-111 | Movement time | `cardUI.transitionDuration` | 0 to 600 ms | Speed on hover | On Apply, not tested | Keep | To do |
| S-112 | Enter while scrolling | `cardUI.scrollReveal` | On, off | Cards enter when seen | On Apply, not tested | Merge with the Scroll reveal switch | To do |
| S-113 | Press feedback | `cardUI.pressFeedback` | On, off | Card sinks when pressed | On Apply, not tested | Keep | To do |
| S-114 | Screen size change | `cardUI.deviceSwitchTransition` | On, off | Movement when the preview size changes | On Apply, not tested | Keep | To do |
| S-115 | Preview, Reset to default, Cancel, Apply |  | Buttons | Try, throw away or keep card changes | On Apply | Not needed when changes show at once with undo. Reset stays, one for each section | To do |
| S-116 | 3D cards on or off | `effects.enabled` | On, off | Pointer effects on cards | On Apply | Keep | To do |
| S-117 | 3D cards: strength | `effects.intensity` | subtle, medium, strong | Pointer effects | On Apply | Merge with Card tilt | To do |
| S-118 | 3D effect on project cards | `effects.projects` | none, tilt, parallax, lift, halo, reveal | Project cards | On Apply | Add: shine (V-23) | To do |
| S-119 | 3D effect on certificate cards | `effects.certificates` | none, tilt, lift, foil, spotlight, float | Certificate cards | On Apply | Keep | To do |
| S-120 | Shelf motion | `motion.preset` | studio, stack, reflect, slide, fade, glass, depth | How the shelf moves | On Apply | Keep | To do |
| S-121 | Shelf motion: strength | `motion.intensity` | Slider | Same | On Apply | Keep | To do |
| S-122 | Shelf motion: time | `motion.duration` | 120 to 600 ms | Same | On Apply | Keep | To do |
| S-123 | Shelf motion: delay | `motion.delay` | 0 to 160 ms | Same | On Apply | Keep | To do |
| S-124 | Shelf layouts | `shelf3d`, several | single, pair, strip, gallery, wall | Sets the rows below | On Apply | Keep | To do |
| S-125 | Shelf columns | `shelf3d.columns` | 1 to 3 | Shelf | On Apply | Segmented control | To do |
| S-126 | Shelf rows | `shelf3d.rows` | 1 to 2 | Shelf | On Apply | Same | To do |
| S-127 | Shelf density | `shelf3d`, several | compact, balanced, airy | Room on the shelf | On Apply | Same | To do |
| S-128 | Shelf card width | `shelf3d.cardWidth` | Slider | Shelf | On Apply | Keep | To do |
| S-129 | Shelf card height | `shelf3d.cardHeight` | Slider | Shelf | On Apply | Keep | To do |
| S-130 | Shelf space | `shelf3d.gap` | Slider | Shelf | On Apply | Keep | To do |
| S-131 | Shelf tilt | `shelf3d.tilt` | Slider | Shelf | On Apply | Keep | To do |
| S-132 | Shelf lift | `shelf3d.lift` | Slider | Shelf | On Apply | Keep | To do |
| S-133 | Shelf depth | `shelf3d.depth` | Slider | Shelf | On Apply | Keep | To do |
| S-134 | Shelf perspective | `shelf3d.perspective` | Slider | Shelf | On Apply | Keep | To do |
| S-135 | Shelf model | `shelf3d.model` | deck, vitrine, flatbed, frame | Kind of shelf | On Apply | Add: orbit (V-28) | To do |
| S-136 | Shelf glass panes | `shelf3d.panes` | On, off | Shelf | On Apply | Keep | To do |
| S-137 | Shelf reflection | `shelf3d.reflection` | On, off | Shelf | On Apply | Keep | To do |
| S-138 | Shelf stack | `shelf3d.stack` | On, off | Shelf | On Apply | Keep | To do |
| S-139 | Slider layout | `featureRail.layout` | carousel, grid, list | Featured and related projects | Yes | Keep | To do |
| S-140 | Slider direction | `featureRail.orientation` | horizontal, vertical | Same | Yes | Keep | To do |
| S-141 | Slider card width | `featureRail.cardWidth` | Slider | Same | Yes, unit test | Keep | To do |
| S-142 | Slider card height | `featureRail.cardHeight` | Slider | Same | Yes, unit test | Keep | To do |
| S-143 | Slider space | `featureRail.gap` | Slider | Same | Yes, unit test | Keep | To do |
| S-144 | Slider cards in view | `featureRail.cardsPerView` | Slider | Same | Yes, unit test | Keep | To do |
| S-145 | Slider edge room | `featureRail.padding` | Slider | Same | Yes, unit test | Keep | To do |
| S-146 | Slider arrows | `featureRail.arrows` | On, off | Same | Yes, unit test | Keep | To do |
| S-147 | Slider dots | `featureRail.indicators` | On, off | Same | Yes, unit test | Keep | To do |
| S-148 | Slider dragging | `featureRail.drag` | On, off | Same | Yes, unit test | Keep | To do |
| S-149 | Slider goes round | `featureRail.wrap` | On, off | Same | Yes, unit test | Keep | To do |
| S-150 | 3D background: style, amount, speed, size, brightness | Same keys as S-20 and S-22 to S-25 | As above | Second copy of the same five options | On Apply | Merge into Light and 3D | To do |
| S-151 | 3D depth | `three3d.depth` | 1 to 9 | 3D scene | On Apply | Moves to Light and 3D | To do |
| S-152 | 3D sharpness limit | `three3d.pixelRatioCap` | Slider | Sharpness against speed | On Apply | Same, explained in plain words | To do |
| S-153 | 3D strength: home top | `three3d.surfaces.hero` | 0 to 150 | How strong the scene is there | On Apply | Five rows become one small table | To do |
| S-154 | 3D strength: projects | `three3d.surfaces.projects` | 0 to 150 | Same | On Apply | Same | To do |
| S-155 | 3D strength: resume | `three3d.surfaces.resume` | 0 to 150 | Same | On Apply | Same | To do |
| S-156 | 3D strength: certificates | `three3d.surfaces.certificates` | 0 to 150 | Same | On Apply | Same | To do |
| S-157 | 3D strength: other pages | `three3d.surfaces.page` | 0 to 150 | Same | On Apply | Same | To do |
| S-158 | 3D colour 1 | `three3d.colors.primary` | Colour | Scene colour | On Apply | "From the palette" is the first choice | To do |
| S-159 | 3D colour 2 | `three3d.colors.secondary` | Colour | Scene colour | On Apply | Same | To do |
| S-160 | 3D colour 3 | `three3d.colors.accent` | Colour | Scene colour | On Apply | Same | To do |
| S-161 | 3D follows the pointer | `three3d.pointer` | On, off | 3D scene | On Apply | Keep | To do |
| S-162 | 3D dims behind text | `three3d.scrim` | On, off | Keeps text readable | On Apply | Always on when contrast needs it | To do |
| S-163 | 3D enters while scrolling | `three3d.reveal` | On, off | 3D scene | On Apply | Keep | To do |
| S-164 | 3D saves power | `three3d.adaptive` | On, off | Lowers quality on slow devices | On Apply | Keep | To do |
| S-165 | Site look | `look.preset` | practice, cinematic | Older ready-made looks | On Apply | Merge into Ready-made designs | To do |
| S-166 | Background pattern and name movement, second copy | `look.background`, `look.heroText` | As S-19 and S-34 | Same options again | On Apply | Merge | To do |
| S-167 | Gradient | `look.gradient` | theme, sunset, ocean, forest, grape, ember, candy, graphite | Gradient on titles and buttons | On Apply | Moves to Colour | To do |
| S-168 | Title style | `look.heading` | plain, underline, marker, gradient, glow, etched | Page titles | On Apply | Moves to Type and surface, next to Headings | To do |
| S-169 | Text effects | `look.textFx` | On, off | Effects on titles | On Apply | Same | To do |
| S-170 | 3D logo | `look.logo3d` | On, off | Logo in the header | On Apply | Keep | To do |
| S-171 | Featured builds | `look.featured` | grid, rail, poster | P-11 | On Apply | Moves to Page layouts | To do |
| S-172 | Layout: home top | `layout.homeHero` | Up to 13 patterns | P-03, for the first design | On Apply | Small drawing for each pattern | To do |
| S-173 | Layout: home collections | `layout.homeCollections` | Up to 13 patterns | P-10 | On Apply | Same | To do |
| S-174 | Layout: project cards | `layout.projectCards` | Up to 13 patterns | P-16 | On Apply | Same, with real counts | To do |
| S-175 | Layout: certificate cards | `layout.certificateCards` | Up to 13 patterns | P-20 | On Apply | Same, with real counts | To do |
| S-176 | Layout: project pages | `layout.projectPages` | Up to 13 patterns | P-17 and P-18 | On Apply | Same | To do |
| S-177 | Layout: inner pages | `layout.internalPages` | Up to 13 patterns | Other pages | On Apply | Same | To do |
| S-178 | Resume layout | Own key `resume-layout-mode` | cards, tree, horizontal | P-22 | Yes | Becomes part of saved and shared designs | To do |
| S-179 | Resume surface | Own key `resume-surface` | theme, soft, glass, contrast | P-22 | Yes | Same | To do |
| S-180 | Resume project layout | Own key `resume-project-layout` | cards, tree, list | P-22, also on the page itself | Yes | Same | To do |
| S-181 | Resume card spacing | Own key `resume-project-density` | comfortable, compact | P-22, also on the page itself | Yes | Same | To do |
| S-182 | Loading signs on or off | `loader.enabled` | On, off | P-29 | On Apply | Keep | To do |
| S-183 | Loading style | `loader.style` | ring, dots, bar | P-29 | On Apply | Add: shapes of the page | To do |
| S-184 | Loading speed | `loader.speed` | calm, normal, fast | P-29 | On Apply | Keep | To do |
| S-185 | Loading words | `loader.labels` | On, off | P-29 | On Apply | Keep | To do |
| S-186 | Python editor theme | `playgroundTheme` | follow, light, dark | P-17. The choice is only on Python project pages | Not tested | Also shown in Settings | To do |
| S-187 | Card see-through | `cardOpacity` | Stored 14 | Glass of older cards | No control | Follows Glass | To do |
| S-188 | Blur | `blur` | Stored 24 | Glass of older cards | No control | Follows Glass | To do |
| S-189 | Edge strength | `borderOpacity` | Stored 20 | Edges of older cards | No control | Follows Glass | To do |
| S-190 | Shadow strength | `shadowIntensity` | Stored 25 | Shadows of older cards | No control | Follows Shadow | To do |
| S-191 | Older corners | `radius` | Stored 24 | Corners of older panels | No control | Follows Round corners | To do |
| S-192 | Older motion level | `animationIntensity` | Stored smooth | Older movements | No control | Follows How much motion | To do |
| S-193 | Moving blobs | `animatedBlobs` | Stored on | Older background | No control | Follows the Animated gradient switch | To do |
| S-194 | Less motion | `reducedMotion` | Stored off | Turned on by "How much motion: off" | No control | Stays automatic, not shown | To do |

## 4. Video features

Times are minutes and seconds in each video. **Live already** means the site had it before this plan. **Skip** always has a reason.

Movement times read from the frames: a card opens in 0.85 s with the curve `cubic-bezier(.22, 1, .36, 1)`, a chosen item slides in 0.2 s, a side panel opens in 0.4 s with labels 0.1 s before the end, a button grows in 0.35 s, a heading decodes in 0.75 s. These become the shared movement values.

| ID | Video, time | What it does | Type | Where it goes in my site | Status | Status |
|---|---|---|---|---|---|---|
| V-01 | Opening cards, all | One full picture, text on the left, three cards waiting on the right | Layout | P-06, `home/HomeProjects.jsx` | Planned | To do |
| V-02 | Opening cards, 0:01 | First waiting card grows until it fills the frame, in 0.85 s | Animation | P-04 and P-06, `packages/ui` CardOpening | Planned | To do |
| V-03 | Opening cards, 0:01 | The other cards move up and a new one enters from the right | Animation | Same | Planned | To do |
| V-04 | Opening cards, 0:01 | Old text dims in 0.3 s, new text arrives after the card has opened | Animation | Same | Planned | To do |
| V-05 | Opening cards, all | Thin line and number show which card of how many | Function | Same. The number is true here: it is a place in a list | Planned | To do |
| V-06 | Opening cards, every 3 s | Moves on by itself | Function | Same, with a pause button. Stops at the first touch, and is off with less motion | Planned | To do |
| V-07 | Opening cards, all | Outlined pill button under a short line | Button | `packages/ui` Button | Planned | To do |
| V-08 | Fibre hero, 0:00 | Light grey stage in a rounded frame, warm light under it | Colour | New ready-made design "Daylight", also the base for the light theme | Planned | To do |
| V-09 | Fibre hero, 0:00 | Menu stacked on the right, arrows after each word | Navigation | Footer links P-15 and phone menu sheet | Planned | To do |
| V-10 | Fibre hero, 0:00 | Large empty space around one object | Spacing | Hero P-03 and section spacing values | Planned | To do |
| V-11 | Fibre hero, 0:00 | Heading in mixed sizes with one slanted word | Type | Heading style in Settings, S "Headings" | Planned | To do |
| V-12 | Fibre hero, 0:00 | Labels (A) and (B) | Style | None | Skip: my content has no A and B, so the labels would mean nothing | To do |
| V-13 | Fibre hero, 0:00 to 0:02 | Bundle of fibres with glowing tips splits open | Animation | P-03: 463 strands, one for each project, `lights/engine.js` and `lights/painter.js` | Planned | To do |
| V-14 | Fibre hero, 0:02 to 0:04 | Fibres break up and fan into an arch | Animation | Between P-03 and P-04, while scrolling | Planned | To do |
| V-15 | Fibre hero, 0:04 to 0:05 | Fibres close into a ring like an iris | Animation | P-07, around the skill globe | Planned | To do |
| V-16 | Fibre hero, 0:05 | Heading line by line, then text, then button | Animation | Order of arrival on every page header | Planned | To do |
| V-17 | Glass sidebar, 0:00 | Icons grow as the pointer passes, like a dock | Hover | Header P-14 on desktop | Planned | To do |
| V-18 | Glass sidebar, 0:00 | Label with a shortcut key next to an icon | Function | Header P-14, with shortcuts that really work | Planned | To do |
| V-19 | Glass sidebar, 0:01 | Chosen item is a white pill that slides in 0.2 s | Animation | `packages/ui` SlidingPill: header, tabs, filters, Settings | Planned | To do |
| V-20 | Glass sidebar, 0:01 | Bar opens in 0.4 s, labels appear at the end | Animation | Settings section list P-23 | Planned | To do |
| V-21 | Glass sidebar, 0:02 | Chosen item joins the panel beside it with inward corners | Layout | Settings P-23 | Planned | To do |
| V-22 | Glass sidebar, 0:02 to 0:04 | Tools in the second column change one after another | Animation | Settings P-23 | Planned | To do |
| V-23 | Glass sidebar, all | Shine follows the pointer over a row | Hover | `packages/ui` glass, on buttons, rows and cards | Planned | To do |
| V-24 | Glass sidebar, 0:03 | Item opens a list, with a count | Function | Projects in the phone menu: three shelves with real counts | Planned | To do |
| V-25 | Glass sidebar, 0:04 | Projects with coloured dots | Style | Shelf filter on P-16 | Planned | To do |
| V-26 | Glass sidebar, 0:04 | Card with a progress ring | Function | N-04, projects you have opened | Planned only if N-04 is approved | To do |
| V-27 | Glass sidebar, 0:04 | Person at the bottom of the bar | Function | Profile card, opened from the name in the header | Planned | To do |
| V-28 | 3D scroll, 0:00 to 0:02 | Curved glass cards circle a column of points | Animation | P-16: the three shelves, `CollectionShelf.jsx` | Planned | To do |
| V-29 | 3D scroll, 0:03 to 0:06 | Shape over water that mirrors it | Animation | P-10: three discs over a water line | Planned | To do |
| V-30 | 3D scroll, 0:06 to 0:08 | Camera goes under water to a wall of light dots | Animation | P-09: scores on a dotted light panel | Planned | To do |
| V-31 | 3D scroll, 0:08 to 0:10 | Burst of golden points | Animation | Sparks on tap, end of the ball game | Live already | To do |
| V-32 | 3D scroll, 0:10 to 0:13 | Medal hanging from a thread | Animation | P-09: one medal, with the number of certificates. Not on the certificate page | Planned | To do |
| V-33 | 3D scroll, all | Small pill menu | Navigation | Header P-14 | Planned | To do |
| V-34 | 3D scroll, all | Own handle at the side while scrolling | Scroll | Section handle on the home page: names of sections, can be tapped. The normal scroll bar stays | Planned | To do |
| V-35 | 3D scroll, all | Scrolling moves the camera through one scene | Scroll | The strands of P-03 lead from section to section | Planned | To do |
| V-36 | Violet strands, 0:00 | Beam enters at the left edge and fans out in 0.9 s | Animation | P-03, right after the doors open | Planned | To do |
| V-37 | Violet strands, 0:01 | Heading decodes letter by letter in 0.75 s | Text | Typed line in P-03, page titles | Planned | To do |
| V-38 | Violet strands, 0:02 | Light button grows from a dot in 0.35 s, second button after it | Button | P-03 and P-13 | Planned | To do |
| V-39 | Violet strands, 0:02 | Menu items drop in one by one | Navigation | Header, first visit only | Planned | To do |
| V-40 | Violet strands, 0:09 to 0:12 | Fan narrows to one slanted line while scrolling | Scroll | P-03 to P-04 | Planned | To do |
| V-41 | Violet strands, 0:14 to 0:16 | Net shaped like an hourglass | Animation | New shape in S "Shape", used in P-04 | Planned | To do |
| V-42 | Violet strands, 0:16 to 0:17 | Ribbon makes a loop and the view passes through | Animation | P-05 to P-06, desktop only | Planned | To do |
| V-43 | Violet strands, 0:18 to 0:20 | Small iris grows until it fills the screen | Page change | New choice in S "Between pages" | Planned | To do |
| V-44 | Violet strands, 0:18 to 0:20 | Panel rises tilted and becomes flat | Animation | "How it works" window, project page previews | Planned | To do |
| V-45 | Violet strands, 0:19 | Numbers count up, bars grow | Animation | Counters in P-03 and P-09, real numbers only | Live already for numbers, planned for bars | To do |
| V-46 | Personal site, 0:00 to 0:03 | Dot jumps, letters fall and become a name | Animation | None | Skip: the site already opens with doors. A second opening would make people wait | To do |
| V-47 | Personal site, 0:04 | Portrait made of points that scatters | Animation | P-05 | Planned only if N-10 is approved, needs your photo | To do |
| V-48 | Personal site, all | Menu marks the current part, line shows how far you are | Navigation | Progress bar and current page in the header | Live already | To do |
| V-49 | Personal site, middle | Words light up while scrolling | Scroll | P-05 | Live already | To do |
| V-50 | Personal site, middle | Moving rows of technology names | Scroll | P-07 | Live already | To do |
| V-51 | Personal site, middle | Rows change to the opposite colours on hover | Hover | "More on GitHub" rows | Live already | To do |
| V-52 | Personal site, middle | Projects alternate left and right | Layout | None | Skip: V-01 shows the same projects with one clear focus | To do |
| V-53 | Personal site, end | Brick game made of words | Function | P-12 | Live already | To do |
| V-54 | Personal site, end | Contact block and back to top | Section | P-13 and P-15 | Live already | To do |
| V-55 | Screenshot 1 | Profile card with thick white frame, picture, role, two numbers, pill button | Card | Profile card, with true numbers. No "verified" sign, because nobody verified it | Planned | To do |
| V-56 | Screenshot 2 | Soft raised card, glass label, sunken facts, round arrow button | Card | `ProjectCard.jsx` | Planned | To do |
| V-57 | Screenshot 3 | Buttons in every state | Button | `packages/ui` Button: rest, hover, focus, pressed, loading, disabled | Planned | To do |
| V-58 | Screenshot 3 | Text field, search with suggestions, list, checkbox, switch, tabs | Form | `packages/ui`, used in P-16 and P-23 | Planned | To do |
| V-59 | Screenshot 3 | Success message, window, stacked cards | Feedback | `packages/ui` Toast and Dialog | Planned | To do |
| V-60 | Screenshot 4 | Glossy pills, rainbow edges, ring cards | Style | Edge light on the main button and the chosen pill only | Planned | To do |
| V-61 | Screenshots 5 and 6 | Colour tiles with a shadow in their own colour, crystal slab | Style | Palette tiles in Settings | Planned | To do |
| V-62 | Screenshots 5 and 6 | Row of steps for blur, corners, shadow, highlight | Function | Step chips in Settings | Planned | To do |
| V-63 | Screenshot 7 | Frosted panel, search with round button, two-part switch, slanted light with long soft shadows | Style | Glass values in `packages/ui`, search on P-16 | Planned | To do |
| V-64 | Earlier video: particle ball | Count to 100, violet beam, ball that changes shape, sliding cards | Animation | Opening, P-04, ready-made design orbit-studio | Live already | To do |
| V-65 | Earlier video: light strands | Lime strands and a diagram of steps | Animation | Ready-made design light-stream | Live already | To do |
| V-66 | Earlier video: red door | Line of light opens like a door, large name, ring, doorway with words | Animation | Opening, P-13, ready-made design red-door | Live already | To do |
| V-67 | All videos | Loading: only the count to 100 is shown | Loading | Opening has it. Other loading shapes are my own design, P-29 | Planned | To do |
| V-68 | All videos | Phone versions are not shown in any of them | Mobile | My own design: bar at the bottom, cards that can be swiped, sheets, fewer strands | Planned | To do |

## 5. New ideas

Built only if you name the ID. Effort: S is small, M is medium, L is large. Nothing here needs a paid service unless the row says so.

| ID | Idea | Benefit | Effort | What it needs from you |
|---|---|---|---|---|
| N-01 | Quick search with Ctrl K, or a search button on phones: any project, page or setting | 463 projects within two taps from every page | M | Nothing |
| N-02 | Short version for recruiters: one screen with role, live apps, skills, PDF and email, at its own link | Someone with 30 seconds sees what matters. A good link for applications | S | Nothing |
| N-03 | Own page for each of the four main projects: problem, how it is built, what was hard, links | Shows how you think, which a list of projects cannot | L | Your own words on what was hard, and pictures of the apps |
| N-04 | Ring that shows how many of the 463 lights a visitor has opened. Kept only in their browser | Makes the lights fun to explore | S | Nothing |
| N-05 | Telugu and English switch for the main texts | Personal, and rare on a portfolio | M | Your check of the Telugu texts |
| N-06 | Contact form | Visitors can write without opening their email | M | A mail service account and its key |
| N-07 | Visitor counts with Vercel Web Analytics | Shows which projects people open | S | You turn it on in Vercel, and check the limits of your plan |
| N-08 | Own sharing picture for each project, made during the build | Links look good on LinkedIn and WhatsApp | M | Nothing |
| N-09 | Latest public GitHub activity, read once during each build | Shows that you are active, with real data | M | Nothing |
| N-10 | Portrait of you made of points in About | The strongest moment in the personal site video | M | A clear photo of your face |
| N-11 | Help window with all keyboard shortcuts, opened with ? | Easier for keyboard users | S | Nothing |
| N-12 | Works without internet after the first visit, can be installed | Opens at once the second time | M | Nothing |
| N-13 | Take your age and mobile number off the public pages, the resume and the PDF | Less unwanted contact. Email and LinkedIn stay | S | Yes or no. Asked on 2026-12-22 |
| N-14 | Update Vite 8.3.5 to 8.4.5 | Closes a serious security notice that affects only the local development server | S | Yes or no. Asked on 2026-12-22 |
| N-15 | Facts from your LinkedIn profile | Resume and LinkedIn say the same | S | The facts, because LinkedIn cannot be read from here |

## 6. Monorepo

Turborepo with npm workspaces, because the repo already uses npm. Files move with `git mv`, so their history stays.

```
apps/web            the site
apps/api            the local server and its database
packages/ui         shared components and design values
packages/config     shared lint and editor settings
packages/catalog    project sources, used by both apps
turbo.json  package.json  package-lock.json  vercel.json
```

**How "no visual change" is proven.** The built site before and after the move is compared file by file. If the built files are the same, the pages are the same. This is stricter than comparing pictures, and it works without a browser. Files that differ are explained one by one.

| ID | Current path | New path | Risk | Status |
|---|---|---|---|---|
| M-01 | `src/App.jsx`, `index.jsx`, `startPage.jsx`, `prerender.jsx`, `boot.js`, `setupTests.js` | `apps/web/src/` | Low. Splitting `App.jsx` waits for Phase 3 | Done |
| M-02 | `src/components/` (pages, home, motion, design) | `apps/web/src/components/` | Low | Done |
| M-03 | `src/components/`: `MaterialSymbol`, `LoadSpinner`, `HeroWords`, `CardHoverPreview`, `home/SplitWords`, `home/CountUp`, `home/ExternalLink`, `motion/ToastHost`, `motion/PointerLight`, `ui/StudioSelect`, `ui/CodePlate`, `design/controls` | `packages/ui/src/` | Medium. `LoadSpinner` reads the site's settings file, so its defaults move with it | Done |
| M-04 | `src/styles/theme.css`, `fonts-local.css`, `font-fallbacks.css`, `material-symbols.css`, `bootstrap-shim.css`, and the font files in `src/styles/fonts/` | `packages/ui/styles/` | High. The order of style files decides which rule wins. The order is kept exactly | Done |
| M-05 | The other 32 style files in `src/styles/` | `apps/web/src/styles/` | Medium. Same order rule | Done. `code-plate.css` went to `packages/ui` with its component |
| M-06 | `src/config/`, `src/hooks/`, `src/utils/`, `src/services/`, `src/data/` | `apps/web/src/`. `utils/toast.js` and `utils/motion.js` go to `packages/ui` | Low | Done |
| M-07 | `src/lights/`, `src/three/` | `apps/web/src/` | Low. Only one app uses them, so they get no package | Done |
| M-08 | `src/preview/`, `preview.html` | `apps/web/` | Low | Done |
| M-09 | `src/projects/` (119 files, written by the catalogue build) | `apps/web/src/projects/` | Medium. The build must write to the new place | Done |
| M-10 | `public/` (784 files, 29 MB) | `apps/web/public/` | Medium. Part of it is written by the catalogue build | Done |
| M-11 | `index.html`, `vite.config.js`, `lighthouserc.cjs` | `apps/web/` | Medium. The rules that split out three, gsap and jspdf look for `node_modules` in the path | Done |
| M-12 | `backend/` | `apps/api/` | Medium. It serves the built site and reads the version number, both from fixed places | Done |
| M-13 | `backend/db/projects/python-playground.json` | `packages/catalog/` | Low. Both the site build and the database read it, which is the reason for this package | Done |
| M-14 | `catalog/` (337 files, 64 MB) | `packages/catalog/source/` | Medium. Paths in the build script | Done |
| M-15 | `python-projects/` (1,165 files) | `packages/catalog/python-projects/` | Medium. Test command and one safety check on paths | Done |
| M-16 | `scripts/build-catalog.mjs`, `audit-catalog.mjs` | `packages/catalog/scripts/` | High. It writes into the site's folders. Its output is compared before and after | Done |
| M-17 | `scripts/prerender.mjs`, `serve-dist.mjs`, `take-pictures.mjs`, `check-layout.mjs`, `measure-frames.mjs`, `report-lighthouse.mjs`, `vendor-fonts.mjs`, `filter-bootstrap-css.mjs`, `make-icon-font.py` | `apps/web/scripts/` | Medium. They count on being started from the repo root | Done |
| M-18 | `scripts/export-vercel-data.js` | `apps/api/scripts/` | Low | Done |
| M-19 | `scripts/audit-security.mjs` | Stays in `scripts/` | Low. It checks the whole repo | Done |
| M-20 | `scripts/dev.js`, which starts site and server together | `turbo dev`, with the same two ports | Medium. The `.env` ports must still work | Done |
| M-21 | `package.json` | Root file with workspaces, plus one for each app and package | Medium. Every command name of today stays at the root | Done |
| M-22 | `package-lock.json` | Stays, one file | Medium. It is rewritten. Versions must not change by accident | Done |
| M-23 | None | `turbo.json`, and `turbo` as a development tool | Low. No account and no remote cache | Done |
| M-24 | None. The repo has no lint today | `packages/config/eslint.config.js` and a `lint` command | Medium. First run may show old problems. They are fixed, not hidden | Done |
| M-25 | None. The repo has no TypeScript | Only a shared `jsconfig` for editors | Low. No empty TypeScript settings are added | Done |
| M-26 | `vercel.json` | Stays at the root. Output folder becomes `apps/web/dist` | High. **Two** Vercel projects build this repo: `guravaportfolio` and `certificate-management-system`. Kept at the root, neither should need a new setting. Only a real deployment can prove it | Done here. The two Vercel builds can only be proven by a deploy |
| M-27 | `.github/workflows/` (3 files) | Same place, new paths | High. One of them builds the old and the new version side by side, so it must know both folder shapes. Can only be tested after a push | Done here. Not tested, needs a push |
| M-28 | `.env.example` | `apps/api/.env.example` | Low. A `.env` on your computer must move too | Done |
| M-29 | `.gitignore`, `.vscode/` | Same place, new paths | Low | Done |
| M-30 | `README.md`, `SECURITY.md`, `VERCEL_DEPLOY.md`, `AUDIT_NOTES.md`, `IMPLEMENTATION_NOTES.md` | Stay at the root, new paths in the text | Low | Done |
| M-31 | `devflix/index.html`, a page nothing links to | Stays where it is | Low. Tell me if it can be removed | Done |
| M-32 | Test files, next to the code they test | Move with their code | Low. The number of tests before and after must be equal | Done |

## Risks

1. **Seeing the pages.** No browser can be opened from here, and pictures come only from a GitHub check that runs after a push. You said "do not push". Phase 2 does not need pictures, see section 6. For Phase 3, either allow a push to a separate branch, or the look of each page is reported as "not tested". A pushed branch also makes Vercel build a preview. The live site does not change.
2. **Speed.** Strands, glass and water cost drawing time. The limits stay: Lighthouse 90 on phones and 95 for the rest, 160 KB of scripts for each page, and the same smoothness check. `/projects` is already close to 160 KB. An effect that breaks a limit is made smaller or dropped, and its row says so.
3. **Two Vercel projects.** `certificate-management-system` shows a second copy of this portfolio. Decide whether you still want it. Nothing is changed there without you.
4. **Settings.** Merging double options must not lose a design someone has saved or shared. Old designs and links are read and translated, with tests.
5. **Size of the change.** About 2,680 files move. The move is one step with no other change in it, so it can be undone.

## Content needed from you

- Pictures of InChat, Certificate Management System and Coding Playground, or a yes to take them from the live demos
- For N-03, N-05, N-06, N-10 and N-15: what the row says

