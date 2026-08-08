import type { ReactNode } from "react";
import {
  AmbientLabel,
  Badge,
  Button,
  Caption,
  Card,
  Checkbox,
  ClockIcon,
  IconToggle,
  Input,
  ItemTitle,
  PageTitle,
  PauseIcon,
  PlayIcon,
  PopoverMenu,
  PopoverMenuItem,
  PriorityMeter,
  ProgressBar,
  RunningIndicator,
  Select,
  Text,
  Timer,
  ambientLabelClass,
  badgeClass,
  buttonClass,
  captionClass,
  cardInteriorClass,
  checkboxClass,
  iconToggleClass,
  inputClass,
  itemTitleClass,
  pageTitleClass,
  popoverMenuClass,
  priorityFillClass,
  progressFillClass,
  runningIndicatorClass,
  selectClass,
  textClass,
  timerClass,
  type BadgeTone,
  type TextTone,
} from "../../components/ui";

/**
 * Component registry — the single source of truth for the library at
 * /admin/library. See specs/component_library.spec.md §3.
 *
 * Previews render the REAL components from app/components/ui, and every
 * documented class string comes from that component's own `*Class()`
 * function — so the docs cannot drift from what ships (spec §3.2.4).
 */

export type ComponentCategory =
  | "Buttons"
  | "Text"
  | "Inputs"
  | "Dropdowns"
  | "Cards"
  | "Badges"
  | "Feedback";

export const CATEGORY_ORDER: readonly ComponentCategory[] = [
  "Buttons",
  "Text",
  "Inputs",
  "Dropdowns",
  "Cards",
  "Badges",
  "Feedback",
];

export interface Variant {
  id: string;
  name: string;
  description: string;
  /** JSX usage snippet — the primary thing a developer copies. */
  usage: string;
  /** The class string the component renders, for reference. `null` when the
   *  component has no single canonical string. */
  className: string | null;
  preview: ReactNode;
}

export interface Entry {
  id: string;
  name: string;
  category: ComponentCategory;
  /** Import path, relative to the app root. */
  importPath: string;
  specRef: string;
  keywords: string[];
  variants: Variant[];
}

interface TintedProps {
  tone: string;
  children: ReactNode;
}

const UI = "@/app/components/ui";

/** Tone wrapper for popover icons, which inherit color from their parent. */
const Tinted = ({ tone, children }: TintedProps) => (
  <span className={tone}>{children}</span>
);

