import {
  L1BooleanRadio,
  L1ChipRadio,
  L1ChipRadioWithDropDown,
  L1Island,
  L1QuestionAlert,
  L1QuestionInfo,
  L1Select,
  L1Text,
} from "./L1Controls";
import { L1AddOn } from "./L1AddOn";
import { L1FireDetails } from "./L1FireDetails";
import { L1LocationCounts } from "./L1LocationCounts";
import { L1ProjectValue, L1SectionValues } from "./L1ValueBlocks";

/** The classic L1 form's controls, drawn with the onboarding's own fields (the form's `controls` prop). */
export const L1_CONTROLS = {
  FloatInput: L1Text,
  SelectDropdown: L1Select,
  BooleanRadio: L1BooleanRadio,
  ChipRadio: L1ChipRadio,
  ChipRadioWithDropDown: L1ChipRadioWithDropDown,
  QuestionInfo: L1QuestionInfo,
  QuestionAlert: L1QuestionAlert,
  Island: L1Island,
  FireInput: L1AddOn,
  ProjectValue: L1ProjectValue,
  SectionContent: L1SectionValues,
  FireDetails: L1FireDetails,
  LocationCounts: L1LocationCounts,
};
