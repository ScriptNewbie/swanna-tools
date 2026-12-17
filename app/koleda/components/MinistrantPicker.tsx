import {
  Box,
  Flex,
  Input,
  Tag,
  TagCloseButton,
  TagLabel,
  Text,
} from "@chakra-ui/react";
import { useRef, useState } from "react";

interface Props {
  ministrants: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

const normalize = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l");

function MinistrantPicker({ ministrants, selected, onChange }: Props) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = ministrants.filter(
    (name) =>
      !selected.includes(name) &&
      normalize(name).includes(normalize(query.trim())),
  );
  const activeIndex = Math.max(
    0,
    Math.min(highlighted, suggestions.length - 1),
  );

  const add = (name: string) => {
    if (!selected.includes(name)) onChange([...selected, name]);
    setQuery("");
    setHighlighted(0);
  };

  const remove = (name: string) => {
    onChange(selected.filter((element) => element !== name));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setHighlighted(Math.min(activeIndex + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted(Math.max(activeIndex - 1, 0));
    } else if (e.key === "Enter" || (e.key === "Tab" && query.trim())) {
      if (suggestions[activeIndex] && (isOpen || query.trim())) {
        e.preventDefault();
        add(suggestions[activeIndex]);
      }
    } else if (e.key === "Backspace" && query === "" && selected.length > 0) {
      remove(selected[selected.length - 1]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <Box position="relative" width="22rem" flexShrink={0}>
      <Flex
        borderWidth="1px"
        borderRadius="md"
        paddingX={2}
        paddingY={1}
        minHeight="2.5rem"
        gap={1}
        wrap="wrap"
        alignItems="center"
        cursor="text"
        onClick={() => inputRef.current?.focus()}
      >
        {selected.map((name) => (
          <Tag key={name} size="sm" colorScheme="blue" borderRadius="full">
            <TagLabel>{name}</TagLabel>
            <TagCloseButton
              onClick={(e) => {
                e.stopPropagation();
                remove(name);
              }}
            />
          </Tag>
        ))}
        <Input
          ref={inputRef}
          variant="unstyled"
          flex={1}
          minWidth="6rem"
          size="sm"
          placeholder={selected.length === 0 ? "Ministranci" : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlighted(0);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onKeyDown={handleKeyDown}
        />
      </Flex>
      {isOpen && (
        <Box
          position="absolute"
          top="100%"
          left={0}
          right={0}
          marginTop={1}
          zIndex={10}
          bg="white"
          borderWidth="1px"
          borderRadius="md"
          boxShadow="md"
          maxHeight="15rem"
          overflowY="auto"
        >
          {suggestions.length === 0 ? (
            <Text paddingX={3} paddingY={2} color="gray.500" fontSize="sm">
              {ministrants.length === 0
                ? "Najpierw dodaj ministrantów do listy"
                : "Brak pasujących ministrantów"}
            </Text>
          ) : (
            suggestions.map((name, index) => (
              <Box
                key={name}
                paddingX={3}
                paddingY={1}
                fontSize="sm"
                cursor="pointer"
                bg={index === activeIndex ? "blue.50" : undefined}
                onMouseEnter={() => setHighlighted(index)}
                // mousedown instead of click so the input doesn't lose focus first
                onMouseDown={(e) => {
                  e.preventDefault();
                  add(name);
                }}
              >
                {name}
              </Box>
            ))
          )}
        </Box>
      )}
    </Box>
  );
}

export default MinistrantPicker;