export const REGISTRY: readonly Entry[] = [
  {
    id: "button",
    name: "Button",
    category: "Buttons",
    importPath: UI,
    specRef: "ui.md §3.1",
    keywords: [
      "button",
      "buttons",
      "cta",
      "action",
      "actions",
      "click",
      "submit",
      "press",
    ],
    variants: [
      {
        id: "primary",
        name: "Primary",
        description:
          "The single highest-intent action on a view. Hover brightens and glows; it never changes color.",
        usage: `<Button onClick={addTask}>Add</Button>`,
        className: buttonClass("primary"),
        preview: <Button>Add</Button>,
      },
      {
        id: "secondary",
        name: "Secondary",
        description: "Glass pill for neutral actions that are not destructive.",
        usage: `<Button variant="secondary">End Session</Button>`,
        className: buttonClass("secondary"),
        preview: <Button variant="secondary">End Session</Button>,
      },
      {
        id: "ghost-accent",
        name: "Ghost — accent",
        description:
          "Tiny inline action that reveals its color on hover. Accent is for neutral edits (Goal, Time).",
        usage: `<Button variant="ghost">Goal</Button>`,
        className: buttonClass("ghost", "accent"),
        preview: <Button variant="ghost">Goal</Button>,
      },
      {
        id: "ghost-secondary",
        name: "Ghost — secondary",
        description: "Same anatomy, violet tone. For Priority and Focus mode.",
        usage: `<Button variant="ghost" tone="secondary">Priority</Button>`,
        className: buttonClass("ghost", "secondary"),
        preview: (
          <Button variant="ghost" tone="secondary">
            Priority
          </Button>
        ),
      },
      {
        id: "ghost-danger",
        name: "Ghost — danger",
        description:
          "Same anatomy, red tone. Destructive only — Remove, Delete.",
        usage: `<Button variant="ghost" tone="danger">Remove</Button>`,
        className: buttonClass("ghost", "danger"),
        preview: (
          <Button variant="ghost" tone="danger">
            Remove
          </Button>
        ),
      },
      {
        id: "text-link",
        name: "Text link",
        description: "Bare label, accent on hover, no background or padding.",
        usage: `<Button variant="link">View task</Button>`,
        className: buttonClass("link"),
        preview: <Button variant="link">View task</Button>,
      },
    ],
  },

  {
    id: "icon-toggle",
    name: "Icon toggle",
    category: "Buttons",
    importPath: UI,
    specRef: "ui.md §3.1",
    keywords: [
      "icon",
      "icons",
      "toggle",
      "toggles",
      "button",
      "buttons",
      "play",
      "pause",
      "start",
      "stop",
      "timer",
      "square",
    ],
    variants: [
      {
        id: "idle-sm",
        name: "Idle — 36px",
        description: "Off state. The in-card default.",
        usage: `<IconToggle onClick={start}><PlayIcon /></IconToggle>`,
        className: iconToggleClass(false, "sm"),
        preview: (
          <IconToggle>
            <PlayIcon />
          </IconToggle>
        ),
      },
      {
        id: "active-sm",
        name: "Active — 36px",
        description:
          "On state: accent tint plus a medium glow to signal it is running.",
        usage: `<IconToggle active onClick={pause}><PauseIcon /></IconToggle>`,
        className: iconToggleClass(true, "sm"),
        preview: (
          <IconToggle active>
            <PauseIcon />
          </IconToggle>
        ),
      },
      {
        id: "active-lg",
        name: "Active — 56px",
        description:
          "The zen-mode size. Glow scales with the control, so the large variant steps up to shadow-glow-lg and brightens on hover.",
        usage: `<IconToggle active size="lg"><PauseIcon size={18} /></IconToggle>`,
        className: iconToggleClass(true, "lg"),
        preview: (
          <IconToggle active size="lg">
            <PauseIcon size={18} />
          </IconToggle>
        ),
      },
    ],
  },

  {
    id: "text-ramp",
    name: "Text",
    category: "Text",
    importPath: UI,
    specRef: "ui.md §2.2",
    keywords: [
      "text",
      "texts",
      "type",
      "typography",
      "color",
      "colours",
      "opacity",
      "ramp",
      "tone",
      "muted",
      "foreground",
      "paragraph",
    ],
    variants: (
      [
        ["primary", "Primary", "Task titles, active values, headings"],
        ["secondary", "Secondary", "Body copy, menu items"],
        ["tertiary", "Tertiary", "Timers at rest, completed titles"],
        ["quaternary", "Quaternary", "Metadata, section labels, idle actions"],
        ["faint", "Faint", "Separators, placeholders, due dates"],
        ["ghost", "Ghost", "Footnotes, ambient counts"],
      ] as const
    ).map(([tone, name, use]) => ({
      id: tone,
      name,
      description: use,
      usage: `<Text tone="${tone}">…</Text>`,
      className: textClass(tone as TextTone),
      preview: (
        <Text tone={tone as TextTone}>
          The quick brown fox jumps over the lazy dog
        </Text>
      ),
    })),
  },

  {
    id: "type-scale",
    name: "Type scale",
    category: "Text",
    importPath: UI,
    specRef: "ui.md §4",
    keywords: [
      "text",
      "texts",
      "type",
      "typography",
      "size",
      "sizes",
      "scale",
      "heading",
      "title",
      "titles",
      "label",
      "labels",
      "caption",
      "font",
      "mono",
      "timer",
    ],
    variants: [
      {
        id: "page-title",
        name: "Page title",
        description: "Gradient clipped to text. One per view.",
        usage: `<PageTitle>VOODO</PageTitle>`,
        className: pageTitleClass(),
        preview: <PageTitle>VOODO</PageTitle>,
      },
      {
        id: "item-title",
        name: "Item title",
        description: "Task titles and list-row headings.",
        usage: `<ItemTitle>Ship the component library</ItemTitle>`,
        className: itemTitleClass(false),
        preview: <ItemTitle>Ship the component library</ItemTitle>,
      },
      {
        id: "item-title-done",
        name: "Item title — done",
        description:
          "Completed rows strike through and drop to the tertiary tone.",
        usage: `<ItemTitle done>Ship the component library</ItemTitle>`,
        className: itemTitleClass(true),
        preview: <ItemTitle done>Ship the component library</ItemTitle>,
      },
      {
        id: "timer",
        name: "Timer",
        description:
          "Timers and numerics are always font-mono. Accent while running.",
        usage: `<Timer running>24:59</Timer>`,
        className: timerClass(true),
        preview: <Timer running>24:59</Timer>,
      },
      {
        id: "timer-idle",
        name: "Timer — at rest",
        description:
          "Same anatomy, tertiary tone when the clock is not running.",
        usage: `<Timer>00:00</Timer>`,
        className: timerClass(false),
        preview: <Timer>00:00</Timer>,
      },
      {
        id: "ambient-label",
        name: "Ambient label",
        description:
          "Uppercase labels always carry wide tracking. Never uppercase without it.",
        usage: `<AmbientLabel>Today</AmbientLabel>`,
        className: ambientLabelClass(),
        preview: <AmbientLabel>Today</AmbientLabel>,
      },
      {
        id: "caption",
        name: "Caption",
        description: "Progress captions and footnotes.",
        usage: `<Caption>72% complete</Caption>`,
        className: captionClass(),
        preview: <Caption>72% complete</Caption>,
      },
    ],
  },

  {
    id: "input",
    name: "Input field",
    category: "Inputs",
    importPath: UI,
    specRef: "ui.md §3.2",
    keywords: [
      "input",
      "inputs",
      "input field",
      "input fields",
      "field",
      "fields",
      "textbox",
      "text box",
      "form",
      "forms",
      "entry",
      "placeholder",
      "focus",
      "search",
    ],
    variants: [
      {
        id: "default",
        name: "Default",
        description:
          "Focus replaces the native ring with an accent border plus a small glow. Click in to see it.",
        usage: `<Input placeholder="What needs to be done?" />`,
        className: inputClass("default"),
        preview: <Input placeholder="What needs to be done?" />,
      },
      {
        id: "compact",
        name: "Compact",
        description: "For dense control clusters sitting beside labels.",
        usage: `<Input variant="compact" defaultValue="25m" />`,
        className: inputClass("compact"),
        preview: <Input variant="compact" defaultValue="25m" />,
      },
    ],
  },

  {
    id: "checkbox",
    name: "Checkbox",
    category: "Inputs",
    importPath: UI,
    specRef: "ui.md §3.1",
    keywords: [
      "checkbox",
      "checkboxes",
      "check",
      "tick",
      "toggle",
      "done",
      "complete",
      "input",
      "inputs",
    ],
    variants: [
      {
        id: "unchecked",
        name: "Unchecked",
        description:
          "A button with role=checkbox, not an <input>. Hover previews the accent border and a soft glow.",
        usage: `<Checkbox checked={task.done} onClick={toggle} />`,
        className: checkboxClass(false),
        preview: <Checkbox />,
      },
      {
        id: "checked",
        name: "Checked",
        description: "Filled with the accent and a black check glyph.",
        usage: `<Checkbox checked onClick={toggle} />`,
        className: checkboxClass(true),
        preview: <Checkbox checked />,
      },
    ],
  },

  {
    id: "select",
    name: "Select",
    category: "Dropdowns",
    importPath: UI,
    specRef: "ui.md §3.2",
    keywords: [
      "select",
      "dropdown",
      "dropdowns",
      "drop down",
      "picker",
      "option",
      "options",
      "combobox",
      "input",
      "inputs",
    ],
    variants: [
      {
        id: "compact",
        name: "Compact select",
        description:
          "Native <select> styled to match compact inputs. Used for Importance and Urgency.",
        usage: `<Select value={importance} onChange={onChange}>\n  {[1, 2, 3, 4, 5].map((n) => (\n    <option key={n} value={n}>{n}</option>\n  ))}\n</Select>`,
        className: selectClass(),
        preview: (
          <Select defaultValue={3}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        ),
      },
    ],
  },

  {
    id: "popover-menu",
    name: "Popover menu",
    category: "Dropdowns",
    importPath: UI,
    specRef: "ui.md §3.4",
    keywords: [
      "popover",
      "dropdown",
      "dropdowns",
      "drop down",
      "menu",
      "menus",
      "flyout",
      "context menu",
      "overlay",
    ],
    variants: [
      {
        id: "menu",
        name: "Menu",
        description:
          "Raised surface with a neutral drop shadow — the only place a non-glow shadow is allowed. Items carry a 10px tinted glyph.",
        usage: `<PopoverMenu>\n  <PopoverMenuItem icon={<PlayIcon size={10} />}>Start here</PopoverMenuItem>\n  <PopoverMenuItem icon={<ClockIcon />}>Focus mode</PopoverMenuItem>\n</PopoverMenu>`,
        className: popoverMenuClass(false),
        preview: (
          <PopoverMenu animated={false}>
            <PopoverMenuItem
              icon={
                <Tinted tone="text-accent-fg">
                  <PlayIcon size={10} />
                </Tinted>
              }
            >
              Start here
            </PopoverMenuItem>
            <PopoverMenuItem
              icon={
                <Tinted tone="text-secondary-fg">
                  <ClockIcon />
                </Tinted>
              }
            >
              Focus mode
            </PopoverMenuItem>
          </PopoverMenu>
        ),
      },
    ],
  },

  {
    id: "card",
    name: "Card",
    category: "Cards",
    importPath: UI,
    specRef: "ui.md §3.3",
    keywords: [
      "card",
      "cards",
      "panel",
      "panels",
      "surface",
      "glass",
      "container",
      "tile",
      "border",
      "gradient",
    ],
    variants: [
      {
        id: "glass",
        name: "Glass — rest / hover",
        description:
          "Two layers: a gradient border plus an inset glass panel. The border reveals on hover — hover the preview.",
        usage: `<Card>\n  <ItemTitle>Draft the spec</ItemTitle>\n  <Timer>00:00</Timer>\n</Card>`,
        className: cardInteriorClass(false),
        preview: (
          <Card className="w-full max-w-sm">
            <ItemTitle>Draft the spec</ItemTitle>
            <Timer>00:00</Timer>
          </Card>
        ),
      },
      {
        id: "glass-active",
        name: "Glass — active",
        description:
          "Running state: the border animates with shimmer at full opacity and the interior goes opaque.",
        usage: `<Card active>…</Card>`,
        className: cardInteriorClass(true),
        preview: (
          <Card active className="w-full max-w-sm">
            <ItemTitle>Draft the spec</ItemTitle>
            <Timer running>12:04</Timer>
          </Card>
        ),
      },
      {
        id: "glass-done",
        name: "Glass — done",
        description: "Completed: the whole card dims to half opacity.",
        usage: `<Card done>…</Card>`,
        className: cardInteriorClass(false, true),
        preview: (
          <Card done className="w-full max-w-sm">
            <ItemTitle done>Draft the spec</ItemTitle>
            <Timer>08:12</Timer>
          </Card>
        ),
      },
    ],
  },

  {
    id: "badge",
    name: "Badge",
    category: "Badges",
    importPath: UI,
    specRef: "ui.md §3.5",
    keywords: [
      "badge",
      "badges",
      "chip",
      "chips",
      "tag",
      "tags",
      "pill",
      "pills",
      "label",
      "labels",
      "status",
      "state",
      "flag",
    ],
    variants: (
      [
        ["neutral", "Neutral", "Default. Metadata that carries no signal."],
        ["accent", "Accent", "Active, running, or currently selected."],
        ["secondary", "Secondary", "Priority and focus-mode markers."],
        ["warning", "Warning", "Overdue, overtime, or environment notices."],
        ["danger", "Danger", "Blocked or failed states."],
      ] as const
    ).map(([tone, name, use]) => ({
      id: tone,
      name,
      description: use,
      usage:
        tone === "neutral"
          ? `<Badge>${name}</Badge>`
          : `<Badge tone="${tone}">${name}</Badge>`,
      className: badgeClass(tone as BadgeTone),
      preview: <Badge tone={tone as BadgeTone}>{name}</Badge>,
    })),
  },

  {
    id: "progress-bar",
    name: "Progress bar",
    category: "Feedback",
    importPath: UI,
    specRef: "ui.md §2.4",
    keywords: [
      "progress",
      "bar",
      "bars",
      "meter",
      "gauge",
      "loading",
      "percent",
      "goal",
      "time",
      "feedback",
    ],
    variants: [
      {
        id: "default",
        name: "Default",
        description:
          "Brand gradient fill with a soft accent glow. Value is clamped to 0–100.",
        usage: `<ProgressBar value={62} />`,
        className: progressFillClass(false),
        preview: (
          <div className="w-full max-w-sm">
            <ProgressBar value={62} />
          </div>
        ),
      },
      {
        id: "overdue",
        name: "Overdue",
        description:
          "Warning-to-danger gradient with an amber glow, for time past the goal.",
        usage: `<ProgressBar value={100} overdue />`,
        className: progressFillClass(true),
        preview: (
          <div className="w-full max-w-sm">
            <ProgressBar value={100} overdue />
          </div>
        ),
      },
    ],
  },

  {
    id: "priority-meter",
    name: "Priority meter",
    category: "Feedback",
    importPath: UI,
    specRef: "ui.md §2.4",
    keywords: [
      "priority",
      "meter",
      "bar",
      "bars",
      "score",
      "urgency",
      "importance",
      "gradient",
      "feedback",
    ],
    variants: [
      {
        id: "default",
        name: "Default",
        description:
          "Three-stop accent → secondary → danger gradient. Width encodes the priority score.",
        usage: `<PriorityMeter value={78} />`,
        className: priorityFillClass(),
        preview: (
          <div className="w-full max-w-sm">
            <PriorityMeter value={78} />
          </div>
        ),
      },
    ],
  },

  {
    id: "running-indicator",
    name: "Running indicator",
    category: "Feedback",
    importPath: UI,
    specRef: "ui.md §2.3",
    keywords: [
      "running",
      "indicator",
      "pulse",
      "ping",
      "dot",
      "status",
      "active",
      "live",
      "badge",
      "feedback",
    ],
    variants: [
      {
        id: "pulse",
        name: "Pulse dot",
        description:
          "Marks an actively running task. Accent dot with a ping halo.",
        usage: `<RunningIndicator />`,
        className: runningIndicatorClass(),
        preview: <RunningIndicator />,
      },
    ],
  },
];
