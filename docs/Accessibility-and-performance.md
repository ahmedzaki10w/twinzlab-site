# TwinzLab review

Scope includes all six sitemap pages and the shared article generator. This is a source and simulated behaviour assessment. It does not certify WCAG conformance.

## Findings and changes

| Priority | Finding | Draft change |
|---|---|---|
| High | Collapsed How We Build panels kept their links and buttons in the tab order | Mark collapsed bodies inert, connect each trigger to its panel and update both states on toggle |
| High | Focus could land under sticky navigation or in a transparent reveal | Raise the skip link, show focused navigation and reveal containers, and reserve space when scrolling to focused controls |
| High | The copy control announced success after a rejected clipboard write | Show failure visibly and announce a manual alternative |
| Medium | Mobile navigation could reopen from browser history with scroll locked | Close a restored sheet and restore scrolling. Focus the first link on open and disable the sheet immediately on close |
| Medium | Article Contents could close with focus still inside the hidden dropdown | Move focus to the selected heading, or return it to Contents on Escape |
| Medium | The radio group lacked a programmatic group label and the footer skipped heading levels | Associate the visible question and promote both footer headings |
| Medium | Shared canvas code redrew offscreen roughly every 200ms. The process graph ran continuously after entry | Suspend offscreen work and hidden-tab drawing. Keep the finite graph introduction and stop its continuous loop offscreen |
| Medium | Main page shares all pointed to a single article | Four page-specific cards, image descriptions, organization and page structured data |
| Medium | Committed articles and template used different font and icon assets | Regenerate both pages with the existing Inter Tight preload and Feather template |

## Evidence

All six HTML files passed checks for one h1, sequential headings, unique IDs, local fragment and control references, alt attributes, canonical tags, parseable JSON-LD and matching Open Graph and Twitter images with descriptions. There are six distinct share image URLs. The four new JPEGs measure 1200 × 630. Descriptive quality still needs human review for future article images.

Relative luminance ratios for solid fills at full opacity

| Text | Page | Surface | Hover surface |
|---|---:|---:|---:|
| White | 18.83 | 16.67 | 15.49 |
| Dim | 6.81 | 6.03 | 5.60 |
| Secondary | 5.96 | 5.28 | 4.90 |
| Peach | 9.50 | 8.41 | 7.82 |
| Error | 9.39 | 8.31 | 7.72 |

The six pages now contain 15 lazy image placements, including repeated artwork. The featured Lab image and both article covers have high priority. Simulated canvas tests covered visibility, resize, reentry and reduced motion. Clipboard tests covered success and rejection. Scripts passed Node syntax checks. The local build used a YAML front matter adapter in place of unavailable gray-matter. The committed build script still imports gray-matter.

## Outstanding checks before release

1. Run the normal dependency-backed build and compare the generated pages. Verify the four social URLs return the correct JPEGs on the preview host.
2. Walk every page with Tab and Shift+Tab. Check focus across mobile menu links, article Contents, contact errors, diagram controls and accordion panels. Repeat using VoiceOver or NVDA. Check focus and contrast on photography, gradients and forced colours.
3. At 320, 390, 768, 1024 and 1440px, check for clipped labels and horizontal overflow. Test zoom and text resizing, long article titles and a short landscape viewport.
4. Test page changes, history restoration and reduced motion in Chrome, Safari and Firefox. Check ongoing artwork for users who need a pause control. Verify keyboard alternatives to drag interactions.
5. Compare three cold mobile runs of Home and an article with production. Record median LCP, layout shift, interaction latency and idle CPU. No browser performance improvement or search ranking gain has been measured yet.
