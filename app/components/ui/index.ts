/**
 * Voodo UI kit. Standards: specs/ui.md. Catalogue: /admin/library (dev only).
 *
 * Every component exports a matching `*Class()` function returning the exact
 * string it renders, so the library can document a component without the
 * documented string drifting from reality.
 */

export { cx } from "./cx";
export {
  PlayIcon,
  PauseIcon,
  CheckIcon,
  ClockIcon,
  type IconProps,
} from "./icons";

export {
  Button,
  IconToggle,
  buttonClass,
  iconToggleClass,
  type ButtonProps,
  type ButtonVariant,
  type IconToggleProps,
  type IconToggleSize,
  type Tone,
} from "./Button";

export {
  Badge,
  badgeClass,
  type BadgeProps,
  type BadgeTone,
} from "./Badge";

export { Checkbox, checkboxClass, type CheckboxProps } from "./Checkbox";

export {
  Input,
  Select,
  inputClass,
  selectClass,
  type FieldVariant,
  type InputProps,
} from "./Field";

export {
  PopoverMenu,
  PopoverMenuItem,
  popoverMenuClass,
  popoverItemClass,
  type PopoverMenuProps,
  type PopoverMenuItemProps,
} from "./Popover";

export {
  Card,
  cardShellClass,
  cardBorderClass,
  cardInteriorClass,
  type CardProps,
} from "./Card";

export {
  ProgressBar,
  PriorityMeter,
  RunningIndicator,
  progressTrackClass,
  progressFillClass,
  priorityTrackClass,
  priorityFillClass,
  runningIndicatorClass,
  type ProgressBarProps,
  type PriorityMeterProps,
  type RunningIndicatorProps,
} from "./Feedback";

export {
  Text,
  PageTitle,
  ItemTitle,
  Timer,
  AmbientLabel,
  Caption,
  TEXT_TONE,
  textClass,
  pageTitleClass,
  itemTitleClass,
  timerClass,
  ambientLabelClass,
  captionClass,
  type TextTone,
  type TextProps,
  type ItemTitleProps,
  type TimerProps,
} from "./Text";
