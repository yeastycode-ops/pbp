# Design Guidelines: Play-by-Post TTRPG Platform

## Design Approach

**System Selected**: Material Design principles adapted for a productivity-focused application

**Rationale**: This is a utility-focused, information-dense application requiring clear hierarchy, efficient workflows, and responsive behavior. Material Design's emphasis on structured layouts, clear component definitions, and systematic spacing aligns perfectly with the functional requirements.

**Key Principles**:
- Efficiency over decoration
- Clear information hierarchy
- Scannable, organized content
- Responsive panel management
- Mobile-first thinking for layouts

---

## Typography System

**Font Stack**: 
- Primary: Inter or Roboto (Google Fonts)
- Monospace: JetBrains Mono or Roboto Mono (for dice rolls, macros)

**Hierarchy**:
- H1 (Campaign titles): text-2xl font-bold
- H2 (Thread/Scene names): text-xl font-semibold
- H3 (Character names in posts): text-lg font-medium
- Body (Posts, narration): text-base font-normal
- Small (Timestamps, metadata): text-sm
- Tiny (Helper text): text-xs

**Special Cases**:
- Dice rolls: font-mono text-base font-semibold
- Macro names: font-medium text-sm
- Character sheet labels: text-sm font-medium uppercase tracking-wide

---

## Layout & Spacing System

**Tailwind Units**: Use 2, 4, 6, 8, 12, 16 for consistent spacing

**Common Patterns**:
- Panel padding: p-4 to p-6
- Component spacing: space-y-4 or gap-4
- Section margins: my-6 to my-8
- Tight spacing (lists): space-y-2
- Generous spacing (major sections): space-y-8

**Container Constraints**:
- Max-width for readable text: max-w-4xl
- Panel widths: Flexible with min/max constraints
- Mobile: Full width with appropriate padding (px-4)

---

## Panel System Architecture

**3-Panel Desktop Layout** (lg breakpoint):
- **Left Sidebar** (Campaigns): w-64, fixed position, scrollable
- **Center Panel** (Threads/Chat): flex-1, main content area
- **Right Sidebar** (Character Sheet): w-80, collapsible, scrollable

**Tablet Layout** (md breakpoint):
- Left sidebar: Collapsible drawer (overlay)
- Center panel: Full width
- Right sidebar: Bottom drawer or modal

**Mobile Layout** (base):
- Single column stacked
- Tab navigation for panel switching
- Bottom navigation bar
- Modals for character sheets

**Panel Behavior**:
- Desktop: Resizable panels with drag handles (visual indicator: border-r-2 with hover state)
- Tablet/Mobile: Slide-in drawers with backdrop
- Collapse buttons: Always visible, icon-only on mobile

---

## Core Components

### Campaign/Thread List Items
- Compact list design (py-3 px-4)
- Clear hover states
- Active/selected state with accent
- Unread indicators (badge with count)
- Icon + text layout with truncation

### Chat/Post Components
**Post Structure**:
- Avatar (w-10 h-10 rounded-full)
- Header: Character name + timestamp (flex justify-between)
- Content: Prose with comfortable line-height (leading-relaxed)
- Footer: Actions (reply, edit, pin) subtle and icon-based

**Post Types** (visual distinction via subtle badges/icons):
- In-character: Default style
- Out-of-character: Subtle background tint
- GM Narration: Emphasized border-l-4
- NPC: Distinct icon indicator

**Dice Roll Display**:
- Inline with post or standalone
- Monospace font
- Clear breakdown: Formula → Result
- Visual emphasis for critical/fumbles (border accent)

### Character Sheet Panel
- Accordion-style sections (collapsible)
- Grid layout for stats (grid-cols-2 to grid-cols-3)
- Clear field labels above values
- Editable fields with focus states
- Macro buttons: Compact, grouped, clearly labeled

### Macro Interface
- Text area for creation (font-mono)
- Syntax highlighting optional (defer)
- Clear save/cancel actions
- List view: Compact cards with name + preview
- Execute button: Primary action

### Forms & Inputs
- Consistent input styling (border rounded-md)
- Clear focus states
- Label above input pattern
- Helper text below when needed
- Button groups aligned right

---

## Navigation & Actions

**Primary Navigation**: 
- Top bar (fixed): Campaign switcher + user menu
- Left sidebar: Campaign/thread list
- Mobile: Bottom tab bar (Campaigns, Threads, Character, Settings)

**Action Buttons**:
- Primary actions: Prominent (Create Campaign, New Post)
- Secondary actions: Subdued (Edit, Delete)
- Icon buttons: Consistent size (w-8 h-8 or w-10 h-10)
- Floating Action Button (mobile): Bottom-right for primary action

**Contextual Menus**:
- Dropdown menus (kebab icon)
- Right-click context menus for power users
- Touch-friendly tap targets (min 44px)

---

## Responsive Breakpoints

- **Mobile**: < 640px (sm)
- **Tablet**: 640px - 1024px (md to lg)
- **Desktop**: > 1024px (lg+)

**Behavior**:
- Single column → Two column → Three panel
- Progressive disclosure (hide less critical info on smaller screens)
- Stack panels vertically on mobile
- Modal overlays for detailed views on mobile

---

## Images & Media

**Character Portraits**:
- Circular avatars (rounded-full)
- Default placeholder (initials with generated background)
- Sizes: 40px (posts), 64px (sheets), 128px (profile)

**Post Images**:
- Max-width constraints (max-w-md)
- Rounded corners (rounded-lg)
- Click to expand (modal/lightbox)
- Lazy loading

---

## Accessibility & Interaction

**States**:
- Hover: Subtle background change
- Focus: Clear outline (ring-2)
- Active: Slight scale or background shift
- Disabled: Reduced opacity (opacity-50)

**Keyboard Navigation**:
- Tab order follows visual flow
- Shortcuts for common actions (document in help)
- Focus visible on all interactive elements

---

## Animation Guidelines

**Use Sparingly**:
- Panel collapse/expand: duration-200 ease-in-out
- Modal enter/exit: Fade + slide
- Hover feedback: duration-150
- Loading states: Subtle pulse or spinner

**Avoid**: Distracting scroll effects, unnecessary transitions

---

## Special Considerations

**Character Sheet Templates**:
- Grid-based flexible layout
- Support for various field types (text, number, checkbox, textarea)
- Consistent spacing between fields (gap-4)
- Visual grouping with subtle borders or backgrounds

**Macro Execution Feedback**:
- Inline result display in chat
- Sheet field highlights (brief flash) when updated
- Success/error states clearly distinguished

**Thread Management**:
- Pin threads to top
- Archive/active visual distinction
- Unread counts prominent
- Last activity timestamp

---

**Design Confidence Note**: These guidelines create a professional, efficient, Discord-inspired interface optimized for play-by-post gameplay. The system prioritizes function and clarity while maintaining visual consistency across all screen sizes.