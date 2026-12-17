import {
  Button,
  Flex,
  Heading,
  Input,
  Tag,
  TagCloseButton,
  TagLabel,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";

interface Props {
  ministrants: string[];
  assignmentCounts: Record<string, number>;
  onChange: (ministrants: string[]) => void;
}

function MinistrantList({ ministrants, assignmentCounts, onChange }: Props) {
  const [name, setName] = useState("");

  const add = () => {
    const trimmed = name.trim().replace(/\s+/g, " ");
    if (!trimmed) return;
    if (!ministrants.includes(trimmed)) {
      onChange(
        [...ministrants, trimmed].sort((a, b) => a.localeCompare(b, "pl")),
      );
    }
    setName("");
  };

  return (
    <Flex
      direction="column"
      gap={2}
      borderWidth="1px"
      borderRadius="md"
      padding={3}
    >
      <Heading size="sm">Ministranci</Heading>
      <Flex gap={2}>
        <Input
          placeholder="Imię i nazwisko"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") add();
          }}
        />
        <Button width="5rem" onClick={add}>
          Dodaj
        </Button>
      </Flex>
      {ministrants.length === 0 ? (
        <Text color="gray.500" fontSize="sm">
          Lista jest pusta
        </Text>
      ) : (
        <Flex gap={2} wrap="wrap">
          {ministrants.map((ministrant) => (
            <Tag key={ministrant} borderRadius="full">
              <TagLabel>
                {ministrant} ({assignmentCounts[ministrant] ?? 0})
              </TagLabel>
              <TagCloseButton
                onClick={() =>
                  onChange(ministrants.filter((m) => m !== ministrant))
                }
              />
            </Tag>
          ))}
        </Flex>
      )}
    </Flex>
  );
}

export default MinistrantList;
