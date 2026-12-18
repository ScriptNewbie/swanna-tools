import {
  Button,
  Flex,
  Heading,
  Input,
  Table,
  Text,
  Tr,
  Td,
} from "@chakra-ui/react";
import { useState } from "react";
import { ScheduleEntry } from "../page";

interface Props {
  schedule: ScheduleEntry[];
  showMinistrants: boolean;
}
const days = [
  "Niedziela",
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
];

const DEFAULT_FONT_SIZE = 1.3; // rem
const FONT_SIZE_STEP = 0.05;

function PdfRender({ schedule, showMinistrants }: Props) {
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);
  const changeFontSize = (delta: number) =>
    setFontSize((current) =>
      Math.max(0.5, Math.round((current + delta) * 100) / 100),
    );

  return (
    <>
      <Flex
        id="fontSize"
        display={schedule.length > 0 ? "flex" : "none"}
        mb={3}
        justifyContent="center"
        gap={2}
      >
        <Input
          maxWidth="5rem"
          type="number"
          step={FONT_SIZE_STEP}
          value={fontSize.toFixed(2)}
          onChange={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value) && value > 0) setFontSize(value);
          }}
        />
        <Button onClick={() => changeFontSize(FONT_SIZE_STEP)}>+</Button>
        <Button onClick={() => changeFontSize(-FONT_SIZE_STEP)}>-</Button>
        <Button onClick={() => setFontSize(DEFAULT_FONT_SIZE)}>Reset</Button>
      </Flex>
      <Flex
        display={schedule.length > 0 ? "flex" : "none"}
        id="print"
        padding={10}
        alignItems="center"
        direction="column"
      >
        <Heading
          textAlign="center"
          fontWeight="normal"
          fontFamily="Hoefler Text"
        >
          Plan Odwiedzin Duszpasterskich
          <br />
          {schedule[0]?.date.getFullYear() || new Date().getFullYear()}/
          {schedule[schedule.length - 1]?.date.getFullYear() ||
            new Date().getFullYear() + 1}
        </Heading>
        <Table fontSize={fontSize + "rem"} fontFamily="serif" marginTop={7}>
          {schedule.map((scheduleEntry) => {
            const direction = scheduleEntry.reversed ? "reversed" : "normal";
            const hours = scheduleEntry.date
              .getHours()
              .toString()
              .padStart(2, "0");
            const minutes = scheduleEntry.date
              .getMinutes()
              .toString()
              .padStart(2, "0");
            const year = scheduleEntry.date.getFullYear();
            const month = (scheduleEntry.date.getMonth() + 1)
              .toString()
              .padStart(2, "0");
            const day = scheduleEntry.date
              .getDate()
              .toString()
              .padStart(2, "0");
            return (
              <Tr key={scheduleEntry.date.toDateString()}>
                <Td border="solid rgba(0,0,0,0.2) 1px">{`${day}.${month}.${year}`}</Td>
                <Td border="solid rgba(0,0,0,0.2) 1px">
                  <Text display="inline" fontWeight="bold">{`${
                    days[scheduleEntry.date.getDay()]
                  } - ${hours}:${minutes}`}</Text>{" "}
                  <Text display="inline">
                    {scheduleEntry.path.streets[direction]}
                  </Text>
                </Td>
                {showMinistrants && (
                  <Td border="solid rgba(0,0,0,0.2) 1px">
                    {scheduleEntry.ministrants.map((ministrant) => (
                      <Text
                        key={ministrant}
                        whiteSpace="nowrap"
                        fontSize={1 / DEFAULT_FONT_SIZE + "em"}
                      >
                        {ministrant}
                      </Text>
                    ))}
                  </Td>
                )}
              </Tr>
            );
          })}
        </Table>
        <Text fontFamily="Hoefler Text" marginTop={10} fontSize={"2rem"}>
          Na stole biały obrus, krzyż, świece i woda święcona.
        </Text>
      </Flex>
    </>
  );
}

export default PdfRender;
