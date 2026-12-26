# DevTinder frontend

## Direction

The public page shows two people working together at the same desk. The pixel heart in the speech bubble doubles as the mark inside the code brackets. A terminal-style landing page and a photographic profile gallery were also considered. The desk scene communicates pairing without relying on a sample member’s identity or programming language.

The public route leads with the value of finding a collaborator. Visitors can create an account or try the discovery playground before signing up. Keep the demo identified as sample data. Signed-in pages prioritize profile information, messages, and working controls. On larger screens, discovery filters sit beside the active profile. On phones they sit above it.

## Visual decisions

- The public canvas uses warm paper (#fffcf5), ink (#201f25), and orange (#ff642f). Use the darker orange (#eb4d17) only for large display text on paper. Use ink for labels on bright orange.
- Signed-in surfaces use charcoal (#19191c and #252529). Use the ember scale for actions and selection, green for positive actions, and red for destructive actions.
- Local DM Sans handles body text and the main headline. Space Grotesk adds angular detail to the wordmark and section titles. Both fonts ship with their licenses in public/.
- Keep pixel artwork crisp with pixelated rendering and its original aspect ratio. The technology marks in public/stack come from Simple Icons.
- Public content has a maximum width of 1240px. The hero and discovery layout stack at 800px. Use native selects and buttons for the demo and disclosure controls for the FAQs. Preserve visible focus, keyboard dismissal, and reduced motion.

## Reference notes

These observations come from public homepage content and navigation. Visual checks were performed on the local DevTinder app.

| Source | Useful pattern | Adaptation |
| --- | --- | --- |
| [Recurse Center](https://www.recurse.com/) | Explains who belongs and what they do together | Lead with pairing and show the people involved. Leave program logistics out of the hero. |
| [Frontend Mentor](https://www.frontendmentor.io/) | Separates learner goals from account actions | Give visitors one direct registration path and a sample interaction. |
| [Frontend Practice](https://www.frontendpractice.com/) | Makes the activity concrete through projects | Describe the project board in terms of posting and applying. Keep the catalog inside the app. |
| [Devpost](https://devpost.com/) | Separates joining from hosting | Describe both sides of collaboration without adding separate navigation trees. |
| [GitHub](https://github.com/) | Organizes a broad toolset by user task | Keep the public navigation short and reveal work tools after sign-in. |

## Landing page refinement

The desk scene opens a story about two developers. A sunset, a blinking character, a steam puff and a beating pixel heart keep the scene in motion. The original illustration is still the foreground. The profile, connection and editor illustrations form a path across the page on desktop and down the page on phones. The three illustrations lift in sequence on a repeating cycle. The rocket drifts diagonally. The hero pause control freezes all ambient loops and resumes them in place. Reduced-motion preferences disable the loops. Natural document scrolling and the anchor links remain available throughout.

The technology strip selects a skill and moves focus to discovery. The charcoal background signals a hands-on section. Each of the six filters returns two sample profiles. Swipe gestures have button equivalents. The progress counter follows the active filter. The next section switches to peach, flips the desktop composition, and follows Gig Atlas through project applications, debugging in chat, recruiting contributors and practicing with a challenge. All actions in these examples use local React state. Refreshing clears the examples. The sign-up links point to the real account form.

The FAQ gives the reader a quieter place to answer practical questions. A rocket above a bank of pixel clouds closes the story on a solid orange background. The footer links back to the relevant sections and account routes. Use the smaller mint and apricot accents for demo window titles. Keep the main brand colors dominant.

### Interaction research

| Source and screen | Evidence and decision |
| --- | --- |
| [Recent · 1Password future](https://recent.design/i/rto4yih-1password-a-vision-of-the-future) | The gallery describes scrolling through the sign-in problem and a simpler flow. The original destination now showed sign-in. Adapted the progression to the three illustrated steps. |
| [Awwwards · VanMoof launch, slide 9](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=9) | The case study describes selecting product features to interact with the relevant component. The product switcher exposes a working sample for each task without a 3D viewer. |
| [Codrops · staggered scroll effects](https://tympanus.net/codrops/2024/10/16/staggered-3d-grid-animations-with-scroll-triggered-effects/) | The article demonstrates staggered grid and type movement. Use a short sequence only on the journey illustrations. Browser verification prevented testing the standalone demo. |
| [Landbook · homepage gallery](https://land-book.com/) | The public index groups entries by purpose, including Moneta’s build-in-public page. Borrowed the emphasis on concrete tasks for the activity scene. Browser verification limited access to the indexed material. |
| [One Page Love · The Spark](https://onepagelove.com/the-spark) and [live intro](https://spark.thedigitalpanda.com/) | Observed the staged text entrance and sound choice during loading. A brief brand sequence fits DevTinder while keeping the primary actions immediately usable. |
| [Frontend Mentor · Explore](https://www.frontendmentor.io/) | Opened the menu and observed learning paths, challenges, solutions, articles and guides. Give each DevTinder demo a visible task name with a separate audience description. |
| [Flexbox Froggy · first exercise](https://flexboxfroggy.com/) | Entering a CSS declaration changed the pond alignment immediately. Applied the same direct feedback to skill filtering and sample profile decisions. |

### Review evidence

Chrome full-page inspection at 1440 and 390 CSS pixels covered the hero through the footer. Additional width checks at 360, 768, 1024 and 1920 found no horizontal overflow. The two primary sizes passed the tested axe rules. Keyboard filtering, pointer swiping, all four product demos, the FAQ and the sign-up route were exercised. Reduced-motion mode skips the staged entrances.

The Impeccable visual review prompted larger mobile targets and downward arrows for same-page filtering. The detector highlighted the heart polygon and hard window shadow. Both support the pixel-art convention and remain deliberate. The first review also exposed a missing sun layer and a text-heavy project demo. The revised scene restores the sun and illustrates Gig Atlas with a pixel map.

The production landing chunk measured 10.9 KB of JavaScript and 9.7 KB of CSS before transfer compression, excluding shared dependencies. The illustrations loaded during the swipe check totaled about 20 KB. These measurements describe local assets only. Field performance and live account activity remain unmeasured.

## Signed-in Discover

Put stack filters beside the active profile and show up to four other loaded profiles under Up next. Selecting a preview changes the order without sending a request. Mark shared skills with a check and count them against the signed-in profile. Use the pixel skyline behind initials when a portrait is unavailable. On small screens, put the stack shortcuts above the card and the queue after the actions. Keep collaboration links available when the feed runs out.

## Activity and Chat

Activity uses one avatar column for the editor and timeline, with timestamps aligned to the right. Chat uses sender IDs for bubble placement, keeps delivery details beside the time, and leaves room for reactions outside each bubble. The conversation scrolls independently between the header and composer.

## Signed-in navigation and settings

Cream navigation carries the public identity into the charcoal workspace. Keep navigation order consistent across screen sizes. Use orange for active destinations and primary actions. Profile shortcuts jump to their settings with space for the sticky navigation. Use existing pixel illustrations and a relevant next action for empty lists. Keep failed actions near the controls and retain drafts. Analytics uses returned measurements and indicates estimates.
