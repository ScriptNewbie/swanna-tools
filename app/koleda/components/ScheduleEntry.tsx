import { ScheduleEntry as ScheduleEntryType } from "../page";
import PathPicker from "./PathPicker";
import { Button, Flex } from "@chakra-ui/react";
import DatePicker from "./DatePicker";
import { Path } from "../paths";
import { RepeatIcon } from "@chakra-ui/icons";
import MinistrantPicker from "./MinistrantPicker";

interface Props {
  scheduleEntry: ScheduleEntryType;
  availablePaths: Path[];
  onPathChange: (source: ScheduleEntryType, path: Path | null) => void;
  onDateChange: (source: ScheduleEntryType, date: Date) => void;
  onDelete: (source: ScheduleEntryType) => void;
  onDirectionChange: (source: ScheduleEntryType) => void;
  ministrants: string[];
  onMinistrantsChange: (
    source: ScheduleEntryType,
    ministrants: string[],
  ) => void;
}
function ScheduleEntry({
  scheduleEntry,
  availablePaths,
  onPathChange,
  onDateChange,
  onDelete,
  onDirectionChange,
  ministrants,
  onMinistrantsChange,
}: Props) {
  return (
    <Flex gap={2}>
      <DatePicker
        date={scheduleEntry.date}
        onDateChange={(date) => {
          onDateChange(scheduleEntry, date);
        }}
      />
      <PathPicker
        reverse={scheduleEntry.reversed}
        date={scheduleEntry.date}
        currentPath={scheduleEntry.path}
        availablePaths={availablePaths}
        onPathChange={(path: Path | null) => {
          onPathChange(scheduleEntry, path);
        }}
      />
      <MinistrantPicker
        ministrants={ministrants}
        selected={scheduleEntry.ministrants}
        onChange={(selected) => onMinistrantsChange(scheduleEntry, selected)}
      />
      <Button
        onClick={() => {
          onDirectionChange(scheduleEntry);
        }}
      >
        <RepeatIcon />
      </Button>
      <Button
        width={"5rem"}
        onClick={() => {
          onDelete(scheduleEntry);
        }}
        colorScheme="red"
      >
        Usuń
      </Button>
    </Flex>
  );
}

export default ScheduleEntry;
