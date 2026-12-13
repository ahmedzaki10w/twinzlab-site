# TwinzLab design system

Use the variables in [site.css](../assets/v2/site.css) for new work. Keep the product lineup in its current place and give only working destinations interactive states. The portfolio is still coming soon.

## Colour

| Role | Token | Value | Use |
|---|---|---|---|
| Page | --bg | #17100B | Canvas and page background |
| Raised surface | --surface | #231D17 | Process panel and related reading |
| Hover surface | --surface-hover | #2A231C | Related cards |
| Primary | --ink | #FFFFFF | Heading, active label |
| Secondary | --sub | #9A8F86 | Taglines and inactive nodes |
| Metadata | --dim | #A39A92 | Dates and supporting details |
| Body | --mute | #D9D9D9 | Supporting paragraphs |
| Action | --peach | #EAAB78 | Focus, accents and dot centres |
| Highlight | --sky | #C1DAFF | Gradient edge |
| Error | --error | #FF9D8F | Validation with explanatory text |

Use the button band and hub stops from site.css. On dark surfaces, use a border or colour change for separation. Avoid glow, elevation and drop shadows. Never reduce opacity on supporting text without rechecking contrast on its actual background.

## Typography

Inter Tight is the only brand family. Use the existing local faces in weights 400 and 700. Preload regular once. The existing font gate coordinates text reveals. Never duplicate that animation on a parent.

| Type token | Small to large at 16px root | Application |
|---|---|---|
| --type-display | 44–72px | Home statement |
| --type-page | 40–64px | Other page titles |
| --type-section | 32–44px | Section headings |
| --type-subhead | 26–32px | Subheads |
| --type-card | 22–24px | Card titles |
| --type-lead | 18–20px | Introductory copy |
| --type-label | 18px | Value labels |
| --type-body | 16px | General copy |
| --type-small | 14px | Metadata |
| --type-caption | 12px | Short captions |

The fluid scale interpolates from 700px to 1300px. Use heading levels for structure and type tokens for appearance.

## Layout

| Spacing in pixels | Above 1100 | 701–1100 | Up to 700 |
|---|---:|---:|---:|
| Side gutter | 80 | 40 | 20 |
| Hero | 96 | 80 | 56 |
| Section | 120 | 96 | 72 |
| Feature | 160 | 120 | 96 |
| Compact | 80 | 64 | 56 |
| Heading | 64 | 48 | 40 |
| Grid gap | 40 | 32 | 24 |
| Card | 32 | 24 | 20 |
| Copy | 16 | 16 | 12 |
| Action | 32 | 24 | 24 |

Use the shared wrap. Keep breathing room on both sides of any change in texture. Preserve the 116px Values artwork beside the copy on mobile. Radius tokens are 4px for controls, 6px for navigation, 8px for cards, 12px for large images and 16px for feature panels. Dots stay round.

## Interaction

- Use Feather for interface icons. Keep the custom dot illustrations. Increase the touch area to 44px without enlarging the visible mark.
- Primary actions keep the existing gradient band. A press scales to 0.98 when motion is enabled. Show keyboard focus in peach with room for the outline. Use native buttons for actions and anchors for navigation.
- Keep labels white on selection and use secondary text for inactive orbit labels. Support tap and keyboard selection. Preserve the 3D drag physics.
- Forms keep entered values after an error. Associate the message with the field. Disable duplicate submits and announce the busy state. A failed operation must never display success.
- Use 200ms for controls and page crossfades, 250ms for icons, 400ms for cards and menu close, 600ms for menu open, 1200ms for text and 1400ms for section movement. Stagger by 100ms. Keep the existing easing and custom illustration timings.
- Navigation uses native same-origin document transitions where supported. No click interception or exit delay. Reduced motion and unsupported browsers use ordinary navigation. Test Back and Forward as well as direct links.

## Publishing content

Keep one visible h1, a unique title, a useful description, a canonical URL and a meaningful social image description. Home, About, Lab and Contact have separate 1200 × 630 JPEG files in assets/social. Article covers remain individual. A card thumbnail next to a descriptive link title is decorative. Describe meaningful cover imagery in coverAlt. Keep the first content image eager and defer lower cards.

Edit the Lab template and scripts/build-lab.mjs for recurring changes. Run npm run build and review both generated articles, the Home and Lab lists and sitemap.xml. Check keyboard navigation, Escape, reduced motion, narrow screens and social previews before publishing.
